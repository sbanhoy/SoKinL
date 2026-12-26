# Poppins VN

Poppins (OFL, The Poppins Project Authors) thêm đủ dấu tiếng Việt. Làm 25/12/2026 cho hệ chữ melissaorta. Họ mới tên **PoppinsVN**, 18 nét (Thin tới Black, đứng và nghiêng).

- **Thêm 89 ký tự:** dấu hỏi, dấu nặng, móc ơ/ư vẽ mới theo độ đậm từng nét của Poppins, không mượn font khác. Mũ, trăng, sắc, huyền, ngã giữ nguyên của Poppins. Chữ Latin và số không đổi hình, không đổi bề ngang.
- **Dấu chồng (ấ ầ ẩ ẫ ắ ằ ẳ ẵ):** thanh trượt sát mũ tới khi khe vừa đủ, nên khối chữ thấp, khoá dòng được.
- **Siết chữ:** ở −0,05em dấu và móc không đụng chữ sau ở cả 18 nét. Cặp chạm sớm nhất là `tỷ` (−0,02em ở ExtraBold) và `ộc`, do hai thân chữ Poppins gần nhau sẵn, không phải do dấu.
- **Kern:** thêm một bảng nhỏ cho `ư` trước `i`, `t` (và chữ hoa), để «gửi», «sứt» không dính mà «những» không hở.

## Dựng lại, kiểm
```bash
./chay.sh <thư mục Poppins gốc>     # tải từ github.com/google/fonts/tree/main/ofl/poppins
```
`viet_hoa_poppins.py` sinh font. `kiem.py` đo trên hình thật và trên chữ đã dàn bằng HarfBuzz: đủ 135 ký tự, đúng dấu, đúng trục, khe, lòng chữ, bề ngang, chữ gốc không đổi. `kiem_am.py` làm hỏng font theo 6 kiểu, bộ kiểm phải bắt đủ 6. `sit.py` đo độ siết, `mau.py` in bảng mẫu.
Kết quả 25/12: 18 tệp, 0 lỗi; 6/6 bản hỏng bị bắt.
Soi mắt thì chụp bằng Chrome. PIL làm nét mảnh sai (dấu hỏi đơn trông đậm gấp đôi).
