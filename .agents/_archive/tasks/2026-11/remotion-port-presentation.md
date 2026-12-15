# Task: port luật TRÌNH BÀY của B vào theme Remotion (sau khi anh chọn C)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=50
risk=normal
approved_by=DSH
approved_at=2026-11-01T19:58+07:00
resource=render
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/template/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/look-test-C2/**
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/look-test-C2/master-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-kinetic-type-9x16/out/look-test-C2/master-9x16.mp4 | grep -q '^1080,1920$'
-->

## Bối cảnh (đọc 30 giây)
Anh Long chấm 3 video cùng script: **trình bày B thắng** (tech-type, HyperFrames), **chuyển động C thắng**
(kinetic-type, Remotion). Chốt: **C là engine chính**, NHƯNG phải port luật trình bày của B sang theme C —
nếu không ta đổi lấy chuyển động và mất trình bày.

## Việc phải làm (không được đổi chữ)
1. **Safe box + thang cỡ chữ**: mọi chữ nằm trong `x ∈ [88, 992]`, `y ∈ [368, 1608]`. Khai báo thành
   hằng số trong theme (không hard-code rải rác), có comment giải thích.
2. **Thang cỡ chữ** theo cấp bậc: hook 200–270px · quote 96–120px · number 240–320px · payoff 110–140px ·
   outro 72–88px. Ghi bảng vào `theme.ts` + `SKILL.md`.
3. **Khoảng trắng & nhịp dòng**: line-height 1.02–1.10 cho hook/number; 1.15–1.25 cho quote/payoff;
   letter-spacing âm nhẹ (-0.01em…-0.03em) cho cỡ lớn. Không để dòng chạm 88px hai bên.
4. **Một điểm nhấn mỗi cảnh**: tối đa 1 phần tử dùng màu accent; các phần tử còn lại dùng ink/mute.
5. **Chặn khung trống**: không cảnh nào để màn trống > 0,12s giữa 2 cảnh (bản test C có các gap 0,1s — chấp
   nhận được, nhưng thêm guard để không phình ra khi video dài).
6. **Kiểm độ sắc chữ**: render thử 2 giây đầu 2 lần — một lần `setVideoImageFormat('jpeg')` (hiện tại),
   một lần `'png'`. Cắt crop 400×400 vùng chữ màu, lưu cả 2 vào `out/look-test-C2/crop-jpeg.png`,
   `crop-png.png`. **Không tự kết luận** — DSH sẽ soi.
7. Render lại mẫu 10s bằng **đúng script khoá**: `scripts/mua-re-tra-hai-lan/storyboard.json` +
   `script.json` (copy vào project, không sửa chữ, không đổi thứ tự cảnh).

## write_scope
`~/.claude/skills/agentvid-motion-kinetic-type-9x16/template/**` và `out/look-test-C2/**`.
Không chạm kit khác, không chạm `sokinl-ai/app/kits.mjs`, không sửa `scripts/mua-re-tra-hai-lan/*`.

## Acceptance (DSH verify tay)
1. `out/look-test-C2/master-9x16.mp4`: 1080×1920, 30fps, 10s ±0.3s, có audio.
2. `python3 tools/kit-gate/script-lock.py check scripts/mua-re-tra-hai-lan/storyboard.json <project>/data/storyboard.json` → khớp 100%.
3. `python3 tools/kit-gate/qc-frames.py --dir <frames> --min-bbox 0.40 --min-std 26 --safe-top 300 --safe-bottom 1620 --min-bottom 1450 --max-bbox-width 0.92` → PASS.
4. `python3 tools/kit-gate/blank-frame.py <mp4> --max-gap 0.12` → PASS.
5. Có `crop-jpeg.png` + `crop-png.png` + bảng thang cỡ chữ trong `RESULT.md`.
6. `RESULT.md` ghi rõ file nào đã sửa, lệnh render, thời gian.

## Dừng khi
- Không render được sau 2 lần → báo lỗi cụ thể, không đổi engine.
- Muốn sửa chữ để vừa khung → **cấm**; phải chỉnh cỡ chữ/line-height thay vì cắt chữ.
