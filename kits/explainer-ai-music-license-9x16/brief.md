# Brief — Video B: "AI agent tìm nhạc & kiểm tra bản quyền" (9:16, 82 s)

## 1. Mục tiêu
Video explainer dọc 9:16, tiếng Việt, **chỉ nhạc nền — không lời đọc, không caption**, cho người làm video
thuê cho shop/agency (không rành kỹ thuật). Mục tiêu: họ thấy việc mò nhạc + đọc giấy phép đang ăn 2–3 giờ mỗi video,
hiểu AI agent làm 3 bước thay họ, và biết bắt đầu từ đâu an toàn về bản quyền.

## 2. Người xem & nỗi đau
- Người dựng video cho shop/agency, làm 20–25 video/tháng.
- Mỗi video: lục nhiều kho nhạc → nghe thử → tải → đọc giấy phép → ghi nguồn/credit → vẫn sợ bị tắt tiếng/gậy bản quyền.
- Không muốn đọc tài liệu kỹ thuật; cần ngôn ngữ đời thường.

## 3. Thông điệp cốt lõi (đúng 1 câu)
"Agent nghe yêu cầu, lọc bài có giấy phép, báo lại kèm nguồn — người vẫn là người duyệt."

## 4. Cấu trúc 7 scene (fixed story của skill)
| # | Scene | Widget | Ý |
|---|---|---|---|
| intro | Notifications dồn + hook "2–3 giờ mỗi video / chỉ để mò nhạc nền?" | intro-notify | Nỗi đau thời gian |
| 1 | Thời gian trôi đâu? | day-timeline | Một ngày bị ăn 3 giờ (ví dụ) |
| 2 | Trước và sau | before-after | Làm tay 3 giờ vs có agent 20 phút (ví dụ) |
| 3 | Agent làm 3 bước | flow-3step | Nghe yêu cầu → lọc bài có phép → báo lại |
| 4 | Nhắn agent, nhận bài | chat | Hội thoại mẫu, agent gửi kèm nguồn |
| 5 | Mỗi tháng (ví dụ) | stat | 20 video × 2–3 giờ = 40–60 giờ |
| 6 | Hiểu nôm na | analogy | "Trợ lý nhạc riêng" — có giới hạn, người duyệt |
| 7 | Bắt đầu từ đâu? | checklist | Chọn kho có license, lưu nguồn, giao việc lặp |
| outro | Bắt đầu nhỏ, đo thời gian thật + nút "Chọn kho nhạc có giấy phép" + credit | outro-start | CTA + credit số liệu ví dụ |

## 5. Ràng buộc nội dung (bắt buộc)
- **Không** tên thương hiệu/nền tảng thật trên màn hình; **không** API/prompt/model/LLM/workflow/webhook.
- **Không** hứa kết quả, không "an toàn 100%", không nói thay người.
- Mọi số là **ví dụ**, credit "Số liệu là ví dụ minh hoạ, không phải cam kết" ở outro.
- Số khớp giữa intro/scene/stat: 2–3 giờ/video → 3 giờ (timeline, before-after) → 20 video × 2–3 = 40–60 giờ/tháng.
- Không voice, không caption: mỗi scene đủ lâu đọc (7–11 s), tổng 70–85 s.
- Safe zone TikTok (không chữ dưới đáy bị UI che), chữ không tràn/đè, dấu tiếng Việt đủ.

## 6. Kỹ thuật
- Skill: `~/.claude/skills/explainer-ai-for-business-music` (template copy, không sửa template gốc).
- HyperFrames 0.8.185, 1080×1920, 30 fps, H.264 + AAC 48k stereo.
- Nhạc: bed mặc định của skill (xem `data/facts.md` mục license); SFX intro của theme.
- Watermark: `assets/watermark.png` monogram "AV" tự tạo (Pillow, 1 màu, trong suốt).

## 7. Nguồn facts
`../agentvid-kits-2026-10/FACTS-free-music-sfx.md` và `../agentvid-kits-2026-10/BRIEF.md` (2026-10-22).
Trace đầy đủ: `data/facts.md`.

## 8. Nghiệm thu
1080×1920 · 30 fps · 82.3 s (70–85) · audio AAC 48k stereo, −14 LUFS-ish, TP ≤ −1 dBTP · gate A/B/C pass
(reviewer độc lập `gate-reviewer`) · không chữ tràn/safeZone · MP4 + poster + QC report + README trong `out/`.
