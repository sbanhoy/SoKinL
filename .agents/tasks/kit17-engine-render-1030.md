# Task: Dựng engine + render mẫu 30s cho kit 17 "Lộ trình học"

<!-- meta
mode=yolo
role=code
timeout_min=40
risk=normal
approved_by=anh Long (đồng ý 2026-10-30 15:5x)
write_scope=sokinl-ai/kits/kit10-study-roadmap/**
write_scope=.agents/reports/**
qc=test -s sokinl-ai/kits/kit10-study-roadmap/out/master-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,avg_frame_rate -of csv=p=0 sokinl-ai/kits/kit10-study-roadmap/out/master-9x16.mp4 | grep -q '^1080,1920,'
-->

## Bối cảnh
Kit `sokinl-ai/kits/kit10-study-roadmap/` đã có **tài liệu** (SKILL.md, shotlist.md, script.md,
captions.srt, brief.md) nhưng **chưa có engine/render**. Đây là bước biến kit thành "live":
dựng engine và render 1 video mẫu 30s để có bằng chứng chạy được.

## Việc phải làm
1. Đọc trước (chỉ đọc): `big-canvas-sample-9x16/` (mẫu **HyperFrames**: `index.html`, `hyperframes.json`,
   `brand.json`, `fonts.css`, `data/`) và `sokinl-ai/README.md` để biết cách build/render của workspace.
   Tham khảo thêm `comic-hype-free-music-sfx-9x16/` nếu cần.
2. Trong `sokinl-ai/kits/kit10-study-roadmap/engine/` dựng engine tối giản theo đúng mẫu HyperFrames:
   - `index.html` + `hyperframes.json` + `brand.json` riêng của kit (KHÔNG sửa file của project mẫu).
   - Nội dung = 5 khối theo `shotlist.md`: hook 0–3s → mốc 30/60/90 ngày → CTA.
   - Tiếng Việt đúng dấu; font/màu theo `SKILL.md` mục design tokens.
   - Caption burn-in từ `captions.srt` (hoặc overlay chữ đúng cụm 2–5 từ).
3. Render mẫu ra `sokinl-ai/kits/kit10-study-roadmap/out/`:
   - `master-9x16.mp4` (1080×1920, 30fps, 25–35s), `poster.jpg`, `render.log` (lệnh + thời gian chạy).
   - Dùng script/lệnh có sẵn của workspace (HyperFrames/ffmpeg). Nếu phải cài package: chỉ `npm i` trong
     thư mục engine của kit, không đổi lockfile gốc.
4. Ghi `.agents/reports/KIT17-RENDER-1030.md` (≤ 40 dòng): lệnh render chính xác, thời gian wall-clock,
   dung lượng/kích thước/thời lượng file, phần nào của kit đã đủ để "live", phần nào còn thiếu.
5. Cập nhật `render-notes.md` trong kit nếu tài liệu trước chưa có lệnh render đúng.

## Ràng buộc
- **Không** sửa kit 01–09, không sửa `~/.claude/skills/**`, không đụng `.agents/config/**`.
- Không render quá 2 lần; nếu > 10 phút mà chưa ra MP4 thì hạ xuống bản 15s để có artifact, ghi rõ lý do.
- Không bịa số liệu trong nội dung video; chữ trên màn hình phải khớp `script.md`.

## Acceptance
- [ ] `out/master-9x16.mp4` tồn tại, `ffprobe` = **1080×1920**, 25–35s (qc pass)
- [ ] `out/poster.jpg` + `out/render.log` tồn tại
- [ ] Engine nằm trong `sokinl-ai/kits/kit10-study-roadmap/engine/`, có README ngắn cách chạy
- [ ] Báo cáo nêu thời gian render thật + việc còn thiếu để "live"
