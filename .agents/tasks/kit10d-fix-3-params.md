# Task: kinetic-type — sửa 3 tham số thị giác (chữ to · bỏ khung viền · lấp nửa dưới)

<!-- meta
mode=accept-edits
effort=medium
model=gemini-3.8-flash-medium
timeout_min=30
risk=normal
approved_by=anh
approved_at=2026-11-01T15:10+07:00
resource=normal
depends_on=kit10c-data-only-test
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/styles/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/data/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/data/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/**
qc=test "$(cd /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/scenes && find . -name '*.js' -print0 | sort -z | xargs -0 shasum | shasum | cut -d' ' -f1)" = "bc427e0c02ca07395d798b573c64641afde44219"
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-kinetic-10s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-kinetic-10s.mp4 | grep -q '^1080,1920,30/1$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-kinetic-10s.mp4 | awk '{exit !($1>=9 && $1<=12)}'
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/qa-kinetic/*.jpg 2>/dev/null | wc -l | tr -d ' ')" -ge 5
qc=python3 tools/kit-gate/qc-frames.py --dir /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/qa-kinetic --min-bbox 0.40 --min-std 26 --safe-top 300 --safe-bottom 1620 --min-bottom 1450 --min-frames 5
-->

## Bối cảnh

Bản `proof-datatest-10s.mp4` (scene tech-brief có sẵn + dữ liệu mới) được **6/10** — cao nhất trong 6 lần thử. Vision chỉ đúng 3 lỗi, cả 3 đều sửa được bằng **tham số CSS/dữ liệu**, không cần viết lại scene:

1. Chữ chính **quá nhỏ** cho khung 9:16 → cần **×1,5–2**.
2. **Khung viền nét đứt** bó chữ và chạm mép trên (đo được: top = 72 px, trong khi safe top TikTok = 300).
3. **~40 % nửa dưới trống** → chữ không chạm tới đáy vùng an toàn.

## Việc phải làm (chỉ 3 tham số, không viết scene)

1. **Phóng chữ chính**: trong `template/styles/*.css` (style đang dùng của bản datatest, nhiều khả năng `paper-type.css`), tăng scale chữ chính của các scene title/stat lên **1,5–2×**; giữ nguyên tỷ lệ phụ (label/caption) để phân cấp vẫn rõ.
2. **Bỏ khung viền nét đứt** (hoặc nới để nội dung nằm gọn trong y 300–1620). Nếu khung là phần "chất" của style thì thay bằng khung mảnh, không chạm mép.
3. **Lấp nửa dưới**: căn lại khối nội dung để **mép dưới nội dung ≥ y 1450** (không cần tràn tới 1620, nhưng không được dừng ở ~1000).
4. **Render 1 bản** ra **đúng đường dẫn** `out/proof-kinetic-10s.mp4` (1080×1920, 30 fps, 9–12 s) + ≥5 ảnh `out/qa-kinetic/0*.jpg`.
5. `RESULT.md` ≤ 25 dòng: đã đổi những file nào, thông số trước–sau, ảnh nào còn yếu.

## Acceptance (đo được)

- [ ] checksum `template/scenes/` **không đổi** `bc427e0c…` (không được sửa scene).
- [ ] MP4 tồn tại **đúng** `out/proof-kinetic-10s.mp4`, 1080×1920 @30fps, 9–12 s.
- [ ] ≥5 ảnh QA.
- [ ] Gate pass: bbox ≥40 %, std ≥26, nội dung trong **y 300–1620**, và **bottom ≥1450**.
- [ ] Không sửa ngoài `write_scope` (không đụng `template/scenes/`, `sokinl-video/`, tech-brief).
- [ ] `RESULT.md` ≤ 25 dòng.

## Ràng buộc

- **Không viết scene mới, không sửa layout scene.** Chỉ CSS + dữ liệu + (nếu cần) biến thể style.
- Không đổi nội dung câu chữ của bản datatest (giữ nguyên để so sánh được).
- 30 phút; fail 2 lần → dừng, ghi số đo từng ảnh.

## Gợi ý

- Đo trước khi nộp: `python3 tools/kit-gate/qc-frames.py --dir <qa> --safe-top 300 --min-bottom 1450` (script nằm ngoài write_scope, chỉ đọc).
- Nếu chữ to làm tràn ngang, giảm `letter-spacing` trước khi giảm `font-size`.
