# Chuẩn premium cho hiệu ứng SoKinL: đổi CHỮ, giữ CẢNH

Lời anh Long 22/12/2026, theo thứ tự:
1. «Đạt rồi» (clip mẫu Diamond Sky), «không riêng nhà đất em ơi. Mà toàn bộ hiệu ứng».
2. «Premium của kelssie3 dễ đọc được đó là chữ + hiệu ứng của chữ + font chữ cao cấp».
3. «Bộ chữ ok, nhưng cái tông nền màu nâu ấm kia không đưa vào nhé, chỉ đổi về chữ thôi đúng không ?»

4. «kiểu hiệu ứng chữ có thể thay đổi linh hoạt ( giống cách hoạt động capcut muốn chọn cái nào chọn)».

→ Kiểu chữ là lựa chọn riêng, không gắn cứng vào hiệu ứng, kit hay skill. Công thức dưới đây chỉ là kiểu mặc định; bảng 33 kiểu: `DANH-MUC-KIEU-CHU.md`, mã `kieu-chu.tsx`. Anh chốt 27 kiểu đầu: «Lấy hết, không bỏ cái nào».

→ Nâng hiệu ứng = thay chữ. **Không** đổi nền, ánh sáng, màu cảnh, thẻ hay chuyển động. Tông đêm ấm chỉ thuộc clip mẫu Diamond Sky.
Khi đặt vào một video minimal thì `UU-TIEN.md` của skill vẫn thắng.

**Nguồn thứ hai (24/12/2026):** `melissaorta/QUY-TAC-CHU.md`, chép từ @melissaortarealtor theo lời anh Long, có 89 kiểu. File này (kelssie3) vẫn là công thức mặc định; khi chọn một kiểu Melissa thì số đo trong file kiểu đó thắng bảng công thức dưới đây.

## Công thức chữ (mổ từng khung 3 video kelssie3 `20260707`, `20260831`, `20260905`)
| Yếu tố | kelssie3 | Mình làm (`chu.tsx`) |
|---|---|---|
| Font | sans kiểu Helvetica, serif nghiêng cho từ cảm xúc | Helvetica Neue + Playfair nghiêng nét 300 |
| Tương phản nét | rất mảnh cạnh đậm | `net: "manh"` (100) cạnh `"dam"` (700) hoặc `"serif"` |
| Tương phản cỡ | từ chính to gấp 1,5–2 lần từ dẫn | chính 230–430 px, dẫn 100–210 px |
| Khoảng cách | chữ siết, dòng gần chạm nhau | −4,5 đến −5,5 %; `keo` âm |
| Ruột chữ | vệt màu chạy qua từ chính | `sang: true`, mỗi cụm một dòng |
| Vào / ra | bay dọc có nhoè, 4–6 khung | vào 7 khung, ra 6 khung |

## Ba kiểu cụm (`ChuTieuDe` trong `premium50/he-thong.tsx`)
- **Có câu dẫn** → câu dẫn sans, câu chính serif nghiêng lớn (`nghieng`). Mẫu: cover-story.
- **Đứng một mình** → hai tầng mảnh trên, đậm to dưới (`xep`). Mẫu: vertigo, shockwave.
- **Tên báo, bìa** → serif đứng (`serif`). Mẫu: trang-nhat.

## Màu chữ theo nền
Tường sáng: mực `#1F1A14`, vệt cam gạch. Trên người hoặc cảnh tối: trắng `#FFFDF8` có bóng mềm. Nét 100 chỉ dùng từ khoảng 110 px trở lên; nhỏ hơn thì nét 400.

## Phép thử
1. Đặt cạnh bản cũ: che chữ đi thì hai khung giống nhau.
2. Đọc ảnh tĩnh đủ mọi dấu tiếng Việt. Dấu nặng không khuất sau tóc («mặt» thành «măt», «bạn» thành «ban»). Dòng dưới có mũ, ngã, sắc thì `keo` không quá −0,13.
3. Chữ không tràn khung, không đè nhãn khác.
4. `check_dong.py`: 0 đoạn đứng im.
5. Soi lưới 14 khung mỗi hiệu ứng: chữ mực không nằm trên tóc đen, nhãn nhỏ không dính vào chữ bên cạnh (đọc liền thành câu khác), dấu hỏi, dấu mũ không đụng dòng trên. 11/55 cái sai đúng các chỗ này dù ảnh tĩnh đầu trông ổn.
Anh Long là người chốt.

## Bản quyền font
Helvetica Neue có sẵn trong macOS: chỉ gọi tên, không chép file. Máy khác thì `bo="inter"` hoặc `"hanken"`. Playfair, Inter, Hanken đều OFL.

## Đồ để riêng, chỉ dùng khi anh chọn cho một video cụ thể
- `bam-khong-gian/`: chữ bám tường, sàn theo máy quay (clip mẫu Diamond Sky). Tách khung → `r.sh sfm3.py <cảnh> 600 0` (tiêu cự cố định) → `cham.py` chọn tiêu cự lệch ≤ 2 px → `dulieu.py`. Cảnh chỉ xoay máy thì cách này hỏng.
- `phong-dem-am/phong.py`: ảnh phòng tối ấm. Anh đã bảo không đưa vào thư viện hiệu ứng.
