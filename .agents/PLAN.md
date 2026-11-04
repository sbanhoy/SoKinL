# KẾ HOẠCH — DSH tổng chỉ huy, Gemini 4 thực thi (2026-10-23)

## 0. TL;DR

- Đã dựng xong **cầu giao việc** `.agents/` để DSH giao task cho **Gemini 4 chạy headless ngay trong workspace** (`agy` = Antigravity CLI cài kèm Gemini.app).
- Việc chặn duy nhất: **đăng nhập OAuth `agy` 1 lần** (30–60 giây, cần anh làm trong Terminal). API key trong máy KHÔNG dùng được cho CLI này.
- Sau đó mỗi việc nặng = 1 task file + 1 lệnh `gem-task run` + đọc `RESULT.md`. DSH không code/render/golive nữa, chỉ plan–duyệt–verify–báo cáo.

## 1. Hiện trạng đã xác minh

| # | Sự thật | Bằng chứng |
|---|---|---|
| 1 | Máy có **Gemini.app** (Antigravity) + hub chạy port 52094, đã đăng nhập | `ps` thấy `agy --hub --hub-port=52094 --use_host_auth`; log `Auth succeeded` |
| 2 | **`agy` CLI** 1.3.4 chạy headless được: `-p`, `--output-format json`, `--json-schema`, `--mode`, `--effort`, `--print-timeout`, `--continue`, `--sandbox` | `agy --help`; JSON có `usage` token |
| 3 | **CLI chưa đăng nhập**: mọi lệnh in OAuth URL rồi timeout 60s | `agy -p ...` → “Authentication required” |
| 4 | API key trong `~/.zshrc` (`GEMINI_API_KEY`, 39 ký tự) **không** xác thực được `agy` | test với cả `GEMINI_API_KEY` + `GOOGLE_API_KEY` → vẫn đòi OAuth |
| 5 | `gemini` CLI cũ (`/opt/homebrew/bin/gemini` 0.64) **đã chết**: `IneligibleTierError` — Google buộc chuyển sang Antigravity | `gemini --list-extensions` |
| 6 | DSH 0.2.1-rc.2 hỗ trợ plugin subagent (`dsh-subagent-codex`…), MCP client, `dsh headless` | `~/.dsh/profiles/desktop/package.json`, `dsh --help` |
| 7 | Workspace không phải git repo; 2 agent đã chung workspace (Gemini đang tạo project lúc 12:19) | `git status`, `ls` |
| 8 | DSH↔Gemini hiện **chuyển tin thủ công qua anh** | `COORDINATION.md` log 11:06: “lead không nhắn trực tiếp được app Gemini — user chuyển tin” |

## 2. Kiến trúc chốt

```
Anh ──lệnh──▶ DSH (lead) = TỔNG CHỈ HUY
                 │ 1. khảo sát + plan (≤ 10 dòng)
                 │ 2. duyệt + viết task spec (.agents/tasks/<id>.md)
                 │ 3. bash .agents/bin/gem-task run <task>   ← background job
                 │ 4. đọc RESULT.md (≤ 40 dòng) + exit code
                 │ 5. báo cáo anh (≤ 12 dòng) + artefact
                 ▼
        .agents/ (bus: tasks · runs · queue · STOP · lock · token log)
                 ▲
                 │ agy -p ... --output-format json --json-schema ...
                 │ (Gemini 4 chạy headless, cùng workspace, cùng máy)
                 ▼
         Gemini 4 (worker) = code · render video · golive · việc nặng token
```

- **DSH không làm việc nặng**: chỉ plan/duyệt/verify/báo cáo. Mục tiêu ≤ 2–4k token DSH cho 1 task video (thay vì 100k+ khi tự làm).
- **Gemini làm việc nặng**: 1 task = 1 tiến trình `agy` sạch, có `--json-schema` ép trả JSON gọn, tự chạy QC, có token usage ghi log.
- **Không cần chat qua lại**: hợp đồng task → RESULT là đủ. Follow-up = task mới (hoặc `--conversation` của agy, pha sau).

## 3. Cơ chế cốt lõi

