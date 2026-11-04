# RENDER SPEED — Milestone 1 (demo 20 s) → ETA 18000 frame

Đo lúc 2026-10-27 13:08 trên chính project `human-evolution-10min` (Mac mini M4, 10 core, 16 GB;
Remotion 4.0.538, Chrome headless, concurrency 6, H.264 crf 18, yuv420p, image-format jpeg, **không audio**).

## 1. Demo 20 s (`render/raw/demo.mp4`)

| Lần chạy | Nguồn data | 600 frame | fps hiệu dụng | ETA 18000 frame |
|---|---|---|---|---|
| #1 (có bundle lạnh + webpack cache) | placeholder | 30,13 s | 19,92 | 15 m 04 s |
| #2 | placeholder | 28,11 s | 21,35 | 14 m 03 s |
| **#3 (code final)** | placeholder | **26,00 s** | **23,07** | **13 m 00 s** |

**Kết luận: ETA 18000 frame ≈ 13 phút @concurrency=6; cộng 15–25 % margin cho ảnh Commons thật
(JPEG nặng hơn placeholder) + overhead khởi động 11 segment → ngân sách an toàn 15–18 phút.**
→ **Không cần tối ưu pre-bake** (ngưỡng của Lead là 25 phút). Nếu cần nhanh hơn nữa: tăng concurrency 8
hoặc bake grade vào ảnh; grain giữ PNG tile như hiện tại (6 tile 1920×1080, ~1,9 MB/tile).

- Output demo: 1920×1080, 30,000 fps, 600 frame, 6,7 MB, h264 yuv420p, không audio — `verify-render.mjs --id demo` PASS.
- Ước tính theo segment (dùng bảng CONTENT-SPEC §1, ở 23 fps): intro 450 f ≈ 20 s · title 840 f ≈ 37 s ·
  ch1 2040 f ≈ 89 s · ch2 2100 f ≈ 91 s · ch3 2220 f ≈ 97 s · ch4 2340 f ≈ 102 s · ch5 2340 f ≈ 102 s ·
  ch6 2190 f ≈ 95 s · ch7 2040 f ≈ 89 s · outro 480 f ≈ 21 s · credits 960 f ≈ 42 s.
- Dung lượng master dự kiến: 600 s × ~335 KB/s (demo 6,7 MB / 20 s) ≈ **200 MB** (còn ~30 GB trống).

## 2. Những gì đã tối ưu sẵn để giữ tốc độ

- **Grain**: 6 PNG tile 1920×1080 (ffmpeg noise), đổi tile theo `frame % 6` + `mix-blend-mode: overlay` 7,5 %.
  Không sinh noise/`filter` mỗi frame.
- **Grade**: 1 CSS filter duy nhất trên `<img>` (`saturate .82 · contrast 1.07 · brightness .96 · sepia .05`)
  + 3 lớp gradient blend `soft-light/multiply` — GPU composited, không dùng blur/backdrop-filter.
- **Vignette + dust**: PNG pre-bake, overlay tĩnh (dust đổi opacity nhẹ theo frame).
- **Ảnh**: `<Img>` của Remotion (delayRender, không frame trắng); `object-fit: cover` + camera transform
  `translate3d/scale` theo `camera`/`focus` của shot — không layout lại, không cắt khung trắng với ảnh 4:3/3:2.
- **Đo thực tế**: ~0,043 s/frame hiệu dụng ở concurrency 6 (~23 fps), CPU user ~1m52 cho 26 s wall.

## 3. Lệnh tái lập

```bash
cd human-evolution-10min
node scripts/render/make-placeholder-data.mjs                       # render/placeholder/*.json
node scripts/render/render-segment.mjs --id demo --concurrency=6   # → render/raw/demo.mp4
node scripts/render/verify-render.mjs --id demo --mode placeholder # 1920x1080/30fps/600f + 3 still
node scripts/render/render-segment.mjs --id ch1 --concurrency=6    # segment thật (khi data thật đủ)
node scripts/render/render-all.mjs --concurrency=6                 # tuần tự, KHÔNG song song
node scripts/render/verify-render.mjs                              # concat → render/master-video.mp4 + 6 still out/stills
```

## 4. An toàn khi render

- `scripts/render/lib/renderer.mjs` có **lock đơn process** (`render/.lock` + pid): chạy 2 Remotion cùng lúc
  sẽ bị từ chối, lock chết được tự dọn.
- Trước mỗi render, script copy `data/*.json` (hoặc `render/placeholder/*.json` nếu data thật chưa có)
  → `public/data/` (CONTRACTS §4).
- Log từng segment: `render/logs/<id>.log`; metrics fps: `render/metrics/<id>.json`; tổng hợp: `render/render.log`.

## 5. Kết quả nhìn (3 still + 4 still duyệt look)

`f00120` title (đủ chữ), `f00190` chapter card ch1, `f00350` map (dùng `public/images/map-base.jpg` của
media-scout + fallback graticule CSS/SVG nếu thiếu), `f00560` end card/credits. Karaoke đã kiểm màu bằng
crop: từ active `#FFC21A` (f350 "châu"), đã đọc `#EDE6D6`, chưa đọc 45 %; tối đa 2 hàng; không bounce.

## 6. Đo với DATA THẬT (sau khi audio-dev + media-scout chốt) — 2026-10-27 13:35

Đã bật **pre-bake ảnh** (ffmpeg resize max side 1920 + bake grade → `public/data/images/`,
`assets.json` được rewrite + `"baked": true`; component bỏ CSS filter để không grade 2 lần).

| Test | Nội dung | Kết quả |
|---|---|---|
| Render segment thật `ch1` | 2099 frame (1310–3408), ảnh Commons thật, karaoke thật | **155,09 s = 13,53 fps** → 74 s/1000 frame |
| ETA 18000 frame (video) | 18000 / 13,53 fps | **≈ 22 m 10 s** + overhead ~11 lần khởi động ≈ **24–25 phút** |
| So sánh | placeholder 600 f = 23,07 fps · real 2099 f = 13,53 fps | ảnh thật chậm hơn ~1,7× dù đã bake |
| Output | `render/raw/ch1.mp4` | 1920×1080 · 30,000 fps · 2099 f · 26,8 MB · H.264 yuv420p · không audio |

- Ngưỡng của Lead (chậm hơn 2 phút/1000 frame = >30 phút tổng) **KHÔNG bị vượt**: 74 s/1000 frame.
- Bake 84 ảnh mất ~10–20 s lần đầu (sau đó cache theo mtime của ảnh gốc), không tính vào giờ render.
- Vẫn giữ concurrency 6 và lock đơn process; render-all sẽ tuần tự 11 segment + verify concat.
- Nếu cần nhanh hơn: tăng concurrency 8 (chưa test, rủi ro memory) hoặc bake max side 1600 (giảm decode
  thêm ~20 %, ảnh hưởng nhẹ độ nét) — chỉ làm nếu Lead yêu cầu.
