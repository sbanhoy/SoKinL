# Task: Kit #6 product-promo — fix 2 caveat (watermark SoKinL AI + contrast card-1) rồi READY A/B v2

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
approved_at=2026-10-23T15:06+07:00
write_scope=test6-product-promo-9x16/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-product-promo-9x16/**
write_scope=agentvid-kits-2026-10/.claims/**
write_scope=agentvid-kits-2026-10/backup/**
write_scope=/tmp/kit6-smoke-polish
qc=test -f test6-product-promo-9x16/review/READY-AB-v2.md
qc=test -f test6-product-promo-9x16/review/polish-metrics.json
qc=grep -q 'brand-signature' test6-product-promo-9x16/index.html
qc=grep -q 'id="sig"' test6-product-promo-9x16/index.html
qc=grep -q 'BRAND' test6-product-promo-9x16/index.html
qc=grep -q 'MotionKit.brand' test6-product-promo-9x16/scenes/promo-kit.js
qc=grep -q 'brand-signature' "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-product-promo-9x16/template/index.html"
qc=grep -q 'id="sig"' "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-product-promo-9x16/template/index.html"
qc=grep -q 'BRAND' "/Users/luongthanhvanlong/.claude/skills/agentvid-motion-product-promo-9x16/scripts/build-promo.mjs"
qc=test -f /tmp/kit6-smoke-polish/index.html
qc=grep -q 'id="sig"' /tmp/kit6-smoke-polish/index.html
qc=grep -q 'brand-signature' /tmp/kit6-smoke-polish/index.html
qc=python3 -c "import json; d=json.load(open('test6-product-promo-9x16/review/polish-metrics.json')); c=d['card1']; assert c['kickerContrast']>=3.0 and c['numberContrast']>=3.0, c; s=d['signature']; assert s.get('visible') is True and s.get('framesChecked',0)>=2, s; print('metrics ok')"
qc=python3 -c "import json; a=json.load(open('test6-product-promo-9x16/review/content-review.json')); b=json.load(open('test6-product-promo-9x16/review/ui-review.json')); assert not a['errors'] and not b['errors'], (a['errors'],b['errors']); assert b.get('hyperframes')=='ran'; print('gates A/B err=0')"
qc=ls agentvid-kits-2026-10/backup/kit6-polish-*.tgz
qc=test test6-product-promo-9x16/renders/sokinl-ai.mp4 -ot test6-product-promo-9x16/review/READY-AB-v2.md
-->

## Mục tiêu

Đóng 2 caveat của demo kit #6 `test6-product-promo-9x16` (gate A/B/C đã pass nhưng bản public còn 2 lỗi thẩm mỹ):
1. **Không có watermark "SoKinL AI" trên frame.** Kit #6 có sẵn `template/runtime/brand-signature.js` nhưng `template/index.html` không load runtime, không có `#sig`, scenes không gọi `MotionKit.brand(kit)`; `template/index.html` cũng không có khối `window.BRAND`.
2. **Card-1 kicker "Đặc sản nhà vườn" + số "01/03" gần như vô hình** (chữ `--card-accent` trùng màu nền accent `#D99A2B`); card-3 kicker tương phản thấp. Fix contrast-aware trong card template.

Sửa ở **tầng kit** (để kit #6 sinh project mới đúng chuẩn) rồi đồng bộ + rebuild project hiện tại. **KHÔNG render lại, KHÔNG stamp gate** — reviewer độc lập sẽ re-review A/B và render task sau sẽ render.

## Việc phải làm

1. **Backup + claim trước khi sửa:** `mkdir agentvid-kits-2026-10/.claims/kit6-polish`; nén backup (xem Gợi ý). Xong `rmdir` claim.
2. **Fix kit #6 template `~/.claude/skills/agentvid-motion-product-promo-9x16/template/index.html`:** thêm khối `<script>/*BRAND:BEGIN*/window.BRAND=null;/*BRAND:END*/</script>`, `<script src="runtime/brand-signature.js"></script>`, markup `#sig` (`.sig-txt` + `svg .sig-line` như chuẩn `runtime/brand-signature.js`) + CSS vị trí/contrast; bảo đảm `#sig` nằm trên cùng layer, không che safe box, contrast ≥ 3:1 với nền tại vị trí đặt.
3. **Fix wiring kit:** `scripts/build-promo.mjs` inject `window.BRAND` từ `brand.json` (đọc brand.json của project, thay block BRAND) giống cách tech-brief làm; `template/scenes/promo-kit.js` gọi `MotionKit.brand(kit)` (hoặc tương đương) để signature reveal từ `BRAND.signatureAt` và giữ tới hết video.
4. **Fix contrast trong card templates:** `scripts/lib/templates/pp-card*.html` (đủ các variant dùng cho pastel-band + com) — tách `--card-ink` (contrast-safe cho kicker/tag/số) khỏi `--card-accent` (giữ band giá), chọn màu theo `PP.onColor(cardBg)`/luminance, đảm bảo kicker + số ≥ 3:1 (aim ≥ 4.5:1) trên mọi card. Giữ nguyên look pastel-band, giá/tên/số liệu, không đổi nội dung.
5. **Đồng bộ project hiện tại:** copy các file kit đã sửa vào project (`index.html`, `scripts/build-promo.mjs`, `scripts/lib/templates/*`, `scenes/promo-kit.js` nếu project có bản copy) rồi `cd test6-product-promo-9x16 && node scripts/build-promo.mjs` để **tái sinh** `compositions/pp-card-*.html` + `index.html` (không sửa tay file generated); chạy `node scripts/qa-promo-video.mjs`.
6. **Verify chạy được:** `python3 scripts/review-motion-script.py --project .` và `python3 scripts/review-ui.py --project . --capture` → cả hai **0 error** (warning nếu có phải xử lý/ghi lý do); đo contrast + signature trên snapshot thật, ghi `review/polish-metrics.json` (schema ở Acceptance) + `review/READY-AB-v2.md` (fix gì, file đổi, số đo, cách tái lập).
7. **Smoke kit:** `node ~/.claude/skills/agentvid-motion-product-promo-9x16/scripts/new-project.mjs /tmp/kit6-smoke-polish --language=vi --style=pastel-band` → build-promo trong smoke → phải có `#sig`, `brand-signature`, `BRAND`; giữ dir `/tmp/kit6-smoke-polish` cho QC. Chạy `cd kit && node --test` (báo pass/fail; fail do môi trường Pillow thì ghi rõ, không được tăng fail).

