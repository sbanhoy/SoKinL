# Kết Quả Triển Khai: Video Kit VN (v1)

## 1. Cây Thư Mục Thực Tế & Thống Kê File

```
video-kit-vn/
├── README.md                          # Hướng dẫn toàn diện theo folder model
├── kit.json                           # Manifest JSON đầy đủ thông tin
├── player.html                        # Trình xem trước offline (zero-CDN)
├── assets/
│   ├── fonts/ (25 files)              # Be Vietnam Pro + Dancing Script (OFL)
│   └── sfx/ (18 files)                # Âm thanh hiệu ứng gốc (.wav, .mp3)
├── sfx/ (18 files)                    # Thư mục âm thanh đồng bộ
├── styles/ (4 files)                  # bang-kem, studio-toi, bao-giay, avatar
│   └── preview/ (4 files)             # Ảnh chụp preview chuẩn 1080x1920
├── hooks/ (8 files)                   # 8 hook mở đầu tự chạy 1.5-3s
│   └── preview/ (8 files)             # Ảnh chụp preview chuẩn 1080x1920
├── titles/ (17 files)                 # 17 hiệu ứng tiêu đề (có window.SFX)
│   └── preview/ (17 files)            # Ảnh chụp preview chuẩn 1080x1920
├── preview/ (29 files)                # Tổng hợp toàn bộ ảnh chụp preview
├── prompts/ (4 files)                 # auto-cut, b-roll-match, caption-style, folder-setup
└── demo/
    ├── scene.html                     # Kịch bản demo 18s kết nối 5 phân cảnh
    ├── render.py                      # Script render Playwright + FFmpeg tự động
    ├── vo.mp3                         # File giọng đọc tiếng Việt chuẩn
    └── out/
        └── kit-demo-9x16.mp4          # Video demo master 1080x1920@30fps (18.0s)
```

**Thống kê số lượng theo nhóm:**
- Styles: **4/4** HTML + **4** Preview JPG
- Hooks: **8/8** HTML + **8** Preview JPG
- Titles: **17/17** HTML + **17** Preview JPG (100% có `window.SFX`)
- Prompts: **4/4** Markdown thực chiến copy-paste
- SFX: **18** file âm thanh chuẩn
- Video Demo: **18.0s**, 1080×1920 @ 30fps, âm thanh đa kênh (VO + Nhạc tech-hype -20dB + 5 SFX)

---

## 2. 3 Lệnh Để Người Dùng Chạy Lại

```bash
# 1. Mở player xem trước offline không cần mạng
open video-kit-vn/player.html

# 2. Chụp lại toàn bộ ảnh preview (styles, hooks, titles)
python3 video-kit-vn/demo/generate_previews.py

# 3. Kết xuất video demo hoàn chỉnh (1080x1920@30fps, 18s)
python3 video-kit-vn/demo/render.py
```

---

## 3. Danh Sách 17 Titles & SFX Tương Ứng

| STT | Tên Title | File HTML | Tên SFX Liên Kết (`window.SFX`) | Nhóm Hiệu Ứng |
|:---:|---|---|---|---|
| 1 | Pop Nảy Bật | `titles/pop-bounce.html` | `pop-bounce.wav` | Pop |
| 2 | Pop Loé Sáng | `titles/pop-flash.html` | `pop-flash.wav` | Pop |
| 3 | Pop Bong Bóng | `titles/pop-bubble.html` | `pop-flashcard.mp3` | Pop |
| 4 | Quét Dải Màu Ngang | `titles/wipe-slide.html` | `whoosh-fast.wav` | Wipe |
| 5 | Quét Cắt Chéo | `titles/wipe-diagonal.html` | `whoosh-cut.wav` | Wipe |
| 6 | Quét Mở Rèm | `titles/wipe-curtain.html` | `page-flip.mp3` | Wipe |
| 7 | Đánh Máy Cổ Điển | `titles/typewriter-classic.html` | `typewriter-key.wav` | Typewriter |
| 8 | Đánh Máy Con Trỏ Khối | `titles/typewriter-cursor.html` | `chalk-writing.mp3` | Typewriter |
| 9 | Đóng Dấu Đỏ Thẩm Quyền | `titles/stamp-hard.html` | `stamp-impact.wav` | Stamp |
| 10 | Đóng Dấu Kép | `titles/stamp-double.html` | `double-click.wav` | Stamp |
| 11 | Nhiễu Sóng Cyber | `titles/glitch-cyber.html` | `glitch-buzz.wav` | Glitch |
| 12 | Cảnh Báo Nhiễu Tĩnh | `titles/glitch-static.html` | `wrong-buzz.mp3` | Glitch |
| 13 | Tách Ghép Ngang | `titles/split-horizontal.html` | `slice-snap.wav` | Split |
| 14 | Tách Trục Dọc | `titles/split-vertical.html` | `whoosh-soft.wav` | Split |
| 15 | Gạch Chân Bút Dạ (Marker) | `titles/underline-draw.html` | `marker-swipe.wav` | Underline |
| 16 | Gạch Chân Phát Sáng | `titles/underline-glow.html` | `correct-ting.mp3` | Underline |
| 17 | Bộ Đếm Số 100% | `titles/counter-number.html` | `counter-tick.wav` | Counter |

---

## 4. Lỗi Đã Gặp & Cách Tránh (≤ 5 Dòng)

1. **Khác biệt đường dẫn SFX giữa root và subdir:** Đã đồng bộ SFX cả ở `assets/sfx/` và `sfx/` để trang HTML ở mọi cấp thư mục đều nạp được.
2. **Device Scale Factor trong Playwright:** Cần ép `--force-device-scale-factor=1` để ảnh chụp không bị nhân đôi kích thước trên màn hình Retina Mac.
3. **Giữ render claim lock:** Luôn `mkdir agentvid-kits-2026-10/.claims/render` trước khi render và `rmdir` trong khối `finally` để tránh xung đột tài nguyên.
4. **Kiểm soát dung lượng bộ kit:** Tự động xoá toàn bộ frame ảnh JPEG tạm sau khi FFmpeg ghép MP4 xong, giữ dung lượng thư mục < 120MB.
