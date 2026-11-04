# Shotlist — Lộ trình tự học tiếng Anh giao tiếp 90 ngày

| # | giây | scene type | on-screen text | voiceover | asset |
|---:|---|---|---|---|---|
| 1 | 0–3 | `roadmap-hook` | **TIẾNG ANH GIAO TIẾP 90 NGÀY**<br>3 mốc kiểm tra | Bận đi làm? Thử lộ trình tiếng Anh 90 ngày. | Timeline SVG tự dựng; `sokinl-brand/assets/logo-dark-bg.png` xuất hiện nhỏ từ khoảng 1 s. |
| 2 | 3–10 | `milestone` | **NGÀY 30**<br>Phản xạ câu hỏi cơ bản | Ngày 30, luyện phản xạ câu hỏi cơ bản: chào hỏi, giới thiệu và trả lời ngắn. | Nút 30 active màu mint; icon hội thoại tự dựng hoặc Tabler kèm license manifest. |
| 3 | 10–17 | `milestone` | **NGÀY 60**<br>Hội thoại công việc | Ngày 60, tập hội thoại công việc: trình bày việc đang làm, hỏi và xác nhận thông tin. | Nút 60 active; hai bong bóng thoại; không dùng logo hoặc giao diện công ty thật. |
| 4 | 17–24 | `milestone` | **NGÀY 90**<br>Thuyết trình 2 phút | Ngày 90, thử thuyết trình hai phút về chủ đề quen thuộc, ghi hình rồi tự xem lại. | Nút 90 active; khung điện thoại ghi hình và nút phát lại, đồ họa vector tự dựng. |
| 5 | 24–30 | `roadmap-cta` | **LƯU LỘ TRÌNH**<br>Bắt đầu từ mốc đầu tiên | Tiến độ tùy nhịp luyện tập. Lưu lộ trình và bắt đầu từ mốc đầu tiên. | Timeline đủ ba nút; logo SoKinL AI và CTA; không thêm giá hoặc thông tin khóa học. |

- Khung 1080×1920, 30 fps; nền `#080d10`, chữ `#e9f1ee`, mint `#52d6a4`, teal `#264a40`, amber `#ffc21a`.
- Chuyển cảnh bằng cut; chuyển động từ `useCurrentFrame()` nếu triển khai bằng Remotion. Không dùng `useFrame()`.
- `captions.srt` là timing nháp theo script; phải align lại từ voiceover thật trước Gate B.
