# Task: Kit #6 product-promo — demo video READY A/B

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
approved_at=2026-10-23T13:30+07:00
write_scope=test6-product-promo-9x16/**
write_scope=agentvid-kits-2026-10/.claims/render
qc=test -f test6-product-promo-9x16/data/product.json
qc=test -f test6-product-promo-9x16/data/facts.md
qc=grep -q "DEMO" test6-product-promo-9x16/data/facts.md
qc=test -f test6-product-promo-9x16/assets/raw/CREDITS.md
qc=test -f test6-product-promo-9x16/review/READY-AB.md
qc=test -f test6-product-promo-9x16/review/content-review.md
qc=grep -q "0 error" test6-product-promo-9x16/review/content-review.md
qc=test -f test6-product-promo-9x16/review/ui-review.md
qc=grep -q "0 error" test6-product-promo-9x16/review/ui-review.md
qc=ls test6-product-promo-9x16/renders/qa-sheet*.jpg
qc=python3 -c "import json; d=json.load(open('test6-product-promo-9x16/data/product.json')); assert d.get('style')=='pastel-band' and len(d.get('products',[]))==3 and all(p.get('image') for p in d['products'])"
qc=python3 -c "import json; d=json.load(open('test6-product-promo-9x16/brand.json')); assert d.get('name')=='SoKinL AI', d.get('name')"
qc=test -z "$(find test6-product-promo-9x16/renders -name '*.mp4' -print -quit)"
-->

## Mục tiêu

Dùng kit đã cài `~/.claude/skills/agentvid-motion-product-promo-9x16` (kit #6, music-only, 9:16) dựng project demo `test6-product-promo-9x16/` tới **READY A/B** — chưa render MP4. Reviewer độc lập (`kit-reviewer`) sẽ stamp gate A/B sau đó.

**Đọc trước:** `agentvid-kits-2026-10/BRIEF-kit6-demo.md` (nội dung demo đã chốt), kit `SKILL.md` + `references/product-schema.md` + `references/pipeline.md` + `references/review-gates.md`.

## Việc phải làm

1. Scaffold từ kit đã cài: `node ~/.claude/skills/agentvid-motion-product-promo-9x16/scripts/new-project.mjs test6-product-promo-9x16 --language=vi --style=pastel-band` (từ workspace root).
2. Làm đúng BRIEF: 3 sản phẩm, look pastel-band, accent `#D99A2B`, ảnh stock license copy từ `demo-nha-vuon-chanh-mat-ong/assets/raw/` (+ CREDITS.md), `data/facts.md` có bảng trace + license + dòng DEMO; `data/product.json` theo schema; music bundled của kit; không voice/caption.
3. `node scripts/review-product.mjs`; `node scripts/build-promo.mjs --dry`; `node scripts/build-promo.mjs`; `node scripts/qa-promo-video.mjs` (xem `renders/qa-sheet*.jpg`, check 0 error).
4. Gate A `python3 scripts/review-motion-script.py --project .`; Gate B `python3 scripts/review-ui.py --project . --capture` — cả hai `0 error` (warning thì xử lý hoặc ghi lý do chấp nhận trong READY-AB).
5. Giữ lock `mkdir agentvid-kits-2026-10/.claims/render` trong lúc chạy hyperframes/capture, nhả khi xong. **Không render MP4** (chờ stamp A/B).
6. Ghi `review/READY-AB.md` (look, duration, scene, gate A/B err/warn, path contact sheet + qa-sheet, warning đã xử lý, giả định).

## Acceptance (đo được)

- [ ] `test6-product-promo-9x16/` là project hợp lệ của kit; `data/product.json` style=pastel-band, 3 sản phẩm có ảnh; `data/facts.md` + `assets/raw/CREDITS.md`.
- [ ] Gate A + B chạy trên file hiện tại, `0 error`; `review/READY-AB.md` có.
- [ ] `renders/qa-sheet*.jpg` có; `renders/` **không** có `*.mp4`.
- [ ] `brand.json` name = `SoKinL AI`; không có chữ/logo AgentVid trên hình; không claim bịa (chính hãng/rẻ nhất/bảo hành/miễn phí).
- [ ] Không ghi ngoài `test6-product-promo-9x16/**` + `.claims/render`; không sửa kit/`sokinl-ai`.
- [ ] Trả JSON schema: status done/partial + qc + assumptions.

## Ràng buộc

- 1080×1920, 30 fps, tiếng Việt đúng dấu; text trong safe box x 80–900 / y 360–1620.
- Không sửa `compositions/*.html`, không đổi/cài lại kit; 1 video = 1 kit = 1 look.
- Không đưa secret vào file/log. Xong trong `timeout_min`.

## Gợi ý kỹ thuật

- `hyperframes@0.8.75` qua `npx --yes` (Chromium đã cache ở `~/.cache/hyperframes`); nếu Chrome bị chặn, báo `status=blocked` kèm lỗi chính xác.
- Ảnh: nếu cần cut-out chỉ cắt packshot; lifestyle giữ nguyên ảnh. Xem contact sheet trước khi chốt `imageKind`.
- Wordmark shop: ưu tiên `shop.name`; nếu fallback ra logo AgentVid/SoKinL thì tự tạo PNG "NHÀ VƯỜN" (Be Vietnam Pro 800 của kit + `magick`).
