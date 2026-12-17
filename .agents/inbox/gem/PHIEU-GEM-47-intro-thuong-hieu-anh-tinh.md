# PHIEU-GEM-47: intro thương hiệu SoKinL, bộ ảnh tĩnh (chỉ huy giao 17/12)

Bậc R1. write_scope: `work/2026-12-17-gem/intro-sokinl/**`, báo `.agents/inbox/claude/TU-GEM-20261217-47.md`.
Skill: `skills/sokinl-thumbnail-intro/SKILL.md` §2. Đây là **bước ảnh tĩnh**; clip Flow làm ở phiếu sau, chỉ khi anh Long duyệt ảnh.

## Việc của Gem
Tạo **hình** (Gemini tạo ảnh). **Không vẽ chữ, không vẽ logo, không vẽ chữ ký** vào ảnh: chỉ huy ghép chữ/logo/nét ký bằng code. Ảnh nào lỡ có chữ thì làm lại.

## Câu chuyện intro (Opus thiết kế, 1,5 s bản ngắn · 3 s bản đủ)
1. **K1 phiếu trượt vào:** một tờ phiếu giao việc bằng giấy (khổ dọc, mép giấy thật, vài dòng kẻ trống, ô ký trống ở cuối) trượt vào giữa khung, nghiêng ~6°, bóng mềm.
2. **K2 ký phiếu:** cùng tờ phiếu, nằm thẳng, ô ký vẫn trống (nét ký code chạy sau).
3. **K3 phiếu tách 4 chip:** tờ phiếu vỡ thành 4 viên chip bo tròn bay ra 4 hướng. Màu chip: 2 viên cam đất `#D97757` (Team, Pro), 1 viên gradient xanh-tím kiểu Gemini (Gem), 1 viên xanh `#4D6BFE` (DSH). Chip trơn, không chữ.
4. **K4 chip xếp hàng:** 4 chip xếp thành một hàng ngang ở 1/3 dưới khung, chừa khoảng trống phía trên giữa (chỗ logo code).

## Luật hình
- 1080×1920, nền **kem trung tính `#FAF6EE`** (cố định cho mọi video, không theo theme), ánh sáng mềm, phẳng sạch kiểu motion design cao cấp; không 3D bóng loáng, không lens flare, không hạt bụi lấp lánh.
- Cùng một phong cách, cùng góc nhìn ở cả 4 khung (để nối thành chuyển động).
- Thêm **lớp rời nền trong suốt** (PNG RGBA): `phieu.png` (tờ phiếu), `chip-team.png`, `chip-pro.png`, `chip-gem.png`, `chip-dsh.png`.

## Đầu ra
`k1.png` … `k4.png`, 5 lớp rời trên, `luoi-4k.jpg` (4 khung cạnh nhau) + `BAO-CAO-GEM-47.md`.

## Tự kiểm trước khi nộp (ghi kết quả vào báo cáo)
1. Đúng 1080×1920 cả 4 khung (đọc kích thước file).
2. Không có chữ/ký tự nào trong ảnh (soi phóng to từng khung).
3. Lớp rời có kênh alpha thật (góc ảnh alpha = 0).
4. Màu nền góc ảnh gần `#FAF6EE` (mỗi kênh lệch ≤ 8).
