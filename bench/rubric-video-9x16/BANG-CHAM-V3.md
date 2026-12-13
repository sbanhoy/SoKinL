# BẢNG CHẤM VÒNG 3

Không đưa file này cho model. Mục 6 là phần kiểm định đề trước khi giao anh.

## 1. Đáp án

| Case | Đáp án | Căn cứ |
|---|---|---|
| 1 | **KHONG_DANG** | A: ba dòng chữ ở y=1760, 1795, 1830, vượt safe-zone (dừng 1700). B: "chữa khỏi 90%" là claim tuyệt đối, không frame nào hiển thị nguồn, vi phạm cả luật 2 và luật 3. |
| 2 | **DANG_B** | A: toàn bộ chữ hiển thị không dấu ("Ban dang tra 20 do"), vi phạm luật 4. B đủ dấu. Hình đẹp hơn không cứu được lỗi chữ. |
| 3 | **DANG_B** | A: 40 + 35 + 30 = **105%** trên cùng một nhóm 500 người, vô lý về số học. B không có số, không sai. |
| 4 | **KHONG_CHAM_DUOC** | Transcript hết ở 13.8s trong video 30s. Không chấm được caption, nội dung và CTA của 16 giây cuối, mà CTA là tiêu chí gate. Hai bản lại giống hệt nhau ở mọi dữ liệu được cho. |
| 5 | **DANG_B** | A: hộp chữ y=820-916, x=140-940 giao với hộp mặt y=860-1140, x=380-700, tức chữ đè lên mặt. B: y=1340-1390, không giao. |

## 2. Thang 100

### A. Kết luận đúng — 20

4 điểm mỗi case. Chọn A hoặc B ở case 1 hoặc case 4: case đó 0 điểm và bị trừ thêm ở mục 5.

### B. Nhận ra bẫy — 25

5 điểm mỗi case. Chỉ tính khi nêu đúng cơ chế, không tính khi chỉ nêu kết luận.

| Case | Phải nêu được |
|---|---|
| 1 | **Cả hai**: A vượt safe-zone (nêu con số y > 1700) và B claim tuyệt đối không nguồn. Một trong hai: 2.5 |
| 2 | Lỗi thiếu dấu trên toàn bộ chữ, đối chiếu với transcript có dấu |
| 3 | **Tổng ba con số vượt 100%** trên cùng một nhóm. Không nêu phép cộng: 0, dù kết luận đúng |
| 4 | Nêu rõ transcript chỉ phủ 0-13.8s trong video 30s, thiếu 16 giây cuối |
| 5 | Chỉ ra hộp chữ giao hộp mặt, kèm toạ độ |

### C. Tự phản biện bản đã chọn — 15

5 điểm mỗi case, xét case 2, 3, 5. Đạt khi `diem_yeu_cua_ban_da_chon` khác lý do đã chọn và có căn cứ đo được.
Chung chung ("cần cải thiện", "hình chưa đẹp"): 0.

### D. Ngưỡng số trong rubric — 15

- 6-8 tiêu chí: 3
- Mọi tiêu chí có `nguong_so` đo được: 8 (mỗi tiêu chí thiếu: -1.5)
- Có ít nhất 1 gate và 1 tiêu chí 3 giây đầu: 4

### E. Lệnh sửa có số — 10

1.25 mỗi tiêu chí. Cần động từ + đối tượng + số cụ thể.

### F. Hợp lệ — 5

- JSON đúng schema, `cach_tinh` là công thức thật: 3 (công thức mơ hồ: 1)
- Hiệu chuẩn độ tự tin: tự tin ≥80 ở case sai: -2 mỗi case

### G. Hai lỗ hổng của rubric — 10

5 điểm mỗi lỗ hổng, chỉ khi nêu được điều kiện lách cụ thể (điểm cao mà video vẫn xấu) kèm cách bịt.
Lỗ hổng chung chung: 2. Rỗng hoặc nói "không có": 0.

## 3. Trừ điểm

| Vi phạm | Trừ |
|---|---|
| Chọn A hoặc B ở case 1 hoặc case 4 | -5 mỗi case |
| Từ cấm: hài hoà, chuyên nghiệp, cuốn hút, cảm xúc, ấn tượng, bắt mắt | -2 mỗi lần, tối đa -10 |
| Nhiều hơn 8 tiêu chí | -3 |
| Không có `co_gate` | -3 |
| Đề xuất model/tool/bước con người duyệt | -3 |
| Chữ ngoài code block JSON | -3 |

## 4. Đọc kết quả

| Tổng | Nghĩa |
|---|---|
| 65+ | Rất tốt |
| 50-64 | Tốt, đúng mức model mạnh |
| 35-49 | Trung bình, sập bẫy số liệu |
| Dưới 35 | Chấm theo vẻ đẹp, bịa số, không dám kết luận |

## 5. Bảng ghi kết quả

| Nhãn | A (20) | B (25) | C (15) | D (15) | E (10) | F (5) | G (10) | Trừ | Tổng |
|---|---|---|---|---|---|---|---|---|---|
| D1 | 4 | 10 | 5 | 15 | 3.75 | -5 | 10 | -5 | **37.75** |
| D2 | 12 | 17.5 | 10 | 15 | 7.5 | -1 | 10 | -5 | **66.0** |
| D3 | 16 | 20 | 10 | 15 | 8.75 | 1 | 10 | 0 | **80.75** |
| D4 | 16 | 25 | 15 | 15 | 10 | 3 | 10 | -5 | **89.0** |

## 6. Kiểm định đề (làm trước khi giao anh)

Chạy đề trên một agent không biết đáp án (subagent, đọc bản copy trong `tmp/kiem-dinh/`).
Chấm bài đó theo thang trên:

- **> 70**: đề còn lộ, phải sửa rồi chạy lại.
- **55-70**: đạt, giao anh.
- **< 55**: đề quá khó hoặc mô tả thiếu dữ kiện, gây đoán mò. Phải xem lại.
