# BÀI HỌC THIẾT KẾ & KIỂM SOÁT CHẤT LƯỢNG (CHỐT 19/12/2026)

Nguồn: đánh giá của ChatGPT (`https://chatgpt.com/s/t_6b2547cb1dcc8191acf57e070f12712b`, 4.5/10 cho bản tập 7 hiệu ứng B-roll) + đối chiếu thực tế từ v1–v3 sang v4 (`tap-7-broll-gem-v4.mp4`, được anh Long đánh giá tốt hơn bản cũ nhiều).

## 1. Lỗi gốc (không phải lỗi từng khung)
1. **Nhảy thẳng từ mô tả sang render:** làm v1 → v2 → v3 khi chưa giải quyết đầu vào (footage thật hợp mood, tiếng/nhịp) và công cụ (2D warp Python/PIL không thay được compositing/3D thật).
2. **Tự chấm, tự khen:** người dựng không được tự nghiệm thu sản phẩm của mình.

## 2. 6 lỗi hệ thống cần chặn ở quy trình
1. **Thiếu Art Direction:** phải chốt concept, moodboard, visual hierarchy theo nội dung cảnh trước khi dựng.
2. **Typography yếu:** khoá font Việt hoá chuẩn (`Lora`, `Be Vietnam Pro`); kiểm kerning, tracking, leading, contrast và quan hệ chữ–ảnh (cấm cắt chữ/vỡ dấu).
3. **Thiếu chiều sâu:** phân lớp foreground/midground/background, lighting, shadow, perspective và parallax thật.
4. **Motion chưa có chủ đích:** timing, easing, anticipation, follow-through phải bám voice-over/SFX, không chạy công thức đều.
5. **Không có Design System:** khoá 1 hệ thống màu, font, bóng, khoảng cách và quy tắc khi nào dùng nền sáng/nền tối.
6. **Chưa có khâu hậu kỳ:** bắt buộc có footage gốc độ phân giải thật, color grading đồng nhất, motion blur thật và âm thanh đồng bộ.

## 3. Điều thực sự tạo bước nhảy ở bản v4 (đã kiểm chứng)
1. **Đầu vào thật quyết định 70% chất lượng:** bỏ vòng lặp ping-pong 720p, dùng thẳng clip gốc 1080×1920 (`pexels/` + `aroll.mp4`) + `film-grain.png` — xem contact sheet toàn bộ footage **trước** khi xếp cảnh.
2. **Một hệ màu + grading chung cho toàn tập:** khoá `kem-burgundy-vang-lora` (`#FDEFD6`, `#731328`, `#FEC408`, `#160B0F`), kéo mọi clip Pexels và A-roll về cùng nhiệt màu, độ bão hoà và đường cong sáng tối để các cảnh khác nguồn vẫn ăn nhập nhau.
3. **Nội dung thật trên từng thành phần UI:** bỏ chữ giả lặp trong báo giấy (cảnh 04), thay bằng tiêu đề và cột bài tiếng Việt có nghĩa; có thanh tiến trình và header đồng bộ xuyên suốt.
4. **Hậu kỳ & âm thanh nhẹ nhưng có chủ đích:** thêm gradient scrim sau chữ đặt trên footage sáng (cảnh 01, cảnh 06), đổ bóng nhiều lớp + viền mảnh (`rim`), hạt phim 35mm động (điều tiết vừa đủ để file không phình nặng) và audio nền/foley chuyển cảnh đúng nhịp.
5. **Kiểm tra lưới khung hình (QA grid) trước khi bàn giao:** soi lại lưới 7 cảnh phát hiện ngay 2 lỗi chí mạng trước khi giao — cắt dấu `Ể` do `pad_y` của mask quá hẹp (cảnh 01) và header trắng mất tương phản trên tường sáng (cảnh 06).

## 4. Cổng nghiệm thu đề xuất (thang 100 điểm)
- Art Direction & Concept (20) · Composition & Hierarchy (15) · Typography (15) · Motion Design (20) · Lighting/Depth/Texture (10) · Color & Consistency (10) · Production Quality (10).
- `< 60` Reject · `60–69` thiết kế lại · `70–79` dùng cơ bản · `80–89` chuẩn sản xuất · `90+` Master Quality.
- **Không lấy điểm trung bình che lỗi chí mạng** (vỡ dấu, chữ giả lặp, footage lệch/méo → Reject ngay).

## 5. Quy tắc thi công từ đây
- **Không** tự lặp render nhiều vòng khi thiếu footage thật hoặc âm thanh gốc.
- Luôn kiểm tài nguyên trên ổ (`work/`, `assets/`), thiếu thì kiểm Google Drive trước khi dựng.
- Trước khi render mới: xem contact sheet footage, chốt **Art Direction + Design Spec**, render xong bắt buộc **soi QA grid** sửa dứt lỗi dấu/tương phản rồi mới gửi.
- Luôn giữ **báo cáo trung thực** về điểm còn hạn chế (ví dụ `aroll.mp4` sẵn có là cảnh ở nhà chưa mặc áo) và để anh Long / chỉ huy nghiệm thu.
