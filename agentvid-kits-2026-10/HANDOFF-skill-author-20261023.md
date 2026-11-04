# HANDOFF — skill-author — 2026-10-23

Task: `task-2` — Playbook `sokinl-kit-product-promo` + router `sokinl-video` 5 → 6 kit.
Trạng thái: **DONE** (chưa render gì; kit #6 do `kit-integrator` cài, mình chỉ đọc).

## 1. File đã tạo / sửa (đúng write scope)

| File | Trạng thái | Số dòng |
|---|---|---|
| `~/.claude/skills/sokinl-kit-product-promo/SKILL.md` | **mới** | 148 |
| `~/.claude/skills/sokinl-video/SKILL.md` | sửa | 99 |
| `~/.claude/skills/sokinl-video/NOTICE.md` | sửa | 33 |
| `~/.claude/skills/sokinl-video/references/format-strategy.md` | sửa | 105 |
| `agentvid-kits-2026-10/HANDOFF-skill-author-20261023.md` | mới (báo cáo này) | — |

Không ghi vào `~/.claude/skills/agentvid-motion-product-promo-9x16/**`, 5 kit cũ, `sokinl-ai/**`, studio. Không render.

## 2. Điểm chính — playbook mới (148 dòng, tiếng Việt, bám format farm/comic/tech)

- Frontmatter hợp lệ (đã parse YAML): `name: sokinl-kit-product-promo`, `description` dài (khi nào dùng + từ khoá), `metadata: version 1.0.0 / created 2026-10-23 / kitId product-promo / engine agentvid-motion-product-promo-9x16 / brandDefault SoKinL AI / output "1080x1920 @30fps · 15–25 s · music only" / tags`.
- 9 mục: (1) khi nào dùng/không dùng + 1 shop/video; (2) engine & môi trường; (3) 5 look + cách chọn + music-only/no voice/no caption + safe box; (4) workflow 7 bước; (5) đóng gói `out/`; (6) facts & license; (7) lỗi hay gặp + hard rules; (8) checklist; (9) ví dụ cấu trúc.
- 5 look: `night-block` (mặc định; accent = màu brand trên nền đen; cần cut-out), `pastel-band` (accent = màu brand làm field; cần ≥2 lifestyle), `soft-luxe` (ivory/serif/arch; 2 bar/sp), `pop-sticker` (field bão hoà/sticker/badge starburst), `editorial-mono` (trắng-đen/hairline/serif; 2 bar/sp).
- Workflow 7 bước đúng kit: new-project (`--style`, in "music only (no voice)") → extract-products (Sapo/Haravan/Shopify) **hoặc** tự thu ảnh+giá + tự viết `data/facts.md` → điền `data/product.json` (new-project đã tạo sẵn từ `product.example.json`) → `review-product.mjs` (**owner gate**, chưa OK không build) → `build-promo --dry` + build (+ `--no-audio` khi không đổi độ dài) → `qa-promo-video.mjs` (qa-sheet, safe box) → gate A `review-motion-script.py` / B `review-ui.py --capture` + stamp → `render-and-verify --require-review` → gate C stamp + `status`.
- Music-only: bed bundled `drive` (mặc định, có hit) / `cinematic` / `minimal` trong `assets/audio/music/library.json` — không cần key; track riêng qua `music-plan` + `generate-sfx-and-music.mjs music` + `fit-beat-grid.py`.
- Facts/license: giá/tên/spec trace `data/facts.md` (URL + ngày, giá nguyên văn); không bịa hotline (placeholder `09xx xxx xxx` hoặc chỉ website); không claim shop chưa nói; ảnh thuộc shop tải local, chỉ cut-out packshot, infographic `skip:true`; demo ghi rõ **DEMO** + CREDITS/license.
- `out/`: master copy nguyên byte, poster, qc-report (`lead-qc.sh`), README, shotlist, facts (+CREDITS) — **không có `captions.srt`** (music-only, ghi rõ trong README).
- Hard rules: 1 video = 1 shop = 1 kit = 1 look; safe box x 80–900 / y 360–1620; accent lấy từ logo/site shop; không sửa `compositions/*.html`; reviewer ≠ builder.

## 3. Router + NOTICE + format-strategy (tối thiểu, không phá nội dung cũ)

- `sokinl-video/SKILL.md`: title "router **6 kit**"; description frontmatter 6 kit + "6 look"; version **2.0.0 → 2.1.0**; mục 1 "6 kit → 6 playbook" + dòng `product-promo` (`agentvid-motion-product-promo-9x16`, 15–25 s, "**không voice**", "bed bundled music-only"); mục 2 intent thêm "Quảng cáo 1–6 sản phẩm vật lý của một shop (music-only) → product-promo"; mục 0 "cả 6 playbook"; mục 3 luật "1 video = 1 kit = 1 look" giữ nguyên (chỉ nới caption: trừ `explainer` + `product-promo`); mục 5 ghi ngoại lệ music-only (bước 3–5); "Custom formats (ngoài **6** kit)".
- `NOTICE.md`: "Engine kit (**6** kit bên dưới)" + "**6** engine kit"; thêm `agentvid-motion-product-promo-9x16` **v1.1.0 (thêm 2026-10-23)**; câu "1 skill mô tả cả 5 kit" làm rõ là số kit lúc tách.
- `references/format-strategy.md`: mục 1 "**6** kit"; bảng intent thêm dòng product-promo; mục 6 "không xoay **6** kit"; **mục 10 mới** ghi bổ sung kit #6 (engine/version/look/music-only/playbook/router 5→6) + phân biệt farm-market vs product-promo + ghi rõ các nhận định "5 kit" ở mục 7–8 là ảnh chụp lịch sử, quy tắc nghiệp vụ áp cho 6 kit.

## 4. Bằng chứng tự kiểm (lệnh + kết quả)

1. Mọi lệnh script trong playbook tồn tại thật (đối chiếu bản **đã cài**):
```bash
grep -oE "scripts/[A-Za-z0-9._-]+\.(mjs|py|sh)" sokinl-kit-product-promo/SKILL.md | sort -u
# → 12/12 OK: new-project, extract-products, review-product, build-promo, qa-promo-video,
#   review-motion-script.py, review-ui.py, review-gate.py, render-and-verify, generate-sfx-and-music,
#   fit-beat-grid.py (kit) + lead-qc.sh (sokinl-video). Không có file MISSING.
```
2. 6 engine path trong bảng router đều tồn tại:
```bash
for k in farm-market tech-brief comic-hype option-compare-basic explainer-ai-for-business-music product-promo; do ls -d ~/.claude/skills/*"$k"*; done
# → 6/6 (gồm ~/.claude/skills/agentvid-motion-product-promo-9x16 do kit-integrator vừa cài)
```
3. Frontmatter YAML parse OK (pyyaml): `sokinl-kit-product-promo` v1.0.0, `sokinl-video` v2.1.0.
4. `grep -rn "5 kit\|5 look\|5 playbook" ~/.claude/skills/sokinl-video/` → còn **13 hit**, tất cả là **cố ý/historical**:
   - `references/format-strategy.md` dòng 76/77/98 (mục 7–9 có ngày giờ, giữ nguyên lịch sử; đã có note mục 10), dòng 102/104 (note mới của mình);
   - `NOTICE.md` dòng 5 (đã làm rõ "số kit lúc tách");
   - `references/case-studies.md:3`, `references/troubleshooting.md:3` — mô tả lịch sử "5 kit" (ngoài write scope);
   - `templates/sample-draft/comic/*` — data video comic cũ "5 kit SoKinL AI lên studio" (ngoài write scope, là bản ghi video đã làm).
5. Xác nhận hành vi kit đúng như playbook mô tả (đọc code bản cài): `new-project.mjs:174` in `music only (no voice)`; `build-promo.mjs:62` ghi `data/profile.json`; `promo-slots.mjs MAX_PRODUCTS=6` + `check-product.mjs:46` cảnh báo khi >6 sp; `extract-products.mjs:185` ghi `data/facts.md`; `library.json` có `drive/cinematic/minimal`.

## 5. Rủi ro / còn lại (không giấu)

- **Kit cài giữa task**: lúc bắt đầu `~/.claude/skills/agentvid-motion-product-promo-9x16` chưa tồn tại; playbook viết theo bản stage rồi **verify lại toàn bộ với bản đã cài** (v1.1.0, brand SoKinL AI) — khớp.
- **Môi trường Python trên Mac này**: `python` hệ thống **không có**, `python3` hệ thống **thiếu Pillow/scipy**; venv `~/.agentvid/py/bin` có đủ. `extract-products.mjs` gọi lệnh `python` → playbook bắt buộc `export PATH="$HOME/.agentvid/py/bin:$PATH"` trước khi extract/gate. Đây là lỗi thực tế sẽ gặp, không phải giả định.
- **Demo `test6-product-promo-9x16/` chưa tồn tại** (task-3 blocked bởi task-1) → mục 9 của playbook ghi "khi project tồn tại"; nếu demo đổi tên/look thì chỉ cần sửa 1 dòng mục 9.
- **Không render, không chạy gate** (ngoài phạm vi task) → playbook mới chỉ được kiểm bằng đọc code + đối chiếu schema/refs của kit, chưa có video chạy end-to-end. Khi Gemini 4 dựng demo (task-3) sẽ là lần chạy thật đầu tiên; nếu lệnh nào lệch, sửa playbook theo báo cáo của reviewer.
- `case-studies.md` / `troubleshooting.md` / `templates/sample-draft` còn chữ "5 kit" (lịch sử, ngoài write scope) — Lead quyết có cần cập nhật riêng không.
