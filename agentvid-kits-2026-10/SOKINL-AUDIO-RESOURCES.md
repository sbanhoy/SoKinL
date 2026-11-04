# SoKinL AI Audio Suite — Kho Nhạc Nền & Hiệu Ứng Tuyển Chọn Cho Bài Giảng & Video AI

Nguồn tài nguyên âm thanh chuẩn hoá độc quyền cho hệ sinh thái video **SoKinL AI** (dành riêng cho video bài giảng, explainer, giáo dục và giới thiệu chuyên gia).

## 1. 4 Nhạc Nền (BGM Không Lời — An Toàn Bản Quyền 100%)
- **Piano nhẹ làm nền khi giảng (không át tiếng VO)**:
  `assets/music/piano-study.mp3` (Pixabay Free License)
- **Lofi thư giãn cho video ôn bài, từ vựng**:
  `assets/music/lofi-focus.mp3` (Pixabay Free License)
- **Nhạc vui cho lớp mầm non, tiểu học**:
  `assets/music/kids-happy.mp3` (Pixabay Free License)
- **Nhạc truyền cảm hứng cho video Profile Intro**:
  `assets/music/profile-intro.mp3` (Pixabay Free License)

## 2. 3 Hiệu Ứng Âm Thanh Ngắn (SFX Tuyển Chọn)
- **Tiếng "ting" khi hiện câu đúng**: `assets/sfx/correct-ting.mp3`
- **Tiếng báo sai khi gạch câu sai**: `assets/sfx/wrong-buzz.mp3`
- **Tiếng "pop" khi lật flashcard**: `assets/sfx/pop-flashcard.mp3`

## 3. 3 Âm Thanh Không Gian Lớp Học (CC0 — Public Domain)
- **Chuông vào lớp (3.7 giây)**: `assets/sfx/school-bell.mp3`
- **Phấn viết bảng**: `assets/sfx/chalk-writing.mp3`
- **Lật trang sách (2 giây)**: `assets/sfx/page-flip.mp3`

## 4. Ứng Dụng Tự Động Trong Workflow Video SoKinL AI
- **CLI tự động mix**: Sử dụng `bash tools/auto-audio.sh mix --input <video.mp4> --bgm piano --ting 2.5 --output <out.mp4>`.
- **Tỷ lệ âm lượng chuẩn**:
  - Nhạc nền: `-14dB` đến `-18dB` dưới giọng nói (volume ~ 0.12).
  - SFX (ting, sai, pop, chuông): `-6dB` đến `-10dB` (volume ~ 0.60 – 0.75).
- **Trường hợp áp dụng**:
  - `sokinl-kit-explainer` & bài giảng giáo dục: Dùng track Piano nhẹ hoặc Lofi.
  - Video đố vui, trắc nghiệm tương tác: Ghép cặp Pop (lật thẻ) + Ting (đúng) / Wrong (sai).
  - Video Profile Intro giảng viên: Dùng track Inspiring Story.
