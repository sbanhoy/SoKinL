# Task: Dựng lại nguồn kit `mascot-3d` (slot #38) từ bản render chuẩn 14s

<!-- meta
mode=accept-edits
effort=high
timeout_min=90
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-mascot-3d/data/**
write_scope=kits/kit-mascot-3d/scenes/**
write_scope=kits/kit-mascot-3d/index.html
write_scope=out/mascot-3d/**
qc=test -f /Users/luongthanhvanlong/VScode/Content\ Creater/out/mascot-3d/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs /Users/luongthanhvanlong/VScode/Content\ Creater/out/mascot-3d/master-9x16.mp4 --kit mascot-3d --expect-sec 14
qc=node -e "const q=require('/Users/luongthanhvanlong/VScode/Content Creater/out/mascot-3d/qc.json');process.exit(q.verdict==='pass'?0:1)"
approved_at=2026-11-05T16:00+07:00
-->

## Bối cảnh (đọc `kits/kit-mascot-3d/RECOVERY-NOTE.md` trước)
Kit này đã dựng xong lúc 14:28 nhưng nguồn bị chat khác ghi đè khi scaffold: `data/script.json`, `data/storyboard.json`,
`data/facts.md`, `index.html` và `scenes/mascot-3d-scenes.js` giờ đang là nội dung kit **cinematic** (hoàng hôn/Apollo).
Còn nguyên: `index-16x9.html`, `mascot-3d.css`, `PLAYBOOK.md`, `RESULT.md`, `assets/` (kể cả `assets/vendor/three/three.min.js`),
và **hai bản render chuẩn**: `out/mascot-3d/mascot-3d.v1-hat-nho.mp4` (14s, 9:16) + `out/mascot-3d/master-16x9.mp4`.

Nhiệm vụ: **dựng lại nguồn cho khớp đúng hai bản render đó**. Video là chân lý, không phải trí tưởng tượng.

## Việc phải làm
1. Cắt khung từ `mascot-3d.v1-hat-nho.mp4` tại 1s/5s/9s/13s (`ffmpeg -ss ... -frames:v 1`) vào `/tmp/mascot-ref/`,
   soi bằng `command-code -p -m deepseek/deepseek-v4.1-flash --yolo --max-turns 10 "CHỈ trả lời bằng mắt: ..."`
   để ghi lại: linh vật gì, màu gì, chữ gì hiện ở khung nào, endcard ra sao.
2. Viết lại `data/script.json` + `data/storyboard.json` + `data/facts.md` đúng nội dung video
   ("Hạt Nhỏ — Rang nhỏ, thơm lâu.", 14s, 4 nhịp). `data/theme.json`, `timeline-config.json` (duration **14**),
   `music-arrangement.json`, `aspect.json` cũng phải là của kit này, không được còn chữ "hoàng hôn"/"Apollo".
3. Đồng bộ `scenes/mascot-3d-scenes.js` với dữ liệu mới; giữ `window.__timelines.main` (paused) + `window.renderAt(t)`;
   three.js render từ `assets/models/mascot.glb` nếu file còn dùng được, đèn key/fill/rim, bóng mềm.
4. Render (đường dẫn tuyệt đối, **tạm chuyển `index-16x9.html` ra /tmp rồi trả lại** vì lint báo `multiple_root_compositions`):
   `export npm_config_cache=/tmp/npmcache2`
   `mv index-16x9.html /tmp/idx16.bak && node scripts/render-and-verify.mjs --out="/Users/luongthanhvanlong/VScode/Content Creater/out/mascot-3d/master-9x16.mp4" --low-memory --skip-check; mv /tmp/idx16.bak index-16x9.html`
5. QC: `node tools/kit-gate/qc-kit.mjs ".../out/mascot-3d/master-9x16.mp4" --kit mascot-3d --expect-sec 14` → pass
   (0 freeze, `motionEnergy: true`), rồi soi 3 khung mới, so với `/tmp/mascot-ref/`.

## Acceptance
- [ ] `out/mascot-3d/master-9x16.mp4`: 1080×1920, 30fps, 13–15s, có tiếng, QC pass, 0 freeze.
- [ ] `data/` không còn bất kỳ chuỗi "hoàng hôn"/"Apollo"/"cinematic"; `grep -ri "hoàng hôn\|apollo" kits/kit-mascot-3d/data` rỗng.
- [ ] `kits/kit-mascot-3d/index-16x9.html` vẫn nguyên (không sửa, không xoá).
- [ ] 3 khung mới khớp bố cục 3 khung tham chiếu (linh vật ≥ 25% khung, chữ đúng vị trí).
- [ ] Không sửa `out/mascot-3d/mascot-3d.v1-hat-nho.mp4` và `master-16x9.mp4` (bản gốc để đối chiếu).

## Khi xong
`RESULT.md`: nội dung đã tái dựng, số đo thật, ảnh khung đã soi, phần lệch so với bản gốc.
