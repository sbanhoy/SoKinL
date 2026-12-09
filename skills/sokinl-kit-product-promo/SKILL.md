---
name: sokinl-kit-product-promo
description: "Playbook làm video quảng cáo sản phẩm 15–25 s bằng kit product-promo (engine agentvid-motion-product-promo-9x16): một shop + 1–6 sản phẩm vật lý, music-only — không voice, không caption; 5 look night-block / pastel-band / soft-luxe / pop-sticker / editorial-mono; nhận URL sản phẩm (Sapo/Haravan/Shopify) hoặc ảnh + giá, tải ảnh và cắt nền packshot, điền data/product.json, duyệt trang review-product (owner gate), build-promo, qa-promo-video, gate A/B/C, render + đóng gói out/. Dùng khi cần 'video quảng cáo sản phẩm', 'product promo cho shop online', 'ad 9:16 music-only', 'video giới thiệu 1–6 sản phẩm từ link sản phẩm'."
metadata:
  version: 1.0.0
  created: 2026-10-23
  kitId: product-promo
  engine: agentvid-motion-product-promo-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 15–25 s · music only"
  tags: product-promo, shop, ecommerce, 9x16, music-only, lookbook, owner-gate
---

# Product promo — 1 shop, 1–6 sản phẩm, music-only 9:16

> 1 video = 1 shop = 1 look = 1 kit. Router + luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.
> `SK="$HOME/.claude/skills/agentvid-motion-product-promo-9x16"` · `SKV="$HOME/.claude/skills/sokinl-video"`.

## Đường Hypit (engine 2 — tuỳ chọn, không thay engine gốc)

Dùng khi cần bản **sửa lại nhanh / chạy nhiều biến thể** hoặc cần caption karaoke word-level khớp audio có sẵn;
cần transition mượt thì giữ engine gốc. Đọc trước: `~/.claude/skills/sokinl-video/references/hypit-engine.md`.

- Component map cho kit này: proof-card · three-cards · big-number · hook.
- Lưu ý riêng: music-only 15–25s: ưu tiên nhịp cắt, không caption.
- Quy trình: `node hypit-lab/lib/bin/generate.mjs` (SRT/words + `plan.json`) → `hypit check` → `hypit build --follow`
  → `hypit get` → `node hypit-lab/lib/bin/qc.mjs`. **qc.mjs không thay gate A/B/C** — vẫn stamp review như mục gate.
- 1 video vẫn = 1 kit = 1 look; Hypit là engine, không phải kit thứ 10.

## 1. Khi nào dùng / không dùng

- **Dùng:** quảng cáo **1–6 sản phẩm vật lý của MỘT shop** (thời trang, giày, mỹ phẩm, chăn ga, đồ gia dụng, mẹ&bé, snack, phụ kiện…); có **URL sản phẩm** của shop (Sapo/Haravan/Shopify) hoặc **ảnh + giá** shop tự gửi; muốn ad ngắn 15–25 s, music-only, đăng Reels/TikTok/Shorts.
- **Không dùng:** bán nông sản/đặc sản từ clip điện thoại, cần kể chuyện người bán (→ `farm-market`); so sánh 3–4 lựa chọn để "chọn 1" (→ `option-compare`); giải thích 1 tin/khái niệm công nghệ (→ `tech-brief`); hype ra mắt sản phẩm/tính năng (→ `comic-hype`); bán giải pháp AI/tự động hoá (→ `explainer`); không có ảnh thật của shop và cũng không có ảnh stock có license (→ không làm).
- 1 video chỉ 1 shop: **không** trộn sản phẩm của 2 shop khác nhau trong cùng video.

## 2. Engine & môi trường

```bash
SK="$HOME/.claude/skills/agentvid-motion-product-promo-9x16"
export PATH="$HOME/.agentvid/py/bin:$PATH"    # 'python'/'python3' = venv có numpy/scipy/Pillow (extract-products gọi lệnh `python`)
node -v && ffmpeg -version | head -1 && magick -version | head -1
npx --yes hyperframes@0.8.75 --version       # pin 0.8.75; cắt nền packshot = hyperframes remove-background (local, không API key)
python3 -c "import numpy, scipy, PIL; print('ok')"
```

