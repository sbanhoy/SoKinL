# Cài 2 kit mới (dance skill + website house kit) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native). Steps use checkbox (`- [x]`) syntax.

**Goal:** Dance kit chạy được như skill trên máy này; website kit thành house kit 16:9 mở được trong Studio.

**Architecture:** Dance giữ nguyên package Python/Chrome của tác giả, cài vào 2 thư mục skill, setup môi trường lite. Website port engine HTML+GSAP sang khuôn HyperFrames của `kits/kit-kinetic-type`, thay chuỗi `reelcrew` bằng script house + ffmpeg.

**Tech Stack:** Python 3.12 (`dfx.py`), Chrome headless, ffmpeg 9; HTML/CSS/JS + GSAP 3.14 + Puppeteer (hyperframes) cho house kit.

**Spec:** `docs/superpowers/specs/2026-11-06-cai-hai-kit-website-dance-design.md`

## Global Constraints

- Dance: không sửa nội dung `SKILL.md` gốc; chỉ thêm `README-CAI.md`.
- Website: 1920×1080, 30fps, 20,0s ±0,2; không đụng 40 kit live.
- Mọi ghi ngoài workspace phải `scope-claim` đường dẫn tuyệt đối.
- Không commit thư mục skill trong `$HOME`; không đưa model 600 MB vào repo.
- Tên bản render: `master-16x9.mp4` (website), không ghi đè bản cũ.

## Review Focus

1. `dfx.py setup` chạy trong sandbox có thể fail vì ghi `~/.cache` → phải chạy ngoài sandbox hoặc đặt `DFX_HOME` trong workspace.
2. `dfx.py init` với clip testsrc 5s có thể fail vì thiếu audio → clip test phải có cả video + sine.
3. `analyze` ở chế độ lite cần lời bài thật; smoke test dùng lời giả, chỉ kiểm file sinh ra chứ không kiểm độ chính xác.
4. Studio chưa có house kit 16:9 → `createProject` có thể giả định 1080×1920; kiểm bằng POST thật trước khi tin.
5. `build-reel.js` dùng `window.SIZE` và API reelcrew; port phải giữ `window.renderAt(t)` và `__timelines.main`.

---

## Phase A — dance-lyric-fx-9x16 thành skill

### Task A1: Claim + copy package

**Files:**
- Create: `~/.agents/skills/dance-lyric-fx-9x16/**`
- Create: `~/.claude/skills/dance-lyric-fx-9x16/**`

- [x] **Step 1: Claim scope**

Run: `bash tools/scope-claim.sh claim ~/.agents/skills/dance-lyric-fx-9x16 "cai skill dance"` và tương tự cho `~/.claude/skills/...`
Expected: `ĐÃ GIỮ` hoặc `BỊ GIỮ` (nếu bị giữ thì dừng, báo anh).

- [x] **Step 2: Copy**

Run: `cp -R /tmp/kit-inspect/dance/dance-lyric-fx-9x16 ~/.agents/skills/ && cp -R /tmp/kit-inspect/dance/dance-lyric-fx-9x16 ~/.claude/skills/`
Expected: 2 thư mục, mỗi thư mục có `SKILL.md`, `scripts/dfx.py`.

- [x] **Step 3: Quyền chạy**

Run: `chmod +x ~/.agents/skills/dance-lyric-fx-9x16/scripts/*.py ~/.agents/skills/dance-lyric-fx-9x16/scripts/*.mjs`
Expected: `ls -l` thấy `-rwxr-xr-x`.

### Task A2: Setup môi trường lite

**Files:**
- Create: `~/.cache/dance-lyric-fx/**` (hoặc `$DFX_HOME`)

- [x] **Step 1: Chạy setup nền**

Run: `nohup python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py setup > /tmp/dfx-setup.log 2>&1 &`
Expected: tiến trình sống, log bắt đầu ghi.

- [x] **Step 2: Kiểm kết quả**

Run: `tail -20 /tmp/dfx-setup.log && ls ~/.cache/dance-lyric-fx`
Expected: có `venv`/`python`, model whisper + rvm, không có `Traceback` cuối log.

### Task A3: Smoke test pipeline

**Files:**
- Create: `tmp/dfx-smoke/` (clip test + project)

- [x] **Step 1: Tạo clip 5s có tiếng**

Run: `ffmpeg -y -f lavfi -i testsrc=size=720x1280:rate=30:duration=5 -f lavfi -i sine=frequency=440:duration=5 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac tmp/dfx-smoke/clip.mp4`
Expected: file ~100 KB.

- [x] **Step 2: Init + analyze + shots**

Run:
```bash
python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py init tmp/dfx-smoke/proj --src tmp/dfx-smoke/clip.mp4
printf 'xin chao\n' > tmp/dfx-smoke/proj/data/loi-bai.txt
python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py analyze tmp/dfx-smoke/proj --lang vi
python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py shots tmp/dfx-smoke/proj 1,3
```
Expected: `media/base.mp4`, `data/lyrics.txt`, `renders/shots/sheet.jpg` tồn tại.

- [x] **Step 3: Ghi kết quả smoke**

Create: `tmp/dfx-smoke/RESULT.md` — lệnh đã chạy, file sinh ra, lỗi gặp, thời gian.

### Task A4: Ghi chú cài đặt

**Files:**
- Create: `~/.agents/skills/dance-lyric-fx-9x16/README-CAI.md`
- Modify: `AGENTS.local.md` (thêm mục 15)

