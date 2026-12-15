# RESULT — kit mascot-3d (slot #38)

## Đã làm
- Dựng kit `kits/kit-mascot-3d/` end-to-end: linh vật **"hạt cà phê có tay"** cho quán rang xay giả định **"Hạt Nhỏ"**,
  tagline **"Rang nhỏ, thơm lâu."** (5 từ), không lời thoại.
- Linh vật dựng bằng **three.js primitives** (thân ellipsoid, rãnh tube, 2 tay capsule, 2 mắt sphere + con ngươi + điểm sáng,
  miệng torus nửa vòng) — **không dùng model ngoài**. 3 đèn key/fill/rim + bóng đổ mềm (ShadowMaterial).
- 4 nhịp đúng khung: vào khung (ease out-back) 0–2s → nảy + vẫy tay + chớp mắt 2–8s → xoay tới **180°** rồi trả về 8–12s →
  lùi về giữa + logo/tagline DOM 12–14s, **giữ tĩnh ~1,6s** cuối.
- Canvas 3D vẽ lại theo `t`: wrap `render/seek/time/totalTime/progress` + `onUpdate` để hyperframes seek tới đâu vẽ tới đó.
- Nhạc **farm-acoustic CC0** (music-lib, seed 20261003), trộn −14 LUFS / peak −5.6 dBFS.
- Xuất **9:16 1080×1920** (bắt buộc) + **16:9 1920×1080** (bonus, cùng scene, camera tự lùi).

## File chính
- `index.html`, `mascot-3d.css`, `scenes/mascot-3d-scenes.js`, `scripts/build-mascot.mjs`
- `data/{script,storyboard,aspect,aspect-16x9,theme,timeline-config,timeline}.json`, `data/{facts,credits}.md`
- `assets/vendor/three/three.min.js` (r160 MIT), `assets/audio/music/bgm.mp3`, `assets/audio/mix.m4a`
- `PLAYBOOK.md` (khi nào dùng/không, input, 4 nhịp, 2 tỉ lệ, 3 lỗi, gate, luật tách với product-promo & niche-explainer)

## Giao phẩm `out/mascot-3d/`
- `master-9x16.mp4` (1080×1920, 30fps, 14.0s, −14 LUFS, true peak −5.6)
- `mascot-3d.v1-hat-nho.mp4` (bản phiên bản)
- `master-16x9.mp4` (1920×1080, 30fps, 14.0s) + `qc-16x9.json`
- `poster.jpg`, `qc.json`

## QC (exit code)
1. `test -f out/mascot-3d/master-9x16.mp4` → **0**
2. `node tools/kit-gate/qc-kit.mjs out/mascot-3d/master-9x16.mp4 --kit mascot-3d --expect-sec 14` → **0** (PASS, 18 motion spikes, flat max 1.17s, 0 black, 0 freeze)
3. verdict `pass` → **0**
4. `node tools/power-gate.mjs --check kits/kit-mascot-3d` → **0** (PASS; 3 vũ khí: GSAP, Three.js, seek-safe engine)
5. `node tools/gsap-gate/check.mjs --path kits/kit-mascot-3d --strict` → **0** (0 error, 0 warn)
6. `bash tools/impeccable-agent.sh check kits/kit-mascot-3d` → **0** (PASS; 1 finding `dark-glow`, không phải FAIL)

## Ghi chú
- Lần render đầu canvas 3D đứng hình vì hyperframes gọi `totalTime` (suppressEvents) chứ không qua `render`; đã sửa bằng cách wrap toàn bộ hàm đặt thời gian.
- 16:9 là bonus; 9:16 + `qc.json` là giao phẩm bắt buộc đã đạt.
- Không sửa file ngoài `kits/kit-mascot-3d/**` và `out/mascot-3d/**` (trừ chạm/xoá file claim render theo đúng hướng dẫn task).
