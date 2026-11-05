# P2 — Port kit app-teardown sang HyperFrames

> **For agentic workers:** tick `- [x]` khi xong. Native execution (DSH tự làm) vì cả 2 cầu worker đều chết
> lúc 22:15 05/11: Gemini `gem-task` chưa đăng nhập Antigravity, `reflection/beam:free` hết hạn mức (reset 07:00).

**Goal:** `kits/kit-app-teardown` dựng được trong studio: POST `/api/projects` = 201 cho 3 style, render 15s 9:16,
QC PASS, ra khỏi `HIDDEN_KITS` → `/api/kits` = 40.

**Architecture:** Cùng khung `kits/kit-kinetic-type` (đã qua P1): `index.html` + `<kit>.css` + `scenes/<kit>-scenes.js`
+ `runtime/` + `scripts/` house. 5 cảnh bóc máy bằng CSS 3D transform thuần (không Three.js), 3 style đổi bằng
`#root[data-style]`, camera Z-axis cho cảnh exploded.

**Tech Stack:** HTML/CSS/JS + GSAP 3.14.2 + `hyperframes@0.8.75` (Puppeteer) + ffmpeg. Không React/Remotion.

**Spec:** `docs/superpowers/specs/2026-11-05-hai-kit-remotion-sang-hyperframes-design.md`
**Template nguồn (read-only):** `~/.claude/skills/agentvid-motion-app-teardown-9x16/`

## Global Constraints

- 1080×1920, 30fps, **15,0s** (lệch spec ghi 20s: giữ đúng nhịp 5 cảnh của template 75/120/90/75/90 frame;
  kéo lên 20s phải viết lại toàn bộ keyframe gốc, không đáng trong 1 lượt).
- Cắt cảnh: hero 0–2,5 · exploded 2,5–6,5 · hud 6,5–9,5 · detail 9,5–12 · outro 12–15.
- Safe box `top 360 / right 180 / bottom 300 / left 80`.
- Luật template: R1 hold exploded ≥0,8s + outro ≥1,0s; R4 hiệu ứng toàn màn hình ≤3 lần/video; Q3 cấm rung
  handheld; Q4 spotlight sheen 1 lần/video; Q2 packshot ≥1200px.
- Music-only: `theme.json` có `narration:"none"`, `voices:{}`; nhạc CC0 tự sinh trong kit.
- Không sửa `~/.claude/skills/**`, không sửa `kits/kit-kinetic-type`, không sửa `kits/kit-beat-motion`.
- Mọi thời điểm lấy từ `TIMING`; không `Date`/`rAF`/CSS animation.
- `hyperframes check` bắt chữ chồng → đánh dấu `data-layout-allow-overlap` / `data-layout-allow-occlusion`.

## Review Focus

1. Exploded view bung lớp mà không có cảm giác Z-axis (chỉ trượt 2D) → mất chất teardown.
2. Packshot alpha bị viền đen trên nền `studio-warm` sáng.
3. 3 style chỉ đổi màu, không đổi cách dựng hình (lab-steel lưới đo, studio-warm bóng mềm, neon-teardown HUD).
4. HUD reticle/tia quét chạy quá nhanh, không đọc được thông số.
5. Outro < 1,0s hoặc logo nằm ngoài safe box.

---

### Task 1: Khung kit + dữ liệu

**Files:** `kits/kit-app-teardown/{index.html,app-teardown.css,fonts.css,brand.json,hyperframes.json,PLAYBOOK.md,MUSIC-LICENSE.md,data/*,scenes/*,runtime/*,scripts/*,assets/*}`

