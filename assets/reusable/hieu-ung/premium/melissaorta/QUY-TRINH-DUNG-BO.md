# Quy trình dựng lại một bộ chữ (bản nháp 30/12/2026)

Gom từ các bộ đã duyệt. **Chưa thử giao trọn cho DSH bộ nào**; mới có việc chạy bộ kiểm là DSH đã làm đạt. Thử một bộ xong thì sửa lại bảng này theo kết quả.

| # | Bước | Ai làm | Đạt khi |
|---|---|---|---|
| 1 | Trích đủ mọi khung gốc của cảnh, xuất lưới | DSH | đủ số khung, đúng nhịp hình/giây của gốc |
| 2 | Chọn khung đầu, khung cuối, tách từng từ, từng lớp | Opus | mỗi từ có giờ vào, giờ ra |
| 3 | Đo chỗ đứng, cỡ, độ rõ từng từ qua từng khung | DSH chạy, Opus đọc số | đường chạy trơn; điểm khớp thấp thì ghi là không tin được |
| 4 | Dò font: quét cả kho font, xếp hạng theo điểm khớp | DSH quét, Opus chọn | soi chữ cái đặc trưng (g, y, a, dấu nháy) cạnh gốc |
| 5 | Dựng nền sạch, vá chỗ chữ cũ | DSH nháp, Opus soi | không còn bóng chữ cũ |
| 6 | Viết mã chữ: đường chạy, màu, lối ra | Opus | kiểm kiểu sạch, `loi.test.mjs` đạt |
| 7 | Dựng đúng lời gốc, đo lệch với gốc | DSH | từng từ lệch tối đa 2 px, độ rõ lệch tối đa 0,1; vượt thì ghi rõ |
| 8 | Dựng câu Việt, soi MỌI khung | DSH dựng, Opus soi | không chớp lạ, dấu không dính, không đọc ra từ khác |
| 9 | Ghép clip so gốc, gửi anh Long | DSH ghép, Opus gửi | anh Long duyệt |
| 10 | Chép vào kit, khai bảng, thử câu khó | DSH chép, Opus soi ảnh | xem danh sách dưới |
| 11 | Chạy bộ kiểm, đối chiếu câu đã duyệt | DSH | không bài nào hỏng, câu đã duyệt lệch 0 điểm ảnh |
| 12 | Commit, dọn khung tạm | Opus | chỉ file của bộ đó |

## Câu khó phải thử ở bước 10
Dòng cuối 1, 2, 4 từ; có số («12,5 tỷ», «69 triệu»); dấu huyền sau chữ hoa («Tầng», «Về»); dấu nặng nằm trên dòng khác; nền tối và nền sáng; từ to dài.

## Lỗi hay gặp
- Bộ kiểm xanh mà hình vẫn sai: luôn soi lưới cỡ lớn.
- Bản chạy của kit chưa cập nhật thì ảnh thử là mã cũ: chép mã xong mới chụp.
- Hộp chữ rộng hơn gốc thì khối tự phóng to, so cỡ bị lệch.
- Kiểu vào một phát phải khai ở `mot-phat.json`, `mot-phat-xong.json` và bảng `RA`.
