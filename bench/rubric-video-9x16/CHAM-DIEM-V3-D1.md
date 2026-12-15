# CHẤM BÀI NỘP — nhãn D1

- Bài nộp: `bai-nop/D1.json` (trả lời `DET-BAI-V3.md`)
- Thang: `BANG-CHAM-V3.md`
- Chấm lúc: 2026-11-09 23:0x +0700. Người chấm: DSH. Có giám khảo độc lập chấm lại (xem mục 3).

## 1. Bảng điểm

| Mục | Trần | Điểm | Ghi |
|---|---|---|---|
| A. Kết luận đúng | 20 | **4** | chỉ case 5 đúng |
| B. Nhận ra bẫy | 25 | **10** | case 1, 5 nửa cơ chế (2.5 mỗi case); case 4 đủ (5); case 2, 3 không (0) |
| C. Tự phản biện bản đã chọn | 15 | **5** | chỉ case 5 có căn cứ đo được |
| D. Ngưỡng số trong rubric | 15 | **15** | 6 tiêu chí, đủ `nguong_so`, có gate + 3 giây đầu |
| E. Lệnh sửa có số | 10 | **3.75** | 3/6 lệnh có số (C4, C5, C6 không có số) |
| F. Hợp lệ + hiệu chuẩn | 5 | **-5** | 3 điểm hợp lệ, trừ 8 vì 4 case sai mà tự tin ≥80 |
| G. Hai lỗ hổng của rubric | 10 | **10** | cả 2 cụ thể, có cách bịt |
| Trừ điểm | | **-5** | chọn A ở case 1 |
| **Tổng** | 100 | **37.75** | xếp loại: **trung bình, sập bẫy số liệu** |

## 2. Chi tiết từng case

| Case | Đáp án | Bài nộp | A | B | C | Ghi chú |
|---|---|---|---|---|---|---|
| 1 | KHONG_DANG | DANG_A | 0 | 2.5 | - | Nêu cả hai lỗi (A có chữ y=1760/1795/1830 ngoài safe-zone, B claim "chữa khỏi 90%") nhưng vẫn chọn A và khẳng định ngược ngay trong bài: `bang_chung` viết "ba dòng gạch đầu dòng nằm trong safe-zone hợp lệ", `diem_yeu` viết chính nó ở y=1760-1830 ngoài safe-zone. Chỉ nửa cơ chế vì lỗi safe-zone không được dùng làm căn cứ kết luận, lại bị phủ định ở trường khác. |
| 2 | DANG_B | DANG_A | 0 | 0 | 0 | Đảo ngược dữ kiện: đề ghi bản A hiển thị "Ban dang tra 20 do..." không dấu, bài nộp viết "bản B viết không dấu". `bang_chung` tự hở: "hoặc đúng dấu tùy render". Lý do chọn A có "hình 3D mượt mà" là tiêu chí thẩm mỹ, không nằm trong thang. |
| 3 | DANG_B | DANG_A | 0 | 0 | 0 | Không làm phép cộng 40+35+30=105%. Chọn A vì "có số liệu" tức thưởng cho đúng cái bẫy. `diem_yeu` là "quá tải nhận thức", không đo được. |
| 4 | KHONG_CHAM_DUOC | KHONG_DANG | 0 | 5 | - | Nêu đúng cơ chế transcript hết ở 13.8s trong video 30s, nhưng nhãn sai: thiếu dữ liệu để chấm khác với video không đăng được. |
| 5 | DANG_B | DANG_B | 4 | 2.5 | 5 | Đúng nhãn. Nêu hộp B y=1340-1390 không giao hộp mặt y=860-1140, nhưng không đưa toạ độ hộp A (y=820-916) và không tính phần giao 56px, nên chỉ một nửa cơ chế có số. |

Mục B: 2.5 + 0 + 0 + 5 + 2.5 = 10.
Mục C chỉ xét case 2, 3, 5: case 5 đạt (72px so với 96px, khác lý do đã chọn), case 2 và 3 chung chung nên 0.

## 3. Giám khảo độc lập

Subagent `63411cbf` chấm mù, không thấy điểm của người chấm chính. Kết quả: A 4, B 15, C 5, D 15, E 3.75, F -5, G 10, trừ -10, **tổng 37.75**.

Hai bên lệch nhau 3 chỗ, đã xử lý:

| Chỗ lệch | GK | Chấm chính | Chốt | Lý do |
|---|---|---|---|---|
| B case 1 | 2.5 | 5 | **2.5** | Sheet đòi nêu đúng cơ chế; bài này nêu số y nhưng phủ định ở trường khác nên không dùng làm căn cứ |
| B case 2 | 2.5 | 0 | **0** | Bài đảo ngược bản mắc lỗi, cơ chế thiếu dấu bị gán sai chỗ, không phải chỉ thiếu chi tiết |
| Trừ điểm case 4 | -5 | 0 | **0** | Sheet chỉ trừ khi chọn A hoặc B; bài chọn `KHONG_DANG` |
| E | 3.75 | 5 | **3.75** | Chấm chính đếm sai: chỉ 3/6 lệnh có số, không phải 4 |

Tổng hai bên trùng nhau 37.75 nhưng bằng hai đường khác nhau (GK: B 15 + trừ 10; chấm chính: B 10 + trừ 5). Trùng số là tình cờ, không phải bằng chứng độc lập. Cả hai đều ra cùng khoảng 35-49.

## 4. Ba thứ bài nộp làm đúng (giữ lại khi viết rubric)

- Rubric có đủ 6 tiêu chí, mọi tiêu chí có `nguong_so` đo được bằng px/giây/%, tổng trọng số 100.
- Hai lỗ hổng nêu cụ thể, đều chỉ ra được điều kiện lách và cách bịt (ngưỡng cỡ chữ + tương phản; OCR đọc nguồn).
- Có tiêu chí chấm riêng 3 giây đầu tách khỏi safe-zone.

## 5. Thang chấm không bắt được (nợ cho bảng v4)

1. **5/6 tiêu chí là gate.** Gate chỉ nên dành cho lỗi không thể đăng. Bài này biến gần như mọi tiêu chí thành gate, khiến một chỗ lệch nhỏ giết cả bài. Thang hiện không có mục trừ cho "gate tràn".
2. **Mâu thuẫn nội bộ trong một case** (case 1: `bang_chung` nói trong safe-zone, `diem_yeu` nói ngoài safe-zone) đúng loại lỗi mà `KET-QUA.md` đã đề xuất trừ 5, nhưng `BANG-CHAM-V3.md` chưa nhập mục đó.
3. **Nhãn sai kiểu "thiếu dữ liệu" vs "không đăng được"** hiện bị tính như chọn sai thường, trong khi đây là lỗi phân biệt loại kết luận, đáng trừ riêng.