- [x] `cp -R` từ `kits/kit-kinetic-type`: `scripts/`, `runtime/`, `fonts.css`, `hyperframes.json`, `assets/{brand,fonts,audio/sfx}`; bỏ `renders/`, `snapshots/`, `assets/audio/music/*` cũ
- [x] Copy `assets/packshot/device-core.png` từ template gốc (alpha, 1200px+)
- [x] `data/aspect.json` (copy template), `data/product.json` (schema house: giữ name/category/specs/layers/details/outro)
- [x] `data/theme.json` schema house: `narration:"none"`, `voices:{}`, 3 style `lab-steel`/`studio-warm`/`neon-teardown`, `sceneTypes:["at-hero","at-exploded","at-hud","at-detail","at-outro"]`
- [x] `data/storyboard.json`: 5 cảnh `{id,type,at,dur,kicker,hero?|layers?|specs?|cuts?|outro?}`
- [x] `data/timeline-config.json`: duration 15, fps 30, fadeOut 1,2
- [x] `node scripts/build-timeline.mjs` → `data/timeline.json` + block TIMING/BRAND/STORYBOARD trong `index.html`

### Task 2: Nhạc CC0 trong kit

- [x] `data/synth-score.json` mới: 96 BPM, 6 bar = 15,0s, key Dm, pattern tech-lab (pulse + sub), drop bar 2 và 4
- [x] `node scripts/lib/shared-audio/synth-bed.mjs data/synth-score.json --out assets/audio/music --format mp3` → `bgm-raw.mp3`
- [x] `data/music-arrangement.json` (bpm 96, beat0 0, fadeOut 1,2) + `assets/audio/MUSIC-LICENSE.md`
- [x] `node scripts/arrange-music.mjs` → `bgm.flac`; đo BPM thật bằng `beats.json`, ghi `storyboard.meta.bpm`

### Task 3: 5 cảnh + 3 style

**Files:** `scenes/app-teardown-scenes.js`, `app-teardown.css`, `index.html`

- [x] `at-hero`: packshot trôi lên từ bóng, spotlight sheen quét 1 lần (Q4), tên thiết bị + category + price
- [x] `at-exploded`: 5 lớp bung theo trục Z (`rotateX(54deg) rotateZ(-32deg)`, `translateZ` theo `layer.z`), callout nhãn từng lớp, **hold ≥0,8s** rồi đóng khớp
- [x] `at-hud`: reticle 4 góc chữ L lao vào khóa tâm, 4 specs hiện lần lượt, spec cao nhất slam
- [x] `at-detail`: 2 cú crash zoom 6 frame vào packshot (cổng kết nối, vật liệu) + tia quét laser
- [x] `at-outro`: hạt hội tụ thành logo mark, hold ≥1,0s, tagline + URL
- [x] CSS 3 style: `lab-steel` (than thép + lưới đo + cyan), `studio-warm` (kem + bóng mềm + hổ phách), `neon-teardown` (đen + viền neon + HUD FUI)
- [x] `node scripts/snapshot-scenes.mjs` → ≥5 ảnh; soi bằng vision, xác nhận packshot không viền đen, chữ trong safe box

### Task 4: Render + QC

- [x] `node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4` → MP4 15s, mix −14 LUFS
- [x] `qc.mjs` PASS (không freeze, không khung đen, 15,0±0,1s)
- [x] Soi 3 frame bằng vision: exploded thấy ≥3 lớp, HUD đọc được số, outro logo đủ lâu

### Task 5: Mở trong studio

- [x] `sokinl-ai/app/kits.mjs`: thêm entry `dir:"kits/kit-app-teardown"`, `createMode:"kit-copy"`; xoá `app-teardown` khỏi `HIDDEN_KITS` (block còn comment "schema cũ")
- [x] Restart studio, `POST /api/projects` 3 style → 201 cả 3
- [x] `node tools/kit-gate/theme-gate.mjs --strict` PASS (40 kit), `node tools/power-gate.mjs --check kits/kit-app-teardown` PASS
- [x] `bash tools/impeccable-agent.sh check kits/kit-app-teardown/index.html`

## Verify cuối

```bash
node tools/kit-gate/theme-gate.mjs --strict | tail -3
curl -s http://127.0.0.1:4317/api/kits | python3 -c "import sys,json;print(len(json.load(sys.stdin)))"
node tools/power-gate.mjs --check kits/kit-app-teardown
```
