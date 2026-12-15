# Task: Tinh giản và làm đẹp giao diện Bản chuyên sâu (advanced.html)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=30
risk=normal
approved_by=luongthanhvanlong
approved_at=2026-10-27T17:25:00+07:00
write_scope=sokinl-ai/web/advanced.html
write_scope=sokinl-ai/web/app.js
write_scope=sokinl-ai/web/style.css
qc=node -c sokinl-ai/web/app.js
qc=test -f sokinl-ai/web/advanced.html
qc=grep -q 'log-drawer' sokinl-ai/web/advanced.html
qc=grep -q 'project-list' sokinl-ai/web/advanced.html
qc=grep -q 'tab-body' sokinl-ai/web/app.js
-->

## Mục tiêu
Tái cấu trúc UI/UX trang `sokinl-ai/web/advanced.html` (kèm `app.js` và `style.css`) để giảm tải sự rối mắt, phân cấp thị giác rõ ràng, hiện đại và thanh thoát, trong khi **giữ nguyên 100% tính năng kỹ thuật nâng cao** (quản lý 8 kit, pipeline runner, log SSE, review gates A/B/C, AI reviewer, edit validate script/storyboard, preflight, route modal, wizard).

## Input
- `sokinl-ai/web/advanced.html`
- `sokinl-ai/web/app.js`
- `sokinl-ai/web/style.css`
- Backup đã tạo tại: `sokinl-ai/backup/web-pre-declutter-*.tgz`

## Việc phải làm

1. **Gom gọn Tab (từ 7 tab phân mảnh thành 4 nhóm tab mạch lạc):**
   - Tab 1: `pipeline` ("Dây chuyền & Tiến trình") — hiển thị video player, thanh tiến độ tổng thể, các bước pipeline, nút chạy từng bước hoặc chạy trọn gói.
   - Tab 2: `edit` ("Kịch bản & Phân cảnh") — hiển thị danh sách phân cảnh trực quan (scenes) kèm nút/chế độ chuyển sang "Chỉnh sửa kịch bản JSON / Form" (có validation realtime, backup khi lưu). Với kit không có script edit (explainer, product-promo), hiển thị danh sách cảnh/thông tin sản phẩm.
   - Tab 3: `gates` ("Kiểm duyệt & Bàn giao") — hiển thị 3 cổng Gate A, B, C và danh sách tệp xuất `out/` bàn giao.
   - Tab 4: `inputs` ("Nguồn liệu & Ghi chú") — kéo thả ảnh/clip, tệp raw, chụp màn hình tech-brief, và các ghi chú kỹ thuật.

2. **Tinh giản khu vực Thông tin & Nút hành động dự án (Detail Header & Actions):**
   - Phân cấp rõ 1 nút Primary CTA thông minh theo trạng thái dự án (ví dụ: chưa build -> "Dựng bản nháp", đã có build -> "Soát duyệt Gates", đã duyệt đạt -> "Xuất video MP4").
   - Các nút khác (Mở thư mục, Quét lại, Bản nháp mẫu) gom thành nút phụ (secondary/ghost) thanh lịch, không dàn hàng ngang gây nhiễu thị giác.
   - Bảng thông số (stats) thiết kế tinh tế dạng compact tag list hoặc thanh ngang thanh thoát, không chiếm quá nhiều diện tích.

3. **Gọn gàng hoá Tab Kiểm duyệt (Gates A/B/C):**
   - Thẻ Gate A, Gate B, Gate C hiển thị rõ trạng thái: ĐẠT (xanh), CẦN DUYỆT (cam), CHƯA DUYỆT.
   - Ẩn/thu gọn form ký duyệt (tên người duyệt, kind, ghi chú) vào khu vực accordion hoặc chỉ mở khi bấm nút "Ký duyệt", tránh việc các ô input trắng trơn phơi bày bừa bộn.
   - Khung log `gate-status-out` đặt trong phần thu gọn "Chi tiết lệnh" (toggle collapsible).

4. **Sidebar danh sách dự án:**
   - Thêm ô tìm kiếm nhanh (Search input) để lọc project theo tên hoặc id/kit.
   - Card dự án hiển thị gọn, badge màu sắc hài hòa, không lòe loẹt.

5. **Giữ nguyên 100% logic và API tương thích:**
   - Tất cả endpoint `/api/projects/...`, `/api/jobs/...`, `/api/route`, `/api/kits`, `/api/preflight` hoạt động nguyên vẹn.
   - EventSource SSE log drawer, cancel job, toast thông báo, modal wizard, route modal giữ nguyên toàn bộ id và chức năng.

## Acceptance
- [ ] `node -c sokinl-ai/web/app.js` không có lỗi cú pháp.
- [ ] Mọi element cốt lõi (`#app`, `#sidebar`, `#project-list`, `#content`, `#log-drawer`, `#modal`, `#toast`) giữ nguyên ID trong `advanced.html`.
- [ ] Không có lỗi runtime trên console; các chức năng chạy step, duyệt gate, sửa script, mở modal hoạt động bình thường.
- [ ] QC kiểm tra pass 100%.

## Ràng buộc
- Chỉ chỉnh sửa trong `write_scope`: `sokinl-ai/web/advanced.html`, `sokinl-ai/web/app.js`, `sokinl-ai/web/style.css`.
- Không đụng chạm các file bên ngoài `sokinl-ai/web/`.
- Giữ phong cách thiết kế tinh tế: giấy–mực, đường viền mềm, typography rõ ràng, không hiệu ứng rác neon/glow/gradient chói lóa.
