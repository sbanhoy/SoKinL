# Task: P3 R&D — Tích hợp Xuất Bản Vẽ Kỹ Thuật Schematic & Thông Số SKU In 3D vào 3D Showcase

Phòng chủ trì: P3 — Sản phẩm, R&D & Vận hành
Trưởng phòng: Đức Long | Kỹ sư thực hiện: Hoàng Nam, Thảo Vy

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=25
risk=normal
dept=p3
approved_by=lead
approved_at=2026-10-28T12:25:00+07:00
write_scope=sokinl-ai/web/index.html
write_scope=sokinl-ai/web/simple.js
write_scope=sokinl-ai/web/simple.css
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/web/advanced.html
qc=node -c sokinl-ai/app/server.mjs
qc=node -c sokinl-ai/web/simple.js
qc=grep -q 'btn-export-schematic' sokinl-ai/web/index.html
qc=grep -q '/api/schematic/preset' sokinl-ai/app/server.mjs
-->

## 1. Bối cảnh & Mục tiêu
Giao diện 3D Showcase trên Web Studio (`sokinl-ai/web/index.html` và `advanced.html`) hiện đã có 4 mô hình 3D Procedural Three.js ($0 API):
1. `hard-case`: Vali Chống Sốc
2. `tech-gadget`: Thiết Bị IoT
3. `cosmetic-bottle`: Chai Mỹ Phẩm
4. `parametric-crystal`: Khối Tinh Thể

Để biến 3D Showcase thành công cụ phục vụ R&D và sản xuất in 3D thực chiến theo nghiệp vụ Phòng 3 (Sản phẩm & R&D in 3D):
1. Thêm API endpoint `/api/schematic/preset/:presetId` trong `sokinl-ai/app/server.mjs`:
   - Nhận `presetId` (hard-case, tech-gadget, cosmetic-bottle, parametric-crystal).
   - Tự động gọi script `tools/generate-schematic.mjs` với thông số cấu hình của từng preset (Title, Kích thước mm, Specs, Layers, Annotations kỹ thuật).
   - Trả về SVG bản vẽ kỹ thuật Isometric 1080x1920 sắc nét để xem trước hoặc tải về máy.
2. Thêm nút "Tải Bản Vẽ Kỹ Thuật (SVG)" trong thanh công cụ `stage-toolbar` (`sokinl-ai/web/index.html` và `advanced.html`):
   - Nút có icon thước kẻ/bản vẽ `📐 Xuất Blueprint SVG`.
   - Bấm vào sẽ gọi API `/api/schematic/preset/<current-preset>` và tự động tải file SVG về máy (hoặc mở preview modal).
3. Thêm bảng thông số kỹ thuật SKU in 3D (SKU Specs Card) bên cạnh 3D Showcase:
   - Hiển thị theo từng preset:
     * Kích thước in thực tế (ví dụ: Vali: 220 x 160 x 85 mm; IoT: 95 x 65 x 28 mm; Chai: 45 x 45 x 140 mm; Crystal: 80 x 80 x 110 mm).
     * Vật liệu in đề xuất (PETG chịu va đập / PLA nhám / Resin SLA / PLA Silk).
     * Thời gian in ước tính (ví dụ: 6h 45m / 2h 15m / 3h 10m / 4h 00m).
     * Trọng lượng nhựa ước tính & Định mức giá vốn (COGS $0 API).
   - Thay đổi linh hoạt và mượt mà khi người dùng bấm chuyển qua lại giữa các preset chip.
4. Đảm bảo styling chuẩn hệ design token của Web Studio (nền giấy sáng, viền tinh tế, chữ dễ đọc, contrast WCAG AA, không phá vỡ layout hiện có).

## 2. Tiêu chuẩn chấp nhận (Acceptance Criteria)
- [ ] `node -c sokinl-ai/app/server.mjs` chạy không lỗi syntax.
- [ ] `node -c sokinl-ai/web/simple.js` chạy không lỗi syntax.
- [ ] Endpoint `GET /api/schematic/preset/:presetId` hoạt động tốt, trả về Content-Type `image/svg+xml` hoặc JSON download URL.
- [ ] Trên `sokinl-ai/web/index.html` và `advanced.html`, thanh công cụ có nút `btn-export-schematic` kèm thông số SKU in 3D tương ứng.
- [ ] Chuyển preset chip thì bảng thông số SKU tự động cập nhật đúng dữ liệu của preset đó.
- [ ] Không làm gãy chức năng xoay và đổi màu 3D Three.js đang có.