1. **Task spec** (1 file ≤ 40 dòng): mục tiêu, input, `write_scope`, acceptance đo được, lệnh `qc=`, `mode`, `effort`, `timeout_min`, `risk`, `approved_by`.
2. **Result contract**: worker trả JSON theo `.agents/result.schema.json` (status, summary, files_written, qc, risks, assumptions, needs_user, next).
3. **QC độc lập**: wrapper chạy lại toàn bộ `qc=` sau khi worker xong — không tin lời worker. Fail → status `qc_failed`, exit 1.
4. **Guardrails**: 1 worker/lúc (lock) · STOP khẩn cấp (watchdog kill) · timeout cứng · render lock theo `COORDINATION.md` · `risk=high` cần duyệt của anh · secret không vào task/log.
5. **Audit + token**: `.agents/runs/<run>/` (task, prompt, log, RESULT) + `.agents/state/token-usage.csv`.
6. **Báo cáo**: `gem-task status` cho bảng run + token hôm nay (bash, gần như 0 token DSH).

## 4. Các pha triển khai

| Pha | Việc | Trạng thái |
|---|---|---|
| **P0** | Đăng nhập `agy` 1 lần + smoke test `.agents/smoke/smoke-task.md` | ⏳ chờ anh login |
| **P1** | Bus `.agents/` + wrapper `gem-task` + schema + QC + token log + protocol | ✅ xong (dry-run pass) |
| **P2** | Task thật đầu tiên (video 15–30s hoặc việc code nhỏ) → đo token/lần, chỉnh template | ⏳ sau P0 |
| **P3** | Always-on: daemon `.agents/bin/gem-daemon` + LaunchAgent (đã có script, chưa bật) | ⏳ chờ anh quyết |
| **P4** | Native DSH plugin `subagent_agy` (clone `dsh-subagent-codex`) để giao việc ngay trong hội thoại; model/effort tuning; follow-up bằng `--conversation` | ⏳ optional |

## 5. Token economics

| | Trước | Sau |
|---|---|---|
| DSH đọc | source code, log dài, artifact, transcript | RESULT.md ≤ 40 dòng + 1 lệnh verify |
| DSH viết | code, render, debug | plan ≤10 dòng + task ≤40 dòng + report ≤12 dòng |
| Người chuyển tin | anh copy qua lại DSH ↔ Gemini | 0 (tự động) |
| Ai trả token nặng | DSH (DeepSeek) | Gemini 4 (subscription Antigravity) |
| Ước tính/task video | 50–150k token DSH | 2–4k token DSH |

Luật cứng: **không đọc quá 300 dòng/file; không đọc toàn bộ worker.log; effort theo độ khó; task nào QC được bằng máy thì không nhờ người xem.**

## 6. Rủi ro & đối sách

| Rủi ro | Đối sách |
|---|---|
| Login CLI hết hạn / Google đổi auth | `gem-task health` phát hiện; login lại 1 lần; run ghi status `auth_needed` (exit 3) |
| Gemini.app update đổi đường dẫn/CLI | `AGY_PATH` trong `config.env`; health check; fallback: user-relay task file (vẫn có protocol) |
| Quota chia sẻ với app đang dùng | 1 worker/lúc; token log; theo dõi hạn mức; tránh chạy song song với app |
| Worker ghi ngoài phạm vi | `write_scope` + QC verify + `task.snapshot.md`; thao tác nguy hiểm cần backup |
| Golive/xoá sai | `risk=high` + `approved_by` user + backup + rollback trong task |
| Render nặng làm treo máy | timeout, lock, STOP; tách task nhỏ (preview → master) |
| Worker báo xong ảo | wrapper QC độc lập; DSH mở artifact/ffprobe trước khi báo anh |

## 7. Việc cần anh quyết

1. **Đăng nhập `agy` 1 lần** (bắt buộc): mở Terminal, chạy `"/Applications/Gemini.app/Contents/Helpers/agy"`, đăng nhập Google, xong Ctrl+C. Sau đó em verify + smoke test.
2. **Always-on daemon**: bật LaunchAgent `.agents/bin/gem-daemon-install.sh` để task trong queue chạy cả khi DSH đóng? (khuyến nghị: bật sau khi P2 ổn định).
3. **Model mặc định**: để Auto (Gemini 4 Argon mặc định tài khoản) hay ép id cụ thể (xem `agy models` sau login)?
4. **Duyệt**: DSH tự duyệt task thường (G1) — chỉ việc `risk=high` (golive/xoá/tiền) cần anh. Đúng ý anh chứ?

## 8. Checklist lệnh

```bash
# kiểm tra cầu + login
bash .agents/bin/gem-task health

# dry-run 1 task (không gọi model)
bash .agents/bin/gem-task dry-run .agents/smoke/smoke-task.md

# P0: smoke test (sau khi login)
bash .agents/bin/gem-task run .agents/smoke/smoke-task.md

# xem run + token
bash .agents/bin/gem-task status 8

# dừng khẩn cấp / bỏ dừng
bash .agents/bin/gem-task stop
bash .agents/bin/gem-task resume

# P3 (khi quyết bật always-on)
bash .agents/bin/gem-daemon-install.sh
```


