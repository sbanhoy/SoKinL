# 30 CẶP HIỆU CHUẨN — anh Long làm, không phải máy làm

Rubric thẩm mỹ chỉ là thang đo tay nghề cho tới khi có bộ này. Mục đích: kiểm xem điểm rubric có trùng với cảm nhận thật không.

Quyết định kèm theo: ngưỡng A6 chốt 1650 (khắt khe hơn 1700 là ngưỡng đăng được).

## 1. Lấy cặp nào

- **30 cặp**, mỗi cặp 2 video cùng chủ đề, cùng độ dài (±3 giây), khác nhau ở **cách dựng**, không khác ở nội dung.
- Nguồn có sẵn trong máy: `out/g3-samples/*/master-9x16.mp4` có 12 bản, 8-24 giây. Chưa đủ 30 cặp, nên cần thêm từ các bản render cũ trong `out/`, `demo/`, `verify-fix-1105/out/`.
- Cặp tốt là cặp mà hai bản **đều đăng được** (cùng đạt cổng tuân thủ), chỉ khác nhau ở độ hay. Cặp có một bản lỗi kỹ thuật thì bỏ, vì cái đó rubric tuân thủ đã bắt.

## 2. Anh chấm thế nào

- Xem từng cặp, chọn **A hoặc B**. Không cho điểm, không xếp hạng 1-10.
- Không xem điểm rubric trước khi chọn. Chọn xong mới đối chiếu.
- Thấy hai bản ngang nhau thì ghi **HÒA**, đừng ép chọn. Hòa là dữ liệu thật, và nếu quá nửa số cặp hòa thì rubric đang chia nhỏ quá mức.
- Mỗi cặp ghi một câu lý do. Câu đó là vàng, vì nó cho biết tiêu chí nào thực sự tạo khác biệt.

## 3. Ghi vào đâu

Một dòng một cặp, đúng định dạng này:

| # | video A | video B | chọn | lý do 1 câu |
|---|---|---|---|---|
| 1 | out/g3-samples/farm/master-9x16.mp4 | out/g3-samples/comic/master-9x16.mp4 | A | Cắt nhanh hơn ở 3 giây đầu, chữ to hơn |

## 4. Khi nào coi là xong

- Đủ 30 cặp có chọn.
- Chấm 30 cặp đó bằng rubric thẩm mỹ, xem bản điểm cao có trùng bản anh chọn không.
- **Trùng ≥70%** (21/30 cặp): rubric dùng được.
- **50-69%**: sửa trọng số, chạy lại.
- **Dưới 50%**: rubric đang đo sai thứ. Xem lại 10 nhóm, đừng sửa người chọn.
- Chạy lại mỗi tháng một lần, vì cảm nhận đám đông trôi.

## 5. Tiến độ

- [ ] Cặp 1-10
- [ ] Cặp 11-20
- [ ] Cặp 21-30
- [ ] Chấm bằng rubric
- [ ] Ghi tỷ lệ trùng vào `hieu_chuan.ty_le_trung`
