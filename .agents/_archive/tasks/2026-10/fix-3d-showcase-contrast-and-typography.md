# Task: Sửa màu chữ, phông nền và độ tương phản cho 3D Showcase (Web Studio)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=20
risk=normal
approved_by=lead
approved_at=2026-10-28T11:15:00+07:00
write_scope=sokinl-ai/web/simple.css
write_scope=sokinl-ai/web/style.css
write_scope=sokinl-ai/web/index.html
write_scope=sokinl-ai/web/advanced.html
qc=test -f sokinl-ai/web/simple.css
qc=test -f sokinl-ai/web/style.css
qc=grep -q 'showcase-3d' sokinl-ai/web/simple.css
qc=grep -q 'showcase-3d-adv-layout' sokinl-ai/web/style.css
-->

## Mục tiêu
Khắc phục triệt để vấn đề "màu chữ, phông nền không hợp lý làm text đọc không rõ" trong phần 3D Showcase trên giao diện web (`sokinl-ai/web/simple.css` cho `index.html` và `sokinl-ai/web/style.css` cho `advanced.html`). Đảm bảo độ tương phản cao (contrast ratio >= 4.5:1 chuẩn WCAG AA), chữ sắc nét, dễ đọc, hòa hợp hoàn hảo với hệ thống design token giấy & mực (editorial paper & ink) của SoKinL Studio.

## Vấn đề hiện tại cần sửa
1. **Lỗi chữ tối trên nền tối (Unreadable text)**:
   - Trong `simple.css`: Các thẻ `.preset-chip`, `.stage-btn`, `.tech-card`, `.showcase-cta-box` đang dùng nền tối (`rgba(16, 24, 29, 0.7)`, `rgba(14, 21, 26, 0.6)`) nhưng lại dùng màu chữ tối của theme giấy (`var(--ink-soft)` = `#3d382e`, `var(--muted)` = `#776e5e`). Kết quả là chữ nâu/xám đậm chìm nghỉm trên nền đen, người dùng không thể đọc được.
   - Thẻ `.tech-card-desc` và đoạn văn `.showcase-cta-box p` gần như vô hình.
   - Các nút chip và nút toolbar chữ xỉn màu, không nhìn rõ nhãn nút.
2. **Lệch tông với toàn trang (Design dissonance)**:
   - Toàn bộ trang `studio.kimminso.com` mang phong cách editorial tao nhã: nền giấy ấm (`var(--paper)` = `#f3efe6`, `var(--surface)` = `#fbf8f1`), chữ mực sắc nét (`var(--ink)` = `#16150f`). Việc chèn các mảng đen đục ngầu làm hỏng bố cục thị giác.

## Việc phải làm

### 1. Đồng bộ `simple.css` (Giao diện Trang chủ `index.html`)
- **Preset Chips (`.preset-chip`)**:
  - Trạng thái bình thường: Nền sáng tao nhã `background: var(--surface)` (`#fbf8f1`), viền `1px solid var(--rule)` (`#d8cebb`), chữ rõ nét `color: var(--ink)` (`#16150f`), font-weight 600.
  - Badge trên chip (`.chip-badge`): `background: var(--paper-2)`, viền nhẹ, chữ `var(--ink-soft)`.
  - Trạng thái Active (`.preset-chip.active`): Nền xanh đậm phong cách `background: var(--accent)` (`#1f4a3d`), viền `var(--accent)`, chữ sáng `color: #ffffff`. Badge bên trong đổi sang `background: rgba(255,255,255,0.2); color: #fff`.
  - Hover: Viền sáng `var(--accent)`, chữ `var(--accent)`.
