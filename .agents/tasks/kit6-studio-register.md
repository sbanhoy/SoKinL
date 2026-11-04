# Task: Đăng ký kit #6 product-promo vào studio sokinl-ai

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=35
risk=high
approved_by=luongthanhvanlong
approved_at=2026-10-23T14:00+07:00
write_scope=sokinl-ai/**
write_scope=agentvid-kits-2026-10/backup/**
write_scope=agentvid-kits-2026-10/STUDIO-KIT6-REPORT.md
qc=test -f agentvid-kits-2026-10/STUDIO-KIT6-REPORT.md
qc=grep -qi "rollback" agentvid-kits-2026-10/STUDIO-KIT6-REPORT.md
qc=grep -q "product-promo" agentvid-kits-2026-10/STUDIO-KIT6-REPORT.md
qc=ls agentvid-kits-2026-10/backup/sokinl-ai-code-pre6kit-*.tgz
qc=grep -q "product-promo" sokinl-ai/app/kits.mjs
qc=grep -q "product-promo" sokinl-ai/web/index.html
qc=grep -q "product-promo" sokinl-ai/web/app.js
qc=grep -q "product-promo" sokinl-ai/web/simple.js
qc=node --check sokinl-ai/app/kits.mjs
qc=node --check sokinl-ai/app/router.mjs
qc=node --check sokinl-ai/web/app.js
qc=curl -s --max-time 10 -H "Cookie: sokinl=$(cat sokinl-ai/.access-token)" http://127.0.0.1:4317/api/kits | python3 -c "import sys,json; d=json.load(sys.stdin); ids=[x['id'] for x in d]; assert 'product-promo' in ids and len(ids)==6, ids; assert all(i in ids for i in ['farm','tech','comic','option-compare','explainer']), ids; print(ids)"
qc=kill -0 "$(cat /tmp/sokinl-main.pid)" && lsof -nP -iTCP:4317 -sTCP:LISTEN | grep -q node
qc=curl -s -o /dev/null -w '%{http_code}' --max-time 10 https://editor.kimminso.com/ | grep -qE '^(200|302)$'
-->

## Mục tiêu

Đăng ký kit #6 **`agentvid-motion-product-promo-9x16`** (music-only, 9:16, 15–25 s) vào studio `sokinl-ai` để hiện trong danh sách kit + tạo được project + chạy được pipeline trên web; đưa lên server live 4317 và kiểm tra public. **Anh Long đã duyệt** (yêu cầu trực tiếp "đăng ký kit #6 lên studio"). Chờ queue như anh dặn.

## Việc phải làm (thứ tự bắt buộc)

1. **Backup trước khi sửa**: `tar czf agentvid-kits-2026-10/backup/sokinl-ai-code-pre6kit-$(date +%Y%m%d-%H%M).tgz sokinl-ai/app sokinl-ai/web sokinl-ai/package.json sokinl-ai/tools` (ghi rõ path backup). Không xoá backup.
2. **Rà bề mặt tích hợp bằng grep** (không đoán): `grep -rn "explainer" sokinl-ai/app sokinl-ai/web sokinl-ai/tools | cut -c1-160`. Kit product-promo là **music-only như explainer** (không voice/caption) nhưng **project có `scripts/` + `data/` như motion kit** — mirror đúng pattern.
3. **Registry** `sokinl-ai/app/kits.mjs`: thêm entry `product-promo` (id `product-promo`, name "Product promo", subtitle "Video quảng cáo 15–25s cho 1–6 sản phẩm của một shop (không voice, chỉ nhạc)", `skillName: "agentvid-motion-product-promo-9x16"`, `languageDefault: "vi"`, `kind: "promo"`, 5 style `night-block/pastel-band/soft-luxe/pop-sticker/editorial-mono`, `voiceDefault: null`, `voices: []`, `inputs: ["URL sản phẩm / ảnh + giá của 1 shop"]`, `outputLength: "15–25 s"`, steps: review-product (`node scripts/review-product.mjs`), build (`node scripts/build-promo.mjs`), qa (`node scripts/qa-promo-video.mjs`), gateA (`python3 scripts/review-motion-script.py --project .`), gateB (custom gateB), render (`node scripts/render-and-verify.mjs --social --require-review`), deliver (custom deliver); notes nêu music-only + owner gate + ảnh/license). Cập nhật comment đầu file 5→6 kit.
4. **Server/UI**: rà mọi chỗ hardcode kit (`grep -rn "kind ===\|kind==\|DRAFT_KITS\|KIT_BADGE\|KIT_LIST" sokinl-ai/app sokinl-ai/web`), xử lý `product-promo` tương tự explainer ở: `web/index.html` (radio chọn kit), `web/app.js` (badge + nhánh music-only: ẩn/đổi tab Edit, sample button, step hints, ingest note), `web/simple.js` (STYLE_HINTS, EXAMPLE_HINTS, KIT_LABEL), `app/server.mjs` (ensureProjectBasics/create/deliver branches nếu có; `DRAFT_KITS` chỉ thêm nếu simple-draft chạy được thật), `app/router.mjs` (thêm label + mode thủ công `product-promo`; auto-scoring nếu dễ, không thì ghi rõ trong report), `app/projects.mjs` (nhận diện project/pipeline nếu code theo kit id). Không phá 5 kit cũ.
5. **Test local (bắt buộc trước khi restart live)**: `PORT=4399 node sokinl-ai/app/server.mjs > /tmp/kit6-test-4399.log 2>&1 &`, chờ 2 s; với cookie `sokinl=$(cat sokinl-ai/.access-token)`: GET `/api/kits` = 6 kit có product-promo; tạo thử project product-promo qua API (đọc server.mjs để biết route; project test tạo trong `agentvid-kits-2026-10/staging/studio-test-product-promo/`) → scaffold từ kit path (`new-project`), kiểm `index.html`/`data/product.json`/`scripts/`; GET trang `/` 200. Kill server test + dọn project test.
6. **Restart live**: kill `$(cat /tmp/sokinl-main.pid)` (chờ thoát hẳn), rồi `cd <workspace> && nohup node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 & echo $! > /tmp/sokinl-main.pid`. Verify: pid mới sống, port 4317 listen; `/api/kits` (cookie) = 6 kit; 5 kit cũ còn; `curl -s -o /dev/null -w '%{http_code}' https://editor.kimminso.com/` ∈ {200,302}; public `/login` 200. **Không đụng** flow server 4318 / cloudflared tunnel / file `.access-token`.
7. **Nếu live lỗi**: restore backup (`tar xzf <backup>`) + restart old code, xác nhận site sống → `status=blocked`, ghi rollback đã chạy. Không để site chết.
8. Viết `agentvid-kits-2026-10/STUDIO-KIT6-REPORT.md`: backup path, file đã sửa + dòng chính, output local test, output live test (ids/status code), rollback steps, rủi ro, việc còn lại. Trả JSON schema.

## Acceptance

- [ ] Backup tồn tại; registry `node -e "import('./sokinl-ai/app/kits.mjs').then(...)"` = 6 kit gồm product-promo; 5 kit cũ nguyên.
- [ ] `web/index.html`, `web/app.js`, `web/simple.js` có product-promo (UI chọn + badge + hint); server 4317 sống, `/api/kits` = 6; public 200/302.
- [ ] Tạo project product-promo từ studio chạy được (local test đã chạy + dọn; ghi output).
- [ ] Không sửa 5 kit/`sokinl-ai-flow`/`.access-token`/tunnel; không in secret ra log/report.
- [ ] `STUDIO-KIT6-REPORT.md` có rollback.

## Ràng buộc

- risk=high (public live) — approved_by=luongthanhvanlong; nếu thiếu thì dừng blocked.
- Chỉ 1 server live; không start trùng port 4317/4318. Timeout 35 phút.
