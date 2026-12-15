# Task: Viết lại `scenes/mascot-3d-scenes.js` cho kit mascot-3d (khôi phục sau sự cố)

<!-- meta
mode=accept-edits
effort=high
timeout_min=60
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-mascot-3d/scenes/**
write_scope=kits/kit-mascot-3d/index.html
write_scope=out/mascot-3d/**
qc=test -f /Users/luongthanhvanlong/VScode/Content\ Creater/out/mascot-3d/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs /Users/luongthanhvanlong/VScode/Content\ Creater/out/mascot-3d/master-9x16.mp4 --kit mascot-3d --expect-sec 14
qc=node -e "const q=require('/Users/luongthanhvanlong/VScode/Content Creater/out/mascot-3d/qc.json');process.exit(q.verdict==='pass'?0:1)"
approved_at=2026-11-05T15:30+07:00
-->

## Bối cảnh
Kit `mascot-3d` (Hạt Nhỏ — Rang nhỏ, thơm lâu) đã được dựng xong lúc 14:28 và đã có bản render hợp lệ
`out/mascot-3d/master-9x16.mp4` + `master-16x9.mp4` (14s, QC pass). Sau đó file nguồn
`kits/kit-mascot-3d/scenes/mascot-3d-scenes.js` bị xoá nhầm và `index.html` (9:16) bị ghi đè.
`index.html` đã dựng lại từ `index-16x9.html` (1080×1920). Việc của bạn: **viết lại đúng một file scenes**,
giữ nguyên mọi thứ khác.

## Hợp đồng bắt buộc
- `index.html` (9:16) và `index-16x9.html` đều gọi `<script src="scenes/mascot-3d-scenes.js">`, ba phần tử:
  `#bg-glow`, `#stage`, `#vignette`, `#endcard` (brand + tagline). Đọc 2 file html này trước, đừng đoán id/class.
- `window.__timelines.main` = `gsap.timeline({ paused: true })`; `window.renderAt(t)` phải set state rồi render.
- Ba.js nạp sẵn ở `assets/vendor/three/three.min.js` (global `THREE`), GLB ở `assets/models/mascot.glb`
  (dùng `THREE.GLTFLoader` — kiểm file vendor có loader chưa; chưa có thì tự viết loader tối giản hoặc dựng
  linh vật bằng hình khối three.js, miễn khớp bản render cũ).
- **Đích thị giác**: cắt 3 khung từ `out/mascot-3d/mascot-3d.v1-hat-nho.mp4` (2s, 7s, 12s) làm chuẩn so.

## Việc phải làm
1. Viết `scenes/mascot-3d-scenes.js`: đèn key/fill/rim, bóng mềm dưới chân, nền gradient; 4 nhịp 14s —
   (1) 0–2s linh vật vào khung, chưa chữ; (2) 2–7s động tác đặc trưng + câu định vị ≤ 7 từ; (3) 7–12s xoay ≤ 180°;
   (4) 12–14s về giữa, endcard hiện, giữ tĩnh ≥ 1,5s.
2. Giữ seek-safe tuyệt đối: mọi thứ suy ra từ `t`, không dùng `requestAnimationFrame`/`THREE.Clock`/`useFrame`.
   Nếu hyperframes gọi `totalTime` (suppressEvents) thay vì `render`, phải wrap cả hai đường như bản cũ đã làm.
3. Render **đường dẫn tuyệt đối** (export `npm_config_cache=/tmp/npmcache2` trước):
   `node scripts/render-and-verify.mjs --out="/Users/luongthanhvanlong/VScode/Content Creater/out/mascot-3d/master-9x16.mp4" --low-memory --skip-check`
4. Chụp 3 khung (2s/7s/12s) vào `out/mascot-3d/check-*.jpg` và **tự soi bằng**
   `command-code -p -m deepseek/deepseek-v4.1-flash --yolo --max-turns 10 "CHỈ trả lời bằng mắt: ..."`:
   linh vật có hiện rõ, có bị cắt đầu/chân, canvas có đứng hình không.

## Acceptance
- [ ] `out/mascot-3d/master-9x16.mp4`: 1080×1920, 30fps, 13–15s, có tiếng.
- [ ] `out/mascot-9x16/qc.json`: `"verdict": "pass"`, `motionEnergy: true`, 0 freeze.
- [ ] 3 khung ảnh cho thấy linh vật chiếm ≥ 25% khung, không cắt đầu/chân, khác nhau giữa các mốc (không đứng hình).
- [ ] Không sửa file ngoài `write_scope`; **không đụng** `data/`, `PLAYBOOK.md`, `index-16x9.html`, `mascot-3d.css`, `assets/`.

## Khi xong
`RESULT.md`: số đo thật, lệnh QC + exit code, ảnh khung đã soi, phần chưa xong.
