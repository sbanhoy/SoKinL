# Task: Hiện tiến trình job trên thẻ việc (Task 8)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-02T23:40+07:00
write_scope=sokinl-house/server/tasks-api.mjs
write_scope=sokinl-house/src/viec/ViecPage.jsx
write_scope=sokinl-house/src/viec/api.js
write_scope=sokinl-house/src/viec/viec.css
write_scope=sokinl-house/test/task-job-api.test.mjs
qc=cd sokinl-house && node --test test/
qc=cd sokinl-house && node --check server/tasks-api.mjs
-->

## Mục tiêu

Khi một thẻ việc được giao cho AI và chạy nền, người dùng phải thấy được nó đang ở đâu: trạng thái, log của worker, và kết quả `RESULT.md`. Hiện log chỉ nằm trên đĩa.

## Input

- `sokinl-house/server/jobs.mjs`: `jobDir(taskId)` cho đường dẫn `data/jobs/<taskId>/worker.log` và `RESULT.md`.
- `sokinl-house/server/tasks-api.mjs`: nơi thêm route; giữ nguyên mọi route cũ.
- `sokinl-house/src/viec/api.js`: lớp gọi API của giao diện.
- `sokinl-house/src/viec/ViecPage.jsx`: trang bảng việc (có sheet chi tiết thẻ).

## Việc phải làm

1. **API mới `GET /api/tasks/:id/job`** trong `tasks-api.mjs`, trả:
   ```json
   {"taskId":"...","state":"none|running|review|blocked|done","logTail":"...","result":"...","logPath":"sokinl-house/data/jobs/<id>/worker.log"}
   ```
   - `state` lấy từ `tasks.status`; nếu `doing` thì `running`.
   - `logTail`: 40 dòng cuối của `worker.log`, cắt tối đa 8000 ký tự; không có file thì chuỗi rỗng.
   - `result`: nội dung `RESULT.md` cắt tối đa 4000 ký tự; không có thì `null`.
   - Task không tồn tại: 404 như các route khác. Đường dẫn phải nằm trong `data/jobs`, chặn `..` (dùng `path.basename` hoặc kiểm tra tiền tố).
   - Không đọc file ngoài `data/jobs/<id>/`.

2. **`src/viec/api.js`**: thêm `fetchTaskJob(id)` gọi route trên, trả object hoặc `null` khi lỗi.

3. **`src/viec/ViecPage.jsx`**: trong sheet chi tiết thẻ, thêm khối "Tiến trình" ngay dưới phần ghi chú:
   - Nếu `state === 'none'`: một dòng "Chưa có job chạy".
   - Nếu khác: một dòng trạng thái tiếng Việt (`running` = "Đang chạy", `review` = "Chờ anh duyệt", `blocked` = "Bị chặn", `done` = "Xong"), một nút "Tải lại", và `<pre>` hiển thị `logTail` (cuộn được, cao tối đa 240px). Có `result` thì hiện thêm khối "Kết quả" với `<pre>`.
   - Chỉ tải khi sheet mở và thẻ có `assignee` bắt đầu bằng `ai:`; không tự động poll, chỉ tải khi mở và khi bấm "Tải lại".

4. **`src/viec/viec.css`**: style cho khối trên, theo biến màu sẵn có của file, không thêm màu mới ngoài bảng màu hiện tại, không dùng `!important`.

5. **Test `test/task-job-api.test.mjs`** (node:test, gọi hàm route với `req`/`res` giả hoặc gọi trực tiếp hàm handler đã tách): task không tồn tại → 404; có `worker.log` → `logTail` chứa nội dung; id chứa `../` → 404.

## Acceptance (đo được)

- [ ] `cd sokinl-house && node --test test/` pass toàn bộ (hiện 89 test)
- [ ] `node --check server/tasks-api.mjs` sạch
- [ ] `bash tools/impeccable-agent.sh check sokinl-house/src/viec/ViecPage.jsx` không FAIL ở mức a11y/cỡ chữ (nếu công cụ không chạy được thì ghi lý do vào báo cáo)
- [ ] Không đổi route cũ, không đổi schema DB
- [ ] Không sửa file ngoài `write_scope`

## Ràng buộc

- Không thêm dependency.
- Tiếng Việt đúng dấu.
- Không render HTML từ log (chỉ text, tránh XSS).
