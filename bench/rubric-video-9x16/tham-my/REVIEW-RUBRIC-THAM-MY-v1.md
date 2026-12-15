# REVIEW — RUBRIC THẨM MỸ v1 (bài của model mạnh)

- File chấm: `tham-my/RUBRIC-THAM-MY-v1.md` (212 dòng, 1 code block JSON)
- Chấm theo `YEU-CAU-RUBRIC-THAM-MY-v1.md` mục 8
- Chấm lúc: 2026-11-09 23:35 +0700

## 1. Nghiệm thu: ĐẠT 9/9

| # | Điều kiện | Kết quả |
|---|---|---|
| 1 | Đủ 10 nhóm | Đạt, A1 đến A10, đúng thứ tự |
| 2 | Không có gate | Đạt, 0/10 tiêu chí `co_gate: true` |
| 3 | Mọi `nguong_so` có số + đơn vị, có `do_bang` | Đạt, 10/10 có cả hai |
| 4 | Không có từ cấm | Đạt, grep 0 lần trên 8 từ cấm |
| 5 | Trọng số lớn nhất thuộc nhóm nhịp | Đạt, A1 = 16 là cao nhất |
| 6 | `khong_cham_duoc` đủ 3 thứ bắt buộc | Đạt, 7 mục, có cả 3 mục bắt buộc |
| 7 | `hieu_chuan` ghi rõ chưa có bộ cặp | Đạt, `ty_le_trung: null` kèm ghi chú |
| 8 | Mọi `lenh_sua` có số | Đạt, 10/10 |
| 9 | Không chữ ngoài code block | Đạt |

Kiểm thêm bằng máy: JSON hợp lệ, tổng trọng số 100, 10 tiêu chí đủ 11 trường, mức 0-4 đủ 5 bậc.

## 2. Năm lỗi phải sửa trước khi dùng

### Lỗi 1. A1 không có mức cho video cắt quá nhanh (nặng)

Thang A1 chạy 4,0 → 2,6 → 2,1 → 1,5 → 1,2 giây. Shot trung bình dưới 1,2 giây không thuộc mức nào. Video TikTok cắt 0,8 giây một shot là chuyện thường, và người chấm sẽ phải tự bịa mức.

Sửa: đổi mức 4 thành "1,0-1,5 s" và thêm ghi chú "dưới 1,0 giây: vẫn 4 nếu ≥80% shot nằm trong 0,6-1,5 giây, vì cắt nhanh hơn không tự động tốt hơn".

### Lỗi 2. A1 và A5 lệch giữa `nguong_so` và `muc` (nặng)

- A1: `nguong_so` ghi "shot trung bình 1,2-2,5 s" nhưng mức 4 chỉ cho 1,2-1,5. Video 2,3 giây đạt `nguong_so` mà chỉ được mức 2.
- A5: `nguong_so` ghi "≤3,5 từ/giây" nhưng mức 4 đòi ≤2,5. Video 3,0 từ/giây đạt `nguong_so` mà chỉ được mức 3.

Đây đúng loại lỗi mà `KET-QUA.md` đã ghi nhận từ vòng 1: rubric tự viết ngưỡng rồi chấm khác ngưỡng.

Sửa: `nguong_so` phải là ngưỡng của mức 4, không phải ngưỡng của mức 3. Nếu muốn giữ ngưỡng rộng hơn thì tách thành `nguong_dat` và `nguong_diem_4`.

### Lỗi 3. A10 mức 2 nói tới mốc 30-35 giây (nặng vừa)

Video trong đề tối đa 30 giây, nên "CTA xuất hiện ở 30-35 s" là mốc không tồn tại. Di chứng của mẫu 60 giây.

Sửa: mức 2 đổi thành "CTA ở 28-30 giây hoặc ở 85-100% thời lượng".

### Lỗi 4. A6 đá nhau với rubric tuân thủ (cần anh quyết)

A6 mức 4 ghi "không khối chữ nào nằm trong dải y>1650", còn rubric tuân thủ cho safe-zone tới 1700. Chữ ở y=1680 sẽ qua cổng tuân thủ và bị trừ điểm thẩm mỹ, cùng một lỗi hai kết luận.

Chọn một: hoặc đưa A6 về 1700 cho khớp, hoặc ghi rõ "1650 là ngưỡng thẩm mỹ khắt khe hơn ngưỡng đăng được, chữ trong 1650-1700 vẫn đăng được nhưng mất điểm".

### Lỗi 5. Không có quy tắc xử lý khi các điều kiện trong cùng một mức mâu thuẫn (nặng)

Mỗi mức là một cụm điều kiện nối bằng "và". Ví dụ A9: loudness đúng -14 LUFS nhưng nhạc chỉ kém giọng 5 dB thì không mức nào mô tả (mức 2 đòi 8-12 dB, mức 1 đòi loudness lệch). A5, A2, A8 đều có kiểu này.

Sửa: thêm một dòng vào `cach_tinh`:

> Mức của tiêu chí = mức cao nhất mà **toàn bộ** điều kiện của mức đó đúng. Nếu không mức nào đúng hoàn toàn, lấy mức thấp nhất trong các điều kiện đã đạt trừ 1, sàn là 0.

## 3. Ba điểm đáng giữ, đừng sửa

- **Trường `do_bang`.** Mỗi tiêu chí ghi rõ đo bằng công cụ nào. Bốn bài trước không có trường này, nên tiêu chí nào cũng có thể bị chấm bằng cảm giác mà không ai phát hiện.
- **Năm bậc chứ không ba.** Mức 1 và 3 có mô tả riêng, nên video không còn bị dồn vào 0/2/4. Đây là chỗ bốn bài trước yếu nhất.
- **Giữ đúng cam kết "chưa có bộ cặp".** Nó ghi `null` và nói rõ đang chờ, không bịa con số hiệu chuẩn. Bài D3 từng bịa đúng kiểu ngược lại.

## 4. So với bốn bài vòng trước

| | D1 | D2 | D3 | D4 | Bài này |
|---|---|---|---|---|---|
| Có trường `do_bang` | không | không | không | không | **có, 10/10** |
| Số bậc mỗi tiêu chí | 3 | 3 | 3 | 3 | **5** |
| `nguong_so` khớp `muc` | có | có | có | có | **lệch 2 chỗ** |
| Tự khai giới hạn | 2 mục | 2 mục | 2 mục | 2 mục | **7 mục** |

Bài này khá hơn hẳn về cấu trúc, nhưng vẫn phạm đúng lỗi cũ: ngưỡng tự viết rồi chấm lệch ngưỡng. Đó là lỗi của mọi model, không riêng model yếu. Nên giữ mục kiểm "nguong_so khớp muc" trong nghiệm thu.

## 5. Việc tiếp

1. Sửa 3 lỗi máy móc (1, 2, 3) rồi dùng được ngay.
2. Lỗi 4 và 5 cần anh quyết: ngưỡng 1650 hay 1700, và cách chấm khi điều kiện mâu thuẫn.
3. Bộ 30 cặp hiệu chuẩn vẫn là khâu chưa có. Rubric này chưa được coi là đã kiểm chứng cho tới khi có.
