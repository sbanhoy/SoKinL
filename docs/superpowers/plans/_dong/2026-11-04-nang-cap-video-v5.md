> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Nâng cấp chất lượng video V5 — Implementation Plan

> **For agentic workers:** plan thi công cho `docs/DE-XUAT-NANG-CAP-VIDEO-2026-11-04.md`. Tick `- [x]` khi xong; tiến độ ghi ở `docs/superpowers/plans/2026-11-04-nang-cap-video-v5.progress.md`.

**Goal:** Thi công đúng 6 task spec của bản V5: animation 3 tầng + luật 1.2s + 2.5D + 4 chuyển cảnh; SFX tự động + voice chain + beat-stop/ducking; 5 nhịp viral + gate A+ + từ điển TTS + bỏ TAILS; đo năng lượng chuyển động chống hack + Smart Frame 0 + 3 biến thể hook A/B/C; vision media.json + smash-cut footage; Remotion PNG + đóng nợ F7.

**Architecture:** Sửa tại chỗ theo `write_scope` của đề xuất. Logic dùng chung đặt ở `tools/kit-gate/` (QC) và `sokinl-ai/app/tools/` (nội dung). Không tạo engine mới, không đụng tầng đóng băng `~/.claude/skills/**`.

**Tech Stack:** Node ESM, ffmpeg/ffprobe, GSAP 3.14 (timeline paused + seek), Python (music-lib, hyperframes).

**Spec:** `docs/DE-XUAT-NANG-CAP-VIDEO-2026-11-04.md`

## Global Constraints

- `sokinl-ai/docs/GSAP-CONTRACT.md`: timeline `paused:true`, seek `window.renderAt(t)`, mọi `fromTo` ở mốc > 0 có `immediateRender:false`, cấm `Date.now/performance.now/Math.random/setInterval` trong engine.
- Voice master: `-14 LUFS ± 1.0`, True Peak `<= -1.5 dBTP`.
- Không bịa số liệu; giữ nguyên claim gốc của đề.
- Tiếng Việt đúng dấu trong mọi chuỗi hiển thị.

---

### Task 1: `studio-animation-overhaul`

**Files:** `co-thon-nu-viet-nam-ban/scenes/farm-scenes.js`, `co-thon-nu-viet-nam-ban/index.html`, `demo/qd-1104/expl/explainer-engine.js`, `tools/vfx/anim.py`, `tools/vfx/matte.py`, `sokinl-ai/kits/_shared/motion-tiers.js`

- [ ] 3 tầng năng lượng: hero `scale 1.45→0.96→1.0 back.out(1.8)`; thẻ `rotationX 14→0, y 64→0, expo.out` + `clip-path`; chữ dẫn mask reveal `yPercent 115→0, stagger 0.035`
- [ ] Luật 1.2s tại word-anchor `at`: DrawSVG khoanh/gạch, counter roll, sheen quét thẻ giá, magnifier zoom theo `focal`
- [ ] 2.5D: tách lớp nền/midground/chủ thể pop-out + `ring sweep` (dùng `tools/vfx/matte.py`)
- [ ] Chuyển cảnh `zoomThrough`, `whipPan`, `flipMorph` + `camera micro-punch scale 1.022` ở cảnh `climax`
- [ ] Verify: `node tools/gsap-gate/check.mjs --path co-thon-nu-viet-nam-ban --strict` 0 error; `node tools/gsap-gate/self-test.mjs`; `node sokinl-ai/app/tools/self-test-kits.mjs`

### Task 2: `studio-sound-design-and-voice-chain`

**Files:** `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`, `demo/qd-1104/bc-demo/scripts/lib/render-audio-mix.mjs`, `music-lib/gen-moods.py`, `sokinl-ai/app/kits.mjs`

- [ ] Sinh `data/cues.json` tự động: `pop@0.08`, `synth-whoosh` chuyển cảnh (−0.06), `synth-impact` từ khoá (−0.02), `synth-tick` nét vẽ, `synth-riser` trước climax; bỏ lệnh xoá rỗng trong `server.mjs`
- [ ] Voice chain `[vobus]`: `highpass=85, eq 220 −2dB, eq 3200 +2.8dB, eq 6800 −2dB, acompressor 2.5:1`
- [ ] Nhạc: `−3.5dB @2.5kHz`, sidechain `ratio=2.2`; 16 preset + Beat Stop 0.4s
- [ ] Music-only kit: bật voiceover tuỳ chọn + vẫn sinh SFX
- [ ] Verify: `python3 tools/voice-qc.py`, `node --check render-audio-mix.mjs`, `node tools/qc-quickstart-fuzz.mjs`

### Task 3: `studio-viral-script-and-phonetics`

**Files:** `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`, `sokinl-ai/app/tools/preflight-sync-gate.mjs`, `sokinl-ai/app/tools/spoken-vietnamese.mjs`

- [ ] Bỏ `TAILS` độn chữ; chuỗi LLM `9788 → agy → command-code`
- [ ] `spoken-vietnamese`: `4K→bốn ka`, `8K→tám ka`, `Wi-Fi→oai phai`, `AI→ây ai`, `RAM→ram`, `Sale→sêu`; tempo 1.12–1.15
- [ ] `DRAFT_KITS` mở rộng + 19 loại cảnh + `highlight_word/motion_preset/sfx_cue/visual_prop`
- [ ] `scoreViralReadiness >= 8/10` + 5 nhịp viral trong `preflight-sync-gate.mjs`
- [ ] Verify: `grep -c "Cụ thể là vậy"` = 0; `node --check`; `node sokinl-ai/app/tools/test-pipeline-upgrade.mjs`

### Task 4: `studio-v5-multihook-and-motion-gate`

**Files:** `tools/kit-gate/qc-kit.mjs`, `tools/kit-gate/qc-motion-energy.mjs` (mới), `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`

- [ ] Kinetic Energy Curve: `gblur=sigma=3` trước frame-diff; mỗi cảnh ≥2 motion spike (đầu cảnh + word-anchor); cảnh phẳng = FAIL
- [ ] `posterAt = 6.8` → frame `0.85` cảnh Hook/Climax + chèn làm Frame 0 của `master-social`
- [ ] `--multi-hook`: render 3 `s01` biến thể + `ffmpeg -f concat` ra `master-hookA/B/C.mp4`
- [ ] Verify: video chỉ có `noise=alls=2` bị FAIL; `node --check` cả 2 file

### Task 5: `studio-vision-and-hybrid-ingest`

**Files:** `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`

- [ ] Sau `ingest-raw-media.py` gọi vision proxy `127.0.0.1:9788/v1` ghi `data/media.json` (`role`, `props`, `focal`) có fallback
- [ ] Có clip thật → cắt 2.5s đắt nhất làm `s01` + Smash-Cut sang đồ hoạ
- [ ] Verify: `node --check server.mjs`; `node sokinl-ai/app/tools/test-quickstart-rollback.mjs`

### Task 6: `engine-and-f7-visual-polish`

**Files:** `demo/qd-1104/`, `out/big-canvas/`, `out/explainer/`, `docs/F7-QUALITY-DEBT.json`

- [ ] `setVideoImageFormat('png')` cho kit Remotion
- [ ] `canvas-world.js` framing trục `row`: hết trống nửa dưới cảnh 47s + hết `text_occluded "Kênh bán"`
- [ ] `explainer`: tuỳ chọn VieNeu + `timings.json`
- [ ] Verify: `npx hyperframes check` 0 error/0 `text_occluded`; `qc-kit.mjs` + `theme-gate --strict`