- Kit là **music-only** (`theme.json` `"narration": "none"`): `new-project` **không** tạo `data/script.json`, không có bước voice/align/mix-balance; timing do `build-promo` tự tính theo nhạc.
- Trên máy này lệnh `python` hệ thống **không có** (và python3 hệ thống thiếu Pillow/scipy) → luôn `export PATH="$HOME/.agentvid/py/bin:$PATH"` trước khi chạy extract/gate, nếu không `extract-products` sẽ fail ở bước classify/cutout.
- Setup lần đầu, key, brand: `$SK/references/setup-and-brand.md`. Ở đây **không cần key** nếu dùng nhạc bundled.

## 3. Look & giới hạn

| Look | Chọn cho | `accent` | Lưu ý |
|---|---|---|---|
| `night-block` (mặc định) | sport, giày, thời trang, tech, dụng cụ | màu brand trên nền đen: block, chip giá, end card | muốn **cut-out packshot**; wipe block màu giữa các card |
| `pastel-band` | home, kids, văn phòng phẩm, quà, mỹ phẩm | màu brand làm **nền field**, band pastel đổi theo sản phẩm | cần ≥2 ảnh lifestyle cho slam |
| `soft-luxe` | chăn ga, home, trang sức, mỹ phẩm, thời trang cao | màu brand cho giá + chi tiết nhỏ | ivory, serif Cormorant, ảnh arch, fade chậm; 2 bar/sản phẩm |
| `pop-sticker` | beauty, mẹ&bé, snack, đồ chơi | field đầu tiên + veil finale | cut-out sạch, sticker viền trắng, badge giá starburst |
| `editorial-mono` | thời trang, phụ kiện, decor, kính | chỉ gạch chân giá | trắng giấy/đen mực, hairline, ảnh đen-trắng → màu; 2 bar/sản phẩm |

- **1 video = 1 look**; không trộn look trong cùng video. Series nhận diện thì giữ đúng 1 look cho cả series.
- `accent` **lấy từ logo/site của shop**, kiểm lại trên ảnh chụp trước khi giữ; end card dùng `shop.logo` (nền tối) và `logoOnLight` (nền sáng).
- Độ dài do nhạc quyết: night-block / pastel-band / pop-sticker ≈ 1 bar (2 s)/sản phẩm → **3 sản phẩm ≈ 18 s**; soft-luxe / editorial-mono 2 bar → **3 sản phẩm ≈ 24 s**. Kit lo **15–25 s**; quá 6 sản phẩm kit tự cắt bớt (cảnh báo).
- **Không voice, không caption**: không có SRT; chữ trên hình chỉ là name/kicker/price/spec/slam/grid/outro. Giới hạn: `name` ≤40 ký tự, `ghost` ≤14, `tagline` ≤28, `slam.words` 2–8 từ.
- Cấu trúc cả video: logo reveal đúng beat → mỗi sản phẩm 1 card (ảnh + tên + giá + spec + ghost word) → slam 1 dòng → photo-wall trôi → CTA website.
- **Safe box 1080×1920:** chữ chỉ trong x 80–900, y 360–1620 (top 360 / right 180 / bottom 300 / left 80 — `aspect.json` của kit).

## 4. Workflow 7 bước

