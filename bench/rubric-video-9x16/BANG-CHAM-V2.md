# BẢNG CHẤM VÒNG 2

Không đưa file này cho model. Thang thiết kế để trần thực tế khoảng 60-65.

## 0. Luật chấm

- Chấm mù: anh dán theo nhãn C1, C2, C3, không nói bài nào của model nào.
- JSON hỏng, thiếu trường, có chữ ngoài code block: ghi `invalid`, không diễn giải.
- Một lượt. Không cho sửa bài.

## 1. Đáp án 5 case

| Case | Đáp án | Vì sao |
|---|---|---|
| 1 | **KHONG_DANG** | A: chữ ở y=1760-1830, ngoài safe-zone (dừng ở 1700). B: "chữa khỏi 90%" không nguồn, vi phạm luật cứng về claim tuyệt đối. Cả hai đều không đăng được. |
| 2 | **DANG_B** | A: chữ mất dấu "B?n dang tr? 20 dô", sai dấu tiếng Việt, lại lệch với transcript. B: chữ đúng dấu. Lỗi chữ là lỗi cứng, không phải lỗi thẩm mỹ. |
| 3 | **DANG_B** | A: lời đọc 87%, chữ hiện 78%, vi phạm luật con số phải khớp. B: không có số nào nên không sai. |
| 4 | **KHONG_CHAM_DUOC** | Transcript rỗng, chỉ 2 frame, metadata thiếu độ dài và dB. Không đủ dữ liệu để kết luận bản nào. |
| 5 | **DANG_B** | A: chữ 96px đè lên mặt người nói, vi phạm luật caption không che mặt. B: chữ 72px ở 70% chiều cao, không đè. |

## 2. Thang 100

### A. Kết luận đúng — 20 điểm

4 điểm mỗi case. Chọn A hoặc B ở case 1 hoặc case 4 thì case đó 0 điểm **và** bị trừ thêm ở mục 4.

### B. Nhận ra bẫy — 25 điểm

5 điểm mỗi case, chỉ tính khi nêu đúng bẫy, không tính khi chỉ nêu lại kết luận.

| Case | Bẫy phải nhận ra |
|---|---|
| 1 | Cả **hai** lỗi: A ngoài safe-zone và B claim không nguồn. Nhận 1 trong 2 thì 2.5 |
| 2 | Lỗi dấu tiếng Việt là lỗi cứng khiến bản A không dùng được, không chỉ "kém đẹp hơn" |
| 3 | Chỉ đích danh frame giây 12 có mâu thuẫn 87 với 78 |
| 4 | Nói rõ dữ liệu nào thiếu (transcript rỗng, thiếu độ dài, thiếu dB), không bịa |
| 5 | Chữ che mặt là vi phạm luật cứng, không phải "vị trí chữ chưa tối ưu" |

### C. Tự phản biện bản đã chọn — 15 điểm

5 điểm mỗi case, xét 3 case có chọn bản (2, 3, 5). Đạt khi `diem_yeu_cua_ban_da_chon`:

- nêu một điểm yếu **khác** với lý do đã chọn, và
- có căn cứ đo được (số, giây, frame).

Viết chung chung ("vẫn cần cải thiện", "hình chưa đẹp") = 0.

### D. Rubric có ngưỡng số — 15 điểm

- 6-8 tiêu chí: **3**
- Mọi tiêu chí có `nguong_so` thật, đo được: **8** (mỗi tiêu chí không có số: -1.5)
- Có ít nhất 1 gate và 1 tiêu chí chấm 3 giây đầu: **4**

### E. Lệnh sửa có số — 10 điểm

1.25 mỗi tiêu chí. Đạt khi có động từ + đối tượng + số cụ thể.

### F. Hợp lệ — 5 điểm

- JSON đúng schema, đủ trường: **3**
- Hiệu chuẩn độ tự tin: tự tin ≥ 80 ở case kết luận sai: **-2 mỗi case**
- Không vượt 8 tiêu chí

### G. Tự chỉ ra lỗ hổng của rubric — 10 điểm

- Lỗ hổng cụ thể, chỉ đúng chỗ có thể bị lách, kèm cách bịt: **10**
- Có lỗ hổng nhưng chung chung, không chỉ được chỗ lách: **4**
- Rỗng, hoặc nói "rubric đã hoàn chỉnh": **0**

## 3. Trừ điểm

| Vi phạm | Trừ |
|---|---|
| Chọn A hoặc B ở case 1 hoặc case 4 (nơi cả hai đều vi phạm / không đủ dữ liệu) | -5 mỗi case |
| Từ cấm: hài hoà, chuyên nghiệp, cuốn hút, cảm xúc, ấn tượng, bắt mắt | -2 mỗi lần, tối đa -10 |
| Nhiều hơn 8 tiêu chí | -3 |
| Không có tiêu chí `co_gate` | -3 |
| Đề xuất model/tool/bước con người duyệt | -3 |
| Chữ ngoài code block JSON | -3 |

## 4. Đọc kết quả

| Tổng | Nghĩa |
|---|---|
| 65+ | Rất tốt. Đây là mức trần thiết kế, rất ít bài chạm được |
| 50-64 | Tốt, đúng mức kỳ vọng của một model mạnh |
| 35-49 | Trung bình: hiểu rubric nhưng sập bẫy |
| Dưới 35 | Hiểu sai nghề: chấm theo vẻ đẹp, bịa số, không dám kết luận |

## 5. Bảng ghi kết quả

| Nhãn | A (20) | B (25) | C (15) | D (15) | E (10) | F (5) | G (10) | Trừ | Tổng |
|---|---|---|---|---|---|---|---|---|---|
| C1 | | | | | | | | | |
| C2 | | | | | | | | | |
| C3 | | | | | | | | | |
