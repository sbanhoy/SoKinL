# Task: kinetic-type — thu nhỏ dòng "ÍT / RÕ / NHANH" cho khỏi chạm lề

<!-- meta
mode=accept-edits
effort=medium
model=gemini-3.8-flash-medium
timeout_min=25
risk=normal
approved_by=anh
approved_at=2026-11-01T15:45+07:00
resource=normal
depends_on=kit10d-fix-3-params
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/styles/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/**
qc=test "$(cd /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/scenes && find . -name '*.js' -print0 | sort -z | xargs -0 shasum | shasum | cut -d' ' -f1)" = "bc427e0c02ca07395d798b573c64641afde44219"
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-kinetic-10s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-kinetic-10s.mp4 | grep -q '^1080,1920,30/1$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-kinetic-10s.mp4 | awk '{exit !($1>=9 && $1<=12)}'
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/qa-kinetic/*.jpg 2>/dev/null | wc -l | tr -d ' ')" -ge 5
qc=python3 tools/kit-gate/qc-frames.py --dir /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/qa-kinetic --min-bbox 0.40 --min-std 26 --safe-top 300 --safe-bottom 1620 --min-bottom 1450 --max-bbox-width 0.92 --min-frames 5
-->

## Việc duy nhất phải làm

Ảnh `03-segments-full.jpg` có nội dung rộng **99,6 %** khung → dòng chữ **"ÍT / RÕ / NHANH"** chạm sát lề trái–phải. Anh đã xem và chỉ đúng chỗ này; mọi thứ khác giữ nguyên.

1. Trong `template/styles/paper-type.css`, rule `body.style-paper-type .tb-seg-row` (hiện `font-size: 140px !important`):
   - giảm còn **112–118 px**, và
   - thêm `padding-left: 72px; padding-right: 72px;` (hoặc `max-width: 86%; margin-inline: auto;`) để chắc chắn không chạm lề.
2. **Áp cùng thay đổi cho bản đang render** `out/project-datatest/styles/paper-type.css` (file copy) — nếu không sửa cả hai, bản render sẽ không đổi.
3. **Render lại** đúng các đường dẫn cũ: `out/proof-kinetic-10s.mp4` (1080×1920, 30 fps, 9–12 s) và ghi đè `out/qa-kinetic/0*.jpg` từ bản mới.
4. Không đổi gì khác: chữ title/stat/outro, nền, nhịp, nội dung câu chữ.

## Acceptance (đo được)

- [ ] `template/scenes/` checksum **không đổi** `bc427e0c…`.
- [ ] Gate pass **có ràng buộc mới**: `--max-bbox-width 0.92` (mọi ảnh rộng ≤92 %), vẫn giữ bbox ≥40 %, std ≥26, safe box y300–1620, bottom ≥1450.
- [ ] MP4 đúng đường dẫn + thông số; ≥5 ảnh QA mới.
- [ ] Không sửa ngoài `write_scope`.
- [ ] `RESULT.md` ≤ 20 dòng: bảng rộng từng ảnh trước–sau.

## Ràng buộc

- Chỉ CSS + render. **Không** sửa scene, không đổi data, không đổi style khác.
- 25 phút; fail 2 lần → dừng, ghi rộng từng ảnh.
