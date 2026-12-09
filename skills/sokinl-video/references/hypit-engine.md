# Engine 2 — Hypit (SVML, word-anchored)

> Tài liệu dùng chung cho **9 kit SoKinL**. Engine gốc của kit vẫn là HyperFrames/Remotion;
> Hypit là **đường thứ hai** để dựng cùng nội dung khi cần tốc độ, tính sửa lại, hoặc clone nhịp video mẫu.

## 1. Hypit là gì (và không là gì)

- Video được **author bằng SVML** (`author.svml` + `style.svs` + `svrun`), nhúng **component HTML/CSS**
  do mình viết; mọi mốc thời gian neo vào **từ** (word timing) thay vì giây.
- Render **local, 0đ**: `hypit build` rasterize bằng Chromium headless có sẵn (`~/.cache/hypit`),
  không gọi model AI, không API key.
- **Không phải** công cụ clone video tự động: muốn clone phải tự phân tích nhịp + viết component.
- Tốc độ thực đo: 86s / 2580 frame rasterize **91,9s (28,1 fps)**, re-encode + đóng gói 8,7s.
- Chưa có: transition mượt giữa cảnh (cắt cứng), track id động (xem §6).

## 2. Khi nào chọn Hypit, khi nào giữ engine gốc

| Chọn Hypit khi | Giữ engine gốc khi |
|---|---|
| Cần **chạy lại nhiều biến thể** từ cùng bố cục (đổi chữ/số/ảnh, giữ nhịp) | Cần transition/morph/cross-fade, camera 3D, hiệu ứng nặng |
| Cần **caption karaoke word-level** khớp audio có sẵn | Kit đã có sẵn pipeline ổn và render đạt (farm-market, product-promo) |
| Nhiều card/số liệu/sơ đồ lặp lại (explainer, tech-brief, option-compare, big-canvas) | Cần timeline dài, nhiều lớp phức tạp (big-canvas > 3 phút) |
| Muốn dựng bản nháp nhanh trước khi làm bản master | Việc render phải khớp **nguyên byte** với master đã duyệt |

Luật cũ **không đổi**: 1 video = 1 kit = 1 look. Hypit là *engine*, không phải kit thứ 10.

## 3. Môi trường trên máy này (đã dựng 2026-10-31)

| Thành phần | Đường dẫn | Ghi chú |
|---|---|---|
| Source Hypit v0.3.1 | `vendor/hypit-src/` | shallow clone, chỉ đọc |
| CLI | `@hypit/hypit@0.3.1` (local trong project) | `npx --no-install hypit ...` |
| Project mẫu chạy được | `hypit-lab/probe/` | 540×960, 8s, render 7,5s |
| Thư viện component | `hypit-lab/lib/` | 12 component + `bin/generate.mjs` + `bin/qc.mjs` |
| Video đối chứng | `hypit-lab/wifi7/output/final-86s.mp4` | tech-brief 86s, xem §5 |
| Browser rasterizer | `~/.cache/hypit/` (196 MB, tự tải) | không cần cài Chrome hệ thống |
| Skill gốc của Hypit | `vendor/hypit-src/skills/hypit/SKILL.md` | đọc khi cần author nâng cao |

## 4. Quy trình 5 bước

```bash
# 0. Copy project mẫu (đã có node_modules + CLI)
cp -R hypit-lab/probe "hypit-lab/<slug>" && cd "hypit-lab/<slug>"
# package.json phải có: "hypit": { "project": true }

# 1. Sinh SVML từ SRT/word timing + plan cảnh (thư viện component SoKinL)
node ../lib/bin/generate.mjs --srt assets/captions.srt --plan plan.json \
     --audio assets/mix.m4a --out author.svml

# 2. Kiểm source
npx --no-install hypit check author.svml --project .

# 3. Build local (theo dõi tới khi xong)
npx --no-install hypit build author.svrun --project . --runtime hypit.runtime.json --follow

# 4. Xuất MP4
npx --no-install hypit get <build-id> --output final.video --project . --to output/final.mp4

# 5. QC kỹ thuật (LUFS/TP/black/caption ink/brand) — KHÔNG thay gate A/B/C của kit
node ../lib/bin/qc.mjs --video output/final.mp4 --srt assets/captions.srt
```

Sau bước 5 **vẫn phải** chạy gate A/B/C và stamp review như playbook của kit.

## 5. Bằng chứng đối chứng (31/10/2026)

Video tech-brief Wi-Fi 7 86s dựng lại bằng Hypit + thư viện 12 component:

| Chỉ số | Hypit | Master HyperFrames |
|---|---|---|
| Spec | 1080×1920 · 30 fps · 86,00s · 6,70 Mbps · AAC | 1080×1920 · 30 fps · 86s |
| Audio | −14,2 LUFS · TP −1,7 dBFS | −14,2 LUFS |
| Caption ink | 56/56 cue (100%) | — |
| Brand primary | 87,5% frame kiểm | — |
| Điểm vision độc lập (gemini-3.8-flash-high) | **7/10** | **6/10** |
| Thời gian dựng | rasterize 91,9s + encode 8,7s | ~5–8 phút render (Remotion) |

Vision nhận xét: bản Hypit rõ bố cục hơn nhờ card + phân cấp; **cần sửa**: chữ phụ quá nhỏ,
số liệu lệch giữa tiêu đề và thanh tiến trình, cảnh cảnh báo quá nhiều chữ.

## 6. Bẫy đã biết (đọc trước khi viết component)

1. `package.json` phải có `"hypit": { "project": true }`, không thì CLI báo "No Hypit project".
2. Component phải build `tsc` ra `dist/`; `activation` trỏ `./dist/activation.js`; đổi `workspace:*` → version npm thật.
3. **Không** dùng `typo:Stroke` / `typo:Shadow` — phủ đen kín chữ; vẽ chữ bằng HTML/CSS.
4. **Track id trong package là tĩnh** → không gọi lặp cùng 1 component 2 lần trong 1 timeline;
   mỗi cảnh dùng component khác nhau, hoặc sửa package cho id động.
5. WhisperX tiếng Việt local **hỏng** (dồn từ) — dùng `faster-whisper small` (`word_timestamps=True`)
   hoặc caption từ SRT chia theo ký tự (chấp nhận xấp xỉ, ghi rõ trong report).
6. Màu có thể **tối hơn source ~40%** nếu sai color range — luôn so 1 frame biết trước màu sau khi render.
7. Build local ~28 fps; video 3 phút ≈ 3 phút rasterize — vẫn phải giữ render lock
   `agentvid-kits-2026-10/.claims/render`.

## 7. Thư viện component (12)

`hook` · `bar-compare` · `qam-grid` · `proof-card` · `three-cards` · `big-number` · `karaoke` ·
`tree-branches` · `compare-table` · `flow-steps` · `verdict-stat` · `outro-cta`

Màu/font đọc từ `hypit-lab/lib/tokens.json` (sinh từ `sokinl-brand/brand.default.json`).
Thêm component mới: xem `hypit-lab/lib/README.md` §2.

## 8. Giới hạn phải nói với khách

- Cắt cảnh cứng (chưa cross-fade) — nhịp nhanh thì ổn, chuyển ý nhẹ thì thô.
- Animation CSS, không có spring physics như Remotion.
- Chưa có template SVML riêng cho từng kit: hiện dùng chung 12 component, map theo bảng ở mỗi playbook.
