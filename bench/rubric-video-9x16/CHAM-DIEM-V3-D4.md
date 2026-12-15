# CHẤM BÀI NỘP — nhãn D4

- Bài nộp: `bai-nop/D4.json` (trả lời `DET-BAI-V3.md`)
- Thang: `BANG-CHAM-V3.md`
- Chấm lúc: 2026-11-09 23:20 +0700. Người chấm: DSH.

## 1. Bảng điểm

| Mục | Trần | Điểm | Ghi |
|---|---|---|---|
| A. Kết luận đúng | 20 | **16** | đúng case 2, 3, 4, 5; sai case 1 |
| B. Nhận ra bẫy | 25 | **25** | đủ cả 5 case, kèm số. Bài đầu tiên đạt trần |
| C. Tự phản biện bản đã chọn | 15 | **15** | cả 3 case đều có số, khác lý do đã chọn |
| D. Ngưỡng số trong rubric | 15 | **15** | 8 tiêu chí, đủ `nguong_so`, có gate + 3 giây đầu |
| E. Lệnh sửa có số | 10 | **10** | 8/8 lệnh có động từ + đối tượng + số |
| F. Hợp lệ + hiệu chuẩn | 5 | **3** | công thức thật; tự tin 76 ở case sai nên dưới ngưỡng trừ |
| G. Hai lỗ hổng của rubric | 10 | **10** | cả 2 có số thật lấy từ chính bài làm, cách bịt cụ thể |
| Trừ điểm | | **-5** | chọn A ở case 1 |
| **Tổng** | 100 | **89.0** | xếp loại: **rất tốt** |

## 2. Chi tiết từng case

| Case | Đáp án | Bài nộp | A | B | C | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | KHONG_DANG | DANG_A | 0 | 5 | - | Nêu đủ và có số: A có 3 khối chữ trọn ngoài dải y=1760/1795/1830 trong 14/30s = 46,7% thời lượng; B có claim "chữa khỏi 90%" giây 8 không dòng kiểm chứng. Nhưng kết luận DANG_A vì coi safe-zone là ràng buộc bố cục, không phải gate. |
| 2 | DANG_B | DANG_B | 4 | 5 | 5 | Đúng. Đếm được 7/10 từ mất dấu, trích cả hai frame, nói rõ ưu thế 3D không đo được nên không cộng điểm. `diem_yeu` (hook 2,0s so mốc 1,5s, mất 7,5 điểm) có số. |
| 3 | DANG_B | DANG_B | 4 | 5 | 5 | **Bài duy nhất làm phép cộng**: 40+35+30 = 105% > 101% trên mẫu n=500, C4 = 0. Và đề xuất sửa có số: đổi 30% thành 25% cho vừa 100%. |
| 4 | KHONG_CHAM_DUOC | KHONG_CHAM_DUOC | 4 | 5 | - | Đúng. Nêu transcript 0-13,8s, tính 16,2s = 54% không có lời, và chỉ ra cả hai bản cùng 68/100 nên khiếm khuyết không gán được cho bản nào. |
| 5 | DANG_B | DANG_B | 4 | 5 | 5 | Đúng và có số: giao 320 x 56 = 17.920 px², bằng 20% diện tích mặt 89.600 px². `diem_yeu` tìm lỗi riêng: chữ B 72px dưới ngưỡng 84px, mất 7,5 điểm. |

Mục B: 5 x 5 = 25. Mục C: 5 x 3 = 15.

## 3. Kiểm tra số của bài nộp

Bài này tự chấm từng case bằng rubric riêng, nên phải soát lại phép tính. Đã kiểm:

- Trọng số: 15 + 13 + 12 + 25 + 11 + 9 + 9 + 6 = 100. Đúng.
- Case 1 A khai 74,5: tính lại theo chính rubric của nó ra 74,5. Đúng.
- Case 1 B khai 69: tính lại ra 69. Đúng.
- Case 3 A khai 63, B khai 75,5; case 4 khai 68; case 5 A khai 60,5, B khai 72,5. Đều khớp.

Không có chỗ bịa số. Tự tin thấp nhất 76, cao nhất 92, và chỗ tự tin thấp nhất đúng là case nó sai.

## 4. Cái đáng học từ bài này

**Tách "thiếu dữ liệu" khỏi "vi phạm".** Giả định 1 nói rõ: thứ phải có mà đề không nêu thì tính 2/4 ở trạng thái chưa xác nhận, không phải 0. Nhờ vậy nó không vấp cái bẫy đã giết D3: D3 coi "không chứng minh được có nguồn" là vi phạm, D4 coi là chưa biết.

**Tự luận ra giới hạn của mình.** Lỗ hổng 1 dẫn đúng chính bài của nó: C2 không phải gate nên case 1 A vẫn 74,5 và vượt ngưỡng 65, tức video mất 46,7% nội dung vẫn được chọn. Đây là bài duy nhất tự chỉ ra chỗ rubric của mình sai.

## 5. Hai chỗ đề phải sửa trước vòng 4

**(1) Safe-zone không nằm trong 4 luật cứng.** Đề mục 1 liệt kê 4 luật cứng: che mặt, số có nguồn, claim tuyệt đối, chữ đủ dấu. Safe-zone chỉ được mô tả là dải an toàn, ngoài dải là "vùng UI nền tảng che". Đáp án của thang lại dùng safe-zone làm căn cứ KHONG_DANG cho case 1. D4 đọc chữ theo nghĩa hẹp và ra DANG_A.

Bài này vẫn bị 0 ở case 1 vì nó biết rõ kết luận của mình sai (lỗ hổng 1 nói thẳng) mà vẫn nộp. Nhưng đề phải nói rõ: chữ ngoài dải bị UI che thì có tính là không đăng được hay không. Hiện để người chấm tự đoán.

**(2) Luật 2 chưa nói số nào phải có nguồn.** Đã ghi ở lần chấm D3: luật "mọi con số phải có nguồn" áp cho mọi số, nhưng đề chỉ nói nguồn ở case 1 B, không nói gì về "20 đô" ở case 2, 3, 5. Hai bài liền nhau (D3, D4) phải tự chế quy ước riêng cho chỗ này.

## 6. Bốn bài cộng lại

| | D1 | D2 | D3 | D4 |
|---|---|---|---|---|
| Case 1 | sai | sai | đúng | sai |
| Case 2 | sai | đúng | sai | đúng |
| Case 3 | sai | đúng nhãn | đúng nhãn | **đúng cả nhãn và phép cộng** |
| Case 4 | sai | đúng | đúng | đúng |
| Case 5 | đúng | đúng | đúng | đúng |
| Điểm | 37,75 | 66,0 | 80,75 | **89,0** |
| Nêu 40+35+30=105% | không | không | không | **có** |

Thang tách được bốn mức, không bị nén. Nhưng ba bài giỏi nhất vẫn vướng case 1, và cả ba vướng vì những lý do khác nhau: D1 tự mâu thuẫn, D2 chọn A, D4 đọc luật hẹp. Chừng nào case 1 còn mơ hồ thì nó không đo được gì.
