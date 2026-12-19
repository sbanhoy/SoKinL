# PHIEU-GEM-57: chấm 7 hiệu ứng đợt 1B (kit bylucus) (chấm độc lập), thang 100 mỗi hiệu ứng

- Bậc R0 (chỉ xem, chỉ viết báo cáo). Chỉ huy giao 19/12/2026.
- Lưu ý: nhãn giây của lưới nằm đè góc trên trái từng khung; đừng tính nó là lỗi của video (mở MP4 nếu nghi chữ bị che).
- Thư mục: `work/2026-12-18-art-direction-hieu-ung/dot1/`. Mỗi hiệu ứng có video `<n>.mp4` (9:16, không tiếng) + lưới 10 khung/giây `luoi-<n>-a.jpg` (0 → 2,5 s), `luoi-<n>-b.jpg` (2,5 s → hết), nhãn giây ở góc.
- Báo cáo: `work/2026-12-18-gem/BAO-CAO-GEM-57.md` + 1 dòng `.agents/inbox/claude/TU-GEM-20261219-57.md`.

## Luật
1. **Chỉ xem lưới/video + đọc đề bài bên dưới.** Không mở mã, phiếu thiết kế, RESULT, PHAN-HOI hay tài liệu khác về các hiệu ứng này.
2. **Xem thật, không đoán.** Không xem được hình thì ghi ngay dòng đầu báo cáo rồi dừng. Chuyển động soi trên lưới 10 khung/giây, không kết luận «đứng im» từ 1 khung.
3. Không sửa, không render, không xoá file nào.

## Đề bài (chỉ cái này)
Thư viện hiệu ứng cho video người tự quay nói chuyện (A-roll là người nói ở nhà). Đợt này là 7 cảnh B-roll toàn màn hình theo một bộ kiểu «premium» của tác giả khác: chiều sâu 3D thật, nhiều lớp cùng chuyển động, chuyển động vượt nhẹ rồi lắng, nhãn nhỏ đánh số (số + tên đậm + dòng mono + đường dẫn), không khung nào đứng yên, đọc được trong < 3 s; cảnh kết bằng việc trả về người nói. Mục tiêu: một editor chuyên nghiệp xem phải muốn học. Số liệu trên màn (toạ độ, km, dung lượng) phải đúng hoặc cộng đúng.

| n | Tên | Ý |
|---|---|---|
| drone-map.v1 | Bản đồ | Bản đồ 3D TP.HCM, tuyến Bến Thành → Nhà thờ Đức Bà → Landmark 81, đếm km, lặn vào người nói |
| listing-card.v1 | Tách lớp | «4 lớp của một video»: 4 tấm nổi tách ra, tấm A-roll phẳng lại thành người nói |
| before-after.v1 | Trước / sau | Thư mục file lộn xộn lau sang một video gọn |
| globe.v1 | Quả cầu | Hà Nội → TP.HCM, đếm km đường chim bay |
| teardown.v1 | Tháo rời | 7 lớp điện thoại bật ra, lao vào ống kính ra người nói |
| blueprint.v1 | Bản vẽ | Phố nhìn cao hoá bản vẽ kỹ thuật, cảnh thật tràn qua nét |
| drone-hud.v1 | Khung ngắm | HUD khoá mục tiêu ngay trên người nói |

## Việc (cho từng hiệu ứng)
1. **Bằng chứng đã xem:** tả 1 câu khung ở 1,0 s và 3,0 s.
2. **Chấm thang 100**, mỗi mục 1 dòng lý do có mốc giây: Concept, ý đồ 20 · Bố cục, thứ bậc 10 · Chữ (cỡ, dấu tiếng Việt, khoảng cách, chữ–người) 15 · Chuyển động (nhịp, lấy đà, dừng, chuyển cảnh, đoạn đứng chết) 20 · Chiều sâu, ánh sáng, chất liệu 10 · Màu, nhất quán 10 · Độ sạch kỹ thuật 5 · **Wow / muốn học 10**.
   **Loại thẳng dù tổng cao:** dấu tiếng Việt lệch/rơi · chữ sai hoặc chữ giả lặp · nhãn/khung đè mắt/miệng · mảng đen hở · đứng im > 0,8 s không lý do.
3. **Tổng** + mốc: < 70 làm lại · 70–79 sửa · ≥ 80 đạt.
4. **Nếu chỉ sửa 3 thứ:** sửa gì, giây nào, thành thế nào (đo được).
5. Cuối báo cáo: bảng 7 dòng `n | tổng | đạt/sửa/làm lại`.
