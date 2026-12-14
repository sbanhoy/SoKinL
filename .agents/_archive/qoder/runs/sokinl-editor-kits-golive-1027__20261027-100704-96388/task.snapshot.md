# Task: Đưa đủ 8 kit video lên trang editor SoKinL AI Studio + golive

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
timeout_min=70
risk=high
approved_by=anh
approved_at=2026-10-27T10:15+07:00
resource=normal
subagents=no
write_scope=sokinl-ai/**
qc=node --check sokinl-ai/app/kits.mjs
qc=node --check sokinl-ai/app/server.mjs
qc=node --check sokinl-ai/app/router.mjs
qc=node --input-type=module -e "const m = await import('./sokinl-ai/app/kits.mjs'); const ids = Object.keys(m.KITS); const need = ['farm','tech','comic','option-compare','explainer','product-promo','profile-intro','english-learning']; const miss = need.filter(function(x){return !ids.includes(x);}); if (miss.length) { console.error('thiếu kit: ' + miss.join(',')); process.exit(1); } console.log('kits=' + ids.length);"
qc=node --input-type=module -e "const m = await import('./sokinl-ai/app/kits.mjs'); for (const k of Object.values(m.KITS)) { for (const f of ['id','name']) { if (!k[f]) { console.error('thiếu field ' + f + ' trong kit ' + JSON.stringify(k.id)); process.exit(1); } } } console.log('kit schema ok');"
qc=for v in farm tech comic option-compare explainer product-promo profile-intro english-learning flow; do grep -q "value=\"$v\"" sokinl-ai/web/index.html || { echo "picker thiếu $v"; exit 1; }; done; echo "picker 8 kit + flow OK"
qc=for v in farm tech comic option-compare explainer product-promo; do grep -q "value=\"$v\"" sokinl-ai/web/index.html || { echo "mất kit cũ $v"; exit 1; }; done; echo "không mất kit cũ"
qc=grep -q "profile-intro" sokinl-ai/app/kits.mjs && grep -q "english-learning" sokinl-ai/app/kits.mjs
qc=PORT=4391 node sokinl-ai/app/server.mjs >/tmp/sokinl-4391.log 2>&1 & p=$!; sleep 2; c=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:4391/login); kill $p 2>/dev/null; [ "$c" = "200" ] && echo "local boot OK"
-->

## Mục tiêu

Trang editor của **SoKinL AI Studio** (`https://editor.kimminso.com`, app `sokinl-ai/`) phải cho người dùng chọn **đủ 8 kit video** đang cài trong `~/.claude/skills/` + mode `flow`, không làm hỏng 6 kit cũ. **Không tự chạy go-live** — DSH sẽ restart sau khi QC pass.

## Bối cảnh (đã khảo sát — không cần đoán)

- 8 kit đã cài ở tầng skill (ĐÃ CÀI XONG, **không cài lại, không sửa** `~/.claude/skills/**`):
  1. `farm` → `~/.claude/skills/agentvid-motion-farm-market-9x16` (9:16, có voice)
  2. `tech` → `agentvid-motion-tech-brief-9x16` (9:16)
  3. `comic` → `agentvid-motion-comic-hype-9x16` (9:16)
  4. `option-compare` → `agentvid-motion-option-compare-basic-9x16` (9:16)
  5. `explainer` → `explainer-ai-for-business-music` (9:16, music-only)
  6. `product-promo` → `agentvid-motion-product-promo-9x16` (9:16, music-only)
  7. `profile-intro` → `agentvid-motion-profile-intro-16x9` (**16:9**, music-only, 30–45s) ← CHƯA có trong studio
  8. `english-learning` → `explainer-english-learning-music` (9:16, music-only, 60–90s) ← CHƯA có trong studio
- Router playbook chuẩn: `~/.claude/skills/sokinl-video/SKILL.md` (mục 1) — đọc để lấy đúng mô tả/độ dài/aspect của 2 kit mới; 2 kit mới chưa tách playbook, đọc thẳng `SKILL.md` trong thư mục kit.
- Studio hiện tại: `app/kits.mjs` có 6 kit (farm, tech, comic, option-compare, explainer, product-promo); `web/index.html` có 7 radio (6 kit + flow); `app/router.mjs` auto-mode 6 kit + flow; `app/server.mjs:51` có `DRAFT_KITS = new Set(["farm","tech"])`; `web/simple.js`, `web/app.js`, `app/preflight.mjs`, `app/edit-validate.mjs` có hardcode liên quan.

## Việc phải làm

1. Đọc kỹ: `sokinl-ai/app/kits.mjs`, `sokinl-ai/app/server.mjs` (DRAFT_KITS, routes tạo project, `ensureProjectBasics`), `sokinl-ai/app/router.mjs`, `sokinl-ai/app/preflight.mjs`, `sokinl-ai/app/edit-validate.mjs`, `sokinl-ai/web/index.html`, `sokinl-ai/web/app.js`, `sokinl-ai/web/simple.js`. Trước khi sửa ghi chú nhanh bề mặt hardcode `farm`/`tech`.
2. Thêm vào `app/kits.mjs` 2 entry `profile-intro`, `english-learning` **theo đúng schema kit hiện có** (soi kỹ entry `product-promo`/`explainer` để copy pattern), thêm field aspect nếu schema có (profile-intro = 16:9, còn lại 9:16), voice = không voice (music-only), audio = bed bundled, playbook trỏ `sokinl-video` + kit SKILL.md.
3. `web/index.html`: thêm 2 card chọn kit (mô tả ngắn, không hứa tính năng không có). Giữ đủ 8 kit + flow.
4. `app/server.mjs`: bỏ hardcode chỉ nhận farm/tech ở nơi tạo project (dùng `KIT_LIST`/`kitById`); `ensureProjectBasics` xử lý an toàn kit music-only / 16:9 (không crash, không tạo file audio template sai kit); DRAFT_KITS: hoặc mở cho 8 kit (có template prompt phù hợp) hoặc giữ nguyên nhưng validate rõ ràng và trả lỗi 4xx có thông điệp (không crash). Ghi lý do chọn trong báo cáo.
5. `app/router.mjs`: auto-mode phải nhận 8 kit (thêm tín hiệu nhận diện cho profile-intro/english-learning) hoặc loại 2 kit khỏi auto nhưng vẫn cho chọn tay — nhất quán, có lý do; cập nhật `localised`/reasons cho khớp.
6. `web/app.js`, `web/simple.js`, `app/preflight.mjs`: body/badge/hint/copy phải hiển thị đúng kit đã chọn (đặc biệt profile-intro ghi rõ 16:9), không hardcode farm/tech.
7. `app/edit-validate.mjs`: nếu có luật theo kit, bổ sung cho 2 kit mới (validate schema theo `score`/steps nếu có) — không crash.
8. Test local **cổng 4391** (KHÔNG đụng 4317/4318 đang live): boot server, `curl /login` 200, `curl /api/health` 200, thử tạo 1 project kit `profile-intro` và 1 kit `english-learning` qua API/wizard (dùng `SOKINL_ACCESS_TOKEN` tuỳ route, không in token), xác nhận project tạo được hoặc lỗi hợp lệ; sau đó kill pid đã boot.
9. Cập nhật `sokinl-ai/docs/` hoặc README nếu tài liệu liệt kê kit (chỉ file trong `sokinl-ai/**`).

## Acceptance (đo được)

- [ ] Tất cả `qc=` pass (wrapper tự chạy).
- [ ] `KITS` có đủ 8 id; picker có đủ 8 giá trị + flow; 6 kit cũ không mất.
- [ ] Local boot 4391 `/login` 200; tạo được project kit mới (có log trong báo cáo JSON).
- [ ] Không sửa `~/.claude/skills/**`, không chạy `go-live.sh`, không đổi passcode, không xoá project, không render video, không cài npm package.
- [ ] Báo cáo JSON đúng schema, có before/after danh sách kit + bằng chứng test local.

## Ràng buộc

- Chỉ ghi trong `sokinl-ai/**` (+ `/tmp` log tạm). Không đụng `sokinl-ai-flow/**` (task khác làm), không đụng `~/.claude/skills/**`.
- Passcode/token (`sokinl-ai/.access-token`, `LIVE-URLS.txt`) là bí mật: **không in ra** báo cáo/log/prompt.
- Giữ tương thích: app đang chạy live 4317 với 6 kit; thay đổi phải không làm mất chức năng cũ (nếu phải đổi format, giữ backward-compatible).
- Không bịa: việc nào chưa test được ghi rõ "chưa xác minh".