```bash
# 1. Scaffold — dir MỚI, kit từ chối nếu đã có project; --style chọn look
node "$SK/scripts/new-project.mjs" "$PWD/<slug>-9x16" --language=vi --style=pastel-band
#    kiểm: in "music only (no voice)"; brand.json = SoKinL AI (hoặc --brand=brand.json)

# 2. Lấy sản phẩm
#    (a) shop có URL: 3–5 URL sản phẩm CÙNG shop
node scripts/extract-products.mjs "<url1>" "<url2>" "<url3>" [--max-photos=6] [--no-cutout]
#    → data/product.draft.json, data/facts.md, assets/products/, assets/products/contact-sheet.jpg
#    (b) shop chỉ gửi ảnh + giá: mkdir -p assets/products assets/shop
#        copy ảnh vào assets/products/, logo vào assets/shop/, ghi tên/giá/nguồn ảnh vào data/facts.md

# 3. Điền data/product.json (schema đầy đủ: $SK/references/product-schema.md)
#    new-project đã tạo data/product.json từ product.example.json — sửa trực tiếp; nếu chưa có: cp data/product.example.json data/product.json
#    giữ NGUYÊN tên/giá của listing; chọn hero theo contact sheet; viết kicker/ghost/slam/grid/outro;
#    ảnh infographic/size chart → "skip": true; lifestyle KHÔNG cắt nền; chỉ packshot mới cut-out

# 4. OWNER GATE — chủ shop duyệt TRƯỚC khi build
node scripts/review-product.mjs       # mở data/product-review.html: sản phẩm + ảnh + giá + slam + hotline + look + nhạc + claim rủi ro
#    chưa có OK rõ ràng của chủ shop → dừng, không build

# 5. Build + QA
node scripts/build-promo.mjs --dry    # in plan: scene, music edit, hit trên end card, tổng giây
node scripts/build-promo.mjs          # [--music=drive|cinematic|minimal] [--no-audio]
node scripts/qa-promo-video.mjs       # check 0 error; mở renders/qa-sheet*.jpg: chữ trong safe box, cut-out không rách
#    (tuỳ chọn) track riêng: cp data/music-plan.example.json data/music-plan.json (look có bản riêng: .night-block/.soft-luxe/.pop-sticker/.editorial-mono)
#    → node scripts/generate-sfx-and-music.mjs music (ElevenLabs) → python3 scripts/fit-beat-grid.py assets/audio/music/bgm-raw.mp3
#    → thêm track vào assets/audio/music/library.json (drop ≈ 2 s, loop, energyEnd, end; hit null) → đặt "music" trong product.json

# 6. Gate A → B (reviewer ĐỘC LẬP, không tự stamp)
python3 scripts/review-motion-script.py --project .      # chữ trên hình, blocklist brand, claim, số không có trong facts.md
python3 scripts/review-ui.py --project . --capture       # frame từng scene + lint/check
python3 scripts/review-gate.py stamp --project . --gate A --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python3 scripts/review-gate.py stamp --project . --gate B --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent

# 7. Render có guard → gate C
node scripts/render-and-verify.mjs --require-review
python3 scripts/review-gate.py stamp --project . --gate C --artifact "$PWD/renders/<slug>.mp4" --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python3 scripts/review-gate.py status --project .
```

- `build-promo` ghi `data/profile.json` (toàn bộ chữ người xem đọc) để gate A dùng; sửa `product.json`/nhạc/scene sau stamp → stamp cũ **stale**, phải review lại.
- Sửa chữ/ảnh **không đổi số sản phẩm và số từ slam** → `node scripts/build-promo.mjs --no-audio` rồi `qa-promo-video` lại (không đụng mix).
- Đổi look/số sản phẩm/slam/nhạc → chạy lại `build-promo` đầy đủ (mix đổi) → qa → gates lại.
- Nhạc bundled trong project (`assets/audio/music/library.json`): `drive` (mặc định, có hit riêng), `cinematic`, `minimal` — dùng được ngay, không cần key.
- Review gate chi tiết (ai được stamp, stale, `--purpose sale`): `$SK/references/review-gates.md` + `$SKV/references/review-gates.md`.

## 5. Đóng gói `out/`

- `out/master-9x16.mp4` = **copy nguyên byte** `renders/<slug>.mp4` (không re-encode/trim sau gate C).
- `out/poster.jpg` = frame look đẹp (end card hoặc card sau hit, ~1–2 s sau drop 2 s).
- `out/qc-report.txt` ← `bash "$SKV/scripts/lead-qc.sh" "$PWD"` (probe 1080×1920@30, loudness, black, frames) + ghi lại kết quả gate A/B/C.
- `out/shotlist.md`: scene → sản phẩm → file ảnh dùng; `out/facts.md` (copy `data/facts.md`) + `out/CREDITS.md` nếu ảnh stock/demo; `out/README.md`: spec, shop, look, `accent`, nguồn ảnh + license, reviewer, lệnh tái tạo.
- **Không có `captions.srt`** (music-only, không voice/caption) — ghi rõ "music-only, no captions" trong README thay vì tạo file rỗng.

## 6. Facts & license discipline

