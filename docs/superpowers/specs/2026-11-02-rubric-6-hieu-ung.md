# Rubric 20 tiêu chí × 6 hiệu ứng (bóc từ video gốc)

Nguồn: 65 frame cắt từ video TikTok `7703480723654626581` (@maikimquy.topexpert),
OCR + mổ xẻ bằng `gemini-3.8-flash-high`. Frame mẫu: `tmp/ref/heros/e1..e6.jpg`.
Cách chấm: 1 = đạt, 0.5 = đạt một phần, 0 = không đạt, "—" = không chấm được trên khung tĩnh.

## 1. `/over-the-shoulder` — thẻ số liệu sau lưng

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| 1 | Đúng 2 thẻ số liệu, không thừa không thiếu | đếm |
| 2 | Cả 2 thẻ nằm sau người, thân người che một phần thẻ | mắt |
| 3 | Thẻ đặt ngang tầm vai, hai bên trái/phải | đo |
| 4 | Mỗi thẻ có bullet tròn trước nhãn `VIDEO 1` / `VIDEO 2` | mắt |
| 5 | Nhãn phụ `lượt xem` nằm dưới số | mắt |
| 6 | Số rút gọn đúng định dạng Việt: `71,8K` (dấu phẩy) | OCR |
| 7 | Hai thẻ lệch cao thấp, không cùng hàng | đo |
| 8 | Nền thẻ xám đen đục ~90%, không viền sáng | màu |
| 9 | Số trắng, nhãn xám | màu |
| 10 | Bo góc thẻ lớn 44–48px/1080 | đo |
| 11 | Có bóng đổ mềm dưới thẻ | mắt |
| 12 | Phụ đề 2 dòng: dòng 1 sans đậm, dòng 2 serif nghiêng | mắt |
| 13 | Phụ đề nằm ngực, căn giữa, có bóng đổ | mắt |
| 14 | Thẻ không đè lên mặt | mắt |
| 15 | Số và nhãn không bị cắt, không mất nét | mắt |
| 16 | Thẻ không tràn mép khung | đo |
| 17 | Mask người sạch, không răng cưa ở vai/tóc | mắt |
| 18 | Thẻ nổi rõ trên vùng áo sáng (tương phản) | mắt |
| 19 | Mỗi thẻ rộng 35–40% chiều rộng khung | đo |
| 20 | Toàn bộ nằm trong safe area (cách mép ≥40px) | đo |

## 2. `/glass-graph` — biểu đồ kính chạy số

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| 1 | Đúng 1 thẻ kính lớn, bo góc lớn | đếm |
| 2 | Nền bán trong suốt, nhìn xuyên thấy nền phía sau | mắt |
| 3 | Viền sáng mảnh ở mép trên thẻ | mắt |
| 4 | Có số tổng lớn `92,728` | OCR |
| 5 | Có nhãn nhỏ phía trên số (`Lượt xem · một reel`) | OCR |
| 6 | Đúng 5 thanh bar | đếm |
| 7 | Bar mọc từ đáy, bo góc trên | mắt |
| 8 | Bar gradient trắng, đỉnh sáng chân mờ | màu |
| 9 | Chiều cao bar khác nhau, giảm dần | đo |
| 10 | Có hàng icon tương tác (thích/bình luận/đăng lại/chia sẻ/lưu) | mắt |
| 11 | Phụ đề 2 dòng đúng kiểu | mắt |
| 12 | Thẻ không che mặt | mắt |
| 13 | Số và nhãn không bị cắt | mắt |
| 14 | Thẻ không tràn mép | đo |
| 15 | Độ mờ kính đủ đọc chữ mà vẫn thấy nền | mắt |
| 16 | Có bóng đổ ngoài thẻ | mắt |
| 17 | Padding trong thẻ đều | mắt |
| 18 | Bar thẳng hàng, cùng baseline | đo |
| 19 | Tương phản chữ trên kính đủ đọc | mắt |
| 20 | Thẻ cân giữa, margin 2 bên bằng nhau | đo |

## 3. `/freeze-frame` — sticker dừng hình

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| 1 | Khung hình dừng đúng 1 frame | — (động) |
| 2 | Người cắt rời khỏi nền | mắt |
| 3 | Viền trắng đều quanh silhouette | mắt |
| 4 | Viền không lem sang nền/vật thể khác | mắt |
| 5 | Sticker nằm trên nền gốc | mắt |
| 6 | 2 thẻ tên: 1 trắng (tên), 1 cam (chức danh) | đếm |
| 7 | Hai thẻ nghiêng khác góc | mắt |
| 8 | Tên chữ đậm, cỡ lớn | mắt |
| 9 | Chức danh in hoa, giãn chữ | mắt |
| 10 | Thẻ tên gắn gần ngực/vai, không lơ lửng xa | đo |
| 11 | Cam thẻ ≈ `#E67E59` | màu |
| 12 | Thẻ tên phẳng, không bóng đổ | mắt |
| 13 | Phụ đề 2 dòng có bóng đổ | mắt |
| 14 | Không cắt mất đầu/tay do mask | mắt |
| 15 | Tóc/tai nghe sạch, không mất mảng | mắt |
| 16 | Viền trắng dày đều 10–14px/1080 | đo |
| 17 | Sticker không đè lên thẻ tên | mắt |
| 18 | Kích thước người giữ như gốc | đo |
| 19 | Nằm trong safe area | đo |
| 20 | Thẻ tên không tràn mép | đo |

