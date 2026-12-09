---
name: sokinl-kit-profile-intro
description: "Playbook làm video showreel giới thiệu cá nhân 30–45 s khổ ngang 16:9 bằng kit profile-intro (engine agentvid-motion-profile-intro-16x9): trích xuất website chính chủ, nhịp drop tên trên beat nhạc, chặng đường sự nghiệp, stat slams, tường 60 ảnh, triết lý, gate A/B/C và đóng gói out/. Dùng cho founder, chuyên gia, diễn giả, tác giả."
metadata:
  version: 1.1.0
  kitId: profile-intro
  engine: agentvid-motion-profile-intro-16x9
  brandDefault: "SoKinL AI"
  output: "1920x1080 @30fps · 30–45 s · music only"
  tags: profile-intro, showreel, personal-brand, founder, speaker, 16x9
---

# Profile Intro — Showreel cá nhân 16:9 (`profile-intro`)

> 1 video = 1 nhân vật = 1 website chính chủ. Engine nằm tại: `$HOME/.claude/skills/agentvid-motion-profile-intro-16x9/`.

## 1. Khi nào dùng — và khi nào KHÔNG
- **Dùng khi:** Cần làm video showreel giới thiệu một cá nhân (founder, chuyên gia, diễn giả, tác giả) khổ ngang 16:9 (1920×1080) từ website chính chủ của họ; chỉ dùng nhạc nền (music-only), không voice, không SRT; có ảnh chân dung và số liệu sự nghiệp minh bạch.
- **KHÔNG dùng khi:** Video ra mắt sản phẩm công nghệ (→ dùng `product-promo` hoặc `tech-brief`); video giải thích bài học có người nói (→ dùng `explainer`); làm video cho người không có website hoặc trích nguồn bên thứ ba không kiểm chứng.

## 2. Input tối thiểu
- Website chính chủ: URL trang chủ, trang giới thiệu (About/Resume) và sự kiện (Events/Speaking).
- `data/profile.json`: cấu hình hồ sơ (tên, chức danh, `journey`, `stats`, `events`).
- Ảnh chân dung & sự kiện: tối thiểu ≥ 8 ảnh lưu tại `assets/profile/` (nếu < 8 ảnh phải tắt wall).
- Nguồn dẫn chứng: `data/facts.md`, mọi con số, danh hiệu, ngày tháng bắt buộc có liên kết URL.

## 3. Ngữ pháp hình & thời lượng
- Thời lượng: 30–45 giây khổ ngang 16:9 (1920×1080 @ 30fps); hỗ trợ tuỳ chọn teaser dọc 9:16 (15s).
- Âm nhạc: nhạc nền 120 BPM có điểm drop tại 8.0s (`drive`, `cinematic`, `minimal`).
- Style: `showreel-ink` (mặc định: mực navy, film grain, camera HUD), `linen-editorial`, `swiss-grid`, `sage-ink-press`.
- Nhịp: hook cô đọng 1 câu → tên bùng nổ đúng drop nhạc → mốc sự nghiệp → stat slams → huy hiệu sự kiện → tường 60 ảnh (wall pull-back) → quỹ đạo hệ sinh thái → triết lý.

## 4. Pipeline
Chạy từ thư mục dự án (sử dụng engine `agentvid-motion-profile-intro-16x9`):
```bash
node $HOME/.claude/skills/agentvid-motion-profile-intro-16x9/scripts/new-project.mjs projects/motion/<slug>
node scripts/extract-profile.mjs <url>
node scripts/review-profile.mjs
node scripts/build-profile.mjs
node scripts/qa-profile-video.mjs
node scripts/render-and-verify.mjs --social
```
- Bước 1: Khởi tạo cấu trúc dự án showreel mới.
- Bước 2: Tự động trích xuất thông tin, sự kiện và ảnh từ website vào `profile.draft.json`.
- Bước 3: Soát xét thông tin và mở `profile-review.html` để người dùng xác nhận.
- Bước 4: Dựng timeline showreel kết hợp mix âm thanh chuẩn −14 LUFS.
- Bước 5: Chạy kiểm định QA hình ảnh và dấu tiếng Việt.
- Bước 6: Render video hoàn thiện và kiểm tra nghiệm thu.

## 5. Gate A/B/C
- **Gate A (Nội dung & Bản quyền):** Mọi sự thật lấy từ website chính chủ; vai trò ghi nhận `quoted` hoặc `inferred`; duyệt qua `review-profile.mjs`.
- **Gate B (Thị giác & Dấu tiếng Việt):** `qa-profile-video.mjs` đạt 0 lỗi; kiểm tra `qa-sheet.jpg` và `qa-diacritics.jpg` không bị vỡ font hay mất dấu.
- **Gate C (Kỹ thuật xuất bản):** Render đạt chuẩn 1920×1080 @ 30fps, âm thanh −14 LUFS, không có khung hình đen.

## 6. Đóng gói out/
Thư mục thành phẩm bao gồm:
- `master-16x9.mp4`: Video showreel 16:9 chất lượng cao phát trên màn hình lớn/web.
- `social.mp4`: Bản nén tối ưu hoá phân phối trên mạng xã hội.
- `poster.jpg`: Khung hình đại diện ấn tượng nhất làm thumbnail.
- `renders/qa-sheet.jpg`: Bảng tiếp xúc chụp điểm giữa của toàn bộ các phân cảnh.
- `qc.json`: Biên bản đo đạc kỹ thuật âm thanh và hình ảnh.

## 7. Lỗi hay gặp
1. Lặp ảnh trên tường ảnh: ít hơn 8 ảnh nhưng vẫn bật wall; cần đặt `"scenes": { "wall": false }`.
2. Bịa đặt chức danh: tự suy đoán vai trò diễn giả; bắt buộc đánh dấu `inferred` và chờ duyệt.
3. Logo bị chìm trên nền sáng: dùng style sáng (`linen-editorial`, `swiss-grid`) với logo trắng; phải cấu hình `logoOnLight`.
4. Màu nhấn lệch tông: màu `accent` lấy tự động không chuẩn; đối chiếu lại ảnh chụp website trước khi build.
5. Dấu tiếng Việt bị lỗi: thiếu kiểm tra `qa-diacritics.jpg` làm ký tự có dấu phức tạp bị lỗi hiển thị.

## 8. Cấu trúc thư mục
```
<project>/
├── data/ (profile.json, facts.md, profile-review.html)
├── assets/profile/ (ảnh chân dung, ảnh sự kiện đã tải về)
└── renders/ (video master-16x9.mp4, poster.jpg, qa-sheet.jpg, qc.json)
```

## 9. Brand & license
- Nhận diện thương hiệu: Tôn vinh thương hiệu cá nhân của nhân vật; màu nhấn bám sát website gốc.
- Bản quyền hình ảnh & font: Chỉ dùng ảnh chính chủ; phông chữ SIL OFL (Inter, Cinzel, Playfair Display).
- Âm nhạc: Thư viện nhạc độc quyền AgentVid, chuẩn hoá −14 LUFS.