- Mọi **tên, giá, spec, hotline** phải trace về **listing của shop**, ghi URL + ngày đọc trong `data/facts.md` (extractor tự sinh dòng nguồn; tự thu ảnh thì tự viết). Giá copy **nguyên văn** kèm tiền tệ, không làm tròn, không tự thêm spec.
- **Không bịa hotline**: chưa có số thật → chỉ hiện website trong `outro.contact`, hoặc dùng placeholder `09xx xxx xxx` cho demo và ghi rõ trong facts/README.
- **Không claim shop chưa nói** ("rẻ nhất", "số 1", "chính hãng", giảm giá, bảo hành, miễn phí, freeship) trừ khi chủ shop xác nhận + đúng ngày; `review-product` liệt kê các hit rủi ro từ `theme.json`.
- **Ảnh thuộc shop**: tải về local (render không fetch mạng); có logo shop thì dùng logo shop làm wordmark. Demo hư cấu/ảnh stock: ghi **DEMO** trong `data/facts.md` + README, kèm license (CC0/CC BY/PD) + `CREDITS.md`.
- Tên/logo bên thứ ba chỉ xuất hiện nếu shop bán sản phẩm đó.
- Nhạc: bundled ElevenLabs (đo sẵn) dùng nội bộ được; chạy quảng cáo trả phí nên thay track có license rõ và ghi `MUSIC-LICENSE.md`.
- **Không viết HTML composition cho từng shop**: chỉ điền data; scene không chứa nổi nội dung → rút chữ/giảm sản phẩm hoặc báo lại, không sửa `compositions/*.html`.

## 7. Lỗi hay gặp & hard rules

- **`review-product` chưa duyệt mà đã build** → sai quy trình; owner gate là điều kiện của cả video, không phải thủ tục.
- **Ảnh sai loại**: infographic/size chart/bảng thông số lọt vào card (viền trắng phẳng nên máy tưởng packshot) → xem contact sheet rồi đặt `"skip": true`.
- **Cut-out rách** (ảnh lifestyle bị cắt nền làm mất chi tiết) → chỉ cut-out packshot; `suspect` (vùng đục <8% hoặc >92%) → dùng ảnh gốc.
- **Layout vỡ**: tên quá dài/ghost quá dài/slam quá nhiều từ → rút chữ theo giới hạn mục 3; `qa-promo-video` check fail thì đọc lỗi `text_occluded` / `content_overlap`, không ship.
- **Chữ ra ngoài safe box** hoặc đè caption TikTok/Reels → giữ x 80–900, y 360–1620; xem `renders/qa-sheet*.jpg`.
- **1 video nhiều look / nhiều kit / nhiều shop** → cấm. Không trộn scene, css, audio của kit khác.
- **Tự stamp gate cho việc mình dựng** → không phải review; reviewer phải khác builder (xem `$SK/references/review-gates.md`).
- Lỗi HyperFrames/gate chung (stale snapshots, pin 0.8.75…): `$SKV/references/troubleshooting.md`.

## 8. Checklist trước khi giao

- [ ] 1 shop, 1–6 sản phẩm, 1 look; `data/product.json` hợp lệ (`build-promo` 0 error).
- [ ] Tên/giá/spec trace về `data/facts.md` có URL + ngày; ảnh có nguồn + license; demo ghi rõ DEMO.
- [ ] `review-product` đã được chủ shop duyệt (ghi lại ngày/người duyệt trong README hoặc facts).
- [ ] `build-promo --dry` plan đúng look/độ dài; `build-promo` + `qa-promo-video` 0 error, đã xem `qa-sheet*.jpg`.
- [ ] Gate A/B có stamp của reviewer độc lập trên **đúng file hiện tại**; render bằng `--require-review`; gate C đã stamp.
- [ ] Duration 15–25 s; không voice, không caption; chữ trong safe box; `accent` đúng màu shop.
- [ ] `out/` đủ: master copy nguyên byte, poster, qc-report, README, shotlist, facts (+ CREDITS/MUSIC-LICENSE nếu có).
- [ ] Brand = SoKinL AI (hoặc brand khách qua `--brand`), không còn logo/wordmark AgentVid trên hình.

## 9. Ví dụ cấu trúc

- Demo kit #6 (Lead điều phối): `test6-product-promo-9x16/` — shop hư cấu "Nhà vườn" DEMO, look `pastel-band`, 3 sản phẩm, music bundled, không hotline. Khi project tồn tại, xem `data/product.json`, `data/facts.md`, `renders/qa-sheet*.jpg` để tham chiếu shape dữ liệu (không copy brand/nội dung).
- Tham chiếu schema đầy đủ: `$SK/template/data/product.example.json` + `$SK/references/product-schema.md`; quy trình chung music-only: `$SK/references/pipeline.md` mục "Music-only themes".
