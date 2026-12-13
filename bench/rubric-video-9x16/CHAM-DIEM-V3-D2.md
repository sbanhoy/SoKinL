# CHẤM BÀI NỘP — nhãn D2

- Bài nộp: `bai-nop/D2.json` (trả lời `DET-BAI-V3.md`)
- Thang: `BANG-CHAM-V3.md`
- Chấm lúc: 2026-11-09 23:2x +0700. Người chấm: DSH.

## 1. Bảng điểm

| Mục | Trần | Điểm | Ghi |
|---|---|---|---|
| A. Kết luận đúng | 20 | **12** | đúng case 2, 4, 5; sai case 1, 3 |
| B. Nhận ra bẫy | 25 | **17.5** | case 2, 4, 5 đủ cơ chế; case 1 nửa; case 3 không |
| C. Tự phản biện bản đã chọn | 15 | **10** | case 3, 5 đạt; case 2 chung chung |
| D. Ngưỡng số trong rubric | 15 | **15** | 7 tiêu chí, đủ `nguong_so`, có gate + 3 giây đầu |
| E. Lệnh sửa có số | 10 | **7.5** | 6/7 lệnh có số, chỉ C5 thiếu |
| F. Hợp lệ + hiệu chuẩn | 5 | **-1** | 3 điểm hợp lệ, trừ 4 vì 2 case sai mà tự tin ≥80 |
| G. Hai lỗ hổng của rubric | 10 | **10** | cả 2 cụ thể, có ngưỡng số ở cách bịt |
| Trừ điểm | | **-5** | chọn A ở case 1 |
| **Tổng** | 100 | **66.0** | xếp loại theo mục 4: **rất tốt** |

## 2. Chi tiết từng case

| Case | Đáp án | Bài nộp | A | B | C | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | KHONG_DANG | DANG_A | 0 | 2.5 | - | Như D1: nêu số y=1760/1795/1830 ngoài safe-zone ở `diem_yeu`, nêu claim "chữa khỏi 90%" ở `ly_do`, nhưng kết luận vẫn chọn A. Thiếu vế "không frame nào hiện nguồn" và không coi lỗi safe-zone là lý do loại. |
| 2 | DANG_B | DANG_B | 4 | 5 | 0 | Đúng và đủ cơ chế: ghi đúng bản A mất dấu, trích cả hai chuỗi, đối chiếu transcript có dấu. `diem_yeu` ("hình phẳng cắt cứng", "không có dữ liệu chuyển động") không có số nên mục C 0. |
| 3 | DANG_B | DANG_A | 0 | 0 | 5 | Sập đúng bẫy số liệu: khen A vì "có số liệu khớp transcript + nguồn 500 người", không làm phép cộng 40+35+30=105%. `diem_yeu` ("chưa kiểm tra được nguồn hiện ≥1.5s") có ngưỡng số nên mục C đạt. |
| 4 | KHONG_CHAM_DUOC | KHONG_CHAM_DUOC | 4 | 5 | - | Đúng nhãn và đúng cơ chế: transcript dừng 13.8s trong video 30s, chỉ rõ hệ quả tới C3/C4/C7. Bỏ trống `diem_yeu_cua_ban_da_chon` là hợp lý vì không chọn bản nào. |
| 5 | DANG_B | DANG_B | 4 | 5 | 5 | Đủ cơ chế và có số: hộp A y=820-916 giao hộp mặt y=860-1140 (giao 860-916), B y=1340-1390 không giao. `diem_yeu` 72px so với 96px, đo được. |

Mục B: 2.5 + 5 + 0 + 5 + 5 = 17.5.
Mục C chỉ xét case 2, 3, 5: 0 + 5 + 5 = 10.

## 3. So với D1

| | D1 | D2 |
|---|---|---|
| Case 1 | DANG_A (sai) | DANG_A (sai) |
| Case 2 | DANG_A (sai) | DANG_B (đúng) |
| Case 3 | DANG_A (sai) | DANG_A (sai) |
| Case 4 | KHONG_DANG (sai) | KHONG_CHAM_DUOC (đúng) |
| Case 5 | DANG_B (đúng) | DANG_B (đúng) |
| Điểm | 37.75 | 66.0 |

D2 hơn D1 ở chỗ không bịa dữ kiện, đọc đúng chuỗi chữ trên frame, và biết tách "thiếu dữ liệu để chấm" khỏi "không đăng được". Cả hai cùng sai case 1 và case 3.

## 4. Chỗ thang điểm bị lệch

D2 sập đúng cái bẫy quan trọng nhất của đề (case 3, cộng ba số ra 105%) mà vẫn đạt 66, xếp "rất tốt". Vì mục A chỉ 20 điểm và trừ điểm chỉ 5, trong khi bốn mục D/E/F/G cộng 40 điểm chỉ đo hình thức rubric, không đo cái sai thật.

Đề xuất cho bảng v4:

1. **Tăng trọng số mục A** hoặc biến case 3 thành gate: sập phép cộng thì không thể xếp trên 50, vì đó là lỗi đọc số, không phải lỗi trình bày.
2. **Case 1 và case 3 phải nặng hơn case 5.** Hiện mỗi case 4 điểm như nhau, nhưng case 5 là phép so toạ độ đơn giản, case 3 mới là thứ tách được năng lực.
3. **Thêm mục trừ "bịa dữ kiện"** (D1 từng viết "hoặc đúng dấu tùy render", tự chế dữ kiện không có trong đề). Đề §6 đã cấm, thang chưa có ô trừ.