- [x] **Step 1: Viết README-CAI.md**

Nội dung: đường dẫn skill 2 nơi, lệnh setup, `DFX_HOME`, cách gọi, giới hạn đã biết
(không có reelcrew → lite; cần lời bài thật).

- [x] **Step 2: Thêm mục vào AGENTS.local.md**

3–5 dòng: kit đã cài, ngày, lệnh kiểm, ngoại lệ sandbox.

---

## Phase B — website-build-reel thành house kit

### Task B1: G0 slot + G1 research

**Files:**
- Modify: `.agents/state/kit-roadmap.md`
- Create: `sokinl-ai/docs/research/KIT-website-build-reel.md`

- [x] **Step 1: Thêm slot**

Thêm dòng `| 41 | Video website tự dựng | building | website-build-reel | 16:9, cần URL |`.

- [x] **Step 2: Research ≥3 nguồn URL**

Ghi: trang gốc AgentVid/ReelCrew, 2 video mẫu (voquoccuong.com + 1 site khác), khuôn nội dung,
số liệu được phép, luật tách với `profile-intro` và `saas-demo`.

### Task B2: Scaffold kit 16:9

**Files:**
- Create: `kits/kit-website-build-reel/{index.html,website-build-reel.css,hyperframes.json,brand.json,PLAYBOOK.md,MUSIC-LICENSE.md,.npmrc}`
- Create: `kits/kit-website-build-reel/{data,scenes,runtime,scripts,assets}/**`

- [x] **Step 1: Scaffold từ kinetic-type**

Run: `node tools/scaffold-kit.mjs website-build-reel 20 WebsiteBuildReelScenes`
Expected: thư mục kit có `index.html`, `website-build-reel.css`, `scenes/website-build-reel-scenes.js`.

- [x] **Step 2: Đổi khung sang 16:9**

Sửa `index.html` + css: `1920×1080`, `window.SIZE='1920x1080'`, safe box ngang; `data/aspect.json`
width 1920 height 1080; `data/timeline-config.json` duration 20, fps 30.

- [x] **Step 3: Build timeline**

Run: `cd kits/kit-website-build-reel && npm_config_cache=/tmp/npmcache node scripts/build-timeline.mjs`
Expected: `data/timeline.json` sinh ra, block TIMING trong `index.html` cập nhật.

### Task B3: Port engine build-reel

**Files:**
- Modify: `kits/kit-website-build-reel/scenes/website-build-reel-scenes.js`
- Modify: `kits/kit-website-build-reel/index.html`

- [x] **Step 1: Port wireframe + cursor + counter**

Chép logic từ `template/build-reel.js`: timeline theo `SEC/STAGGER/CAM/CURS`, wireframe xanh có nhãn
kích thước, cursor tên, counter `data-count`, CTA press ở `CTA_CLICK`.

- [x] **Step 2: Gắn API house**

`window.__timelines.main` paused + `window.renderAt(t)`; mọi thời điểm lấy từ `TIMING`.

- [x] **Step 3: 3 style**

`#root[data-style="wire-blue|night-grid|paper-build"]` đổi nền, màu wireframe, font.

### Task B4: Nhạc + render + QC

**Files:**
- Create: `kits/kit-website-build-reel/assets/audio/music/bgm.mp3`
- Create: `kits/kit-website-build-reel/renders/master-16x9.mp4`

- [x] **Step 1: Đóng nhạc + SFX**

Copy `music/bed-synth-104bpm.mp3` + `sfx/*.ogg` vào `assets/`; ghi `MUSIC-LICENSE.md` (ReelCrew CC0/Kenney).

- [x] **Step 2: Render**

Run: `cd kits/kit-website-build-reel && node scripts/render-and-verify.mjs --out=renders/master-16x9.mp4`
Expected: 1920×1080, 20s, có tiếng.

- [x] **Step 3: QC**

Run: `node tools/kit-gate/qc-kit.mjs kits/kit-website-build-reel/renders/master-16x9.mp4 --kit website-build-reel --expect-sec 20`
Expected: PASS, 0 freeze.

### Task B5: Đăng ký + 7 cổng

**Files:**
- Modify: `sokinl-ai/app/kits.mjs`

- [x] **Step 1: Entry kits.mjs**

Thêm block `"website-build-reel"`: `dir`, `createMode:"kit-copy"`, `aspect:"16:9"`, 3 styles,
`narration:"none"`, steps house.

- [x] **Step 2: Chạy cổng**

```bash
node tools/kit-gate/theme-gate.mjs --strict
node tools/power-gate.mjs --check kits/kit-website-build-reel
bash tools/impeccable-agent.sh check kits/kit-website-build-reel/index.html
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:4317/api/projects -H 'Content-Type: application/json' -d '{"kit":"website-build-reel","slug":"wbr-check","style":"wire-blue"}'
curl -s http://127.0.0.1:4317/api/kits | python3 -c "import sys,json;print(len(json.load(sys.stdin)))"
```
Expected: gate PASS, POST 201, số kit +1.

---

## Verify cuối

```bash
python3.12 ~/.agents/skills/dance-lyric-fx-9x16/scripts/dfx.py --help
ls tmp/dfx-smoke/proj/renders/shots/sheet.jpg
node tools/kit-gate/theme-gate.mjs --strict | tail -3
node tools/kit-gate/qc-kit.mjs kits/kit-website-build-reel/renders/master-16x9.mp4 --kit website-build-reel --expect-sec 20
```
