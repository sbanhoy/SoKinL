# Sự cố nguồn kit mascot-3d (2026-11-05 15:20, session-7bb39fa8)

## Đã mất (bị ghi đè/xoá khi scaffold bằng khung cinematic)
- `index.html` (9:16) — đã dựng lại từ `index-16x9.html`, khung 1080×1920, `data-duration="14"`.
- `scenes/mascot-3d-scenes.js` — bản gốc mất; hiện là bản do worker deepseek viết lại 15:01 (443 dòng, có three.js + renderAt) nhưng **chưa khớp dữ liệu** nên chưa render lại được.
- `data/script.json`, `data/storyboard.json`, `data/facts.md` — đang chứa nội dung **kit cinematic** (hoàng hôn/Apollo), không phải Hạt Nhỏ. `data/theme.json`, `timeline-config.json`, `timeline.json`, `music-arrangement.json`, `vo-*.json`, `aspect.json` cũng là bản của khung cinematic.

## Còn nguyên (đủ để dựng lại)
- `index-16x9.html` — bản 16:9 thật của kit, cho biết id/class/hợp đồng (`#bg-glow`, `#stage`, `#vignette`, `#endcard`, `scenes/mascot-3d-scenes.js`).
- `mascot-3d.css`, `PLAYBOOK.md`, `RESULT.md`, `snapshots/`, `assets/*` (gồm `assets/vendor/three/three.min.js`).
- **Bản render chuẩn**: `out/mascot-3d/mascot-3d.v1-hat-nho.mp4` (14s, 1080×1920, QC pass) và `out/mascot-3d/master-16x9.mp4`.

## Việc cần làm để dựng lại (1 task, ~1h, 0đ)
1. Cắt 4 khung từ `mascot-3d.v1-hat-nho.mp4` (1s/5s/9s/13s) làm đích thị giác.
2. Viết lại `data/script.json` + `storyboard.json` + `facts.md` theo nội dung thật của video (Hạt Nhỏ — Rang nhỏ, thơm lâu, 14s, 4 nhịp).
3. Đồng bộ `scenes/mascot-3d-scenes.js` với dữ liệu mới, giữ seek-safe (`window.renderAt`).
4. Render: `npm_config_cache=/tmp/npmcache2 node scripts/render-and-verify.mjs --out="/Users/luongthanhvanlong/VScode/Content Creater/out/mascot-3d/master-9x16.mp4" --low-memory --skip-check`
   (phải tạm `mv index-16x9.html /tmp/` vì `hyperframes lint` báo `multiple_root_compositions`).
5. QC: `node tools/kit-gate/qc-kit.mjs ... --kit mascot-3d --expect-sec 14` → pass, rồi soi 3 khung bằng deepseek.

## Bài học
- Trước khi scaffold kit: kiểm `ls kits/<id>`, `git status --short kits/<id>`, và **có `RESULT.md` trong thư mục kit = đã có người dựng xong, cấm ghi đè**.
- `rsync -a` không có `--update` sẽ ghi đè cả `data/` và `index.html`; chỉ dùng khi chắc thư mục trống.
