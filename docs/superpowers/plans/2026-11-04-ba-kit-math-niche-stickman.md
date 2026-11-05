# Kế hoạch: ba kit ngắn (math-formula, niche-explainer, stickman-meme)

Spec: `docs/superpowers/specs/2026-11-04-ba-kit-math-niche-stickman-design.md`. Ngày 2026-11-04.

## 1. Khung chung

- [x] 1.1 Scaffold 3 kit từ `kits/kit-system-decode` (bỏ vo, mix, renders, timeline)
- [x] 1.2 Sửa `brand.json`, `data/theme.json`, `data/aspect.json`, `data/timeline-config.json` cho từng kit

## 2. math-formula (slot #30, 9:16, 90s)

- [x] 2.1 Nhúng KaTeX vào `assets/vendor/katex/` (MIT), kiểm render offline
- [x] 2.2 `data/script.json` 6 cảnh + `data/storyboard.json` (token, when, nhãn)
- [x] 2.3 `scenes/math-formula-scenes.js`: công thức hiện từng token, khoanh theo bbox, đường tròn đơn vị SVG
- [x] 2.4 `math-formula.css` + `index.html`
- [x] 2.5 Voiceover → build-timeline → snapshot soi hình → render → qc.json pass
- [x] 2.6 Thumb + block + golive

## 3. niche-explainer (slot #35, 9:16, 80s)

- [x] 3.1 Script 5 nhịp + storyboard (mascot, 2 widget)
- [x] 3.2 SVG mascot ốc sên 3 tư thế + 3 widget trong `scenes/niche-explainer-scenes.js`
- [x] 3.3 CSS + index.html
- [x] 3.4 Voiceover → timeline → snapshot → render → qc pass
- [x] 3.5 Thumb + block + golive

## 4. stickman-meme (slot #37, 1:1, 8s)

- [x] 4.1 12 tư thế người que SVG + 1 vật thể twist, storyboard 4 nhịp
- [x] 4.2 `build-beats.mjs` nhánh không lời + mix 8s có pop ở twist
- [x] 4.3 Render 1080×1080, qc `--aspect 1:1`, kiểm vòng lặp khớp frame đầu/cuối
- [x] 4.4 Thumb vuông + block + golive

## 5. Đóng

- [x] 5.1 `theme-gate --strict` + `self-test-kits` + `hash-assets`
- [x] 5.2 Cập nhật `kit-queue.md`, `kit-roadmap.md`, handoff
- [x] 5.3 Báo anh: 3 bản giao + 3 qc + đề xuất dải "Mới lên sóng"
