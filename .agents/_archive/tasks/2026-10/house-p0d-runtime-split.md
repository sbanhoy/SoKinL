# Task: House P0D — Tách RUNTIME_DIR (local) khỏi DATA_DIR (task/job trong workspace)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
approved_by=lead
approved_at=2026-10-26T09:05+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/**
qc=cd sokinl-house && node --check server/runtime-paths.mjs && node --check server/chat.mjs && node --check server/history.mjs && node --check server/telegram.mjs && node --check server/dispatch.mjs && node --check server/index.mjs
qc=node sokinl-house/scripts/test-p0d.mjs
-->

## Bối cảnh (quan trọng)
P0A đã thêm `SOKINL_DATA_DIR` cho TOÀN BỘ data. Nhưng `gem-task` của cầu `.agents/` **chỉ chấp nhận task file nằm trong workspace** (`pwd -P` phải bắt đầu bằng `$ROOT`), và worker chỉ được `--add-dir $ROOT`. Vì vậy khi trỏ `SOKINL_DATA_DIR` ra `~/Library/Application Support/...`, `dispatchTask` spawn `gem-task` với path `../Library/...` → wrapper chết ngay ("task phải nằm trong workspace"), dispatch vẫn trả "running" → **im lặng lặp lại**.

Giải pháp: tách 2 thư mục:
- `DATA_DIR` (task-facing, phải trong workspace): `sokinl-house/data` chứa `tasks/`, `inbox/`, `jobs/` — worker/gem-task đọc spec và ghi JOB.md tại đây (như cũ).
- `RUNTIME_DIR` (local, ngoài iCloud): chứa `chat.jsonl`, `history.jsonl`, `telegram-offset.json`, `chat-sessions.json`, `error.log` — các file gây lỗi EDEADLK trước đây.

## Việc phải làm
1. `server/runtime-paths.mjs`:
   - Giữ `DATA_DIR` hiện tại (env `SOKINL_DATA_DIR`, default `sokinl-house/data`).
   - Thêm `RUNTIME_DIR` = env `SOKINL_RUNTIME_DIR` (resolve absolute, hỗ trợ path tương đối theo cwd) nếu có, ngược lại = `DATA_DIR`.
   - `ERROR_LOG_FILE` chuyển sang `RUNTIME_DIR/error.log`.
2. `server/chat.mjs`: `CHAT_LOG_FILE`, session store `chat-sessions.json` → `RUNTIME_DIR`.
3. `server/history.mjs`: `HISTORY_FILE` → `RUNTIME_DIR`.
4. `server/telegram.mjs`: `OFFSET_FILE` → `RUNTIME_DIR`; `TASKS_DIR`/`INBOX_DIR` vẫn `DATA_DIR`; giữ nguyên logic.
5. `server/index.mjs`: tạo `DATA_DIR/tasks`, `DATA_DIR/inbox`, `RUNTIME_DIR` lúc boot (safe-fs ensureDir). Log khởi động ghi rõ 2 path.
6. `server/dispatch.mjs`:
   - Trước khi spawn gem-task: `const rel = path.relative(WORKSPACE_ROOT, taskFilePath);` nếu `rel.startsWith('..')` hoặc `path.isAbsolute(rel)` → trả `{status:500, error:'DATA_DIR ngoài workspace — gem-task chỉ nhận task trong workspace. Đặt SOKINL_DATA_DIR trong workspace (tasks/jobs), chỉ RUNTIME_DIR ra ngoài.'}` + `logError`.
   - Nếu spawn OK: giữ nguyên; thêm `setTimeout(5000)` kiểm tra `.agents/queue/.running/<taskId>.md` hoặc `.agents/runs/<taskId>__*` có xuất hiện không; nếu không → `logError(new Error('gem-task không khởi động'), {task_id, cmd, rel})`. Không được throw.
7. `scripts/test-p0d.mjs` (Node ESM, temp dirs):
   - Temp A (giả lập workspace data) cho `SOKINL_DATA_DIR`, temp B cho `SOKINL_RUNTIME_DIR`; xoá env `HOUSE_*`/`AGY_BIN` nếu cần.
   - Dynamic import `../server/runtime-paths.mjs` → assert `DATA_DIR===A`, `RUNTIME_DIR===B`, `ERROR_LOG_FILE` trong B.
   - Import `history.mjs` append → file `history.jsonl` trong B, KHÔNG có trong A.
   - Import `chat.mjs` gọi `logChatMessage` (export sẵn) → `chat.jsonl` trong B.
   - Import `dispatch.mjs` `createDraft('test')` → file trong `A/tasks/`; gọi `dispatchTask` task đó → phải trả status 500 với error chứa "ngoài workspace" (vì A ngoài workspace) — đây là guard mới.
   - In `TEST-P0D PASS`, exit 0; dọn temp.
8. Không sửa frontend, dist, hay plist.

## Ràng buộc
- Không ghi vào `sokinl-house/data` thật; test dùng temp.
- Không thêm dependency; không đổi shape API (thêm field/log được).
- `gem-task` phải nhận task path dạng `sokinl-house/data/tasks/<id>.md` (tương đối từ workspace) như trước P0A.

## Acceptance (đo được)
- [ ] Tách đúng: history/chat/offset/sessions/error.log → RUNTIME_DIR; tasks/inbox/jobs → DATA_DIR.
- [ ] `dispatchTask` với task ngoài workspace trả lỗi rõ ràng (không spawn mù).
- [ ] `node sokinl-house/scripts/test-p0d.mjs` in `TEST-P0D PASS`.
- [ ] Không file ngoài scope.
