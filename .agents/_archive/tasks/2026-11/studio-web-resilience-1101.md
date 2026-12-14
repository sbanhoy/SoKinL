# Task: web studio — khôi phục nháp, vị trí hàng đợi, thẻ lỗi, cứu hộ

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=studio-error-journal-1101
subagents=no
approved_at=2026-11-01T10:40+07:00
write_scope=sokinl-ai/web/studio-3d-live.html
write_scope=sokinl-ai/web/app.js
write_scope=sokinl-ai/web/simple.js
qc=grep -c "sokinlDraft" sokinl-ai/web/studio-3d-live.html
qc=grep -c "queue.position\|queue.etaSec" sokinl-ai/web/studio-3d-live.html
qc=grep -c "explain.actions\|rescue.zip" sokinl-ai/web/studio-3d-live.html sokinl-ai/web/app.js
-->

## Mục tiêu
Người dùng thấy: (1) mở lại trang là có lại bản nháp, (2) đang xếp hàng thì biết **đứng thứ mấy, còn bao lâu**,
(3) lỗi thì hiện **câu tiếng Việt + nút bấm**, (4) luôn có nút **tải bản cứu hộ**.
Hợp đồng API: `.agents/state/STUDIO-RESILIENCE-2026-11-01.md` §7. **Không** tự đổi endpoint.

## Việc phải làm (sửa surgical, giữ nguyên style/CSS hiện có)
1. **Nháp form** trong `studio-3d-live.html`: khi người dùng gõ ô mô tả / điền giá / chọn ảnh, lưu
   `localStorage["sokinlDraft:<kit>"] = {prompt, product, style, at}` (debounce 800 ms, chỉ chuỗi — **không** lưu base64 file).
   Mở trang: nếu có nháp < 7 ngày và ô đang rỗng → điền lại + thanh nhỏ "Khôi phục bản nháp lúc HH:MM · Xoá".
   Xoá nháp ngay khi `POST /api/quickstart` trả `ok`.
2. **Xếp hàng**: hàm `poll()` hiện tại (khoảng dòng 2586) — khi `job.queue` có `position`:
   head = `⏳ Đang xếp hàng #${position + 1} · khoảng ${Math.ceil(etaSec/60)} phút`; khi slot được cấp thì quay lại
   "Đang dựng video — Ns". Thêm nhánh `job.state === "interrupted"` → thẻ "Phiên dựng bị ngắt (máy chủ khởi động lại)"
   + nút "Chạy tiếp" gọi `POST /api/projects/:id/run {action:"resume", jobId}`.
3. **Thẻ lỗi**: thay khối `✕ Dựng chưa xong` hiện tại bằng `renderErrorCard(box, job, projectId)`:
   dùng `job.explain` (`title`, `detail`, `actions[]`) nếu có, không thì fallback `job.error` cắt 220 ký tự.
   Map action → nút: `retry_step` → chạy lại bước lỗi (`/run {action:<stepId lỗi>}`), `resume_job` → resume,
   `open_advanced` → link `/advanced.html?project=…`, `rescue_zip` → `location.href='/api/projects/…/rescue.zip'`,
   `export_capcut` → POST `/export-capcut` rồi tải, `wait_queue`/`free_disk` → chỉ hiện chữ hướng dẫn.
   Tối đa 3 nút, nút đầu là nút chính (class `btn primary`).
4. **Luôn có cứu hộ**: ở khối `finishBuild` thêm nút "Tải bản cứu hộ (zip)" khi project có file trong `data/` hoặc `out/`.
5. **Trang chuyên sâu** (`app.js`): toast lỗi hiện tại (`Tác vụ gặp lỗi: …`) → thay bằng thẻ trong drawer log:
   `job.explain.title` + `detail` + nút `resume_job`/`rescue_zip`/`open folder`. Thêm mục "Lịch sử job" (20 dòng,
   `GET /api/projects/:id/jobs`) trong tab hiện có, mỗi dòng có nút "Chạy tiếp" nếu `state` ∈ {failed, interrupted}.
6. **Không phá**: mọi chỗ khác giữ nguyên; không đổi `id`/class CSS đang dùng; không thêm thư viện ngoài.

## Acceptance (đo được)
- [ ] 3 lệnh `qc=` pass (grep đếm ≥ 1 mỗi mẫu).
- [ ] `node --check sokinl-ai/web/app.js` và `node --check sokinl-ai/web/simple.js` sạch.
- [ ] Mở `http://127.0.0.1:4317/` bằng `curl -s | grep -c sokinlDraft` ≥ 1; không lỗi 500 khi tải trang.
- [ ] Không sửa file ngoài `web/`.

## Ràng buộc
- Tiếng Việt có dấu, câu ngắn, không emoji trong nút.
- Không gọi endpoint chưa có trong §7 (nếu thiếu thì ẩn nút đó).
- File lớn: sửa bằng `Edit` theo mốc, không viết lại cả file.

## Báo cáo cần có
Tóm tắt; chỗ đã sửa (dòng); 3 output grep; rủi ro giao diện.
