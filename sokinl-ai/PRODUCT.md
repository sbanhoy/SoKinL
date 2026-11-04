# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Đa người dùng, miễn phí hoàn toàn: người bán nông sản/đặc sản, người làm nội dung công nghệ, creator cá nhân, giáo viên tiếng Anh, người làm showreel. Họ có nguyên liệu (ảnh, clip điện thoại, vài câu mô tả) và một ý tưởng còn mơ hồ, không phải kỹ năng dựng phim.

**Đã bỏ passcode ngày 2026-11-02. Studio mở công khai, chưa có xác thực nào.** Không tài khoản riêng, không tách dữ liệu giữa người dùng, người vào bằng link là dùng được. Xác thực thật (OTP Zalo) để sau; trước mắt mời tay từng người bằng link. Đây chưa phải multi-tenant.

## Product Purpose

Biến ảnh, clip điện thoại và một câu mô tả thành video dọc 1080×1920 hoàn chỉnh (giọng đọc, phụ đề khớp audio, nhạc, poster, báo cáo QC) mà người dùng không phải mở phần mềm dựng phim nào. Thành công là người không biết dựng phim vẫn ra được video đăng được, và ra được ngay trong buổi tối họ nảy ra ý tưởng.

## Positioning

SoKinL AI cung cấp **ý tưởng**, không chỉ cung cấp công cụ. CapCut, Canva hay bất kỳ app Pro/VIP nào cũng chỉ là cái khuôn: người không có ý tưởng thì khuôn đắt mấy cũng vứt xó. SoKinL đi ngược lại: hiểu câu mô tả tiếng Việt, tự chọn kit/style/nhạc phù hợp, tự soạn kịch bản và dựng, rồi trả video kèm báo cáo chất lượng. Làm miễn phí, vì cộng đồng, để người Việt bán được hàng và kể được ý tưởng của mình.

## Operating Context

- Studio chạy **trên Mac này**, mở public qua Cloudflare Named Tunnel: `studio.kimminso.com`, `flow.kimminso.com`, local `127.0.0.1:4317` (Flow `4318`).
- Người dùng vào bằng trình duyệt điện thoại/laptop, không cần đăng nhập. Route `/login` còn trong code nhưng không còn chặn.
- `flow.kimminso.com` từng bị chặn thêm một lớp Cloudflare Access; đã xoá app đó 2026-11-02 để mở công khai. `dsh.kimminso.com` và `house.kimminso.com` vẫn còn Access, không đụng.
- Luồng chính trong app: **Nguyên liệu → Nội dung → Dựng phim → Xuất bản**, có "Bản nâng cao" cho người biết kit/gate/segment.
- **Donate**: khối cuối trang, một câu "Mời mình ly cà phê" + **QR ZaloPay ME** của Lương Thanh Văn Long (ảnh: `web/media/donate-qr.jpg`). Đã dựng 2026-11-02 trên trang live (`studio-3d-live.html`) và trang `index.html`.
- **Ngưỡng thuê VPS**: chỉ thuê VPS mạnh khi tiền donate đạt **5 lần tiền thuê VPS tháng** (VPS mạnh ước ~5 triệu/tháng, tức ngưỡng ~25 triệu/tháng tiền donate). Trước ngưỡng đó vẫn chạy trên Mac.
- Có **Auto-route**: dán một câu yêu cầu, hệ thống chọn Farm/Tech/Flow + style + runtime + voice (`app/router.mjs`, `ROUTING.md`).
- Dựng video chạy pipeline local bằng ffmpeg/Node, có gate A (nội dung) và gate B (khung hình) chặn trước khi render (`app/kits.mjs`).
- Chưa có kế hoạch kỹ thuật cho việc dời VPS (storage, tunnel, ffmpeg/Docker trên Linux).

## Capabilities and Constraints

Đã có: 8 kit dọc (farm market, tech brief, comic hype, option compare, explainer, product promo, profile intro, english lesson), quickstart nhận tệp + link Drive, sửa lời thoại/tiêu đề/giọng, chạy pipeline, xem A/B, xuất video + phụ đề + poster + QC, Auto-route, module Flow riêng.

Ràng buộc cứng (đã chốt, future work không được phá):

1. Chạy local trên Mac này, public qua tunnel, hiện **không xác thực** (đã bỏ passcode 2026-11-02). Hàng rào hiện có chỉ là rate limit: 600 request/phút/IP và 40 lượt đường nặng/phút/IP. Khi có OTP Zalo thì đó là lớp xác thực thay thế, không quay lại passcode dùng chung.
2. **0 đồng khi render**: không gọi API trả phí cho voice/nhạc/render; dùng VieNeu local, nhạc CC0 hoặc synth tự soạn. Token chỉ dùng khi nhờ AI viết nội dung mới hoặc bật reviewer.
3. Tiếng Việt đúng dấu; phụ đề khớp audio thật từng cụm, không ước lượng.
4. Giao diện giấy–mực, serif, một accent; không gradient, không neon, không emoji.
5. Media của người dùng (ảnh/clip) không rời khỏi máy, không upload lên cloud storage.

Chưa quyết: cách dựng OTP Zalo (ZNS tính phí mỗi tin, đụng ràng buộc 0 đồng; hiện chọn hướng "chưa làm xác thực, mời tay từng người"), ảnh QR donate (anh Long sẽ gửi), cơ chế tài khoản riêng khi đông người dùng, quota/chống lạm dụng.

## Brand Commitments

Tên **SoKinL AI**, thương hiệu con **SoKinL Flow**. Giọng tiếng Việt, thân mật, nói việc thật, không giật tít. Bảng màu giấy–mực (`web/simple.css` tokens), chữ serif, không gradient/neon/emoji.

## Evidence on Hand

Có thật trong repo: 8 kit + playbook, router + bảng ví dụ đã test (`ROUTING.md`), gate A/B, pipeline render, 2 video demo, ảnh chụp giao diện trong `docs/*.png`, tài liệu chuẩn nội dung (`docs/CONTENT-STANDARD-*`). Chưa có: testimonial, số liệu người dùng, doanh thu, đánh giá báo chí. Không được bịa các mục đó.

## Product Principles

1. **Ý tưởng trước, công cụ sau.** Mọi tính năng phải giúp người chưa có kịch bản đi từ câu mô tả tới video, không bắt họ học thuật ngữ dựng phim.
2. **Miễn phí là tính năng, không phải khuyến mãi.** Quyết định kỹ thuật nào đẩy chi phí sang người dùng phải bị từ chối.
3. **Ý tưởng của người dùng là của họ.** Media không rời máy; không dùng nội dung của họ để huấn luyện hay trưng bày khi chưa xin phép.
4. **Chặn cái dở trước khi xuất.** Gate A/B tồn tại để người dùng không đăng video hỏng, kể cả khi họ không biết nó hỏng.
5. **Tiếng Việt là người dùng đầu tiên.** Đúng dấu, đúng nhịp nói, đúng cách người Việt bán hàng và giải thích.
