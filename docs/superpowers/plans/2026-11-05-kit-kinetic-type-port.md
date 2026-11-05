# P1 — Port kit kinetic-type sang HyperFrames

> **For agentic workers:** step-by-step; tick `- [x]` khi xong. Plan dùng native execution (DSH tự làm, worker free đang chết).

**Goal:** `kits/kit-kinetic-type` dựng được trong studio: POST `/api/projects` = 201, render 15s 9:16, QC PASS, ra khỏi `HIDDEN_KITS`.

**Architecture:** Bám đúng khung `kits/kit-beat-motion` (music-only, BPM): `index.html` + `<kit>.css` + `scenes/<kit>-scenes.js` + `runtime/motion-runtime.js` + `scripts/` house (build-timeline → hyperframes render → ffmpeg mux). 5 cảnh kể chuyện thay vì cue theo phách; 3 style đổi bằng CSS custom properties trên `#root[data-style]`, không nhân ba code path.

**Tech Stack:** HTML/CSS/JS + GSAP 3.14.2 + `hyperframes@0.8.75` (Puppeteer) + ffmpeg; không React, không Remotion.

**Spec:** `docs/superpowers/specs/2026-11-05-hai-kit-remotion-sang-hyperframes-design.md`

## Global Constraints

- 1080×1920, 30fps, 15,0s (±0,1s), chữ trong safe box `top 120 / right 100 / bottom 220 / left 60`.
- ≤5 từ / ≤30 ký tự mỗi dòng chữ chính (luật kit gốc).
- Music-only: `theme.json` có `narration: "none"`, `voices: {}`; nhạc nằm trong kit + `MUSIC-LICENSE.md`.
- Mọi thời điểm lấy từ `TIMING`, không `Date`/`rAF`/CSS animation; random chỉ qua `kit.rng(seed)`.
- Không sửa `~/.claude/skills/**`, không sửa `kits/kit-beat-motion`.

## Review Focus

1. Chữ tràn safe box khi câu quote dài 14 từ → phải xuống dòng theo từ và giảm cỡ, không cắt chữ.
2. Render ra khung đen/đứng yên (QC bắt freeze) → phải có chuyển động nền suốt 15s.
3. Style thứ 2 và 3 chỉ đổi màu mà không đổi nhịp/kiểu chữ → mất ý nghĩa 3 style.
4. Outro SoKinL AI ngắn hơn 1,0s (luật R1).
5. Số liệu cảnh 3 không khớp `data/storyboard.json` sau khi sửa tay.

---

### Task 1: Khung kit + dữ liệu

**Files:** tạo `kits/kit-kinetic-type/{index.html,kinetic-type.css,fonts.css,brand.json,hyperframes.json,PLAYBOOK.md,MUSIC-LICENSE.md,data/*,scenes/*,runtime/*,scripts/*,assets/*}`

- [x] Copy `scripts/`, `runtime/`, `fonts.css`, `hyperframes.json`, `assets/{brand,fonts,audio/sfx}` từ `kits/kit-beat-motion`
- [x] Copy `data/aspect.json` từ kit gốc Remotion (`~/.claude/skills/agentvid-motion-kinetic-type-9x16/aspect.json`, đổi sang schema house)
- [x] Viết `data/theme.json` schema chuẩn: 3 style `neon-signal`, `ink-editorial`, `kinetic-brutal`, `sceneTypes: ["kt-hook","kt-quote","kt-number","kt-payoff","kt-outro"]`, `narration: "none"`
- [x] Viết `data/storyboard.json`: 5 cảnh, mỗi cảnh `{ id, type, at (giây), text, kicker?, number? }`
- [x] Viết `data/timeline-config.json`: `duration 15`, `fps 30`, `fadeOut 1.2`
- [x] `node scripts/build-timeline.mjs` → sinh `data/timeline.json` + block TIMING/STORYBOARD trong `index.html`

### Task 2: Nhạc CC0 trong kit

- [x] Copy `scripts/compose-synth-music.mjs` + `scripts/generate-sfx-and-music.mjs` từ kit gốc
- [x] Sinh `assets/audio/music/bgm-raw.mp3` (CC0, tự soạn) dài ≥15s
- [x] Viết `data/music-arrangement.json` + `assets/audio/MUSIC-LICENSE.md`
- [x] `node scripts/arrange-music.mjs` → `bgm.flac`; đo BPM thật, ghi vào `storyboard.meta.bpm`

### Task 3: 5 cảnh + 3 style

**Files:** `scenes/kinetic-type-scenes.js`, `kinetic-type.css`, `index.html`

- [x] Renderer `kt-hook`: 1 từ khoá cỡ lớn, vào bằng mask-reveal, nền lưới động
- [x] Renderer `kt-quote`: quote 8–14 từ, xuống dòng theo từ, gạch chân marker chạy
- [x] Renderer `kt-number`: 1–3 số, đếm tăng (`odo`), nhấn mỗi số
- [x] Renderer `kt-payoff`: câu chốt, chữ co giãn theo `scaleX` + nhịp
- [x] Renderer `kt-outro`: logo SoKinL AI ≥1,0s + credit nhạc
- [x] CSS 3 style bằng `:root[data-style="…"]` (neon-signal tối/neon, ink-editorial giấy ngà/mực, kinetic-brutal đen/đỏ khối lớn); mỗi style đổi font-weight, tracking, nền, cách vào chữ
- [x] `node scripts/snapshot-scenes.mjs` → 5 ảnh; soi ảnh bằng vision, xác nhận không tràn safe box

### Task 4: Render + QC

- [x] `node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4` → MP4 15s, mix −14 LUFS
- [x] `qc.mjs` PASS (không freeze, không khung đen, độ dài 15,0±0,1s)
- [x] Soi 3 frame bằng vision: chữ đọc được, không đè logo

### Task 5: Mở trong studio

- [x] `sokinl-ai/app/kits.mjs`: thêm `dir: "kits/kit-kinetic-type"`, `createMode: "kit-copy"`; xoá `kinetic-type` khỏi `HIDDEN_KITS`
- [x] `POST /api/projects` 3 style → 201 cả 3
- [x] `node tools/kit-gate/theme-gate.mjs --strict` PASS, `node tools/power-gate.mjs --check kits/kit-kinetic-type` PASS
- [x] `bash tools/impeccable-agent.sh check kits/kit-kinetic-type/index.html`

## Verify cuối

```bash
node tools/kit-gate/theme-gate.mjs --strict | tail -3
curl -s http://127.0.0.1:4317/api/kits | python3 -c "import sys,json;print(len(json.load(sys.stdin)))"
```
