# Task: Web chat — đính kèm file (upload + AI đọc + UI)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-26T14:45+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/src/**
write_scope=sokinl-house/dist/**
write_scope=sokinl-house/scripts/test-chat-upload.mjs
qc=node --check sokinl-house/server/index.mjs
qc=node --check sokinl-house/server/chat.mjs
qc=cd sokinl-house && node scripts/test-chat-upload.mjs
qc=cd sokinl-house && node scripts/test-telegram-full.mjs
qc=cd sokinl-house && node scripts/test-root-v3.mjs
-->

## Mục tiêu
Chat Control Tower (web V3.3) đính kèm được file: UI chọn file → upload → gửi kèm tin nhắn → AI Giám đốc đọc nội dung file text và trả lời dựa trên file; lịch sử chat hiển thị lại tên file. Không cần npm dependency mới.

## Input
- Server: `sokinl-house/server/index.mjs` (route `POST /api/chat` ~dòng 437; auth middleware ~dòng 367), `sokinl-house/server/chat.mjs` (`handleChatRequest`, `logChatMessage`, `getChatHistory`), `sokinl-house/server/runtime-paths.mjs` (`resolveRuntimeDir()`).
- Runtime dir: `~/Library/Application Support/sokinl-house/data` — file upload phải lưu ở đây (KHÔNG lưu trong repo).
- UI: `sokinl-house/src/v3-entry.jsx`, `sokinl-house/src/components/` (Control Tower V3.3); build: `cd sokinl-house && npm run build` (vite, outDir dist, 2 input index.html + v3.html).
- Server chạy qua launchd `com.sokinl.house`, port 7787. Restart: `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`.
- Test mẫu: `sokinl-house/scripts/test-telegram-full.mjs` (offline mock, in `TEST-... PASS`).

## Việc phải làm
1. **POST /api/chat/upload** (sau auth middleware, dùng session cookie như các API khác): đọc raw body (stream, ≤5MB, vượt → 413), tên file lấy từ header `x-filename` (URL-encoded), lưu vào `<RUNTIME_DIR>/uploads/<YYYYMMDD>/<ts>-<safe-name>`, trả JSON `{ok:true, file:{id,name,size,ext}}`. Chặn tên rỗng/path traversal (`../`, `/`).
2. **GET /api/uploads/:id**: trả lại file đã upload (chỉ trong thư mục uploads; chặn traversal).
3. **POST /api/chat** nhận thêm `attachments: [{id,name}]` (tối đa 3): 
   - file text-like (`.txt .md .json .csv .js .py .html .srt .log .yml .yaml`) đọc ≤200KB và chèn block `FILE ĐÍNH KÈM: <tên>` + nội dung vào prompt ngữ cảnh của `handleChatRequest`;
   - file khác (ảnh/pdf/zip): chỉ ghi tên + `(chưa đọc nội dung)`;
   - `logChatMessage` lưu `attachments` metadata; `getChatHistory` trả lại để UI render.
4. **UI V3** (`src/`): nút 📎 + `<input type="file" multiple>` (ẩn), chip tên file có nút xoá, upload trước khi gửi, gửi `attachments` kèm text, hiển thị attachment trong lịch sử chat; mobile không vỡ layout; báo lỗi rõ khi file >5MB.
5. **Test mới `scripts/test-chat-upload.mjs`** (offline, tự dọn file tạm, in `TEST-CHAT-UPLOAD PASS`): (a) sanitize tên `../../etc/passwd`; (b) lưu file + trả id; (c) chặn >5MB; (d) `handleChatRequest` với attachments → prompt/ngữ cảnh có nội dung file (mock/capture provider); (e) `getChatHistory` trả attachments.
6. **Build + restart**: `npm run build` phải thành công; restart service; `node scripts/test-root-v3.mjs` pass.

## Acceptance (đo được)
- [ ] `node --check` 2 file server pass; không lỗi cú pháp.
- [ ] `node scripts/test-chat-upload.mjs` in `TEST-CHAT-UPLOAD PASS`.
- [ ] `node scripts/test-telegram-full.mjs` vẫn in `TEST-TELEGRAM-FULL PASS` (không regression).
- [ ] `node scripts/test-root-v3.mjs` pass sau restart.
- [ ] `grep -q 'type="file"' sokinl-house/dist/assets/*.js` → có UI đính kèm trong bản build.
- [ ] Upload thật được kiểm trong test (tạo file, upload qua hàm/route, file tồn tại trong `<RUNTIME_DIR>/uploads/`, GET /api/uploads/:id trả đúng bytes).
- [ ] Không sửa file ngoài `write_scope`; không thêm npm dependency.

## Ràng buộc
- Node builtin only (`node:fs`, `node:path`, `node:crypto`, stream). Không thêm dependency.
- Giữ nguyên auth, shape response cũ của `/api/chat` (chỉ thêm field optional) và không đổi format báo cáo Telegram.
- Không sửa V2 (`dist/index.html`), không đổi `v3.html` ngoài phần cần thiết (title mới `SOKINL HOUSE V3.3 — Control Tower` phải giữ nguyên).
- Tiếng Việt đúng dấu trong UI; console/error bằng tiếng Việt rõ ràng.
- Nếu build fail: dừng, báo lỗi cụ thể, KHÔNG bỏ qua bước build.
- File upload lưu ngoài repo; không commit dữ liệu test.

## Gợi ý kỹ thuật
- `parseBody` hiện có giới hạn body JSON; upload dùng route riêng theo stream để khỏi sửa `parseBody`.
- UI poll lịch sử sẵn có: chỉ cần render thêm chip attachment.
- Test dùng `mockSentMessages`/provider giả giống `test-telegram-full.mjs`; có thể gọi thẳng `handleChatRequest` thay vì HTTP.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả thật); rủi ro; việc tiếp theo.
