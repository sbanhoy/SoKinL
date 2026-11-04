# Task: Telegram nhận file đính kèm → DSH đọc full nội dung

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
approved_at=2026-10-27T09:30+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/**
write_scope=sokinl-house/package.json
write_scope=sokinl-house/package-lock.json
write_scope=sokinl-house/data/inbox/telegram/**
write_scope=sokinl-house/README-TELEGRAM-FILES.md
qc=node --check sokinl-house/server/telegram-files.mjs
qc=node --check sokinl-house/server/telegram.mjs
qc=node --check sokinl-house/server/chat.mjs
qc=node sokinl-house/scripts/test-telegram-files.mjs
qc=bash sokinl-house/scripts/telegram-selftest.sh
-->

## Mục tiêu
Anh Long gửi file qua Telegram cho bot `@DSH_KimMinSo_bot` thì hệ thống tải file về workspace, trích xuất **toàn bộ** văn bản, và đưa vào prompt của DSH một block gọn có đường dẫn tuyệt đối + nội dung đầy đủ (nếu nhỏ) để DSH đọc trọn file rồi trả lời. Hiện tại `server/telegram.mjs` bỏ qua mọi tin không có `message.text`.

## Hiện trạng (đã khảo sát — không cần dò lại)
- `handleInboundMessage()` trong `sokinl-house/server/telegram.mjs` (dòng ~741): `const text = String(message.text||'')...; if (!text) return;` → file bị bỏ.
- `handleChatRequest(text, options)` trong `sokinl-house/server/chat.mjs` đã nhận `options.attachments` và build block qua `uploads.mjs`, nhưng chỉ đọc file trong `RUNTIME_DIR/uploads`, cắt 200KB, chỉ nhận text ext, không có PDF/DOCX/XLSX.
- `RUNTIME_DIR` = `~/Library/Application Support/sokinl-house/data` (NGOÀI workspace) → không dùng làm nơi lưu file cho DSH.
- `SOKINL_DATA_DIR` = `sokinl-house/data` (TRONG workspace) → lưu file ở đây.
- Service chạy launchd `com.sokinl.house` (pid riêng). **Task này KHÔNG restart service, KHÔNG gọi Telegram API thật.**

## Việc phải làm
1. **Module mới `sokinl-house/server/telegram-files.mjs`** (ESM, export rõ ràng):
   - `extractAttachment(message)` → `{file_id,name,mime,size,kind}` cho `document` / `photo` (size lớn nhất) / `audio` / `voice` / `video` / `video_note` / `animation`; `null` nếu không có. Tên: `document.file_name`, còn lại `kind-<uniq>.<ext từ file_path>`.
   - `downloadTelegramFile(fileId, suggestedName, {apiBase, token, maxBytes, timeoutMs})`: `getFile` → tải `apiBase/file/bot<token>/<file_path>` bằng stream, ghi `sokinl-house/data/inbox/telegram/<YYYYMMDD>/<ts>-<safe-name>`, chặn > `TELEGRAM_MAX_FILE_MB` (mặc định 20MB), timeout 90s, trả `{absPath,relPath,name,size,sha256}` + ghi `<absPath>.meta.json`.
   - `extractText(absPath, name)`:
     - text/code (.txt .md .markdown .json .csv .tsv .yaml .yml .xml .html .htm .log .srt .vtt .js .ts .jsx .tsx .py .sh .css .sql .ini .toml .env .gitignore .ndjson) → utf8 **toàn bộ**.
     - `.pdf` → dùng `unpdf` (npm, ưu tiên) hoặc `pdfjs-dist`; join `\n\n--- Trang N ---\n\n`; nếu không cài được thì trả `ok:false, reason`.
     - `.docx .doc .rtf .odt .html` → `textutil -convert txt -stdout`; `.docx` fallback `unzip -p word/document.xml` + strip tag.
     - `.xlsx .xlsm` → `unzip -p xl/sharedStrings.xml` + `xl/worksheets/sheet*.xml` → TSV có tên cột/sheet (không cần định dạng đẹp). `.xls` cũ → `ok:false`.
     - `.pptx` → `ppt/slides/slide*.xml`, lấy text trong `<a:t>`, mỗi slide 1 khối.
     - `.zip` → `unzip -l` (chỉ danh sách tên, KHÔNG giải nén).
     - ảnh/audio/video → `ok:false, reason:'binary'`.
     - Luôn dùng `spawnSync` với mảng args (không shell), timeout 60s, chặn path traversal.
   - `buildFilePromptBlock(meta)` → string tiếng Việt, **≤ 7000 ký tự**:
     - Header `📎 TỆP ANH LONG GỬI QUA TELEGRAM`; tên, size, loại, đường dẫn tuyệt đối bản gốc.
     - Nếu text ≤ 6000 ký tự: chèn **toàn bộ** nội dung, ghi rõ `(NỘI DUNG ĐẦY ĐỦ)`.
     - Nếu dài hơn: ghi `Bản text đầy đủ: <abs>.txt (<n> dòng, <m> ký tự)` + 1500 ký tự xem trước + câu: `Đọc toàn bộ bằng read tool trên file text này trước khi trả lời; không hỏi lại nội dung.`
     - Nếu `ok:false`: ghi lý do + bản gốc để DSH tự xử lý (ảnh: "không OCR").
     - Khi text > 12000 ký tự: ghi sidecar `<absPath>.txt`.
2. **`sokinl-house/server/telegram.mjs` — chỉ thêm nhánh, không đổi hành vi text**:
   - `const text = String(message.text || message.caption || '').trim();` + `const att = extractAttachment(message);` → `if (!text && !att) return;`.
   - Có `att`: gửi ack ngắn `📎 Đã nhận <tên> (<size>) — đang tải và đọc...`, tải + trích xuất, rồi gọi `handleChatRequest(text || 'Anh vừa gửi tệp đính kèm. Hãy đọc toàn bộ nội dung và tóm tắt các điểm chính.', {source:'telegram', channel:'telegram', skipRateLimit:true, sessionId:'tg:'+id, extraContext: block})`.
   - Lỗi tải/quá lớn: nhắn lỗi rõ ràng (kèm giới hạn 20MB của Telegram Bot API), không crash polling.
   - Thêm lệnh `/tep`: liệt kê 5 file mới nhất trong inbox (tên, size, đường dẫn) để debug.
   - Không đổi thứ tự/`return` của các lệnh `/start /status /lichsu /baocao /kenh /suckhoe /viec /site /thitruong /duyet /xem /huy` và nhánh fact-intent.
3. **`sokinl-house/server/chat.mjs`**: nhận `options.extraContext` (string ≤ 8000 ký tự, cắt an toàn), ghép vào prompt ở **cả** mode `dsh` và mode local/agy: `[sanitizedText, attachmentsBlock, extraContext].filter(Boolean).join('\n\n')`. Ghi `file_context: true` vào chat log (không ghi nội dung file vào log).
4. **Test offline `sokinl-house/scripts/test-telegram-files.mjs`** (KHÔNG gọi Telegram thật, không cần token): mock HTTP server (`http.createServer`) cho `getFile` + `/file/bot...`; test:
   - `.md` 1234 ký tự → file tồn tại trong `data/inbox/telegram/**`, block chứa **đủ** nội dung + đường dẫn tuyệt đối.
   - `.pdf` (tạo fixture bằng `cupsfilter` từ text, nếu có) → block chứa text trích xuất; nếu môi trường không có `cupsfilter` thì in `SKIP pdf` và không fail.
   - `.docx` (tạo bằng `textutil -convert docx`) → trích xuất đúng câu marker.
   - `.png` → lưu được, block nói không trích xuất văn bản, vẫn có path.
   - file khai báo 25MB → trả lỗi thân thiện, không tải.
   - `extractAttachment` với `photo[]` chọn size lớn nhất; với `caption` vẫn lấy được.
   - Kết thúc in `PASS <n>/<n>` và exit 0; fail in `FAIL <case>` + exit 1.
5. **`sokinl-house/README-TELEGRAM-FILES.md`**: 25–40 dòng — cách dùng (gửi file trực tiếp cho bot), định dạng hỗ trợ, giới hạn 20MB, nơi lưu file, cách DSH đọc, biến môi trường (`TELEGRAM_MAX_FILE_MB`, `TELEGRAM_INBOX_DIR`), cách test.

## Acceptance (đo được)
- [ ] Gửi `message.document` (.md) qua handler → file nằm trong `sokinl-house/data/inbox/telegram/<ngày>/`, prompt block chứa toàn bộ text + `abs path`.
- [ ] PDF/DOCX/XLSX/PPTX có text trích xuất; ảnh/audio/video vẫn lưu file và báo không có text.
- [ ] Message text thuần: hành vi y nguyên (selftest cũ pass).
- [ ] `node sokinl-house/scripts/test-telegram-files.mjs` in `PASS` và exit 0.
- [ ] `bash sokinl-house/scripts/telegram-selftest.sh` pass toàn bộ.
- [ ] Không restart service, không gọi API Telegram thật, không sửa file ngoài `write_scope`.

## Ràng buộc
- Không in token/chat_id ra log; không ghi nội dung file vào `chat.jsonl`.
- Không `exec()` chuỗi; chỉ `spawnSync` mảng args. Chặn `..`, path tuyệt đối ngoài inbox.
- Giữ code style hiện có (ESM, không thêm framework, comment tiếng Việt ngắn).
- Nếu `npm i unpdf` fail → dùng `pdfjs-dist`; nếu cả 2 fail → PDF trả `ok:false` (không chặn phần còn lại) và ghi rõ trong RESULT.

## Báo cáo cần có
Tóm tắt; file đã ghi/sửa; output `PASS n/n` + selftest; lib PDF đã chọn; rủi ro; việc DSH cần làm sau (restart service + test thật).
