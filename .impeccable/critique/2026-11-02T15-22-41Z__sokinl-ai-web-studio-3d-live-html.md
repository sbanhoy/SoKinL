---
target_identity: "file:/Users/luongthanhvanlong/VScode/Content Creater/sokinl-ai/web/studio-3d-live.html"
target_fingerprint: "sha256:9ab91398881283450bbc7fb0c2895762b2b895697f42cbe139d0768a475661e1"
target_path: /Users/luongthanhvanlong/VScode/Content Creater/sokinl-ai/web/studio-3d-live.html
timestamp: 2026-11-02T15-22-41Z
slug: sokinl-ai-web-studio-3d-live-html
---
# Impeccable critique — SoKinL studio

Target: sokinl-ai/web/studio-3d-live.html (served at http://127.0.0.1:4317/)
Mode: Persuade · Ngày: 2026-11-02

⚠️ DEGRADED: single-context (hai sub-agent A/B bị dừng sau hơn 20 phút không trả báo cáo)

## Assessment A — Design review

**Design specificity (3 câu).** Trang không giống template AI thông thường: có lưới thẻ video mẫu thật, chữ tiếng Việt đúng ngữ cảnh bán hàng/dạy học, và bảng thông số 75S/9:16. Nhưng phần khung (logo, hai tab xem, dải chip lọc, lưới thẻ, ô nhập câu) là bố cục quen thuộc của mọi studio AI. Bản sắc nằm ở nội dung mẫu và ngôn ngữ, chưa nằm ở hình thức.

**Heuristic (0-4)**

| # | Heuristic | Điểm | Ghi chú |
|---|---|---|---|
| 1 | Trạng thái hệ thống | 3 | Có tab, chip lọc, trạng thái thẻ; thiếu phản hồi khi đang tải mẫu |
| 2 | Khớp thế giới người dùng | 3 | Tiếng Việt tự nhiên, ví dụ thật; thuật ngữ "kit/gate" còn lọt ra ngoài |
| 3 | Tự do và kiểm soát | 3 | Đổi kiểu xem, đổi bộ lọc đều nhẹ; không có bước lùi rõ |
| 4 | Nhất quán | 3 | Hai kiểu xem cùng dữ liệu nhưng nhãn khác nhau |
| 5 | Phòng lỗi | 2 | Thẻ thiếu ảnh mẫu vẫn nằm đầu lưới; bấm cả thẻ là hành động ngầm |
| 6 | Nhận ra thay vì nhớ | 3 | Thẻ có mô tả KẾT QUẢ/DÀNH CHO AI/CẦN ĐƯA GÌ |
| 7 | Linh hoạt và hiệu quả | 2 | Auto-route bị ẩn; không có đường tắt cho người đã biết mình muốn gì |
| 8 | Thẩm mỹ và tối giản | 3 | Sạch, nhưng meta trên thẻ dày |
| 9 | Giúp nhận ra và phục hồi lỗi | 2 | Trạng thái "Chưa có video mẫu" không nói phải làm gì tiếp |
| 10 | Trợ giúp và tài liệu | 2 | Không có hướng dẫn lần đầu, không có mẫu câu gợi ý ở màn đầu |

Tổng 26/40 (2,6/4).

**Cognitive load.** Màn đầu mobile có khoảng 8-9 lựa chọn cùng lúc: 2 tab xem, 4 chip lọc, 2,5 thẻ. Vượt ngưỡng 4 lựa chọn mà người mới xử lý thoải mái. Cột meta 3 dòng trên mỗi thẻ làm tăng tải đọc.

**Emotional journey.** Vào trang: tò mò (thẻ mẫu đẹp) → hụt (thẻ đầu trống ảnh, không biết bấm đâu) → chỉ hồi phục nếu người dùng tự đoán là bấm cả thẻ. Điểm kết (đáy trang) yếu: khối donate một câu, không có lời mời quay lại hay nhắc "miễn phí".

**Điểm mạnh thật**
1. Thẻ mẫu có thông số thật (75S, 9:16) tạo cảm giác xem được kết quả, không phải lời hứa.
2. Chữ tiếng Việt đúng giọng người bán hàng, không phải bản dịch máy.

**Vấn đề ưu tiên**
1. **CTA chìm.** Chip "Tất cả 16" nền đen là thứ nổi nhất màn hình, còn hành động chính chỉ là mũi tên nhỏ trên thẻ. Sửa: thêm nhãn "Dùng mẫu này" trên thẻ đang focus, hoặc một nút cố định "Tạo video từ mẫu".
2. **Thẻ đầu tiên trống ảnh.** "Chưa có video mẫu" ở vị trí đầu lưới làm giảm tin ngay giây đầu. Sửa: đẩy thẻ có poster lên trước, thẻ trống xuống cuối.
3. **Meta dày trên mobile.** Ba dòng 12px mỗi thẻ. Sửa: chỉ giữ "KẾT QUẢ", hai mục còn lại vào chi tiết khi bấm.
4. **Không có đường cho người chưa có ý tưởng.** Positioning của sản phẩm là "cung cấp ý tưởng", nhưng màn đầu bắt chọn mẫu. Sửa: một dòng "Chưa biết làm gì? Kể một câu, studio chọn kiểu" ngay dưới ô nhập.
5. **Trạng thái tải và lỗi không hiện.** Không thấy phản hồi khi lưới đang tải hoặc khi mẫu lỗi.

**Red flags.** Người mới nhìn 5 giây: hiểu "đây là nơi chọn mẫu video", không hiểu "miễn phí, chạy trên máy, không cần tài khoản" vì câu đó nằm ở đáy.

## Assessment B — Detector + browser evidence

Trước khi sửa: 139 finding ở scan source, 76 finding ở scan trang render (33 tương phản, 16 cỡ chữ, 18 line-height).

Sau khi sửa:
- Scan source `sokinl-ai/web`: 7 advisory.
- Scan trang render `http://127.0.0.1:4317/`: 2 advisory (em-dash trong copy, thẻ lồng thẻ ở ô chat).

Đã sửa: token muted #776e5e → #6b6252, #8a7f6a → #6e6452, #86868b → #6b6b73, #6e6e73 → #63636a, #a3541f → #94491a, #8f6412 → #7d570f; chữ dưới 11px nâng lên 11-12px; line-height 1.25 → 1.32; badge trắng trên nền xám đổi sang nền đặc #111113.

Browser overlay: không chạy được trong lượt này (sub-agent B dừng trước khi inject), nên phần bằng chứng browser chỉ có scan URL ở trên.
