# Task: P18 — token-log.mjs ghi số token mỗi run vào token-usage.csv

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("Làm tiếp" — gắn ghi token vào run-task, 24/11/2026)
approved_at=2026-11-24T21:40+07:00
resource=light
subagents=no
write_scope=tools/night/token-log.mjs
write_scope=.agents/state/token-usage.csv
write_scope=.agents/runs/p18-token-log/**
qc=bash tools/night/checks/check-token-log.sh
qc=node --check tools/night/token-log.mjs
qc=node tools/night/token-log.mjs .agents/runs/p13-ledger-sync
qc=grep -E '^[^,]*,p13-ledger-sync,' .agents/state/token-usage.csv | grep -qF ',56f5fa02-e204-4865-bf93-dfb4eaa54567,57936,21241,0,1755648,1834825,160,'
-->

## Bối cảnh
Sổ `.agents/state/token-usage.csv` chết từ 09/11 (lỗi P18). Khảo sát `.agents/reports/p18-token-source.md` đã tìm ra nguồn: mỗi phiên DSH có một file `~/.dsh/storages/session_projcache/sessions/session-<uuid>.json`, trong đó `.record.identity.cwd`, `.record.identity.createdAt` (epoch ms) và `.record.rows.tokenUsage.val.totals` = `{uncachedInputTokens, outputTokens, cacheReadTokens, cacheWriteTokens}`. Lưu ý: run đi qua `~/claude-bridge/run-task.sh` (không phải night-run). Quản lý sẽ gắn tool này vào cuối run-task.sh (không thuộc task này).

## LUẬT LÀM VIỆC
- KHÔNG sửa `tools/night/checks/check-token-log.sh` — chỉ chạy, đọc dòng `FAIL`.
- Node thuần ESM, không cài package. Viết gọn (< 150 dòng).
- Chỉ đọc đúng 3 khoá trên trong file projcache; không in nội dung khác của file đó; không mở `err.txt`/`prompt.txt`.
- Trước khi ghi lần đầu vào sổ thật, chép `.agents/state/token-usage.csv` sang `.agents/runs/p18-token-log/token-usage.bak.csv`.

## Việc phải làm
Viết `tools/night/token-log.mjs`, CLI: `node tools/night/token-log.mjs <runDir> [--sessions <dir>] [--out <csv>] [--cwd <path>]`.
- Mặc định: `--sessions ~/.dsh/storages/session_projcache/sessions`, `--out .agents/state/token-usage.csv`, `--cwd` = thư mục làm việc hiện tại.
- Không có `<runDir>` → in cách dùng, exit 2. `<runDir>/exit` chưa có → in 1 dòng, không ghi, exit 3.
- `run_id` = tên thư mục run. Sổ đã có dòng mang `run_id` này → không ghi gì, exit 0 (chạy lại không nhân dòng).
- Tìm phiên: file trong `--sessions` có `identity.cwd === --cwd` và `identity.createdAt` trong khoảng [started×1000 − 1000, finished×1000 + 2000]. Nhiều file khớp → chọn createdAt gần started×1000 nhất. File đọc lỗi thì bỏ qua.
- Ghi THÊM một dòng (append; sổ chưa có thì tạo kèm header) đúng các cột:
  `timestamp,run_id,task,status,model,conversation_id,input_tokens,output_tokens,thinking_tokens,cache_read_tokens,total_tokens,duration_seconds,num_turns,exit_code`
  - `timestamp` = giờ máy của `finished` dạng `YYYY-MM-DD HH:MM:SS`; `task` = `.agents/tasks/<run_id>.md`; `status` = `RESULT.json.status`, không có → `missing`; `model` để trống; `num_turns` để trống.
  - Có phiên khớp: `conversation_id` = uuid (bỏ tiền tố `session-` và đuôi `.json`), `input_tokens` = uncachedInputTokens, `output_tokens`, `thinking_tokens` = 0, `cache_read_tokens`, `total_tokens` = tổng ba số đó.
  - Không có phiên khớp: `conversation_id` và 5 cột token để TRỐNG (không bịa số 0).
  - `duration_seconds` = finished − started; `exit_code` = nội dung file `exit`.
- In 1 dòng: `token-log: <run_id> <total hoặc "không thấy phiên">`; exit 0.
- Chạy đủ các `qc=`. Fail thì sửa tối đa 2 vòng.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `~/claude-bridge/**`, không sửa cấu hình DSH, không commit.

## Acceptance (đo được)
- [ ] `check-token-log.sh` → `KẾT LUẬN: PASS 13/13`
- [ ] Sổ thật có dòng p13-ledger-sync với đúng số 57936 / 21241 / 1755648 / 1834825
- [ ] RESULT.md có mục `Lệch spec`; RESULT.json đúng hợp đồng: `{"status":..., "files":[...], "qc":[{"cmd":..., "status":"PASS|FAIL"}], "lech_spec":[]}`