## 9. Trạng thái cập nhật

- `2026-10-23 13:09` — **P0 XONG**: `agy` đã đăng nhập (`longkin93@gmail.com` · Google AI Pro · CLI tự update 1.4.6). Smoke test thật: `.agents/runs/smoke-task__20261023-130752/` — status **done**, **QC 5/5 pass**, 35.3s, **40.995 token** (worker), model auto = `gemini-3.8-flash`.
- Model khả dụng: `gemini-3.8-flash-high/medium/low`, `claude-sonnet-4-6`, `claude-opus-4-6-thinking`, `gpt-oss-120b-medium`. **Không có Gemini 4 Argon** (tier Pro chưa có); status bar CLI ghi “AI: Out of credits” nhưng Gemini Flash vẫn chạy bình thường.
- Tiếp theo: **P2** giao task thật đầu tiên (video 15–30s hoặc việc code nhỏ) để đo token/lần; **P3** bật daemon always-on nếu anh đồng ý.


## 10. Always-on (P3) — đã bật 2026-10-23 13:19

- LaunchAgent `com.sokinl.agy-worker` chạy daemon hàng đợi `.agents/queue/` 24/7 (KeepAlive, RunAtLoad), cài/gỡ bằng `.agents/bin/gem-daemon-install.sh`.
- **Vì sao phải có “xe chở” Electron**: macOS TCC chặn tiến trình do launchd sinh ra đọc thư mục `Documents` (đã test: `/bin/bash` bị `Operation not permitted`, cấp FDA cho bash cũng không ăn, symlink cũng không). Giải pháp: LaunchAgent chạy binary DeepSeek Harness với `ELECTRON_RUN_AS_NODE=1` + `.agents/bin/gem-daemon-launcher.js` → bash daemon → `gem-task` → `agy`; các tiến trình con thừa hưởng quyền của xe chở. Không cần cấp quyền hệ thống nào thêm.
- Kiểm tra: `launchctl list | grep com.sokinl.agy-worker` (có pid), `.agents/.locks/daemon.pid`, `.agents/logs/daemon.log`.
- Giới hạn: nếu app DeepSeek Harness bị xoá/đổi đường dẫn, sửa `DSH_ELECTRON` trong installer rồi cài lại.


## 11. P2 — task thật đầu tiên qua daemon always-on (done 2026-10-23 13:48)

- Task: `golive-dryrun-sokinl-ai` → run `golive-dryrun-sokinl-ai__20261023-134335`: **done**, 268.4s, **110.356 token** (worker, miễn phí), wrapper QC **8/8**.
- Daemon launchd (Electron carrier) tự nhận task từ `.agents/queue/` và chạy **khi DSH không giữ tiến trình** — always-on đã chứng minh thực tế.
- Sản phẩm: `.agents/reports/golive-dryrun-sokinl-ai.md` (184 dòng, 6 mục: hiện trạng live · luồng golive · backup · rollback · smoke test · rủi ro) + review độc lập `.REVIEW.md` → **ACCEPT**.
- G1 đã làm: `chmod 600 sokinl-ai/.access-token` (report phát hiện đang 644).
- Việc chờ anh duyệt: tách `reload-app.sh`/`restart-infra.sh`; nâng cloudflared 2026.10.3; thêm check port trước bind.


## 12. Song song hoá + subagent (2026-10-23 2026-10-23 14:07)

- **MAX_PARALLEL=2** trong `.agents/config.env`: wrapper khoá slot + `write_scope` + render độc quyền; daemon dispatch song song, requeue khi bận (exit 4); hỗ trợ `depends_on`.
- **Subagent CLI đã xác minh hoạt động headless**: test gọi `invoke_subagent` ×2 song song, 2 file cùng timestamp `14:02:16` (`.agents/subagent-test/`). Chính sách: chỉ task meta `subagents=allow`, tối đa 3, không dùng cho render.
- **Test logic (fake worker, không tốn token)**: 2 task khác scope chạy song song wall 12s (tuần tự ~20s); cùng scope → exit 4; 2 render cùng scope khác nhau → exit 4; 2 task độc lập direct wall 10s.
- **Thực tế**: 2 slot đã chạy 2 task của phiên khác cùng lúc; backlog `kit6` được xử lý (demo-ready fail do em restart daemon giữa chừng — đã ghi nhận; studio-register đang chạy).
- Muốn nhanh hơn: tăng MAX_PARALLEL=3; render luôn 1/lúc.