## Acceptance (đo được)

- [ ] `review/polish-metrics.json`: `{"card1":{"kickerContrast":>=3.0,"numberContrast":>=3.0,...},"signature":{"visible":true,"framesChecked":>=2,...}}` (đo từ snapshot/frame thật).
- [ ] Gate A + B script trên file mới: 0 error; `review/content-review.json` + `review/ui-review.json` mới; `review/READY-AB-v2.md` có.
- [ ] Kit template + build-promo + card templates đã fix; smoke `/tmp/kit6-smoke-polish` sinh project có signature.
- [ ] `index.html` project có `BRAND` + `brand-signature` + `#sig`; scenes gọi `MotionKit.brand`.
- [ ] `renders/sokinl-ai.mp4` cũ hơn `READY-AB-v2.md` (KHÔNG re-render); `out/` v1 giữ nguyên (backup tgz có).
- [ ] Không đụng `data/product.json` (giá/tên), `data/facts.md`, `assets/`, `brand.json` identity; không captions; không `sokinl-ai/**`; không kit khác.
- [ ] Không stamp `review/gates.json`, không sửa `review/READY-AB.md` cũ.

## Ràng buộc

- Tầng kit đóng băng: chỉ sửa **đúng kit #6** + backup trước; không cài lại kit, không `rm -rf`.
- 1 video = 1 kit = look pastel-band; 1080×1920@30; tiếng Việt đúng dấu; music-only.
- Không render/ffmpeg nặng; không chạy `render-and-verify.mjs`; nhả mọi lock khi xong.
- Kết thúc trả JSON schema: status + summary + files_written + qc + risks + assumptions.

## Gợi ý kỹ thuật

- Backup: `tar czf agentvid-kits-2026-10/backup/kit6-polish-kit-pre-20261023-1507.tgz -C ~/.claude/skills agentvid-motion-product-promo-9x16/template agentvid-motion-product-promo-9x16/scripts`; `tar czf agentvid-kits-2026-10/backup/kit6-polish-out-v1-20261023-1507.tgz test6-product-promo-9x16/out test6-product-promo-9x16/renders/sokinl-ai.mp4 test6-product-promo-9x16/renders/sokinl-ai-social.mp4`.
- Tham chiếu wiring brand: kit tech-brief `template/index.html` (block `BRAND:BEGIN`, script `runtime/brand-signature.js`) — nhưng kit #6 phải khớp cấu trúc `injectPromo` sẵn có.
- Signature: đặt góc dưới (vd phải-dưới, cách mép ≥ 48px, y ≤ 1760), cỡ nhỏ (≤ 34px), chữ trắng/dark tùy nền, có thể dùng `#sig` animation steps như runtime; phải thấy rõ trong frame 3.7s và 16.9s.
- Contrast: dùng `PP.lum`/`PP.onColor` sẵn có; nếu cần viết helper `contrastRatio(fg,bg)`; apply cho `.kicker`, `.tag b`, `.spec .val`; giữ `.price` band accent.
- Sau khi rebuild, chạy lại gate A/B (reviewer sẽ tự chạy lại lần nữa để stamp).
