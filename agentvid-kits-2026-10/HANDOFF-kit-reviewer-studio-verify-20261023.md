# HANDOFF — kit-reviewer: verify độc lập studio kit #6 (task-4, thay task-9 treo)

- **Verifier:** kit-reviewer (subagent, độc lập, KHÔNG phải author) · **Thời điểm:** 2026-10-23 14:42–14:44 (+07)
- **Phạm vi:** CHỈ ĐỌC — không restart server, không sửa code, không golive. Đối chiếu `STUDIO-KIT6-REPORT.md` + `KIT-STATUS.md` mục 12.
- **Kết luận: PASS** — kit #6 `product-promo` đã đăng ký đúng vào studio live; 5 kit cũ nguyên vẹn.

## 1. Ba lệnh verify (tự chạy, không tin report)
| Lệnh | Kết quả |
|---|---|
| `node -e "import('./sokinl-ai/app/kits.mjs').then(m=>console.log(Object.keys(m.KITS)))"` | 6 kit: farm, tech, comic, option-compare, explainer, **product-promo** (`kind=promo`, skill `agentvid-motion-product-promo-9x16`, 5 styles, voiceDefault=n/a) |
| `curl -H "Cookie: sokinl=$(cat sokinl-ai/.access-token)" http://127.0.0.1:4317/api/kits` | HTTP 200, 6 kit; `product-promo` có 5 styles (`night-block`, `pastel-band`, `soft-luxe`, `pop-sticker`, `editorial-mono`); không cookie → 401 (auth nguyên) |
| `curl -s -o /dev/null -w "%{http_code}" https://editor.kimminso.com/` | **302** → `https://editor.kimminso.com/login` |

## 2. 5 kit cũ + backup + white-label
- So `kits.mjs` hiện tại với bản trong backup (đọc bằng `tar -xzOf`, không giải nén vào workspace): **5/5 entry farm/tech/comic/option-compare/explainer byte-identical** → registry cũ nguyên vẹn; chỉ thêm `product-promo`.
- Backup `agentvid-kits-2026-10/backup/sokinl-ai-code-pre6kit-20261023-1405.tgz`: tồn tại (77.180 B, mtime 14:05), tar hợp lệ 21 entry (`sokinl-ai/{app,web,package.json}` trước khi sửa).
- White-label: 3 logo PNG của cả 6 kit (md5 `c2393f…`, `450fc1…`, `9a83f1…`) trùng `sokinl-brand/assets/`; grep "AgentVid" trong file video-visible (`template/index.html`, `compositions/`, `scenes/`, `runtime/`, `sokinl-ai/web/`) → **0 chữ hiển thị**; còn lại chỉ comment code (`motion-runtime.js`, header template) / path nội bộ (`~/.agentvid`, `AGENTVID_*`, `agentvid-review-*.txt`, skill id) — không lên hình.

## 3. Project product-promo mở được qua API (không tạo project mới)
- `GET /api/projects/test6-product-promo-9x16` → 200: `kit=product-promo`, `kitName=Product promo`, `title=Nhà vườn`, `voice=không voice`, `duration=18.02`, `status=timeline`; `GET .../file?path=data/product.json` → 200.
- `/api/projects` (22 project) đã liệt kê `test6-product-promo-9x16` với kit `product-promo`.
- UI wiring: `web/index.html` có radio `product-promo`; `app.js` 7 chỗ, `simple.js` 4 chỗ, `style.css` 1 chỗ.

## 4. Server & rủi ro
- Server live: PID **7817** (`/tmp/sokinl-main.pid`) đang chạy; **tôi không restart/kill/sửa gì**.
- **Finding 1 (minor, không chặn):** `GET /api/projects/test6-product-promo-9x16` trả `style=night-block` trong khi project thực tế `data-style="pastel-band"` — `detectStyle` (projects.mjs:96/199) chỉ đọc `class="...style-*"`, còn motion promo dùng `data-style`/product.json → metadata UI hiển thị sai look (không ảnh hưởng render). Đề xuất: đọc thêm `data-style`.
- **Finding 2 (stale doc):** `KIT-STATUS.md` mục 12 còn dòng "Chưa làm: đăng ký kit #6 vào studio" — đã lỗi thời so với thực tế PASS; chưa ghi nhận `STUDIO-KIT6-REPORT.md`. Đề xuất Lead/author cập nhật (ngoài write-scope của tôi).
- Không phát hiện lỗi chặn. Không sửa file nào ngoài evidence này.

**Acceptance:** evidence file mới ✓; 3 lệnh verify pass ✓; không restart/golive/sửa code ✓.
