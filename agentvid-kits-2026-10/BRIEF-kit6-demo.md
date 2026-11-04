# BRIEF — Demo video kit #6 `product-promo` (nội bộ, không publish)

**Ngày:** 2026-10-23 · **Lead:** DSH `lead` · **Worker:** Gemini 4 (qua `.agents`) · **Reviewer:** `kit-reviewer` (độc lập)
**Kit:** `agentvid-motion-product-promo-9x16` — 9:16 1080×1920, **music-only, không voice, không caption**, 15–25 s.
**Mục đích:** test end-to-end kit thứ 6 (build → gate A/B → render → gate C) trước khi đưa vào studio; **không phải quảng cáo thật**.

## 1. Nội dung demo (DEMO hư cấu, phải ghi rõ DEMO)

- Shop hư cấu: **"Nhà vườn"** (không phải shop thật; ảnh là stock có license).
- 3 sản phẩm (1 look `pastel-band`, accent tông mật ong `#D99A2B`):

| # | Tên (≤40 ký tự) | Kicker | Giá | Ảnh hero | Ảnh phụ (grid/slam) | Nguồn giá |
|---|---|---|---|---|---|---|
| 1 | Chanh ngâm mật ong | Đặc sản nhà vườn | 450.000đ | `jar.jpg` | `lemon-split.jpg`, `cup.jpg` | facts demo farm F3 (giá mẫu kit farm) |
| 2 | Mật ong rừng | Nguyên chất | 320.000đ | `honey.jpg` | `cup.jpg`, `lemon-tree.jpg` | **giá demo hư cấu 10/2026** |
| 3 | Gừng sẻ | Gia vị nhà vườn | 95.000đ | `ginger.jpg` | `ginger.jpg`, `lemon-split.jpg` | **giá demo hư cấu 10/2026** |

- Ảnh: copy từ `demo-nha-vuon-chanh-mat-ong/assets/raw/` vào `assets/products/` + copy `CREDITS.md` (giữ nguyên license CC BY-SA 4.0 / Public domain / CC0).
- `slam.words`: `["Thơm", "từ", "nhà", "vườn"]` (đọc liền: "Thơm từ nhà vườn").
- `grid`: title `"Chọn hũ của bạn"`, highlight `"của bạn"`.
- `outro`: line `"Ghé nhà vườn mỗi sáng"`, highlight `"nhà vườn"`, contact value `"nhavuon.demo"` (website DEMO), **không hotline**, không claim chính hãng/rẻ nhất/bảo hành/miễn phí/freeship.
- Wordmark shop: thử để trống logo để kit dùng `shop.name`; nếu template fallback sang logo SoKinL/AgentVid thì tự tạo wordmark PNG "NHÀ VƯỜN" (font Be Vietnam Pro 800 của kit + `magick`, nền trong) ở `assets/shop/`. **Không dùng logo AgentVid**.

## 2. Ràng buộc

- Brand project sau `new-project` = kit đã white-label **SoKinL AI** (signature bottom-right); `shop.name` "Nhà vườn" là tên shop trên hình.
- `data/facts.md`: bảng trace từng chữ trên hình (tên/giá/kicker/slam/outro) + bảng license 3 ảnh + dòng đầu "DEMO — shop hư cấu, giá demo 10/2026, ảnh stock có license".
- Safe box: text trong x 80–900, y 360–1620. Không caption. Không text ngoài safe box.
- Music: dùng track bundled của kit (`assets/audio/music/library.json`); không cần ElevenLabs/key. Nếu có warning mix thì ghi lại.
- 1 video = 1 kit = 1 look; không sửa `compositions/*.html` của kit.

## 3. Gate & bằng chứng (không được bỏ qua)

1. `node scripts/review-product.mjs` → `data/product-review.html` (owner gate; Lead xem sau).
2. `node scripts/build-promo.mjs --dry` rồi `node scripts/build-promo.mjs`.
3. `node scripts/qa-promo-video.mjs` → `renders/qa-sheet*.jpg`; check 0 error.
4. Gate A: `python3 scripts/review-motion-script.py --project .` → `review/content-review.md` (0 error).
5. Gate B: `python3 scripts/review-ui.py --project . --capture` → `review/ui-review.md` (0 error) + `review/ui-contact-sheet.jpg`.
6. Giữ render lock `agentvid-kits-2026-10/.claims/render` trong lúc chạy hyperframes/capture; nhả khi xong. **Chưa render MP4** (chờ reviewer stamp A/B).
7. Ghi `review/READY-AB.md`: look, duration, scenes, gate A/B (err/warn), warning + cách xử lý, path ảnh contact sheet/qa-sheet, giả định.

## 4. Acceptance (wrapper qc kiểm)

- `test6-product-promo-9x16/data/product.json` hợp lệ: style `pastel-band`, 3 products, mỗi product có `image`.
- `data/facts.md` có "DEMO" + bảng license; `assets/raw/CREDITS.md` có.
- `review/READY-AB.md`, `review/content-review.md` (0 error), `review/ui-review.md` (0 error) tồn tại.
- `renders/qa-sheet*.jpg` tồn tại; **không có** file `*.mp4` trong `renders/`.
- Không ghi ngoài `test6-product-promo-9x16/**` + `.claims/render`.
