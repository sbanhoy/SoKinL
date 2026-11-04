# Cover "Con tập đánh vần" — quyết định + số đo

Render lại: `bash cover/render.sh` (ra `out/cover-danh-van.png|jpg`).

## Trước / sau (đo trên file thật)

| Số đo | poster.jpg cũ | cover-danh-van.png |
|---|---|---|
| Kích thước | 1080×1920 | 1080×1920 |
| YAVG | 136,1 | 123,9 |
| **YMAX (cháy sáng)** | **255** (vỡ highlight) | **235** |
| YMIN | 3 | 19 |
| Lớp chữ trên ảnh | 2 (caption + watermark) + hộp chữ đè trang sách | 1 (khối chữ trên dải màu) + watermark |
| Tiêu đề cho biết video về gì | không có | "BÉ TẬP ĐÁNH VẦN" |

## Quyết định

- **Nền ảnh**: frame t=27s của footage GỐC (`footage-in/source.mp4`), không dùng frame từ video đã burn phụ đề
  → không còn 2 lớp chữ chồng nhau, không phải xoá chữ bằng crop.
- **Dải màu** `#264A40` (brand) ở y 980–1480 thay vì panel đáy: giữ được ảnh full-bleed, và toàn bộ chữ
  nằm trên vùng an toàn của TikTok (thanh UI dưới ~y 1500) và trong khung 3:4 khi lưới profile cắt.
- **Chữ**: Be Vietnam Pro 900 (đúng font kit đang dùng). Kết quả `ĐÒ` 250 px vs thành phần 76 px — tỉ lệ 3,3×,
  cùng logic với overlay trong video (112 vs 78).
- **Một accent duy nhất** `#FFC21A` cho dấu `+` và từ kết quả.
- **Bỏ**: gradient, glow, sticker, viền bo, ảnh minh hoạ, mọi con số không có trong footage (không ghi tuổi,
  không ghi "phương pháp").

## Kiểm bằng số (không bằng cảm giác)

- Tương phản: trắng trên `#264A40` = **9,83:1**; amber trên `#264A40` = **6,08:1** (WCAG AA cần 4,5).
- Chữ không tràn: mép phải xa nhất 694/1080 → còn 386 px.
- `ĐÒ` kết thúc ở y=1382 → dưới mép vùng UI (1490) 108 px, trên mốc cắt 3:4 (1680) 298 px.
- Chữ đọc đúng: "ĐÒ" (đã hỏi lại bằng vision, trả lời đúng).

---

# v2 — slide tiêu đề + avatar tròn (bản giao hiện tại)

Theo lệnh anh 2026-11-02 12:06: **nền không có footage**, tiêu đề chỉ "BÉ TẬP ĐÁNH VẦN",
bỏ toàn bộ nội dung con (Đ + O + (HUYỀN) = ĐÒ), avatar bé tròn ở giữa ~25%, tên dưới avatar.

| Số đo | v1 (ảnh thật) | v2 (slide tiêu đề) |
|---|---|---|
| Nền | frame footage t=27s | phẳng `#264A40` (không ảnh) |
| YAVG / YMAX / YMIN | 123,9 / 235 / 19 | 83,2 / 235 / 25 |
| Lớp chữ | 3 (tiêu đề + phương trình + từ) | 2 (tiêu đề + tên) |
| Avatar | không | 478 px đường kính = 24,9 % chiều cao khung |
| Chữ rộng nhất | 694 px | tiêu đề 876 px (lề 98 / 106) |
| Đáy chữ | 1382 | 1412 — vẫn trên vùng UI TikTok (~1490) |

Quyết định:
- Avatar 480 px (tròn, viền amber 8 px) — đúng 25 % chiều cao 1920, đặt chính giữa trục dọc của cụm.
- Tiêu đề 160 px, 2 dòng, căn giữa; tên `bé Kim Min Sò` 66 px, trắng 86 %.
- Không gradient, không glow, không sticker; 1 accent amber duy nhất (viền avatar).
- Ảnh avatar cắt vuông 640 px quanh tâm mặt ước lượng (660, 450) từ frame t=27s, thu về 480.
  **Đây là ước lượng bằng centroid màu da, không phải face-detect** → cần anh xem lại khung mặt.

Render lại: `bash cover/render.sh title` (hoặc `photo` cho v1).

---

# 5 phương án background + font (2026-11-02 12:20)

Sinh bằng `python3 cover/gen-variants.py` (tất định, font tải 1 lần vào `cover/fonts2/`).

| # | Tên | Trục khác biệt | Nền | Font tiêu đề |
|---|---|---|---|---|
| 1 | Bảng phấn | chất liệu lớp học | `#1B2A22` | Anton (condensed) |
| 2 | Vở ô ly | chất liệu giấy, kẻ lề đỏ | `#F7F2E5` + lưới ô ly | Be Vietnam Pro 900 |
| 3 | Poster vàng | mảng màu đặc | `#FFC21A` | Anton |
| 4 | Tạp chí | biên tập, serif lớn | `#FBF8F3` | Playfair Display 900 |
| 5 | Đêm | tối, tập trung | `#0E1311` | Be Vietnam Pro 900 |

Đo trên file thật: tương phản chữ/nền 9,83 – 16,61 : 1 (AA cần 4,5). Không ảnh nào tràn mép.
Bề rộng tiêu đề: 722 / 816 / 772 / 772 / 932 px — lề hai bên lệch ≤ 10 px (căn giữa đúng).

Bảng so sánh: `out/cover-5-mau.jpg` · picker: `out/cover-picker.html`.

---

# CHỐT (2026-11-02 12:35) — vàng + hoạ tiết dày

Anh chọn **3b**. Bản giao: `out/cover-danh-van.png|jpg` (= `cover-danh-van.v3-hoa-tiet.*`).

- Sửa lỗi chồng dòng: tách 2 dòng + `margin-top:64px`; khe "BÉ TẬP" ↔ dấu Ầ từ **4 px → 50 px**;
  chữ → avatar 117 px. Đo bằng dải mực (row-profile), không bằng mắt.
- Anton 190 px, avatar 460 px viền 10 px, tên 50 px tracking .20em, nền `#FFC21A`.
- Hoạ tiết: mặt trời, 2 mây, diều, cầu vồng 5 sắc, 2 thỏ, sao, máy bay giấy — SVG nội tuyến, không asset ngoài.
- Tương phản chữ/nền 9,83:1. Không tràn mép. Toàn bộ chữ kết thúc ≤ y 1392 (trên vùng UI 1490).
- Mẫu khác vẫn giữ để so: `cover-danh-van-mau3a.png` (thưa), `mau1..5`, `cover-5-mau.jpg`.
- Không dùng nhân vật có bản quyền (Doraemon, Gao). Nếu anh có file hợp lệ → chèn được.
