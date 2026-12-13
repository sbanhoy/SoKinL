# KIT-website-build-reel — research (G1)

- Ngày: 2026-11-06
- Kit: `website-build-reel` — video 16:9, 15–25s, "website tự dựng lên".
- Nguồn gói: `~/Downloads/website-build-reel.zip` (Võ Quốc Cường / AgentVid, làm bằng ReelCrew).

## 1. Ba nguồn

| # | Nguồn | Ngày truy cập | Lấy được gì | Độ tin |
|---|---|---|---|---|
| 1 | https://reelcrew.io | 2026-11-06 | ReelCrew là bộ 17 công cụ + 19 skill template cho Claude Code/Codex, chạy local; AgentVid Bundle 3 skill/10 mẫu; có skill "video trang web" trong danh mục cập nhật 27/10/2026 | Cao (trang chủ nhà phát hành) |
| 2 | https://reelcrew.io/cap-nhat | 2026-11-06 | Nhật ký phát hành: skill `mascot-3d`, `machine-explainer`, `whiteboard`, `beat-motion`… xác nhận ReelCrew đóng gói skill theo ngành, không phải template đơn lẻ | Cao |
| 3 | https://voquoccuong.com | 2026-11-06 | Website mẫu của video demo (21s): bố cục hero/cards/stats/CTA, font và màu dùng trong bản mẫu gốc | Cao (site thật của tác giả) |
| 4 | `website-build-reel/README.md` + `skill/SKILL.md` trong gói | 2026-11-06 | Quy trình 13 bước, thông số 1920×1080, 15–25s, −14 LUFS, 5 cursor tên, wireframe xanh, CTA bấm đúng drop nhạc; demo 21s cho voquoccuong.com | Cao (tài liệu gốc kèm sản phẩm) |

Nguồn tham chiếu hình ảnh: `demo/demo-voquoccuong-com.mp4` + `demo/demo-contact-sheet.jpg` trong gói.

## 2. Khuôn nội dung

- **Hook 0–3s:** trang bắt đầu ở hero, khung xương xanh hiện trước, con trỏ đầu tiên bấm đặt khối.
- **Thân 3–16s:** camera cuộn theo trang; mỗi section (hero → cards → stats → CTA) lắp từng khối; số đếm tăng; nhãn kích thước "500 × 500" là chi tiết nhận diện.
- **Kết 16–21s:** 5 con trỏ tụ về nút CTA, một con trỏ bấm đúng phách drop; footer band đóng phim.
- Tỷ lệ 16:9 (1920×1080), 30fps, không voice, nhạc synth + click.

## 3. Số liệu và claim

- Mọi số trên màn hình lấy từ chính website (counter `data-count`), không được bịa.
- Chữ lấy từ site, rút gọn; không thêm quote/giải thưởng/khách hàng không có trên site.
- Màu/font/ảnh lấy từ site; không thay font giống tự chế.

## 4. Claim bị cấm

- Không hiển thị số liệu không có trên site.
- Không dùng logo/ảnh khách hàng khi chưa có quyền.
- Không nói "tăng trưởng X%" nếu site không ghi.

## 5. Luật tách (G2)

| Kit gần nhất | Khác ở đâu |
|---|---|
| `saas-demo` | `saas-demo` quay màn hình thật + lướt chuột; kit này **không quay** mà dựng lại trang bằng DOM, mỗi khối là wireframe có nhãn kích thước rồi mới lắp nội dung |
| `profile-intro` | cùng 16:9 và cùng lấy dữ liệu từ website, nhưng `profile-intro` là showreel hồ sơ (người, dự án, ảnh); kit này là **quá trình trang tự dựng**, nhân vật là con trỏ có tên |
| `app-teardown` | cùng ngôn ngữ "kỹ thuật", nhưng bóc thiết bị 3D; kit này bóc bố cục trang web 2D |

Dự án không khớp (muốn quay site thật): dùng `saas-demo`, không đẻ thêm kit.
