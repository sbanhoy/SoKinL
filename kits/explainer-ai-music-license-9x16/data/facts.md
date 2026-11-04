# Facts trace — explainer-ai-music-license-9x16

Video: "AI tìm nhạc cho video" (9:16, 82.3 s, tiếng Việt, chỉ nhạc nền, không voice/caption).
Nguồn facts duy nhất: `../agentvid-kits-2026-10/FACTS-free-music-sfx.md` (ngày 2026-10-22) + BRIEF.md cùng thư mục.
Mọi con số trên màn hình đều là **ví dụ minh hoạ**, có credit ở outro: "Số liệu là ví dụ minh hoạ, không phải cam kết".

## Claim → nơi hiển thị → trạng thái

| # | Claim on screen | Scene/field | Cơ sở | Trạng thái |
|---|---|---|---|---|
| 1 | "2–3 giờ mỗi video" | intro.line1 | FACTS §4 "ví dụ 2–3 tiếng/video" | ví dụ — đúng như nguồn; không hứa |
| 2 | "Hôm nay: 3 video cần nhạc" (counter 3) | intro.prompt | nhịp làm việc shop/agency, ví dụ | ví dụ (số đếm = 3 video) |
| 3 | "Mò nhạc, nghe thử" 2h + "Đọc giấy phép" 0.5h + "Ghi nguồn" 0.5h = "Mất 3 giờ mỗi video" | scene 1 day-timeline | FACTS §4 các bước mò kho → nghe thử → tải → đọc giấy phép → ghi nguồn | ví dụ, cộng đúng 3 h; 3 khớp hook "2–3 giờ" (đầu mút trên) |
| 4 | "Làm tay" 4 bước / "3 giờ" vs "Có agent" 3 bước / "20 phút" | scene 2 before-after | FACTS §4 bước làm tay; quy trình agent 3 bước (FACTS §4 giải pháp) | ví dụ; không phải cam kết thời gian |
| 5 | Agent 3 bước: nghe yêu cầu (vui tươi, 30 giây) → lọc bài có giấy phép → báo lại kèm nguồn, giấy phép | scene 3 flow-3step | FACTS §4 giải pháp (1) nghe brief mood/thời lượng (2) lọc track/SFX có giấy phép (3) báo lại kèm nguồn + giấy phép để người duyệt | đúng cơ chế nguồn, diễn đạt đời thường |
| 6 | Chat: "Video 30 giây, vui tươi." → "Có 3 bài hợp giấy phép." → "Bài 2 ổn, gửi nguồn nhé." → "Đã gửi nguồn và giấy phép." | scene 4 chat | hội thoại mẫu minh hoạ quy trình ở FACTS §4 | ví dụ minh hoạ, không phải log thật |
| 7 | "40–60 giờ" + "20 video" mỗi tháng | scene 5 stat | 20 video/tháng × 2–3 giờ = 40–60 giờ; FACTS §4 "ví dụ ~40–60 giờ/tháng nếu làm 20–25 video" (dùng 20 video cho khớp phép nhân 20×2–3) | ví dụ, phép nhân khớp; credit ngay trong video |
| 8 | "Trợ lý nhạc riêng" — nghe đúng không khí/độ dài, lọc bài có giấy phép, **không** tự đăng/tự mua | scene 6 analogy | ẩn dụ đời thường theo BRIEF; giới hạn "không tự đăng, tự mua" giữ đúng vai người duyệt | ẩn dụ, không phải claim năng lực |
| 9 | Checklist: chọn kho nhạc có giấy phép / lưu link + giấy phép / giao việc lặp cho agent | scene 7 checklist | FACTS §1–2 (mỗi kho mỗi license khác nhau, phải đọc/ghi nguồn) + BRIEF §2 | lời khuyên an toàn, không bịa nguồn |
| 10 | "Số liệu là ví dụ minh hoạ, không phải cam kết" | outro.credit | yêu cầu BRIEF §2, FACTS §4 | credit bắt buộc |

## Những gì KHÔNG xuất hiện (đã kiểm bằng gate A)
- Không tên thương hiệu/nền tảng thật (kể cả kho nhạc) — dùng "kho nhạc", "kho nhạc có giấy phép".
- Không từ kỹ thuật: API, prompt, token, model, LLM, workflow, webhook.
- Không hứa kết quả ("an toàn 100%", "không bao giờ bị tắt tiếng", "tiết kiệm chắc chắn").
- Không testimonial, không logo bên thứ ba; watermark "AV" tự tạo (Pillow, 1 màu, nền trong suốt).
- Không nói "9/9 kho dùng thương mại tự do" (FACTS §3 cấm); video này còn không nêu số kho.

## Nhạc nền / license
- Bed: `assets/audio/bgm-default.m4a` đóng gói trong skill `explainer-ai-for-business-music` (LICENSE.txt mục 5: dùng được cho video thường; **quảng cáo trả phí phải thay track có license**). Sync đã cắt/lặp + loudnorm I=-17, TP=-1.5 thành `assets/audio/bgm.m4a` 82.3 s.
- Intro SFX: `assets/audio/sfx-intro.m4a` của theme (0.8 s, volume 0.5).
- Font: Be Vietnam Pro + Mali (OFL, đóng gói trong skill).
