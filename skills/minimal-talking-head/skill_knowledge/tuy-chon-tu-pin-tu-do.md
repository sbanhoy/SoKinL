# Tuỳ chọn rút từ video pin «tự do» (TC1–TC7)

Anh Long 02/01/2027: «Ghi lại theo dạng option để chọn thôi chứ ko áp dụng toàn bộ skill.»

**Mặc định: TẮT cả 7.** Mục nào chỉ có hiệu lực khi anh Long chọn cho video đó, ghi ở đầu `planning_document.md`: `Tuỳ chọn: TC1, TC3 (anh chọn <ngày>)`. Không có dòng này thì bỏ qua file, không chấm video theo nó. Ở D1, em được gợi ý tối đa 3 mục hợp video kèm một câu lý do, rồi để anh chọn.

Mức tin: 1 video (`work/2027-01-01-minimal-pin-dsh`, bản D6 v2 anh duyệt).

| Mã | Tuỳ chọn | Hợp khi | Bước |
|---|---|---|---|
| TC1 | Luật của thế giới ẩn dụ | B-roll kể bằng nhân vật hoặc vật ẩn dụ (L10) | P2 |
| TC2 | Cao trào đủ nhịp, nhân vật tự quyết | video có câu chuyện và cảnh đỉnh | P2 |
| TC3 | Thử kể lại trên ảnh, hai người xem | hình phải tự kể được chuyện (L11) | trước khi dựng |
| TC4 | Bảng trạng thái và soi chỗ nối cảnh | chia cảnh cho nhiều phiếu hoặc nhiều thợ | P3 |
| TC5 | So khe nghỉ với bản gốc | clip gốc dài, cắt nhiều | P1 |
| TC6 | Khoá mức nhạc và mức tiếng của từng vật | giao thợ trộn tiếng, hoặc vật lặp lại nhiều cảnh | P4 |
| TC7 | Hai bẫy render qua DSH | giao DSH chạy `render/dung.sh` | P3 |

## TC1. Luật của thế giới ẩn dụ
- Viết 3–4 câu luật trước khi soạn cảnh. Mỗi vật một nghĩa ở mọi cảnh. Vật dùng ở cao trào phải cho thấy công dụng một lần trước đó.
- Lời anh ở D2: «Cát luôn chảy theo thời gian. Tiền chỉ giúp con người mua lại quyền quyết định sử dụng thời gian đó».
- **Phép thử:** kế hoạch có mục «Luật thế giới»; dò từng cảnh, không cảnh nào trái luật.

## TC2. Cao trào đủ nhịp, nhân vật tự quyết
- Nhân vật chính tự làm việc quyết định, người khác không làm thay. Anh chê cao trào 101–123 s quá nhanh.
- **Phép thử:** kế hoạch liệt kê từng nhịp của cao trào kèm giây.

## TC3. Thử kể lại trên ảnh, hai người xem
- Làm trên ảnh khung đã bỏ chữ; đạt trên bản tả bằng lời chưa tính. Hai người xem độc lập, chạy ở thư mục trống. Nhân và quả nằm chung một khung.
- Lý do: bản tả đạt rồi mà ảnh vẫn trượt.
- **Phép thử:** `J/status.md` có hai câu kể lại nguyên văn, cả hai đúng ý chính.

## TC4. Bảng trạng thái và soi chỗ nối cảnh
- Lập bảng trạng thái đầu và cuối từng cảnh (tư thế, vật trong tay, mực vật, hướng nhìn), đưa nguyên bảng vào mọi phiếu.
- Trước khi dựng: ghép khung cuối cảnh trước cạnh khung đầu cảnh sau; soi cả khung giữa của động tác tay.
- Lý do: 4 phiếu đều báo đạt, 6/19 cảnh vẫn hỏng.
- **Phép thử:** có lưới ghép cho mọi chỗ nối, điều phối đã soi.

## TC5. So khe nghỉ với bản gốc
- Nhịp 7/7 chưa đủ: so khe gốc với khe còn lại và đếm chỗ nhảy hình rồi mới dựng khung. Giữ lời đủ ý, dài hơn 60 s được.
- Lý do: DSH ép khe còn khoảng 80 ms để qua bộ kiểm, sinh 45 chỗ nhảy hình.
- **Phép thử:** bảng khe gốc và khe còn lại, kèm số chỗ nhảy hình, đưa điều phối xem trước khi dựng khung.

## TC6. Khoá mức nhạc và mức tiếng của từng vật
- Không hạ nhạc để qua bộ kiểm, không dùng `--nhac` âm; chênh trung vị với giọng 16–17 dB. Cùng một vật thì cùng mức tiếng ở mọi cảnh.
- Lý do: DSH hạ nhạc 3 dB mà P4 vẫn 8/8.
- **Phép thử:** ghi lệnh trộn và chênh đo được vào `J/status.md`; bảng mức tiếng theo vật.

## TC7. Hai bẫy render qua DSH
- `node_modules` trong job phải là thư mục thật (không liên kết), chép trừ `.cache`.
- Nội dung phiếu không chứa cụm chữ mà `dung.sh` dò bằng `pgrep`, nếu không lệnh tưởng đang có render khác.
- **Phép thử:** dựng thử một khung qua DSH trước khi dựng cả video.
