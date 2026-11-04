# Versions — Ông Thọ 20s

## V2 — bản chốt (giữ nguyên)
- Video: `out/v2/ong-tho-20s-v2.mp4`
- Poster: `out/v2/poster.jpg`
- QC: `out/v2/qc/qc-report.txt` — 10/10 pass, 20.000s, −14.3 LUFS, −1.2 dBTP
- SHA256 video: `152d0c446065084a810401525562f6d28e8e29b76b953c911fa678edd093a2ec`
- Nội dung: "Một muỗng là đủ" — 5 nhịp, 5 dòng text, footage thật, không VO.
- Trạng thái: **đã duyệt hướng, không ghi đè**.

## V1 — archive
- Video: `out/ong-tho-20s.mp4`
- SHA256 video: `af55eb9e7cd0b85ecec79abb3b1c18bad0eaaa2a94b4f85a63c7dbc8de30f3b4`
- Nội dung: bản cũ, có VO TTS và ly/muỗng CSS.
- Trạng thái: giữ để so sánh.

## Quy ước
- Không sửa file trong `out/v2/` khi làm V3; tạo `out/v3/`.
- Mọi thay đổi copy/CTA phải chốt trước khi render full.

## V3 — bản product-proof (archive)
- Video: `out/v3/ong-tho-20s-v3.mp4`
- Poster: `out/v3/poster.jpg`
- QC: `out/v3/qc/qc-report.txt` — 10/10 pass, 20.000s, −14.4 LUFS, −1.2 dBTP
- SHA256 video: `0d5a4a12105f6c04b3370167703c3b64854b8d37a167e9c6baa5a18c76d64545`
- Nội dung: giữ hook "MỘT MUỖNG. là đủ."; thêm proof **44,4% SỮA**; demo "CẢ LY ĐỔI VỊ"; CTA "SÁNG NAY, ĐỔI VỊ THÔI."
- Vì sao không dùng hook "SỮA. KHÔNG PHẢI KEM ĐẶC.": quá so sánh/khó hiểu với người xem phổ thông; proof nhẹ hơn, vẫn khác biệt.
- Bản hook category để so sánh: `out/v3/v3-category-archive.mp4`

## V4 — bản final (hiện tại)
- Video: `out/v4/ong-tho-20s-v4.mp4`
- Poster: `out/v4/poster.jpg`
- SRT: `out/v4/captions.srt`
- QC: `out/v4/qc/qc-report.txt` — 10/10 pass, 20.000s, −15.3 LUFS, −1.2 dBTP
- SHA256 video: `2c825ddf2ec4257f6bd7be2953e9ebd0e76c266976e4b0283bc0b773ed1ade22`
- Voice: VieNeu-TTS v3 Turbo, preset **Hải Đăng** (nam, Bắc, tự nhiên), 48kHz.
- Nội dung: bánh mì chấm sữa → can reveal → cà phê/trái cây/bánh mì → thêm một muỗng → CTA.
- Lý do đổi: 44,4% gây hoang mang; CTA cũ khóa thời gian/đổi vị mơ hồ; cảnh bánh mì thiếu sữa.
- Voice audition: `out/v4/voice-audition.mp3`.
- Research: `content-kit/scrapecreators-research.md`.
