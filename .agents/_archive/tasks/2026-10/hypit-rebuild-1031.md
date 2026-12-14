# Task: Dựng lại thư viện Hypit + video tech-brief Wi-Fi 7 86s (để so với HyperFrames)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=90
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=allow
approved_at=2026-10-31T21:50+07:00
write_scope=hypit-lab/lib/**
write_scope=hypit-lab/wifi7/**
qc=test -s hypit-lab/wifi7/output/final-86s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 hypit-lab/wifi7/output/final-86s.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 hypit-lab/wifi7/output/final-86s.mp4 | awk '{exit !($1>85.5 && $1<86.5)}'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 hypit-lab/wifi7/output/final-86s.mp4 | grep -q aac
qc=test -s hypit-lab/wifi7/REPORT.md
qc=ls hypit-lab/wifi7/output/review-*.png | wc -l | grep -qE '[6-9]'
qc=test -s hypit-lab/lib/bin/generate.mjs
qc=test -s hypit-lab/lib/bin/qc.mjs
qc=ls hypit-lab/lib/packages | wc -l | awk '{exit !($1>=10)}'
-->

## Bối cảnh

Bản cũ (`scratch/hypit-lib/` 12 component + `scratch/hypit-v2/output/final-86s.mp4`) **đã bị xoá** khi dọn máy 31/10. Môi trường Hypit đã dựng lại và render được (probe 8s: `hypit-lab/probe/`). Nhiệm vụ: **dựng lại lib + video 86s** bằng Hypit để anh Long so với bản HyperFrames trước khi nâng cấp 9 kit.

**Đọc trước (bắt buộc, đây là spec gốc):**
- `hypit-lab/README.md` — môi trường + 7 bẫy đã biết.
- `.agents/tasks/hypit-lib-1030.md` — spec thư viện (12 component, generate.mjs, qc.mjs, demo).
- `.agents/tasks/hypit-v2-1030.md` — spec video 86s (10 cảnh, karaoke, SFX, QC, so sánh).

## Input (chỉ đọc)

- Base project chạy được (copy, giữ `node_modules`, CLI `@hypit/hypit@0.3.1` local): `hypit-lab/probe/`
- Audio 86s: `tech-brief-wifi7-9x16/assets/audio/mix.m4a`
- Caption 56 cue: `tech-brief-wifi7-9x16/out/captions.srt`
- Bố cục 10 cảnh: `tech-brief-wifi7-9x16/shotlist.md`
- Ảnh: `tech-brief-wifi7-9x16/assets/shots/wfa-press.png` · logo `tech-brief-wifi7-9x16/assets/brand/logo-dark-bg.png`
- Brand: `sokinl-brand/brand.default.json` (primary `#52d6a4`, secondary `#264a40`, accent `#ffc21a`)
- Font Việt: `npm i @fontsource/be-vietnam-pro` (800/600)
- Bản so: `releases/2026-10-23/master/02-tech-brief-wifi7.mp4` (1080×1920 30fps 86s)

## Việc phải làm

1. **`hypit-lab/lib/`** — copy `hypit-lab/probe/` làm `demo/`, dựng ≥10 component trong `packages/`:
   `hook`, `bar-compare`, `qam-grid`, `proof-card`, `three-cards`, `big-number`, `karaoke`,
   `tree-branches`, `compare-table`, `flow-steps`, `verdict-stat`, `outro-cta`.
   Mỗi component: `src/` + `dist/` (tsc) + `README.md` ngắn; màu/font đọc từ `tokens.json` sinh từ brand.
   **Nhớ bẫy:** track id static → mỗi cảnh dùng component khác nhau, hoặc sửa id động; không dùng `typo:Stroke`/`typo:Shadow`.
2. **`hypit-lab/lib/bin/generate.mjs`** — SRT (+ words.json nếu có) + `plan.json` → `author.svml/svrun/svs` chạy được ngay.
3. **`hypit-lab/lib/bin/qc.mjs`** — LUFS −14±1, TP ≤ −1.5, black frame >0.3s, caption ink theo cue, brand palette; ghi `qc.json`, exit 1 nếu fail.
4. **`hypit-lab/wifi7/`** — copy base, dựng **10 cảnh** theo shotlist, render `output/final-86s.mp4`
   (1080×1920, 30fps, 86s, AAC, ≥3 Mbps), 8–10 frame review, 4 cặp so với master, `REPORT.md` ≤ 40 dòng
   (thời gian build, fps rasterize, LUFS/TP, ink %, tự chấm 1–10 theo 5 tiêu chí, phần xấp xỉ).
5. Ghi rõ trong REPORT: word timing lấy từ đâu (faster-whisper nếu chạy được, không thì SRT chia theo ký tự).

## Acceptance (đo được)

- [ ] `hypit-lab/wifi7/output/final-86s.mp4`: 1080×1920 · 30fps · 85.5–86.5s · AAC · ≥3 Mbps · LUFS −14±1
- [ ] Caption ink ≥ 95% số cue; brand primary xuất hiện ≥80% frame kiểm
- [ ] `hypit-lab/lib/` ≥10 component, `generate.mjs` + `qc.mjs` chạy được (chứng minh bằng video)
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`
- [ ] REPORT.md ≤ 40 dòng, số thật, nêu rõ cái gì chưa đạt

## Ràng buộc

- **0đ**: chỉ build local (`hypit build ... --follow`), không generation API, không `npx skills add -g`.
- Browser đã có ở `~/.cache/hypit` — không tải lại.
- Không sửa `tech-brief-wifi7-9x16/**`, `releases/**`, `sokinl-brand/**`, `hypit-lab/probe/**`.
- Không `sudo`, không brew. Node 26 sẵn.
- Timeout 90 phút. Nếu component quá lâu: làm đủ 10 cái đơn giản trước, đẹp sau — **không bỏ render**.