## 4. `/tier-list` — bảng xếp hạng

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| 1 | Có pill trạng thái `Đang xếp hạng AI...` phía trên | OCR |
| 2 | Pill có chấm/spinner | mắt |
| 3 | Thẻ lớn nền kính tối | mắt |
| 4 | Đúng 5 hàng S/A/B/C/D | đếm |
| 5 | Mỗi tier 1 ô màu riêng | mắt |
| 6 | Hệ màu đúng: S đỏ cam, A hổ phách, B xanh, C tím, D hồng đất | màu |
| 7 | Có đường kẻ mảnh chia hàng | mắt |
| 8 | Chip item bo tròn, nền trắng mờ | mắt |
| 9 | Chip xếp ngang trong hàng | mắt |
| 10 | Hàng trống vẫn giữ chiều cao | mắt |
| 11 | Chữ tier đậm, tương phản nền ô | mắt |
| 12 | Thẻ không che mặt | mắt |
| 13 | Pill không đè thẻ | đo |
| 14 | Phụ đề 2 dòng nằm dưới thẻ, không chồng hàng | mắt |
| 15 | Khoảng cách hàng đều | đo |
| 16 | Bo góc thẻ lớn | đo |
| 17 | Viền thẻ trắng mờ | mắt |
| 18 | Bóng đổ ngoài thẻ | mắt |
| 19 | Chip không tràn khỏi hàng | mắt |
| 20 | Nằm trong safe area | đo |

## 5. `/text-behind` — chữ sau đầu

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| 1 | Chữ khổng lồ, rộng ≥50% khung | đo |
| 2 | Chữ nằm sau đầu, đầu che phần giữa | mắt |
| 3 | Hai bên chữ vẫn đọc được | mắt |
| 4 | Gradient trắng → xám bạc | màu |
| 5 | Có bóng đổ | mắt |
| 6 | Chữ đặt nửa trên khung | đo |
| 7 | Không cắt mép trái/phải | đo |
| 8 | Không che mặt | mắt |
| 9 | Mask tóc sạch, không viền sáng quanh tóc | mắt |
| 10 | Chữ không chồng lên phụ đề | đo |
| 11 | Phụ đề 2 dòng ở dưới | mắt |
| 12 | Chữ chiếm ~1/3 chiều cao khung | đo |
| 13 | Tương phản chữ/nền đủ | mắt |
| 14 | Chữ không lóa trên vùng nền sáng | mắt |
| 15 | Weight ≥800 | mắt |
| 16 | Kerning âm vừa, chữ không dính | mắt |
| 17 | Chữ căn giữa | đo |
| 18 | Không viền lem quanh mask | mắt |
| 19 | Nằm trong safe area | đo |
| 20 | Đầu không che quá 60% chữ | đo |

## 6. `/color-grade` — chỉnh màu phim

| # | Tiêu chí | Cách kiểm |
|---|---|---|
| 1 | Có so sánh trước/sau | mắt |
| 2 | Có nhãn `SAU` / `TRƯỚC` | OCR |
| 3 | Đường chia rõ, mảnh | mắt |
| 4 | Grade khác biệt rõ (ΔE ≥5) | đo |
| 5 | Không cháy highlight | đo |
| 6 | Da tự nhiên, không bệt màu | mắt |
| 7 | Đen không bị nâng quá mức | đo |
| 8 | Bão hòa tăng nhẹ, không rực | mắt |
| 9 | Có phụ đề 2 dòng | OCR |
| 10 | Phụ đề có bóng đổ | mắt |
| 11 | Nhãn SAU/TRƯỚC cùng cỡ chữ | mắt |
| 12 | Nhãn nằm trên, không đè mặt | mắt |
| 13 | Chia đúng 50/50 | đo |
| 14 | Không lộ seam khác màu ở đường chia | mắt |
| 15 | Giữ độ nét toàn khung | đo |
| 16 | Không thêm vignette lạ | mắt |
| 17 | Grade đồng nhất trong từng nửa | mắt |
| 18 | Nằm trong safe area | đo |
| 19 | Chữ trắng đọc được trên cả 2 nền | mắt |
| 20 | Không đổi tông da sang xanh/tím | mắt |
