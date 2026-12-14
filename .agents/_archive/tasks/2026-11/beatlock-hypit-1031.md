# Task: Beat-locked Hypit 15s + 3 hook variant (kit comic-hype) — MVP "kit × Hypit × VideoAgent"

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
approved_at=2026-10-31T23:58+07:00
write_scope=hypit-lab/beatlock/**
qc=test -s hypit-lab/beatlock/variants/hook-a.mp4
qc=test -s hypit-lab/beatlock/variants/hook-b.mp4
qc=test -s hypit-lab/beatlock/variants/hook-c.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 hypit-lab/beatlock/variants/hook-a.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 hypit-lab/beatlock/variants/hook-a.mp4 | awk '{exit !($1>14.5 && $1<15.5)}'
qc=test -s hypit-lab/beatlock/output/beatlock.json
qc=python3 -c "import json;d=json.load(open('hypit-lab/beatlock/output/beatlock.json'));exit(0 if d.get('on_beat_ratio',0)>=0.8 else 1)"
qc=test -s hypit-lab/beatlock/output/contact-sheet.jpg
qc=test -s hypit-lab/beatlock/REPORT.md
-->

## Mục tiêu

Chứng minh combo **kit (look + audio) → beatcut (nhịp) → Hypit (render)**: dựng **15s comic-hype** trong đó
**mốc cảnh và SFX rơi đúng phách**, rồi xuất **3 hook variant** cùng thân video (chỉ đổi hook) — đo được
"% cảnh nằm trên phách" và thời gian render.

Đây là demo kỹ thuật để anh Long quyết có đưa vào pipeline 9 kit hay không. **Số thật, không tô hồng.**

## Input (chỉ đọc)

- Kit comic-hype (look/asset): `comic-hype-free-music-sfx-9x16/`
  - audio gốc: `assets/audio/mix.m4a` (VO + nhạc) — cắt **15s đầu**
  - caption: `out/captions.srt` (chỉ cue < 15s)
  - SFX: `assets/audio/sfx/` (pop, punch, boom, glitch, page…)
- Lib Hypit: `hypit-lab/lib/` (12 component + `bin/generate.mjs` + `bin/qc.mjs` + README)
- Base project chạy được: `hypit-lab/probe/` (copy, giữ node_modules; CLI local `@hypit/hypit@0.3.1`)
- Beat tool: `tools/beat-sync/beatcut.py` (python3 + numpy/scipy đã có)
- Brand: `sokinl-brand/brand.default.json` · Màu mint `#52d6a4`, amber `#ffc21a`
- Nhạc bed 110 BPM (nếu cần đo riêng): `music-lib/moods/comic-hype.mp3`

## Việc phải làm

1. `hypit-lab/beatlock/` — copy base từ `probe/`; tạo `assets/audio-15s.m4a` (15s đầu mix), `assets/captions-15s.srt`.
2. **Nhịp**: chạy `python3 tools/beat-sync/beatcut.py assets/audio-15s.m4a --fps 30 --min-cut 1.2` → `beats.json`.
3. **Plan bám phách**: `make-plan.mjs` đọc `beats.json` + SRT → `plan.json`:
   - mỗi cảnh bắt đầu tại **beat gần nhất** (sai số ≤ 33 ms = 1 frame @30fps), tối thiểu 1,2 s/cảnh, tổng 15,0 s;
   - SFX gắn đúng beat (ít nhất 4 tiếng: pop/punch/boom/glitch);
   - dùng component của lib: `hook`, `big-number`, `three-cards`, `flow-steps`, `outro-cta`, `karaoke`
     (**không lặp cùng component** — track id tĩnh).
4. **3 variant**: cùng plan/thân, chỉ khác **hook** (chữ + số) → `variants/hook-{a,b,c}.svml`, build từng bản
   (`hypit check` → `build --follow` → `get`), xuất `variants/hook-{a,b,c}.mp4`.
5. **QC + đo**: `node hypit-lab/lib/bin/qc.mjs --video variants/hook-a.mp4 --srt assets/captions-15s.srt`;
   `output/beatlock.json` gồm `bpm`, `points[]` (scene, start_ms, nearest_beat_ms, offset_ms),
   `on_beat_ratio`, `max_offset_ms`, `render_seconds` cho mỗi variant.
6. `output/contact-sheet.jpg` (3 variant × 2 khung) + `REPORT.md` ≤ 40 dòng:
   bảng số đo, thời gian render từng bản vs 1 bản HyperFrames, cái gì chưa đạt, có nên đưa vào pipeline kit không.

## Acceptance (đo được)

- [ ] 3 MP4 `variants/hook-{a,b,c}.mp4`: 1080×1920 · 30 fps · 15,0 ± 0,5 s · AAC · có tiếng
- [ ] `beatlock.json`: `on_beat_ratio ≥ 0,8`, `max_offset_ms ≤ 40`
- [ ] 3 bản chỉ khác hook (cùng timeline, cùng caption, cùng audio) — ghi rõ nếu khác chỗ khác
- [ ] `qc.mjs` pass (LUFS −14±1, TP ≤ −1,5, ink ≥ 85%, brand ≥ 80%)
- [ ] REPORT.md ≤ 40 dòng, số thật; tất cả `qc=` pass; không ghi ngoài `write_scope`

## Ràng buộc

- **0đ**: chỉ Hypit local + ffmpeg + numpy; không generation API, không `npx skills add -g`, không sudo.
- Không sửa `comic-hype-free-music-sfx-9x16/**`, `hypit-lab/lib/**`, `hypit-lab/probe/**`, `sokinl-brand/**`, `tools/**`.
- Giữ render lock `mkdir agentvid-kits-2026-10/.claims/render` trước khi build; xoá sau khi xong.
- Bẫy Hypit: `package.json` phải có `"hypit": {"project": true}`; không `typo:Stroke/Shadow`; track id tĩnh;
  color range có thể tối hơn ~40% (so 1 frame màu biết trước).
- Timeout 90 phút. Nếu 3 variant quá lâu: làm hook-a + hook-b đầy đủ, hook-c render sau — **không bỏ beatlock.json/REPORT**.
