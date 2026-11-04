# Brief — AI Edit Suite (softgirlnocode)

- **Chủ thể:** khoá AI Edit Suite của Audrey (softgirlnocode.com/ai-edit-suite) — preorder **$89 → $71.20 (−20%)**, mở **đầu tháng 11**.
- **Mục tiêu:** review/giới thiệu cho người Việt làm nội dung: đây là gì, có gì, đáng thử không.
- **Đối tượng:** người tự cắt video (CapCut/Premiere), làm 2–5 video/tuần, đang cắt tay.
- **Nền tảng:** TikTok/Reels/Shorts · 9:16 · 1080×1920 · 30fps · **36,3s**.
- **Thông điệp chính:** Cô ấy bán một **folder setup**, không bán app — 4 style, 8 hook, 17 title effect, và quy trình cắt long-form 40 phút → 6 phút ngay trong CapCut.
- **3 điểm chứng minh (đều lấy từ trang, không bịa):**
  1. 4 full-video style: Dan Koe · Kelsey · Live Plot · Faceless Avatar.
  2. 8 opening hook + 17 title effect, mỗi effect có tiếng riêng.
  3. Long-form: 6 file thô → CapCut + Codex → 58 clip vẫn sửa được, 40 phút còn 6 phút.
- **Tone / visual:** sáng, kiểu giấy + bút dạ, theo tinh thần trang gốc (nền kem #F4EFE4, mực #101010, vàng dạ quang #FFD84D, cam #C9601F). Chữ Việt = Be Vietnam Pro; chữ tay (Caveat) chỉ dùng cho cụm ASCII (`video-editor-kit`, `folder`).
- **Asset:** 100% dựng bằng HTML/CSS (không dùng ảnh/AI image), VO VieNeu "Hải Đăng", nhạc bed có license.
- **CTA:** "Link ở phần mô tả" + URL `softgirlnocode.com/ai-edit-suite`.
- **Giả định:** (1) video review độc lập, không phải affiliate/không hứa hẹn kết quả; (2) giữ nguyên tên riêng tiếng Anh, không Việt hoá tên style; (3) giá là giá preorder tại thời điểm 2026-11-01.

## Stack
- Render: HTML/CSS + JS `seek(t)` deterministic → Chromium (Playwright) chụp từng frame → FFmpeg encode.
- Motion: hàm thuần theo `t` (không CSS animation, không GSAP ticker) → không lệch frame.
- Audio: VieNeu TTS (`tts-vi.sh`) + nhạc bed music-lib, mix loudnorm −14 LUFS.

## Nguồn
- Trang gốc: https://softgirlnocode.com/ai-edit-suite (đọc 2026-11-01, render SPA).
