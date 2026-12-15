# Task: Video Kit VN — bộ kit dựng video 9:16 (v1)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=allow
approved_at=2026-11-01T13:15+07:00
write_scope=video-kit-vn/**
qc=test -f video-kit-vn/kit.json
qc=test -f video-kit-vn/player.html
qc=test -f video-kit-vn/demo/out/kit-demo-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 video-kit-vn/demo/out/kit-demo-9x16.mp4 | grep -q '^1080,1920,30'
qc=test $(ls video-kit-vn/styles/*.html | wc -l) -eq 4
qc=test $(ls video-kit-vn/hooks/*.html | wc -l) -eq 8
qc=test $(ls video-kit-vn/titles/*.html | wc -l) -eq 17
qc=test $(ls video-kit-vn/styles/preview/*.jpg | wc -l) -ge 4
qc=test $(ls video-kit-vn/hooks/preview/*.jpg | wc -l) -ge 8
qc=test $(ls video-kit-vn/titles/preview/*.jpg | wc -l) -ge 17
qc=test $(ls video-kit-vn/prompts/*.md | wc -l) -ge 4
-->

## Mục tiêu
Dựng **bộ kit video 9:16 tự chứa** để một người không biết code vẫn ra được video TikTok/Reels: 4 style, 8 hook mở đầu, 17 hiệu ứng tiêu đề (mỗi cái 1 tiếng), prompt cho AI cắt video dài + khớp B-roll, và 1 player preview chạy offline. Đây là sản phẩm **nguyên bản tiếng Việt** — không copy chữ, ảnh, prompt của bất kỳ khoá học nào.

## Bối cảnh
- Tham chiếu cơ chế của "AI Edit Suite" (softgirlnocode): bán **folder setup** (không phải app) — người mua copy folder, dùng lại cho mọi video.
- DSH đã có renderer HTML→frame→ffmpeg: xem `ai-edit-suite-9x16/build/render.py` và `ai-edit-suite-9x16/build/scene.html` (dùng làm mẫu code, KHÔNG copy nội dung).
- SFX có sẵn: `video-lib/audio/assets/sfx/` (page-flip, pop-flashcard, chalk-writing, correct-ting, wrong-buzz, school-bell).
- Nhạc: `music-lib/moods/` (CC0).
- Font Việt: `ai-edit-suite-9x16/assets/fonts/fonts.css` (Be Vietnam Pro) + `script.css` (Dancing Script subset vietnamese). Copy sang kit, ghi license OFL.
- Chrome để render: `/Users/luongthanhvanlong/Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell`, chạy qua python3.11 + playwright sync API.

## Việc phải làm

### 1. Cấu trúc
```
video-kit-vn/
├── README.md              # cách dùng: folder model, 3 bước ra 1 video, license
├── kit.json               # manifest: 4 styles, 8 hooks, 17 titles (id, tên, file, sfx, mô tả)
├── assets/fonts/          # Be Vietnam Pro + Dancing Script (copy, kèm OFL)
├── styles/*.html          # 4 style: 1 trang 1080x1920 tự chạy, có dữ liệu mẫu tiếng Việt
├── hooks/*.html           # 8 hook: animation mở đầu 1.5-3s, chạy được khi mở file
├── titles/*.html          # 17 title effect: 1-2.5s, có `window.SFX` ghi tên file âm thanh
├── preview/               # ảnh chụp 1080x1920 cho mỗi style/hook/title (>= yêu cầu qc)
├── prompts/*.md           # auto-cut.md, b-roll-match.md, caption-style.md, folder-setup.md
├── player.html            # preview offline: lọc theo nhóm, bấm để xem, không cần mạng
└── demo/                  # render.py + frames + out/kit-demo-9x16.mp4 (>=15s, có nhạc + VO ngắn)
```

### 2. 4 style (mỗi style 1 file HTML tự chứa, 1080x1920, có chữ Việt mẫu)
1. `bang-kem` — nền kem, card viền đen, chữ đậm + highlight vàng dạ quang.
2. `studio-toi` — nền đen, chữ trắng, accent neon xanh, HUD thời gian.
3. `bao-giay` — editorial: serif, đường kẻ mảnh, cột báo, số trang.
4. `avatar` — không mặt: khối hình lớn, chữ to, không cần người quay.
Bắt buộc: chữ nằm trong safe zone (x 72–1008, y 300–1600), caption ≥48px, không tràn.

### 3. 8 hook (1.5–3s, tự chạy, có thể lặp)
`fan-out`, `giant-word`, `done-wall`, `profile-scroll`, `wall-to-one`, `sticker-stack`, `number-slam`, `question-hold`.

### 4. 17 title effect (1–2.5s) — mỗi cái ghi `window.SFX = "<tên file>"` (dùng SFX có sẵn hoặc file .wav tự tổng hợp bằng ffmpeg sine/click, ghi vào `sfx/`).
Tối thiểu các nhóm: pop, wipe, typewriter, stamp, glitch, split, underline, counter.

### 5. Prompts (tiếng Việt, copy-paste được)
- `auto-cut.md`: đưa 6 file quay thô → AI xuất **EDL JSON** (start/dur/in-point/words) để cắt 40 phút còn ~6 phút trong CapCut.
- `b-roll-match.md`: khớp B-roll theo từ khoá câu thoại.
- `caption-style.md`: 3 kiểu caption (karaoke, hero-word, stack) + quy tắc 2–5 từ/cụm.
- `folder-setup.md`: setup folder 1 lần (raw/, audio/, broll/, styles/, out/) + quy ước tên file.

### 6. Demo + preview
- `demo/render.py`: dùng playwright chụp từng frame (1080x1920) từ các trang style/hook/title, ghép ffmpeg thành `demo/out/kit-demo-9x16.mp4` ≥15s, 30fps, có nhạc `music-lib/moods/tech-hype.mp3` (CC0) hạ -20dB.
- `preview/*.jpg`: chụp 1080x1920 cho từng style/hook/title (dùng cùng renderer, 1 frame đẹp).

## Ràng buộc
- **Nguyên bản**: không copy câu chữ, prompt, hình ảnh, tên riêng của softgirlnocode/AI Edit Suite. Không dùng asset từ `softgirlnocode-clone/`.
- Tiếng Việt đúng dấu; tên file không dấu, không khoảng trắng.
- Không tải asset ngoài; chỉ dùng những gì liệt kê ở trên (font/SFX/nhạc đã có).
- Mọi trang phải mở được bằng `file://` hoặc http.server, không phụ thuộc CDN.
- Render xong phải xoá frame tạm (giữ mp4 + preview), tổng dung lượng `video-kit-vn/` ≤ 120MB.

## Bàn giao (RESULT.md)
- Cây thư mục thực tế + số file mỗi nhóm.
- 3 lệnh để người dùng chạy lại: preview, render demo, mở player.
- Danh sách 17 title + tên SFX tương ứng.
- Lỗi đã gặp + cách tránh (≤5 dòng).