- **Thanh công cụ sân khấu 3D (`.stage-toolbar`)**:
  - Nền toolbar: `background: var(--surface-2)` (`#f6f1e7`), viền `1px solid var(--rule)`.
  - Nút bấm (`.stage-btn`): `background: var(--surface)`, viền `1px solid var(--rule)`, chữ đậm rõ `color: var(--ink)` (`#16150f`).
  - Nút Active (`.stage-btn.active`): `background: var(--accent-2)` (`#2f6b58`), viền `var(--accent-2)`, chữ `color: #ffffff`.
  - Nhãn bảng màu (`.palette-label`): `color: var(--ink)` (`#16150f`), font-weight 600.
- **Khung sân khấu 3D (`.stage-wrapper`)**:
  - Giữ nền tối sâu cho khung 3D canvas (`#0b1115` hoặc gradient tinh tế `#101920` đến `#080d10`) để vật thể 3D nổi bật.
  - Viền khung: `1px solid var(--rule-strong)` (`#b8ab93`), bo góc `12px`.
  - Badge góc trên sân khấu (`.stage-overlay-badge`): Nền tối `rgba(8, 13, 16, 0.9)`, viền `1px solid #52d6a4`, chữ `#52d6a4` phát sáng nhẹ, cực kỳ sắc nét.
- **Thẻ thông tin kỹ thuật (`.tech-card`)**:
  - Nền: `background: var(--surface)` (`#fbf8f1`), viền `1px solid var(--rule)` (`#d8cebb`).
  - Tiêu đề (`.tech-card-title`): `color: var(--ink)` (`#16150f`), font-weight 700, kích thước 15px.
  - Nội dung (`.tech-card-desc`): `color: var(--ink-soft)` (`#3d382e`), kích thước 13px, line-height 1.6, độ tương phản tuyệt đối trên nền sáng, cực kỳ dễ đọc.
  - Hover: Viền chuyển sang `var(--rule-strong)`, đổ bóng nhẹ `box-shadow: 0 4px 12px rgba(0,0,0,0.05)`.
- **Hộp hành động (`.showcase-cta-box`)**:
  - Nền: `background: var(--surface-2)` (`#f6f1e7`), viền `1px solid var(--rule-strong)` (`#b8ab93`).
  - Kicker (`.cta-kicker`): `color: var(--accent)` (`#1f4a3d`), font-weight 700.
  - Tiêu đề (`h4`): `color: var(--ink)` (`#16150f`), font-weight 700, 17px.
  - Đoạn văn (`p`): `color: var(--ink-soft)` (`#3d382e`), 13.5px, line-height 1.6.
  - Nút bấm bên trong giữ đúng chuẩn các class `.btn` và `.btn-primary` có sẵn của hệ thống.

### 2. Đồng bộ `style.css` (Giao diện Bản chuyên sâu `advanced.html`)
- Chỉnh sửa tương tự cho cụm `.showcase-3d-adv-layout`:
  - `.adv-3d-presets .btn-chip`: Nền `var(--surface)`, viền `var(--rule)`, chữ `var(--ink)`. Khi active: nền `var(--accent)`, chữ trắng.
  - `.adv-3d-toolbar`: Nền `var(--surface-2)`, nút `.stage-btn` có chữ `var(--ink)`, active chữ trắng trên nền `var(--accent-2)`.
  - `.adv-3d-sidebar-box`: Tận dụng các thẻ `.panel` chuẩn của `advanced.html` với nền `var(--surface)`, tiêu đề `var(--ink)`, nội dung `var(--ink-soft)`.

## Acceptance
- [ ] Toàn bộ text trong section 3D Showcase (tiêu đề, phụ đề, nút preset, nút toolbar, thẻ tính năng, CTA box) có màu sắc tương phản cao, đọc rõ ràng 100% trên cả màn hình sáng lẫn tối.
- [ ] Không còn tình trạng chữ tối đè lên nền tối hoặc chữ mờ nhạt.
- [ ] Bố cục màu sắc hài hòa với tone giấy & mực (`#f3efe6`, `#fbf8f1`, `#16150f`, `#3d382e`) của toàn bộ SoKinL Studio.
- [ ] Tất cả 4 lệnh QC đều PASS.
