# Tiến độ — ba kit ngắn (math, niche, stickman)

- 04/11 23:35: chốt spec + plan; scaffold 3 kit từ `kit-system-decode`.
- 04/11 23:45: math-formula — KaTeX nhúng (assets/vendor/katex), 7 block ký hiệu, script 6 cảnh, giọng 53,6s → timeline 56s.
- 04/11 23:50: math render #1 FAIL nội dung: `#mf-head { opacity: 0 }` che kicker/tiêu đề; storyboard mới chưa re-inject (đúng bẫy handoff).
- 05/11 00:00: math check vòng 2: sửa `\htmlClass` → block riêng từng ký hiệu; sửa trùng tiêu đề cảnh hình/số/chốt; sửa thẻ chồng thẻ.
- 05/11 00:30: math check PASS; math render #3 chạy.
- 04/11 23:46: niche-explainer — script 5 nhịp, 3 widget, mascot Sên SVG; giọng 55,4s → timeline 58s; check PASS (sửa contrast brand + line-height thẻ).
- 04/11 23:50: stickman-meme — 8s 1:1, 5 tờ tiền, `build-loop.mjs` (bed + pop), check: sửa contrast tờ tiền + svgOrigin.
- 05/11 00:20: vendor GSAP vào cả 3 kit (bỏ CDN) vì check bị navigation timeout khi mạng/máy tải cao.
