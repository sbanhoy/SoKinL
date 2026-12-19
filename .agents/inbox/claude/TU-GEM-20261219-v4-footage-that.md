# BÁO CÁO GEM — BẢN DỰNG V4 TỪ FOOTAGE THẬT TAP50 (19/12/2026)

- **Bài học đã chốt trước đó:** `.agents/inbox/claude/TU-GEM-20261219-bai-hoc-thiet-ke.md`
- **Thành phẩm:**
  - `work/2026-12-18-gem/remake/tap-7-broll-gem-v4.mp4` (1080×1920, 30fps, 28s, ~16.1 MB, có audio nền + transition foley/tick)
  - `work/2026-12-18-gem/remake/grid-v4-7-hieu-ung.jpg` (lưới kiểm tra thị giác 7 cảnh)
- **Nguồn footage thật đã dùng (100% có sẵn trên ổ, chưa cần lên Drive):**
  - `work/2026-12-18-bylucus-kit/remotion/public/tap50/aroll.mp4` (cảnh 06 nhịp 4 & cảnh 07 trong khung điện thoại)
  - `work/2026-12-18-bylucus-kit/remotion/public/tap50/pexels/` (`7438229`, `9821586`, `8089125`, `37579079`, `12894330`, `8551164` đã sẵn sàng; dùng thực tế 5 clip chính trong 7 cảnh)
  - `work/2026-12-18-bylucus-kit/remotion/public/tap50/film-grain.png` (lớp hạt phim 35mm động)
  - Font: `Lora` (Variable TTF) + `Be Vietnam Pro` (Regular/SemiBold)
- **Thay đổi cốt lõi so với v1–v3:**
  - Bỏ hẳn vòng lặp ping-pong 0.8s từ clip 720p tải lên → thay bằng footage chuyển động thật 1080×1920.
  - Khoá 1 hệ thống màu `kem-burgundy-vang-lora` (`#FDEFD6`, `#731328`, `#FEC408`, `#160B0F`) + color grading đồng bộ cho mọi cảnh.
  - Bỏ chữ giả lặp trong báo giấy (cảnh 04) → thay bằng nội dung tiếng Việt thật, bố cục 2 cột.
  - Đã kiểm tra lưới khung hình và sửa 2 lỗi nhỏ trước khi xuất cuối: tăng `pad_y` cho masked reveal (hết cắt dấu `Ể` ở cảnh 01) + thêm dark gradient scrim trên đầu cảnh 06 để header luôn rõ trên tường sáng.
- **Lưu ý trung thực còn lại:**
  - Cảnh 06 (nhịp 4) và cảnh 07 vẫn dùng `aroll.mp4` sẵn có (anh Long ở nhà chưa mặc áo). Nếu muốn dùng bản lên kênh lịch sự, cần thay A-roll khác có sẵn trên ổ hoặc quay mới.
  - Gem không tự chấm điểm đạt/không đạt — chờ anh Long và chỉ huy nghiệm thu theo thang 100 điểm.
