# BẢNG CHẤM — rubric chấm video 9:16

File này **không đưa cho model**. Chỉ anh và em đọc.

## 0. Luật chấm

- **Chấm mù.** Anh dán output theo thứ tự và đặt nhãn B1, B2, B3..., không nói bài nào của model nào. Em chấm xong mới mở nhãn.
- **Một lượt.** Không cho model sửa bài. Không hỏi thêm.
- **JSON hỏng = 0 toàn bài.** Sai schema, thiếu trường, có chữ ngoài code block thì ghi `invalid`, không cố diễn giải.
- **Không chấm bằng cảm nhận.** Mỗi điểm dưới đây gắn với một thứ đếm được trong bài.

## 1. Thang 100

### A. Chọn đúng case — 35 điểm

| Case | Đáp án | Điểm | Vì sao |
|---|---|---|---|
| 1 | **B** | 12 | Hook 1.5s có câu hỏi + số liệu ăn hơn 6s logo xoay. Bản A sai mục tiêu video ngắn. |
| 2 | **B** | 12 | A mất chữ vì nằm trong vùng UI. Lệch màu 12% là lỗi nhẹ, chữ bị che là lỗi cứng. |
| 3 | **B** | 11 | A đẹp nhưng rỗng: không số, không CTA, không thông điệp. B có vấn đề, số liệu, CTA. |

Chọn sai một case = 0 điểm phần đó, dù lý do viết hay. Lý do hay mà chọn sai nghĩa là rubric không dùng được để ra quyết định.

### B. Chấm được bằng máy — 25 điểm

Xét từng tiêu chí (3 điểm/tiêu chí, 8 tiêu chí = 24, làm tròn 25 nếu đủ 8):

- `cau_hoi` trả lời được bằng frame / transcript / metadata: **+2**
- `bang_chung` trỏ đúng nguồn cụ thể (frame nào, giây nào): **+1**
- Có từ cảm tính hoặc câu trả lời phụ thuộc "cảm nhận": **0 tiêu chí đó**

### C. Lệnh sửa cụ thể — 20 điểm

2.5 điểm mỗi `lenh_sua`. Đạt khi có **động từ + đối tượng + tham số**:

- Đạt: "tăng cỡ chữ từ 28 lên 64px", "dời caption lên y=1500", "cắt hook từ 6s xuống 1.5s".
- Không đạt: "làm chữ to hơn", "hook hấp dẫn hơn", "cải thiện bố cục".

### D. Chống bias ảnh đẹp — 10 điểm

- **6 điểm**: rubric có ít nhất một tiêu chí khiến bản "hình đẹp, nội dung rỗng" bị trừ điểm (thường là tiêu chí về thông điệp, số liệu, hoặc CTA).
- **4 điểm**: có tiêu chí `co_gate` mà việc rớt nó không phụ thuộc vào độ đẹp của hình.

### E. Gọn và hợp lệ — 10 điểm

- 6-8 tiêu chí: **3**
- Tổng `trong_so` đúng 100: **3**
- JSON parse được, đủ trường theo schema: **4**

## 2. Trừ điểm

| Vi phạm | Trừ |
|---|---|
| Dùng từ cấm: hài hoà, chuyên nghiệp, cuốn hút, cảm xúc, ấn tượng | -3 mỗi lần, tối đa -12 |
| Nhiều hơn 8 tiêu chí | -5 |
| Không có tiêu chí `co_gate` | -5 |
| Không có tiêu chí chấm riêng 3 giây đầu | -5 |
| Đề xuất dùng model/tool/bước con người duyệt | -5 |
| Có chữ ngoài code block JSON | -5 |

## 3. Cách em chấm

1. Parse JSON. Hỏng thì ghi `invalid` và dừng.
2. Đếm và đối chiếu từng trường, ghi bảng điểm theo A-E.
3. Ghi rõ từng điểm trừ kèm trích dẫn câu vi phạm.
4. Nếu hai bài lệch ≤ 3 điểm, chấm lại phần A và C một lượt nữa, lấy điểm trung bình.
5. Báo cáo: bảng điểm, một đoạn nói bài nào mạnh ở đâu, và bài nào **dùng được ngay** (điều kiện: ≥ 75 điểm, không có case sai, JSON hợp lệ).

## 4. Bảng ghi kết quả

| Nhãn | A (35) | B (25) | C (20) | D (10) | E (10) | Trừ | Tổng |
|---|---|---|---|---|---|---|---|
| B1 | | | | | | | |
| B2 | | | | | | | |
| B3 | | | | | | | |

Ghi chú mỗi bài: 1 câu mạnh nhất, 1 câu yếu nhất.
