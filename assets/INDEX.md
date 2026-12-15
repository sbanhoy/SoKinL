# Kho tài nguyên dùng lại (đề xuất Gem 13/12/2026, chỉ huy nhận)

Quy ước:
- `work/<ngày>-<việc>/` là bàn làm việc tạm. Tài nguyên ĐÃ NGHIỆM THU thì copy vào `assets/reusable/<loại>/` và thêm 1 dòng ở bảng dưới.
- Trước khi sinh ảnh/B-roll/giọng mới: đọc bảng này, tìm theo cột «dùng cho».
- Chưa nghiệm thu thì không ghi vào đây. Nguồn gốc và license ghi đủ (AGENTS.md §5).

| đường dẫn | loại | kích thước | QC | nguồn | dùng cho |
|---|---|---|---|---|---|
| `reusable/brooks-thu/` (bieu-do, duong-minh-hoa, minh-hoa-ben, mỗi nhóm 5 ảnh + lưới) | ảnh minh hoạ phẳng 1080×1920 | 15 ảnh, 24 MB | Opus nghiệm thu 10/12 (`work/2026-12-10-gem/hinh-nhom-thieu/OPUS-NGHIEM-THU.md`), DSH vá bỏ dấu sao | Gem sinh (PHIEU-GEM-20), DSH vá | dựng thử Brooks; bản đăng thật nên dựng lại vector/HTML |
| `reusable/anh-tham-chieu/` (turnaround nhân vật + ref chân dung) | ảnh tham chiếu | 228 KB | đầu vào do anh Long đưa, không cần QC | gộp từ `anh/` 13/12/2026 (bản gốc ở `_archive/anh-da-gop-1312`) | tham chiếu nhân vật/chân dung |
| `reusable/fonts/noto-serif-display-inter/` (Noto Serif Display biến thiên thường + nghiêng, Inter biến thiên, 2 file OFL) | font | 5 file, ~4 MB | Pro khảo 13 font, đủ dấu Việt (`work/2026-12-12-brooks-thu/qc/font/CHON-FONT.md`); anh Long PASS Brooks v3 15/12 | google/fonts, SIL OFL 1.1 | từ khoá serif hẹp kiểu Brooks (wdth 66, wght 430, −3,5 %) + chữ phụ Inter 400; video Việt cần đủ dấu |
| `reusable/broll-pexels/` (b1 cặp đôi ngồi xa, b2 người ngồi một mình trong tối, b3 cô gái liếc mắt, b4 hai người cãi nhau chỉ tay) | B-roll quay thật 4K→h264 | 4 clip, ~108 MB | anh Long PASS Brooks v3 15/12 | Pexels License (free, không cần ghi công), URL + tác giả ở `SOURCES.md` cùng thư mục | chủ đề quan hệ, bị khinh, bị ghét, bị từ chối |
| `reusable/anh-mri/mri.jpg` (MRI não T1 cắt dọc, 1080×1080) | ảnh vật | 196 KB | anh Long PASS Brooks v3 15/12 | Wikimedia Commons, **CC BY-SA 4.0, phải ghi công** 511KeV (`SOURCES.md` cùng thư mục) | não, khoa học thần kinh |
