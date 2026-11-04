# Video Kit VN — Bộ Kit Dựng Video 9:16 Tự Chứa (v1)

> **v3.0.0 (2026-11-01)** — Kit `footage-bum`: dựng video 9:16 từ footage tự quay.
> Phụ đề 3–4 chữ/cụm khớp word-timestamp thật, bum thông tin nổi ở lower-third, watermark duy nhất
> `SoKinL AI`, audio −14 LUFS. Dây chuyền + lệnh chạy: [`studio/PIPELINE-V3.md`](studio/PIPELINE-V3.md).
> Bằng chứng QC: `out/footage-bum/qc.json`.



> **Sản phẩm nguyên bản tiếng Việt** dành cho nhà sáng tạo nội dung, doanh nghiệp tinh gọn và cá nhân muốn sản xuất video TikTok, Reels, Shorts chuẩn 9:16 chuyên nghiệp mà không phụ thuộc vào công cụ phức tạp hay kỹ năng lập trình.

---

## 🌟 Tổng Quan Bộ Kit

Video Kit VN được xây dựng dựa trên triết lý **Folder Model** (bán hoặc sử dụng dưới dạng mô hình thư mục tự chứa — không phải ứng dụng cài đặt phức tạp). Bạn chỉ cần sao chép thư mục dự án và sử dụng lại trọn đời.

### Bộ tài nguyên bao gồm:
- **4 Phong cách chuẩn (Styles)**: Bảng Kem (Brutalist), Studio Tối (Dark Tech HUD), Báo Giấy (Editorial Magazine), Avatar (Faceless Bento).
- **8 Hiệu ứng mở đầu (Hooks)**: Fan Out, Giant Word, Done Wall, Profile Scroll, Wall to One, Sticker Stack, Number Slam, Question Hold (thời lượng 1.5–3s).
- **17 Hiệu ứng tiêu đề (Titles)**: Pop, Wipe, Typewriter, Stamp, Glitch, Split, Underline, Counter — tích hợp sẵn tệp âm thanh hiệu ứng (SFX) chuẩn.
- **4 Bộ Prompts AI thực chiến**: Tự động cắt thô (Auto-Cut ra file EDL/JSON), Khớp B-roll theo nhịp thoại, Quy chuẩn phụ đề, Quy chuẩn tổ chức thư mục.
- **1 Trình xem trước Offline (Player)**: Mở trực tiếp trên trình duyệt, không cần mạng internet, đầy đủ bộ lọc và nghe thử âm thanh.
- **Renderer tự động**: Công cụ Playwright + FFmpeg kết xuất video 1080×1920@30fps mượt mà.

---

## 📁 Cấu Trúc Thư Mục

```
video-kit-vn/
├── README.md              # Tài liệu hướng dẫn sử dụng & bản quyền
├── kit.json               # Manifest danh mục toàn bộ tài nguyên
├── player.html            # Trình duyệt xem trước offline (zero-CDN)
├── assets/
│   ├── fonts/             # Font Be Vietnam Pro & Dancing Script (OFL)
│   └── sfx/               # 18 tệp âm thanh hiệu ứng độc quyền
├── sfx/                   # Thư mục âm thanh đồng bộ
├── styles/                # 4 trang HTML style 1080x1920
│   └── preview/           # Ảnh chụp mẫu cho từng style
├── hooks/                 # 8 trang HTML hook mở đầu 1.5-3s
│   └── preview/           # Ảnh chụp mẫu cho từng hook
├── titles/                # 17 trang HTML hiệu ứng tiêu đề (có window.SFX)
│   └── preview/           # Ảnh chụp mẫu cho từng title
├── preview/               # Toàn bộ ảnh xem trước thu nhỏ
├── prompts/               # 4 tệp prompt AI tiếng Việt copy-paste được
│   ├── auto-cut.md        # Cắt thô 40 phút còn 6 phút
│   ├── b-roll-match.md    # 3 giây đổi cảnh 1 lần với Midjourney/Stock
│   ├── caption-style.md   # 3 phong cách phụ đề giữ chân người xem
│   └── folder-setup.md    # Tổ chức thư mục 1 lần dùng mãi mãi
└── demo/                  # Kịch bản demo + render.py + MP4 video mẫu
```

---

## 🚀 3 Bước Ra Một Video Đăng Tải

### Bước 1: Chọn Phong Cách & Hook
Mở tệp `player.html` trên trình duyệt bất kỳ (không cần internet). Lướt qua danh mục và chọn:
1. Một hiệu ứng **Hook** mở đầu đánh trúng tâm lý người xem trong 3 giây đầu.
2. Một **Style** phù hợp với nhận diện kênh của bạn (ví dụ: `bang-kem.html` cho chia sẻ mẹo, `studio-toi.html` cho công nghệ/năng suất).

### Bước 2: Thay Đổi Nội Dung Chữ
Mở tệp HTML tương ứng bằng bất kỳ trình soạn thảo văn bản nào (VSCode, Notepad, TextEdit). Thay thế các câu tiêu đề và luận điểm mẫu bằng nội dung của bạn.
*Toàn bộ kích thước chữ, khoảng cách và safe zone 9:16 đã được tinh chỉnh hoàn hảo.*

### Bước 3: Xuất Video
- **Cách 1 (Nhanh nhất)**: Bật quay màn hình trình duyệt hoặc dùng OBS capture cửa sổ hiển thị.
- **Cách 2 (Chuyên nghiệp)**: Dùng script render tự động có sẵn trong thư mục `demo/` để xuất video MP4 sắc nét 1080×1920 chuẩn 30fps.

---

## ⚡ 3 Lệnh Vận Hành Nhanh

```bash
# 1. Mở player xem trước offline
open video-kit-vn/player.html

# 2. Tạo lại toàn bộ ảnh preview (nếu có chỉnh sửa HTML)
python3 video-kit-vn/demo/generate_previews.py

# 3. Render video demo hoàn chỉnh (1080x1920, 30fps, có nhạc & VO)
python3 video-kit-vn/demo/render.py
```

---

## 📜 Giấy Phép & Bản Quyền

- Bộ kit được phát hành theo giấy phép **MIT License**.
- Các phông chữ đi kèm (`Be Vietnam Pro`, `Dancing Script`) tuân thủ giấy phép nguồn mở **SIL Open Font License 1.1** (xem chi tiết tại `assets/fonts/OFL.txt`).
- Nhạc nền và tệp âm thanh hiệu ứng (SFX) được cấp phép sử dụng miễn phí phi thương mại và thương mại trong sản xuất video.
