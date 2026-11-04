# Task: Video PRODUCT-PROMO 18s (music only) dựng hoàn toàn bằng Hypit (bằng chứng thật cho anh Long)

<!-- meta
mode=yolo
role=code
timeout_min=65
risk=normal
approved_by=lead
approved_at=2026-10-30T16:35+07:00
resource=normal
subagents=no
write_scope=scratch/hypit-kit3/promo/**
qc=test -s scratch/hypit-kit3/promo/out/final-9x16.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-kit3/promo/out/final-9x16.mp4 | grep -q '1080,1920'
qc=ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 scratch/hypit-kit3/promo/out/final-9x16.mp4 | grep -q '30/1'
qc=test -s scratch/hypit-kit3/promo/out/final-9x16.mp4 && ffprobe -v error -show_entries format=duration -of csv=p=0 scratch/hypit-kit3/promo/out/final-9x16.mp4 | awk '{exit !($1>17.4 && $1<18.7)}'
qc=test -s scratch/hypit-kit3/promo/out/final-9x16.mp4 && ffprobe -v error -show_entries format=bit_rate -of csv=p=0 scratch/hypit-kit3/promo/out/final-9x16.mp4 | awk '{exit !($1>=3000000)}'
qc=ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 scratch/hypit-kit3/promo/out/final-9x16.mp4 | grep -q aac
qc=ls scratch/hypit-kit3/promo/out/review-*.png | wc -l | grep -qE '[6-9]'
qc=ls scratch/hypit-kit3/promo/out/compare-*-hypit.png | wc -l | grep -qE '[3-9]'
qc=test -s scratch/hypit-kit3/promo/out/poster.jpg
qc=test -s scratch/hypit-kit3/promo/out/qc.json
qc=test -s scratch/hypit-kit3/promo/REPORT.md
-->

## Bối cảnh

Anh Long đang kiểm tra claim: **"Hypit không phù hợp với kit product-promo"**. Bằng chứng anh chấp nhận là **video thật, đúng look kit,
đúng audio, đúng content** để anh tự xem và tự kết luận. Task này KHÔNG phải benchmark cho có: nó phải là video giao được.

Video mục tiêu: **18,02s, 1080×1920@30fps**, khớp master `test6-product-promo-9x16/out/master-9x16.mp4`.
Kit này **music-only: KHÔNG voice, KHÔNG caption/SRT** — chỉ chữ trên hình. Audio đã mix sẵn `assets/mix.m4a`, **không đổi**.

Nội dung: shop "Nhà vườn — Nông sản & Thảo mộc", 3 sản phẩm: Chanh ngâm mật ong 450.000đ · Mật ong rừng 320.000đ · Gừng sẻ 95.000đ.

## Đọc trước (~4 phút)

1. `scratch/hypit-kit3/CHEATSHEET.md` — **bắt buộc**.
2. `scratch/hypit-kit3/promo/data/product.json` — shop + 3 product (name, price, ghost, kicker, spec, image, photos).
   `data/timeline.json` — mốc scene: open 0–2.02 · card1 2.02–4.02 · card2 4.02–6.02 · card3 6.02–8.02 · slam 8.02–10.52 ·
   finale 10.52–18.02 (CTA lúc +3.5s trong finale). `data/aspect.json` (safe box), `data/theme.json` (styles, look pastel-band).
3. Look tham chiếu (READ-ONLY): `test6-product-promo-9x16/theme.css` (palette pastel-band), `test6-product-promo-9x16/scenes/promo-kit.js`
   + `promo-wall.js` (chỉ đọc phần look/layout, không cần port code).
4. Master: `test6-product-promo-9x16/out/master-9x16.mp4`.

## Look phải tái hiện (pastel-band)

- Field nền brand colour `#D99A2B` (accent shop) + **band pastel đổi theo từng sản phẩm** (pastel: mint `#cfeadf`, hồng `#f6d9dd`,
  vàng `#f9edc6`, xanh mây `#dfe7f4`…) — mỗi card 1 band, chuyển bằng **block wipe** đúng beat (cắt cứng, không fade dài).
- Ảnh sản phẩm lớn, khung **arch (vòm) hoặc bo tròn 48px**, có bóng nhẹ, ảnh lấp 1/2–2/3 khung hình; ảnh phụ (`photos[]`) làm
  dải nhỏ/photo-wall ở finale.
- Chữ: tên sản phẩm (Baloo 2 không có ⇒ **Be Vietnam Pro 800**, 60–76px), kicker 26–30px chữ hoa giãn cách, **giá trong chip**
  bo tròn trắng/ink 34–40px, **ghost word** = chữ to mờ 8–12% phía sau ảnh (≤14 ký tự), spec 1 dòng.
- Slam (8.02–10.52): 1 dòng chữ lớn (2–8 từ) trên field đậm, chữ trắng + accent, xuất hiện đúng nhịp.
- Finale (10.52–18.02): photo-wall trôi chậm 3–6 ảnh + end card: logo `assets/brand/logo-dark-bg.png` (SoKinL AI) ·
  "Nhà vườn — Nông sản & Thảo mộc" · CTA `editor.kimminso.com` + chip.
- Safe box: chữ trong x 80–900, y 360–1620 (chừa 300px đáy). Không để chữ đè mặt sản phẩm chính.

**GIỚI HẠN ĐÃ BIẾT — phải ghi vào REPORT:** kit gốc cắt nền packshot (remove-background) bằng hyperframes; Hypit **không có bước
cắt nền** ⇒ bản Hypit dùng ảnh trong khung (arch/bo tròn) thay vì packshot tách nền. Đây là điểm gãy thật của Hypit với kit này,
ghi trung thực, đừng giả vờ đã cắt nền.

## Timeline cảnh (bám đúng `data/timeline.json`)

| Scene | Giây | Phải có |
|---|---|---|
| open | 0–2.02 | logo reveal + tên shop, band pastel vào bằng wipe |
| card-1 | 2.02–4.02 | Chanh ngâm mật ong · 450.000đ · ghost "CHANH" |
| card-2 | 4.02–6.02 | Mật ong rừng · 320.000đ · ghost "MẬT ONG" |
| card-3 | 6.02–8.02 | Gừng sẻ · 95.000đ · ghost "GỪNG" |
| slam | 8.02–10.52 | câu slam 1 dòng + field đậm, chữ lớn |
| finale | 10.52–18.02 | photo-wall + end card CTA (3.5s cuối) |

## Việc phải làm

1. Viết `gen.mjs` đọc `product.json` + `timeline.json` → sinh `packages/<scene>/src/render.ts` (data nhúng sẵn) + `author.svml`
   (6 window). Có thể gom 1 component `promo` + 1 `endcard`.
2. Ảnh: copy ảnh cần dùng sang `assets/fixed/` và **strip metadata** (`magick <in> -strip <out>`) trước khi dùng để tránh Chrome
   tối màu; đo luminance trước/sau, ghi vào REPORT. Không sửa file gốc trong `assets/products/`.
3. `hypit plan` → build clip thử 4s → build full qua `scratch/hypit-kit3/render-lock.sh` → `out/raw.mp4`.
4. Hậu kỳ: CRF18 → `out/final-9x16.mp4`; poster (card-1); 7 review frame (1,3,5,7,9,12,16s); 4 cặp compare master (1,5,9,15s).
5. `out/metrics.py` ($HOME/.agentvid/py/bin/python3) → `out/qc.json`: mean/std luminance, % pixel accent `#D99A2B`, có mặt pastel band,
   ink chữ vùng giá/tên, MAE hypit↔master; audio peak dBFS + LUFS.
6. `REPORT.md` ≤45 dòng theo format cuối file.

## Ràng buộc cứng

- Chỉ ghi trong `scratch/hypit-kit3/promo/**` (được tạo `assets/fixed/`); READ-ONLY phần còn lại.
- Tên/giá **đúng** `product.json`, không bịa khuyến mãi, không thêm "số 1/rẻ nhất/miễn phí" (claim cấm).
- Logo SoKinL AI; không hiện "AgentVid". Không caption/voice (kit music-only).
- Audio `assets/mix.m4a` copy nguyên. Không gọi mạng, không npm install thêm.
- Timeout 65 phút; tắc component >10 phút thì hạ cấp (bỏ photo-wall, giữ end card) và ghi rõ, không bỏ dở video.

## Format REPORT.md (≤45 dòng)

```
# PRODUCT-PROMO bằng Hypit — báo cáo
1. Bảng số đo: build time | fps rasterize | bitrate | dung lượng | duration | #component | audio peak/LUFS
2. QC: bảng 11 dòng qc pass/fail + lệnh
3. So với master 4 mốc: [mốc | lum | %accent | MAE] + 1 dòng/mốc
4. Tự chấm trung thành look kit: 5 tiêu chí (pastel band, bố cục card, typography/giá, nhịp wipe beat, brand/CTA) 1–10 + lý do
5. GIỚI HẠN THẬT: packshot cắt nền không làm được, font Baloo/Playfair không có, hiệu ứng spring...
6. KẾT LUẬN 3 DÒNG: Hypit có làm được product-promo không? 2 chỗ gãy nặng nhất? 10 video/tuần thì sao?
7. Việc tiếp theo + file đã ghi
```
