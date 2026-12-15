# Task: Cầu Qoder worker — `.agents/bin/qoder-task` + `.agents/QODER.md`

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=lead
approved_at=2026-10-27T09:45+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/bin/qoder-task
write_scope=.agents/QODER.md
write_scope=.agents/qoder/**
qc=bash -n .agents/bin/qoder-task
qc=test -x .agents/bin/qoder-task
qc=bash .agents/bin/qoder-task health | grep -qi "qoder"
qc=test -f .agents/qoder/smoke/ok.txt
qc=bash .agents/bin/qoder-task usage | grep -qi "credits"
-->

## Mục tiêu
Dựng cầu giao việc DSH → **Qoder CLI headless** (thay vì chỉ Gemini), để DSH giao task markdown như hiện tại nhưng worker chạy bằng tài khoản Qoder (credit do anh Long trả sẵn). Giao 3 deliverable: script `.agents/bin/qoder-task`, luật worker `.agents/QODER.md`, và 1 smoke test end-to-end chạy thật (tốn ~0.3 credit).

## Sự thật đã verify (DSH test sáng 2026-10-27, không cần đoán lại)
- Binary: `$HOME/.local/bin/qodercli` (v1.1.79), chạy được headless.
- Auth: PAT trong `.agents/state/qoder.env` dạng `QODER_PERSONAL_ACCESS_TOKEN=...`; source file này là CLI tự đăng nhập. **KHÔNG đọc/in nội dung file này** — script chỉ `set -a; . .agents/state/qoder.env; set +a`.
- `qodercli status` in ra `Username:` và `Email:`; `qodercli --list-models` in 2 model free (Qwen3.8-Flash, DeepSeek-Flash) — kệ, tier chọn bằng `-m`.
- Lệnh headless ĐÃ chạy đúng:
  `qodercli -p "<prompt>" -o json --permission-mode auto --max-turns 80 -m ultimate --no-session-persistence`
  → stdout: dòng cuối là 1 JSON object `{"type":"result","subtype":"success","is_error":false,"result":"<text>","num_turns":N,"duration_ms":N,"total_credits":X,"modelUsage":{"<tier>":{"credits":X}},"session_id":"...","permission_denials":[...]}`.
- Tier hợp lệ (đã đo credit tiny-prompt): `auto` (~0.035), `efficient` (~0.24), `fast` (~2.8), `ultimate` (~4.4). `performance` rơi về `auto`, model lạ rơi về model free 0 credit → **chỉ dùng auto|efficient|fast|ultimate**.
- `--permission-mode auto`: đã verify trong workspace này vừa ghi file vừa chạy bash được, `permission_denials: []`, không cần TUI.
- CLI KHÔNG có `--json-schema` → wrapper phải tự trích JSON cuối từ field `result` rồi tự validate.
- macOS bash 3.2 (không có `timeout` GNU, không dùng `mapfile`, không `${var,,}` nếu không cần).

## Việc phải làm

1. **`.agents/QODER.md`** — luật worker cho Qoder (viết tiếng Việt, dựa trên `.agents/WORKER.md` nhưng thay "Gemini 4" bằng "Qoder worker"):
   - phạm vi ghi = `write_scope` trong task; không đụng tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/**`;
   - không đọc/in token, không đọc `.agents/state/qoder.env`;
   - tự chạy hết `qc=` trong task trước khi báo xong; không bịa; không commit/publish ngoài yêu cầu;
   - render/ffmpeg giữ lock `agentvid-kits-2026-10/.claims/render` như WORKER.md;
   - kết thúc bằng **đúng 1 object JSON** (không markdown fence) theo `.agents/result.schema.json`, keys bắt buộc: `status, summary, files_written, qc, next`; summary tiếng Việt ≤600 ký tự.

2. **`.agents/bin/qoder-task`** — bash script (chmod +x, shebang `#!/usr/bin/env bash`), cấu trúc giống `.agents/bin/gem-task` (đọc file đó để copy pattern: `SELF_DIR/ROOT`, `pid_alive`, chạy nền + poll timeout, ghi `RESULT.md`, chạy `qc=` độc lập; **không copy phần account pool/keychain**). Interface:
   - `qoder-task health` → in: đường dẫn binary + version, email đăng nhập, `model mặc định`, tổng credits đã dùng theo CSV, trạng thái lock; exit 0 nếu ổn.
   - `qoder-task models` → passthrough `qodercli --list-models`.
   - `qoder-task usage [--last N]` → đọc `.agents/state/qoder-usage.csv`, in tổng credits + N dòng gần nhất.
   - `qoder-task run <task.md> [--dry-run] [--no-qc]` → chạy 1 task.
   - `qoder-task help` (hoặc `-h`).
   - **Parse meta** y như task-template: block `<!-- meta ... -->` với `write_scope=` (nhiều dòng), `qc=` (nhiều dòng), `timeout_min=`, `risk=`. Meta mới của Qoder (optional): `qoder_model=` (mặc định `ultimate`), `qoder_max_turns=` (mặc định 80), `qoder_effort=` (mặc định `high`, truyền `--reasoning-effort`), `qoder_mode=` (mặc định `auto`).
   - **Prompt** = nội dung `.agents/QODER.md` + `\n\n---\n\n` + nội dung task + `\n\n---\n\n` + hợp đồng output JSON (đúng schema).
   - **Chạy**: lock `.agents/.locks/qoder` (mkdir + pid, tự phá stale như gem-task); nếu `.agents/STOP` tồn tại → dừng; tạo `run_dir=.agents/qoder/runs/<task-id>__<YYYYmmdd-HHMMSS>-<pid>/` chứa `meta.txt`, `prompt.md`, `worker.log` (stdout+stderr thô), `worker.json` (dòng JSON result), `RESULT.md`; timeout theo `timeout_min` giây (chạy nền, poll, hết giờ TERM→KILL); PAT chỉ export cho tiến trình con (`QODER_PERSONAL_ACCESS_TOKEN=... "$QODER_BIN" ...`), không echo.
   - **Trích kết quả**: dòng cuối stdout parse được JSON có `type=="result"` → `worker.json`; lấy `result` (string) → tìm object JSON cuối (từ `{` đầu tới `}` cuối) → validate bằng python3: đủ keys bắt buộc của `.agents/result.schema.json`, `status` thuộc enum; ghi JSON đó vào `RESULT.md` (section `## JSON worker`).
   - **QC độc lập**: chạy từng dòng `qc=` của task bằng `bash -c` trong ROOT, ghi rc + pass/fail thành bảng trong `RESULT.md`; nếu `--no-qc` thì bỏ qua.
   - **Credits**: parse `total_credits`, `num_turns`, `duration_ms` từ `worker.json`, append 1 dòng CSV `.agents/state/qoder-usage.csv` header `ts,run_id,task,model,credits,duration_ms,turns,rc` (tự tạo header, umask 077). In nổi bật `credits=<x>` và `tổng=<y>/300` (nếu chưa biết tổng thì in `tổng=<y>`).
   - **Exit codes**: 0 = worker JSON hợp lệ + mọi qc pass; 2 = qc fail; 3 = worker lỗi/is_error/JSON hỏng; 4 = lock bận / thiếu PAT / thiếu binary.
   - `--dry-run`: in đường dẫn prompt + lệnh sẽ chạy, không gọi model (0 credit).

3. **Smoke test thật** (bắt buộc, dùng tier rẻ):
   - Tạo `.agents/qoder/smoke-task.md` (meta: `qoder_model=efficient`, `timeout_min=10`, `write_scope=.agents/qoder/smoke/**`, `qc=test -f .agents/qoder/smoke/ok.txt`, `qc=grep -qx OK .agents/qoder/smoke/ok.txt`) yêu cầu tạo `.agents/qoder/smoke/ok.txt` chứa đúng `OK`.
   - Chạy `bash .agents/bin/qoder-task run .agents/qoder/smoke-task.md` → phải exit 0, có `RESULT.md`, `ok.txt` đúng nội dung, CSV có 1 dòng credits > 0.
   - Chạy lại `--dry-run` để chắc không tốn credit.
4. Tự chạy hết `qc=` trong meta của task này trước khi kết luận.

## Acceptance (đo được)
- [ ] `bash -n .agents/bin/qoder-task` ok; file có `chmod +x`.
- [ ] `bash .agents/bin/qoder-task health` exit 0, in version + email + credits.
- [ ] `bash .agents/bin/qoder-task run .agents/qoder/smoke-task.md` exit 0; `.agents/qoder/smoke/ok.txt` = `OK`; `RESULT.md` có bảng QC + dòng credits; `.agents/state/qoder-usage.csv` có dòng data.
- [ ] `--dry-run` không gọi model.
- [ ] Không in PAT ra stdout/log/`RESULT.md`.
- [ ] Tất cả `qc=` trong meta pass; không file nào ngoài `write_scope` bị tạo/sửa.

## Ràng buộc
- KHÔNG sửa `.agents/bin/gem-task`, `.agents/task-template.md`, `.agents/WORKER.md`, `AGENTS.md`, `PROTOCOL.md`, `.agents/config.env`, `.agents/state/qoder.env`.
- Không dùng model `performance` hay tên model lạ. Smoke chỉ dùng `efficient`; mặc định thật là `ultimate`.
- Không render, không golive, không gửi gì ra ngoài.
- Không dùng GNU-only flags (`timeout`, `realpath --relative-to`…). Chạy được với bash 3.2 macOS.
- Nếu Qoder CLI trả lỗi auth: dừng, `status=blocked`, ghi rõ output — không tự đổi/khôi phục token.

## Báo cáo cần có
- Tóm tắt; file đã ghi; output `health`; credits smoke tiêu; lệnh QC + kết quả; rủi ro; việc tiếp theo.
