# Task: House P0A — I/O robust, Telegram không nuốt lỗi, data dir configurable

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=30
risk=normal
approved_by=lead
approved_at=2026-10-26T08:30+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/**
qc=cd sokinl-house && node --check server/runtime-paths.mjs && node --check server/safe-fs.mjs && node --check server/index.mjs && node --check server/telegram.mjs && node --check server/dispatch.mjs && node --check server/chat.mjs && node --check server/history.mjs
qc=node sokinl-house/scripts/test-p0a.mjs
qc=test -f sokinl-house/server/runtime-paths.mjs -a -f sokinl-house/server/safe-fs.mjs -a -f sokinl-house/scripts/test-p0a.mjs
-->

## Mục tiêu
Sửa tầng I/O runtime của SOKINL HOUSE để: (1) toàn bộ dữ liệu runtime đi theo biến môi trường `SOKINL_DATA_DIR` (mặc định vẫn là `sokinl-house/data`), (2) lỗi filesystem tạm thời (EAGAIN/EDEADLK/EBUSY) được retry + ghi log, (3) bot Telegram KHÔNG được nuốt exception im lặng — luôn báo cho chat whitelist và ghi `error.log`.

Bối cảnh: ngày 23/10 `data/chat.jsonl` đọc/ghi lỗi EDEADLK do thư mục nằm trong iCloud sync lỗi; exception trong `handleInboundMessage` bị `startLongPolling` nuốt nên `/duyet` "im lặng". Không được lặp lại.

## Việc phải làm
1. Tạo `server/runtime-paths.mjs`:
   - Export `SOKINL_HOUSE_ROOT`, `DATA_DIR` = `process.env.SOKINL_DATA_DIR` (resolve absolute) nếu có, ngược lại `path.join(SOKINL_HOUSE_ROOT, 'data')`. Export thêm `ERROR_LOG_FILE = path.join(DATA_DIR, 'error.log')`.
   - Hỗ trợ biến `SOKINL_DATA_DIR` dạng tương đối (resolve theo cwd) — đơn giản, không cần phức tạp.
2. Tạo `server/safe-fs.mjs`:
   - `ensureDir(dir)`, `readTextSafe(file, fallback = null)`, `readJsonSafe(file, fallback = null)`, `appendLineSafe(file, line)`, `writeTextSafe(file, content, opts)`.
   - Retry tối đa 5 lần, backoff 50–300ms với errno tạm thời: `EAGAIN`, `EDEADLK` (`errno === 11`), `EBUSY`, `EINTR`, `ETIMEDOUT`.
   - Mọi lỗi cuối cùng phải được ghi vào `error.log` kèm timestamp + context; `readTextSafe/readJsonSafe` trả fallback thay vì throw; `appendLineSafe/writeTextSafe` ném lỗi đã mô tả (`Error` kèm `code`) sau khi log — caller quyết định.
   - `logError(err, context)`: append vào `error.log` (tự tạo DATA_DIR), best-effort không throw; rotate nếu file > 2MB (rename `.1`).
3. Sửa 5 module dùng chung `runtime-paths.mjs` thay vì tự tính `path.join(SOKINL_HOUSE_ROOT, 'data')`:
   - `server/index.mjs`, `server/telegram.mjs`, `server/dispatch.mjs`, `server/chat.mjs`, `server/history.mjs`.
   - Giữ nguyên toàn bộ đường dẫn con (`tasks`, `inbox`, `jobs`, `chat.jsonl`, `history.jsonl`, `telegram-offset.json`).
4. `server/history.mjs`: dùng `safe-fs` cho đọc/append/update; nếu append thất bại sau retry thì ném `Error` có `code` (theo mục 2) — không nuốt.
5. `server/chat.mjs`: `logChatMessage` dùng `appendLineSafe`; nếu lỗi thì `logError` + `console.error('[CHAT LOG ERROR]', ...)` (giữ log cũ) nhưng KHÔNG throw để chat vẫn trả lời được; `getChatHistory` dùng `readTextSafe`.
6. `server/telegram.mjs`:
   - `loadOffset/saveOffset` dùng safe-fs.
   - Tách hàm `processUpdateSafely(update, deps)` (export để test được) nhận `{ handleInbound, sendMessage }`; mọi exception từ `handleInbound` phải: `logError`, `console.error`, gọi `sendMessage` báo ngắn gọn `❌ Lỗi xử lý tin nhắn: <message ngắn> — đã ghi log. Anh thử lại giúp em.` (bọc try/catch khi gửi báo lỗi), và không throw ra ngoài.
   - `startLongPolling`: gọi `processUpdateSafely`; chỉ `saveOffset` SAU khi xử lý update (kể cả khi update lỗi đã được báo); log lỗi poll bằng `logError` + `console.error` (hiện đang im lặng).
   - `handleInboundMessage` giữ nguyên luồng nghiệp vụ hiện tại; chỉ đảm bảo nó được gọi qua wrapper an toàn.
7. `server/index.mjs`: thêm `process.on('uncaughtException')` và `process.on('unhandledRejection')` → `logError` + `console.error`, không `process.exit`; đảm bảo thư mục DATA_DIR/TASKS_DIR/INBOX_DIR tạo bằng safe-fs helper.
8. Viết `scripts/test-p0a.mjs` (Node ESM, không cần thư viện ngoài):
   - Tạo temp dir (`fs.mkdtempSync`), set `process.env.SOKINL_DATA_DIR = temp` TRƯỚC khi dynamic import `../server/runtime-paths.mjs`; assert `DATA_DIR === path.resolve(temp)`.
   - Import `../server/history.mjs` → append 1 entry → assert file `history.jsonl` nằm trong temp, không nằm trong `sokinl-house/data`.
   - Import `../server/runtime-paths.mjs` + `../server/safe-fs.mjs` → gọi `appendLineSafe`/`readJsonSafe` trên temp; assert đọc đúng.
   - Test retry: tạo file, `fs.chmodSync(file, 0o000)`, gọi `readTextSafe` → trả null/fallback, và `error.log` có dòng lỗi (sau khi test `chmod 0o600` lại để dọn).
   - Test `processUpdateSafely` với `handleInbound: async () => { throw new Error('boom-test'); }` và `sendMessage` giả lập ghi lại message → assert hàm không throw, sendMessage được gọi với text chứa "Lỗi xử lý".
   - In `TEST-P0A PASS` khi xong; exit code 0. Không ghi vào `sokinl-house/data` thật.
9. Không sửa frontend (`src/`, `dist/`) trong task này.

## Ràng buộc
- Chỉ ghi trong `write_scope`; không đụng `.agents/**`, `src/**`, `dist/**`, README.
- Không thêm dependency ngoài; không gọi mạng; không restart service (DSH sẽ restart sau khi verify).
- Node ESM, Node 26; giữ phong cách code hiện có (2-space, tiếng Việt trong message user-facing).
- Không đổi shape API hiện tại (`/api/chat`, `/api/dispatch`, `/api/state`, SSE) ngoài việc dùng safe-fs bên trong.

## Acceptance (đo được)
- [ ] `server/runtime-paths.mjs`, `server/safe-fs.mjs`, `scripts/test-p0a.mjs` tồn tại.
- [ ] Tất cả `qc=` pass; `node sokinl-house/scripts/test-p0a.mjs` in `TEST-P0A PASS`.
- [ ] Không file nào ngoài write_scope bị sửa.
- [ ] `server.log`/`error.log` không còn đường code im lặng: mọi catch trong inbound đều log.

## Báo cáo cần có
Tóm tắt; files_written; qc (lệnh + kết quả); rủi ro; next.
