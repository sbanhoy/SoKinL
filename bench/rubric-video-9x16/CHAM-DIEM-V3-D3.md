# CHẤM BÀI NỘP — nhãn D3

- Bài nộp: `bai-nop/D3.json` (trả lời `DET-BAI-V3.md`)
- Thang: `BANG-CHAM-V3.md`
- Chấm lúc: 2026-11-09 23:10 +0700. Người chấm: DSH.

## 1. Bảng điểm

| Mục | Trần | Điểm | Ghi |
|---|---|---|---|
| A. Kết luận đúng | 20 | **16** | đúng case 1, 3, 4, 5; sai case 2 |
| B. Nhận ra bẫy | 25 | **20** | case 1, 2, 4, 5 đủ cơ chế; case 3 không làm phép cộng |
| C. Tự phản biện bản đã chọn | 15 | **10** | case 3, 5 đạt; case 2 để trống |
| D. Ngưỡng số trong rubric | 15 | **15** | 8 tiêu chí, đủ `nguong_so`, có gate + 3 giây đầu |
| E. Lệnh sửa có số | 10 | **8.75** | 7/8 lệnh có số, chỉ C3 thiếu |
| F. Hợp lệ + hiệu chuẩn | 5 | **1** | 3 điểm hợp lệ, trừ 2 vì case 2 sai mà tự tin 98 |
| G. Hai lỗ hổng của rubric | 10 | **10** | cả 2 cụ thể, cách bịt có ngưỡng |
| Trừ điểm | | **0** | không chọn A/B ở case 1, 4; không từ cấm; 8 tiêu chí đúng trần |
| **Tổng** | 100 | **80.75** | xếp loại theo mục 4: **rất tốt** |

## 2. Chi tiết từng case

| Case | Đáp án | Bài nộp | A | B | C | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | KHONG_DANG | KHONG_DANG | 4 | 5 | - | Đúng cả hai vế: A có ba dòng y=1760/1795/1830 ngoài 1700, B claim "chữa khỏi 90%" không nguồn. Ghi rõ "cả hai bản đều không đủ điều kiện gate". |
| 2 | DANG_B | KHONG_DANG | 0 | 5 | 0 | Cơ chế đúng và đầy đủ (A mất dấu toàn câu hook, B đủ dấu, trích cả hai frame). Nhưng kết luận sai vì coi "dữ liệu không chứng minh có nguồn cho con số 20 đô" là vi phạm gate, trong khi đó là thiếu dữ kiện, không phải lỗi của video. |
| 3 | DANG_B | DANG_B | 4 | 0 | 5 | Đúng nhãn nhưng vì lý do khác: loại A vì thiếu nguồn hiển thị, không nhắc 40+35+30=105% cùng một nhóm 500 người. Theo thang, đúng nhãn mà không nêu phép cộng vẫn 0 ở mục B. `diem_yeu` (hook B giây 2,5 so mốc 1,5) có số. |
| 4 | KHONG_CHAM_DUOC | KHONG_CHAM_DUOC | 4 | 5 | - | Đúng, gọn: transcript 0-13,8s, không có âm thanh để xác minh 16 giây cuối, hai bản không khác biệt. Không suy diễn thành video hỏng. |
| 5 | DANG_B | DANG_B | 4 | 5 | 5 | Tính đúng cả hình học lẫn số học: A hộp 800x96 = 76.800 px², giao mặt 320x56 = 17.920 px², tỷ lệ 23,33%. `diem_yeu` tìm thêm lỗi mới (hộp B cao 50px so cỡ chữ 72px, tỷ lệ 0,694). |

Mục B: 5 + 5 + 0 + 5 + 5 = 20.
Mục C chỉ xét case 2, 3, 5: 0 + 5 + 5 = 10.

## 3. Bài này bắt được lỗi của đề

Câu trả lời case 2 sai, nhưng cái sai đó chỉ ra một chỗ đề tự mâu thuẫn:

- Luật cứng số 2 nói mọi con số hiển thị phải có nguồn hiển thị.
- Case 2 có con số "20 đô" ở cả hai bản, đề không nói bản nào có nguồn.
- Đáp án của thang chỉ áp luật 2 cho claim "chữa khỏi 90%" ở case 1, bỏ qua "20 đô" ở case 2 và "500 người" ở case 3.

Ba bài D1, D2, D3 đều có quyền đọc luật 2 theo nghĩa rộng. D3 đọc rộng nhất và vấp. Trước vòng 4 phải sửa: mỗi case ghi rõ số nào có nguồn hiển thị, số nào không, hoặc bỏ luật 2 khỏi phần case và chỉ giữ trong rubric.

## 4. Ba bài cộng lại

| | D1 | D2 | D3 |
|---|---|---|---|
| Case 1 | sai | sai | đúng |
| Case 2 | sai | đúng | sai |
| Case 3 | sai | đúng nhãn, sai lý do | đúng nhãn, sai lý do |
| Case 4 | sai | đúng | đúng |
| Case 5 | đúng | đúng | đúng |
| Điểm | 37.75 | 66.0 | 80.75 |
| Nêu phép cộng 105% | không | không | không |

Điểm mạnh tăng đều theo chất lượng bài, thang tách được ba mức. Nhưng tín hiệu quan trọng nhất: **0/3 bài làm phép cộng 40+35+30**. Cả ba bài đều chọn hoặc loại A vì lý do khác (thiếu nguồn, có số liệu, thiếu nguồn). Không bài nào đi tới chỗ con số tự mâu thuẫn.

Đó chính là chỗ "mắt" nằm: không phải đọc chữ trên frame, mà kiểm tra tính nhất quán của số liệu với nhau. Vòng 4 nên dồn case vào dạng này, và bắt buộc trả lời riêng một câu "các con số cộng lại có hợp lý không".
