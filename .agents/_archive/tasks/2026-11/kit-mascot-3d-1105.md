# Task: Dựng kit `mascot-3d` (slot #38) — promo linh vật 3D 14 giây, 9:16 + 16:9

<!-- meta
mode=accept-edits
effort=high
timeout_min=150
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-mascot-3d/**
write_scope=out/mascot-3d/**
qc=test -f out/mascot-3d/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/mascot-3d/master-9x16.mp4 --kit mascot-3d --expect-sec 14
qc=node -e "const q=require('./out/mascot-3d/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=node tools/power-gate.mjs --check kits/kit-mascot-3d
qc=node tools/gsap-gate/check.mjs --path kits/kit-mascot-3d --strict
qc=bash tools/impeccable-agent.sh check kits/kit-mascot-3d
approved_at=2026-11-05T14:30+07:00
-->

## Mục tiêu
Kit #38 chạy end-to-end: **promo 12–16 giây** cho một linh vật 3D, cùng một scene xuất **9:16 (1080×1920)**
và **16:9 (1920×1080)**. Linh vật xoay/nảy theo nhạc, chốt logo + tagline. Giao:
`out/mascot-3d/master-9x16.mp4` (+ `master-16x9.mp4` nếu kịp) + `qc.json` pass.

**Chủ đề mẫu (đã chốt):** linh vật **"hạt cà phê có tay"** cho một quán rang xay giả định tên **"Hạt Nhỏ"**,
tagline ≤ 7 từ: "Rang nhỏ, thơm lâu." Không bịa số liệu, không giải thưởng, không cam kết.
Linh vật **dựng bằng three.js primitives + vật liệu** (không cần GLB ngoài): thân hạt cà phê (một ellipsoid có
rãnh giữa), hai tay capsule, hai mắt sphere, miệng torus nhỏ; rig đơn giản bằng group + xoay/scale, đủ cho
4 nhịp của kit. Ghi trong `credits.md`: "linh vật dựng bằng three.js, không dùng model ngoài".

## Đọc trước khi viết code (bắt buộc)
- `sokinl-ai/docs/research/KIT-MASCOT-3D.md` — G1: 4 nhịp 10–20s, ánh sáng 3 đèn, xoay ≤ 180°, GLB ≤ 8MB/60k tri.
- `sokinl-ai/docs/GSAP-CONTRACT.md` — timeline `paused: true`, `window.renderAt(t)`, seek-safe.
- **three.js trong Hyperframes/Puppeteer:** cấm `requestAnimationFrame` và mọi vòng lặp realtime — mỗi frame
  phải vẽ lại theo `t` trong `window.renderAt(t)` (renderer.render sau khi set camera/thuộc tính). Đặt
  `preserveDrawingBuffer: true` và render ngay trước khi frame bị chụp; không dùng `useFrame` kiểu R3F.
- Khung có sẵn: copy từ `kits/kit-cinematic-explain` (`runtime/`, `scripts/`, `scripts/lib/`, `fonts.css`,
  `brand.json`, `hyperframes.json`, `assets/{brand,fonts,vendor}`). Giữ nguyên `runtime/`, `scripts/lib/`.
  three.js: dùng bản đã có trong `assets/vendor/` nếu có (kiểm tra trước), nếu không thì tải
  `three@0.160` (bản UMD/`three.module.js` + import map) vào `assets/vendor/three/`.
- POWER BUNDLE: `~/.agents/skills/threejs-webgl/SKILL.md`, `motion-design/SKILL.md`, `gsap-core/SKILL.md`,
  `gsap-timeline/SKILL.md`, `gsap-performance/SKILL.md`, `impeccable/SKILL.md`, `ds-tao-video/SKILL.md`.

## Việc phải làm
1. Scaffold `kits/kit-mascot-3d/` như mô tả trên: `index.html` trỏ `mascot-3d.css` + `scenes/mascot-3d-scenes.js`,
   gọi `window.MascotScenes.build(window.TIMING, window.STORYBOARD, window.BRAND)`; blobs TIMING/BRAND/STORYBOARD
   để trống cho `build-timeline.mjs` bơm lại.
2. `data/`: `script.json` (không lời thoại; chỉ **1 tagline** hiện chữ), `storyboard.json` (4 nhịp:
   vào khung 0–2s, động tác đặc trưng 2–8s, xoay 180° 8–12s, lùi giữa + logo 12–14s, giữ tĩnh 1,5s),
   `facts.md` (4 nhịp + tagline + luật tách), `credits.md` (như trên), `aspect.json` (9:16 gốc).
3. `mascot-3d.css` + scene 3D: nền gradient nhẹ 2 màu nhà "Hạt Nhỏ" (nâu rang `#4a2c1a` → kem `#f0e2cc`),
   3 đèn (key/fill/rim), bóng đổ mềm dưới chân, logo + tagline bằng DOM overlay (không vẽ chữ vào canvas).
   Chuyển động: vào khung bằng ease out-back, nảy ≤ 10% squash, xoay ≤ 180°/cảnh, kết giữ tĩnh 1,5s.
4. **Nhạc:** 1 track có license rõ (dùng nhạc đã có trong `assets/audio/music/` của kit cinematic nếu hợp;
   không thì im lặng + một hit nhẹ). Không giọng đọc.
5. `PLAYBOOK.md`: khi nào dùng/không, input tối thiểu (ảnh hoặc GLB hoặc mô tả linh vật + palette + tagline),
   4 nhịp, xuất 2 tỉ lệ, 3 lỗi hay gặp (linh vật bé tí, xoay quá 180°, chữ chìm vào nền), gate nội dung,
   **luật tách với `product-promo` và `niche-explainer`**.
6. Render: `npm_config_cache=/tmp/npmcache2`, `--skip-check`. 2 tỉ lệ: chạy 9:16 trước (bắt buộc),
   16:9 sau nếu còn thời gian. **Trước khi render:** `ls agentvid-kits-2026-10/.claims/render/` — có file kit khác
   thì chờ (60s/lần, tối đa 40 phút), rồi `touch .../mascot-3d`; xong `rm -f`.
7. Đóng gói: `out/mascot-3d/{master-9x16.mp4, mascot-3d.v1-hat-nho.mp4, poster.jpg, qc.json}`,
   `qc-kit.mjs ... --expect-sec 14` phải PASS.

## Acceptance (đo được)
- [ ] `out/mascot-3d/master-9x16.mp4`: 1080×1920, 30fps, **12–16s**, có tiếng (nhạc), không khung đen.
- [ ] `out/mascot-3d/qc.json`: `"verdict": "pass"`, `motionEnergy: true`.
- [ ] Linh vật đọc được ở khung nhỏ: thân + 2 tay + 2 mắt rõ ràng, không bị cắt mép.
- [ ] Có ≥ 3 loại chuyển động (vào khung, nảy, xoay, lùi) và khung cuối giữ tĩnh ≥ 1,5s.
- [ ] `node tools/power-gate.mjs --check kits/kit-mascot-3d` → PASS; `gsap-gate --strict` → 0 error;
      `impeccable check` → không FAIL.
- [ ] Không sửa file ngoài `write_scope`; không sửa `runtime/`, `scripts/lib/`.

## Khi xong
`RESULT.md`: đã làm gì, số đo thật, lệnh QC + exit code, phần chưa xong. **Không báo "xong" nếu chưa có mp4 + qc.json pass.**
