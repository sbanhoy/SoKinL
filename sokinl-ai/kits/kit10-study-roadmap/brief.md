# Brief — Lộ trình tự học tiếng Anh giao tiếp 90 ngày cho người đi làm

- **Chủ thể:** lộ trình tự học tiếng Anh giao tiếp 90 ngày cho người đi làm, gồm ba mốc 30, 60 và 90 ngày.
- **Mục tiêu:** giúp người xem hình dung việc cần luyện ở từng mốc và lưu lại lộ trình để bắt đầu; không bán khóa học.
- **Đối tượng:** người đi làm bận rộn, muốn luyện giao tiếp công việc ở mức cơ bản và có thể tự ghi âm hoặc ghi hình.
- **Nền tảng / tỉ lệ / thời lượng:** TikTok, Reels, Shorts; 9:16, 1080×1920, 30 fps, 30 giây.
- **Thông điệp chính:** chia việc tự học thành ba mốc kiểm tra để biết mình đang luyện gì tiếp theo.
- **Ba điểm nội dung:** ngày 30 luyện phản xạ câu hỏi cơ bản; ngày 60 tập hội thoại công việc; ngày 90 thử thuyết trình hai phút rồi tự xem lại.
- **Tone / visual direction:** rõ ràng, có năng lượng, không giật tít; một timeline xuyên suốt trên nền tối SoKinL AI, chữ Be Vietnam Pro.
- **Asset có sẵn:** logo và watermark trong `sokinl-brand/assets/`; icon/timeline dựng vector khi triển khai. Nhạc chỉ chọn từ nguồn có license và phải ghi manifest.
- **CTA:** “Lưu lộ trình và bắt đầu từ mốc đầu tiên.”
- **Nguồn các con số:** 30/60/90 ngày và thuyết trình hai phút đều từ task brief; không phải số liệu nghiên cứu hay cam kết kết quả.

## Ba giả định

1. Người xem có thể tự luyện nói và ghi hình bằng điện thoại; kit không cung cấp giáo viên hoặc chấm điểm.
2. Nội dung tập trung vào giao tiếp công việc phổ thông, không đi vào chuyên ngành hoặc chứng chỉ.
3. CTA duy nhất là lưu lộ trình; không dẫn tới trang bán hàng, không nêu giá và không hứa kết quả tuyệt đối.

## KPI đo sau khi phát hành

- **Giữ chân 3 giây:** số lượt còn xem tại giây 3 chia cho số lượt bắt đầu xem.
- **Xem hết:** số lượt xem đến giây 30 chia cho số lượt bắt đầu xem.
- Chưa có dữ liệu phát hành nên chưa đặt ngưỡng mục tiêu bằng số; ghi baseline từ video mẫu đầu tiên trước khi so sánh các bản sau.

## Stack dự kiến

- Render: Remotion + FFmpeg; motion từ `useCurrentFrame()`, không dùng `useFrame()`.
- Voice một take; captions align từ âm thanh thật; nhạc thấp hơn giọng và có license.
- Task này chỉ giao tài liệu. Engine, voice, video mẫu và Gate A/B/C chưa được tạo.
