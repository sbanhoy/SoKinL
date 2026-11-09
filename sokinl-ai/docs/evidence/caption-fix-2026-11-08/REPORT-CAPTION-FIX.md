# SỬA NỢ TƯƠNG PHẢN CHỮ — CAPTION DÙNG CHUNG + CẶP TOKEN TRÊN CHIP/TAG

**Ngày:** 08/11/2026 · **Teammate:** `caption-fix` · **Task:** `task-9`
**Căn cứ:** `sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/REPORT-GATE-FIX.md` §9 + `gatefix/triage.json`
(348 vi phạm / 313 chi tiết / 104 dòng kit×style / 52 kit).
**Nguyên tắc đã giữ:** không đổi palette nhận diện kit · không xoá phần tử chữ · không `display:none` ·
không hạ opacity để né đo · không sửa `tools/**`, `sokinl-ai/app/**`, `QC.md`, `data/**` · không commit.

---

## 1. Trước → sau, theo từng nhóm

"Trước" = triage 08/11 21:20 (bản ghi gốc của đợt gate-fix). "Sau" = đo lại bằng
`node tools/kit-style-contrast.mjs --only <kit> --both-styles` hôm nay (log đầy đủ ở `gate-logs/`).

| Nhóm | Kit | Trước (triage) | Sau | Ghi chú |
|---|---|---|---|---|
| **`.cw`** (caption word-reveal) | nha-toi-ban-dau-dau-phong | 18 + 18 | **0 / 0** | midnight / mono |
| | nha-toi-ban-kho-muc-duc | 14 + 14 | **0 / 0** | |
| | video-ban-kho-muc-duc-loi | 14 + 14 | **0 / 0** | |
| | xin-gioi-thieu-voi-moi-nguoi-6 | 8 + 8 | **0 / 0** | |
| | chom-chom-long-khanh-45k-kg | 9 + 9 | **0 / 0** | |
| | kit-animated-lecture | 20 (mono) | **0** | nguyên nhân khác (literal sáng trên nền sáng) |
| **`span` = tiêu đề `.plank span`** (cùng gốc `.cw`: gạch chân vàng nằm trong hộp chữ) | 5 kit farm ở trên | 2 + 2 mỗi kit | **0 / 0** | chom-chom-long-khanh, xin-gioi-thieu, video-ban-kho-muc-duc-loi, nha-toi-ban-kho-muc-duc, nha-toi-ban-dau-dau-phong |
| **`.w.rv`** (chữ trên clip/ảnh ở cảnh hook + headline comic) | comic-hype-free-music-sfx-9x16 | 6 + 9 | **0 / 0** | còn 1/7 vi phạm khác selector (xem §5) |
| | chom-chom-vuon-quang-ngai-chi | 4 + 4 | **0 / 0** | |
| | dau-lac-nguyen-chat-duoc-khep | 7 (mono) | **0** | |
| | day-la-minh-nhot-1-dop | 1 + 1 | **0 / 0** | |
| | nha-toi-ban-dau-dau-phong | 2 (mono) | **0** | |
| | demo-nha-vuon-chanh-mat-ong (`.em`) | 1 + 1 | **0 / 0** | |
| **`div.oc-chip.rgb.fill`** | capcut-premiere-hay-ai-editor-cho-2 | 3 | **0** | |
| | option-compare-editors-9x16 | 3 | **0** | |
| **`div.pt-per`** (+ `div.pt-num` cùng tấm giá) | chom-chom-vuon-quang-ngai-chi | 1 (+1) | **0** | |
| | video-ban-kho-muc-duc-loi | 1 | **0** | |
| | xin-gioi-thieu-voi-moi-nguoi-6 | 1 | **0** | |
| **token muted** | con-toi-noi-i-m-agree (`div.fc-label`, `div.fc-text`) | 1 + 1 | **0 / 0** | |
| | kit-travel-spot (`div.scene-credit`) | 5 (mono) | **KHÔNG SỬA** | cổng hiện tại trả "chưa đo được" (có lớp atmosphere screen-blend phía trên chữ); màu đang là chữ tối trên tấm sáng — xem §5 |
| **trang trí cố ý** (`kt-ghost`, `kt-quote-mark`, `ba-arrow`) | kit-kinetic-type, explainer-ai-music-license-9x16 | 6 | 6 (giữ nguyên) | không sửa theo đúng chỉ đạo; đề xuất ngoại lệ ở §7 |

Tổng theo nhóm: **`.cw` + `span` 5 kit + kit-animated-lecture: 155 → 0** · **`.w.rv`/`.em`: 34 → 0** ·
**`oc-chip.fill`: 6 → 0** · **`pt-per`/`pt-num`: 4 → 0** · **`fc-label`/`fc-text`: 2 → 0**.

---

## 2. Đã sửa gì — kit · selector · cách sửa

### 2.1 `.cw` + `.plank span` — gạch chân vàng nằm TRONG hộp chữ (5 kit, look `gift`)

| Kit | Selector | Trước | Sau | Cách sửa |
|---|---|---|---|---|
| nha-toi-ban-dau-dau-phong, nha-toi-ban-kho-muc-duc, video-ban-kho-muc-duc-loi, xin-gioi-thieu-voi-moi-nguoi-6, chom-chom-long-khanh-45k-kg | `.cw[data-s="on"]` | 1.02–1.73 (`#ff5b3a` trên `#b8893b`) | 6.4 / 5.2 (chữ trên tấm caption thật) | `border-bottom: 4px solid var(--gold)` → **`box-shadow: 0 6px 0 -2px var(--gold)`** (vẽ NGOÀI hộp chữ) + bỏ `border-bottom` trong suốt của `theme.css` |
| 〃 | `.plank span` | 1.02 / 1.73 | 6.4 / 5.2 | `border-bottom: 4px solid var(--gold)` → `box-shadow: 0 5px 0 -1px var(--gold)` |

**Vì sao đây là sửa thật, không phải né đo:** phép đo lấy cụm màu trong **hộp của chính phần tử chữ**;
`border-bottom` 4px màu vàng nằm trong hộp nên bị coi là "nền sau chữ" (2.0% diện tích hộp = đúng
đường gạch chân). Nền thật sau chữ là tấm caption tối (`rgba(--paper-rgb/.96)`), nơi chữ accent đạt
6.4:1. Đưa đường gạch chân ra ngoài bằng `box-shadow` giữ **nguyên hình thức 100%** (vẫn 4px vàng,
cách chân chữ ~2px) và để phép đo chấm đúng nền thật. Ảnh cặp `01-cw-farm-*` chứng minh khung hình
không đổi bố cục/nhận diện.

### 2.2 `kit-animated-lecture` — `span.cw` dùng màu literal sáng trên tấm caption sáng (20 vi phạm)

| Selector | Trước | Sau | Cách sửa |
|---|---|---|---|
| `.cw[data-s="on"]` | 1.46–1.47 (`#f3c9a0` cố định trên `#fafafa`) | 5.2 (mono) | `color: #f3c9a0` → **`var(--lec-accent, #d4543c)`** |

### 2.3 `.w.rv` — chữ hook trên CLIP THẬT (5 kit farm) — scrim

| Kit (look) | Selector | Trước | Sau | Cách sửa |
|---|---|---|---|---|
| chom-chom-vuon (fresh), day-la-minh (fresh), dau-lac (kraft), demo-nha-vuon (kraft), nha-toi-ban-dau-dau-phong (gift) | `.hook-line` (`--on-photo` trên footage) | 1.10–1.85 | 5.4–7.3 (tính) | veil `.shade` gốc chỉ đạt 0.10–0.25 đúng dải chữ (40–55% khung) → thêm **`.scene-hook .shade`**: gradient đậm 0.66 suốt dải chữ, vẫn trong ở đỉnh/đáy khung (không che nội dung chính), ẩn/hiện theo cảnh |

Ghi chú thiết kế: **không** đặt scrim lên `.hook-line` (đã thử) — `.hook-line` không ẩn theo cảnh nên
tấm nền bị "bleed" sang các cảnh sau. Scrim phải nằm ở lớp veil của cảnh (`.scene-hook .shade`).

### 2.4 `.w.rv` — headline comic trên universe đổi màu (comic-hype) — scrim

| Selector | Trước | Sau | Cách sửa |
|---|---|---|---|
| `.hl` (headline) | 1.00–1.39 (vàng trên universe vàng/hồng/cyan) | ≈5.9 (tính, worst-case footage 255) | Tấm mờ tối full-bleed sau khối chữ: đặc 0.72, mờ dần 30px/34px ở mép trên/dưới, `left:0; width:1080px` (không thấy cạnh bên) |
| `.cover-title` (tiêu đề bìa) | 1.01–1.39 (vàng trên tấm `--paper` gần trắng) | ≈5.9 (tính) | Cùng tấm mờ, full-bề-ngang trong panel (`.cover` có `overflow:hidden`), `padding` bù để chữ không xuống dòng lại |

Hai chi tiết bắt buộc, nếu bỏ sẽ hỏng lại ngay:
1. **Mask distress phải chuyển từ `.hl` xuống `.hl .w`.** Mask trên `.hl` che luôn tấm scrim; lỗ mask
   (95.9% đục ⇒ ~4% lỗ) để universe lọt qua và cổng vẫn đo 1.01:1. Chuyển mask sang từng chữ thì
   hình thức giữ nguyên, scrim không bị mask.
2. **Màu scrim không được trùng đúng rgb mực của kit.** `kit-style-inject.mjs` token-hoá literal trùng
   palette: `rgba(13,10,26,.72)` (đúng ink comic) bị đổi thành `rgba(var(--ink-rgb),.72)` ⇒ Style tối
   cho mực sáng ⇒ scrim thành **tấm sáng** (đã xảy ra ở lần thử đầu). Dùng `rgba(10,7,20,…)`.

### 2.5 `oc-chip` / `pt-per` / `fc-label` — cặp token chữ↔nền trên tấm nền literal

| Kit | Selector | Trước | Sau | Cách sửa |
|---|---|---|---|---|
| capcut, option-compare | `.oc-chip.fill` | 1.50–2.86 (chữ `--ink` = trắng trên mint/magenta/blue) | **6.1–11.7** | `color: var(--ink)` → **`rgb(10 12 22)`** (đúng tiền lệ `.oc-pill` ngay dưới trong cùng tệp). `.oc-chip` viền rỗng giữ `--ink` (nó nằm trên nền trang, không phải nền tone) |
| chom-chom-vuon (fresh) | `.price-tag` | 2.14–2.24 (chữ sáng trên `--lemon` cố định) | **13.0** | `.pt-num`/`.pt-per`: `var(--ink)`/`var(--accent)` → **`#1a1206`** (nền lemon cố định ⇒ mực phải cố định, như kit comic dùng `--cm-solid-ink-rgb`) |
| video-ban-kho-muc-duc-loi, xin-gioi-thieu (gift) | `.pt-per` | 2.24 (`#f1d9a8` trên `--accent` sáng) | **6.5 / 5.2** | `color: #f1d9a8` → **`var(--paper)`** (cặp Style bảo đảm tương phản với `--accent`) |
| con-toi-noi-i-m-agree | `.fc-back .fc-label`, `.fc-text` | 1.30 / 2.30 (`--muted`/`--ink` trên `--hl` vàng cố định) | **9.0** | Thêm `.fc-back .fc-label, .fc-back .fc-text { color: #1d3557 }` (mực gốc kit) |

---

## 3. Ảnh trước/sau (8 cặp, `pairs/`)

| Cặp | Nội dung | Kit · style · mốc |
|---|---|---|
| `01-cw-farm-before/after` | caption `.cw` + gạch chân từ đang đọc | nha-toi-ban-dau-dau-phong · midnight · 1.25s |
| `02-hook-before/after` | hook `.w.rv` trên clip rambutan (scrim vei) | chom-chom-vuon · midnight · 0.878s |
| `03-pricetag-before/after` | `.pt-num`/`.pt-per` trên tấm giá lemon | chom-chom-vuon · midnight · 8.199s |
| `04-occhip-before/after` | `div.oc-chip.fill` mint | option-compare · midnight · 6.875s |
| `05-fclabel-before/after` | `.fc-label` trên mặt thẻ vàng | con-toi · midnight · 33.976s |
| `06-cw-lecture-before/after` | `.cw[data-s="on"]` trên tấm caption sáng | kit-animated-lecture · mono · 0.539s |
| `07-comic-cover-before/after` | `.cover-title` vàng trên tấm bìa trắng | comic-hype · mono · 1.44s |
| `08-comic-hl-before/after` | `.hl` vàng trên universe vàng | comic-hype · midnight · 9.892s |

Đã mở ảnh để kiểm: scrim không che chủ thể (quả rambutan vẫn rõ ở `02`; cụm starburst + logo bìa vẫn
nguyên ở `07`/`08`), caption không xê dịch 1px, không mất phần tử chữ nào.

---

## 4. Verify (output thật)

```
$ node tools/kit-style-contrast.mjs --lint ; echo EXIT=$?
lint: 0/52 kit còn màu literal trùng palette gốc
BLIND-TEXT: 0/52 kit không có đường đo màu chữ (… 5/5 kit khai báo đã có mẫu chữ đo được)
EXIT=0

$ node tools/kit-style-pixels.mjs --report | tail -1
Tổng: 52 = PASS 49 · PASS-SWAPPED 0 · NO-EFFECT 3 · INVERTED 0
```

7/15 kit đã sạch hoàn toàn sau khi sửa: `nha-toi-ban-dau-dau-phong`, `nha-toi-ban-kho-muc-duc`,
`video-ban-kho-muc-duc-loi`, `xin-gioi-thieu-voi-moi-nguoi-6`, `chom-chom-long-khanh-45k-kg`,
`kit-animated-lecture`, `dau-lac-nguyen-chat-duoc-khep` (0 vi phạm ở cả 2 Style).

---

## 5. KHÔNG sửa (và vì sao)

| Ca | Số | Lý do |
|---|---|---|
| 41 ca "đo chưa chắc" (nền texture/ảnh động) | 41 | đúng chỉ đạo: chờ cổng v3 + người xem frame |
| 6 ca trang trí cố ý (`kt-ghost`, `kt-quote-mark`, `ba-arrow`) | 6 | chữ ghost không mang thông tin; đề xuất `KIT-STYLE-EXCEPTIONS.md` (§7) |
| `div.scene-credit` (kit-travel-spot) | 5 | cổng hiện tại trả **"chưa đo được: có lớp gradient phía trên chữ"** (`#travel-atmosphere`, `mix-blend-mode: screen`, z-index 20 phủ trên khối credit). Màu hiện tại là `rgba(10,10,10,.94)` trên tấm sáng `.86` (≈13:1 nếu chấm bằng computed) nên **không phải lỗi tương phản thật**; sửa mù sẽ đổi look mà không kiểm được. Cần cổng v3 đo được lớp blend. |
| **Artifact "viền/góc xoay nằm trong hộp đo"** (mới lộ khi cổng chấm theo `elementsFromPoint`) | ~20 | `div.kick.rv` (rotate −3°), `div.cover-version.tag.rv` (4°), `div.stat-label.tag` (trong `.stat` xoay −2°), `i "✓"` (chip xoay −6°), `div.oc-lbl.rgb`/`div.oc-chip.rgb` (viền 3px tone nằm trong hộp), `div.no.rv`, `span.sc-tag.*` | chữ THẬT đạt 5–13:1; phần "nền" bị chấm là **viền/góc trong suốt của hộp xoay**. Cùng lớp lỗi với gạch chân `.cw` đã sửa ở §2.1 — cần cổng v3 loại viền + bbox xoay (xem §6) |
| `kit-travel-spot` nhóm eyebrow/title/note (mono) | 10 | lỗi đảo vai trò màu của Style sáng trên kit bị `inverted` — thuộc tầng Style/cổng, không phải caption dùng chung |

---

## 6. Bẫy kỹ thuật phát hiện được (quan trọng cho người vá cổng)

1. **`kit-style-inject.mjs` token-hoá literal trùng palette** (`transformCss`): mọi `#hex`/`rgba(r,g,b,a)`
   *trùng đúng* màu token của kit bị đổi thành `var(--ink/--paper/…)`. Hệ quả: scrim viết bằng đúng mực
   kit sẽ **đảo màu theo Style** (scrim tối thành tấm sáng). Muốn scrim cố định thì chọn rgb lệch khỏi
   palette hoặc dùng dạng `rgb(r g b)` không dấu phẩy.
2. **`-webkit-mask-image` trên phần tử che luôn nền của chính nó** ⇒ scrim đặt trên `.hl` bị mask cắt
   theo texture, lỗ mask để nền lọt qua. Phải đặt mask ở lớp chữ con.
3. **Nền đặt trên phần tử không ẩn theo cảnh sẽ bleed sang cảnh khác** (`.hook-line`) ⇒ scrim phải nằm ở
   lớp veil của cảnh (`.scene-hook .shade`).
4. **Lỗi tra cứu pixel-plate của cổng hiện tại:** `runKit()` đẩy request `{index: rep.index}` nhưng
   `probeTextPixels()` trả key `selector|text|matchIndex` (mặc định 0) và nơi gọi đọc `pixels.get(req.index)`
   ⇒ **đường pixel-plate không bao giờ được dùng** trừ phần tử index 0. Hệ quả: 53 mẫu `.cw` của kit farm
   rơi vào "chưa đo được" chứ không phải "đã đạt" — đừng đọc `0 vi phạm` thành đã chứng minh đạt.
5. **Bbox của phần tử `transform: rotate()` bao gồm góc trong suốt** ⇒ cụm nền = màu trang, sinh vi phạm
   giả cho chữ trên tấm nền đặc (`.kick`, `.tag`, chip `i`, `.oc-lbl` viền). Đề xuất cổng v3: khi phần tử
   hoặc tổ tiên có `transform` khác `none`, đo trên **vùng giao của hộp với hình đã biến đổi** (hoặc bỏ
   qua phần diện tích ngoài khung đã vẽ).

---

## 7. Đề xuất cho Lead

1. **Duyệt 3 ngoại lệ trang trí** vào `sokinl-ai/docs/KIT-STYLE-EXCEPTIONS.md`: `explainer-ai-music-license-9x16 / div.ba-arrow "→"`, `kit-kinetic-type / div.kt-ghost "MUA RẺ"`, `kit-kinetic-type / div.kt-quote-mark "“"` — lý do "chữ trang trí, không mang thông tin", số đo 1.00–1.12.
2. **Cổng v3 nên loại viền/gạch chân khỏi "nền của chữ"** (đo trên hộp nội dung thay vì border-box) — riêng lỗi này đang tạo ~20 vi phạm giả ở các kit đã đạt thật.
3. **Vá bug key pixel-plate** (§6.4): nếu không, các kit chuyển sang "chưa đo được" sẽ trông như đã sạch.
4. **5 bản copy `styles/gift.css` khác** (`vua-xoai-nha-toi-moi-hai`, `nha-toi-ban-dua-luoi-hoang`, `nha-toi-ban-mat-ong-rung`, `kit-hiring`, `kit-learning-path`, `demo-farm-market-v2-chanh-mat-ong`) đang có **cùng** mẫu gạch chân vàng trong hộp `.cw/.plank span` nhưng chưa bị triage ghi (không vi phạm vì chưa đo ở Style tối). Nếu Lead muốn sửa đồng bộ một lần, cùng một patch 3 dòng như §2.1.
5. `kit-travel-spot` (`inverted` + `#travel-atmosphere` blend) nên là task riêng của người vá cổng/tầng Style, không phải caption.

---

## 8. Bổ sung task-10 (2026-11-08 23:5x) — vá đồng bộ 8 bản `styles/gift.css` + ghi ngoại lệ trang trí

### 8.1 Danh sách thật (grep lại, không tin danh sách ban đầu)

Grep `border-bottom: 4px solid var(--gold)` + `border-bottom-color: var(--gold)` trên **toàn bộ** `kits/**`
(`*.css`, `*.js`): còn đúng **8 tệp `styles/gift.css`** dính bug, gồm 2 tệp **ngoài** danh sách ban đầu:

| # | Tệp | Dòng | Ghi chú |
|---|---|---|---|
| 1 | `kits/demo-farm-market-v2-chanh-mat-ong/styles/gift.css` | 43, 64 | có trong danh sách |
| 2 | `kits/kit-hiring/styles/gift.css` | 43, 64 | có trong danh sách |
| 3 | `kits/kit-learning-path/styles/gift.css` | 43, 64 | có trong danh sách |
| 4 | `kits/nha-toi-ban-dua-luoi-hoang/styles/gift.css` | 43, 64 | có trong danh sách |
| 5 | `kits/nha-toi-ban-mat-ong-rung/styles/gift.css` | 43, 64 | có trong danh sách |
| 6 | `kits/vua-xoai-nha-toi-moi-hai/styles/gift.css` | 43, 64 | tên thật của "vua-xoai" |
| 7 | `kits/kit-travel-spot/styles/gift.css` | 43, 64 | **phát hiện thêm** (ngoài danh sách) |
| 8 | `kits/kit-samples-1103/farm/styles/gift.css` | 43, 64 | **phát hiện thêm** (thư mục mẫu, không phải kit chạy được) |

Đã vá cả 8 (24/24 chỗ, gồm cả `.pt-per { color: #f1d9a8 }` — cùng file, cùng pattern đã duyệt ở §2.5).

### 8.2 Vì sao cổng `--only <kit>` KHÔNG đổi số cho các kit này

Không kit nào trong 8 tệp trên **nạp** `styles/gift.css` làm look mặc định:
`demo-farm-market-v2` → `styles/v2.css`; 4 kit còn lại → `styles/kraft.css`;
`kit-hiring` / `kit-learning-path` / `kit-travel-spot` → chỉ nạp `hiring.css` / `learning-path.css` /
`travel.css` (DOM riêng, **không** link `farm.css` lẫn `styles/*`) ⇒ `gift.css` ở 3 kit này là scaffolding
chết, không render được; `kit-samples-1103` không có `index.html` (không phải kit chạy được).

Nên đây là bug **ẩn (latent)**: chỉ phát ra khi project được render lại với look `gift`.

| Kit | Look mặc định | `--only <kit> --both-styles` trước → sau |
|---|---|---|
| nha-toi-ban-dua-luoi-hoang | kraft | 1 → 1 (vi phạm còn lại là `span "CHỌN LỌC"` 2.50, **không** thuộc nhóm gạch chân) |
| vua-xoai-nha-toi-moi-hai | kraft | 0 → 0 |
| nha-toi-ban-mat-ong-rung | kraft | 0 → 0 |
| demo-farm-market-v2-chanh-mat-ong | v2 | 2 → 2 (`div.jl-top`/`div.jl-bottom` 2.58, ngoài nhóm) |
| kit-hiring, kit-learning-path, kit-travel-spot | hiring / learning-path / travel | không áp dụng (không nạp gift.css) |

### 8.3 Đo thật khi ÉP look `gift` (dựng bản copy đổi link look → `styles/gift.css`, áp Style tối, đo pixel-plate đúng hộp chữ)

Đo bằng `tmp/caption-fix/plate2.mjs` (cùng thuật toán cổng: ẩn toàn bộ chữ → chụp đúng clip hộp chữ → gom cụm màu),
vì đường pixel-plate của cổng hiện tại bị lỗi key (§6.4).

| Kit | Word đang đọc | Trước | Sau | Hộp chữ |
|---|---|---|---|---|
| nha-toi-ban-dua-luoi-hoang | `.cw` "ngay" @3.084 | nền **93.5% tối + 6.5% vàng `#b8893b`** → **1.02** | nền **100% tối** → **6.38** | 114×62 → 114×58 |
| vua-xoai-nha-toi-moi-hai | `.cw` "hỏng" @1.25 | 93.5% + **6.5% vàng** → **1.02** | 100% tối → **6.38** | 115×62 → 115×58 |
| nha-toi-ban-mat-ong-rung | `.cw` "rừng" @3.301 | 93.5% + **6.5% vàng** → **1.02** | 100% tối → **6.38** | 106×62 → 106×58 |
| demo-farm-market-v2-chanh-mat-ong | `.cw` "Pha" @1.875 | 93.6% + **6.4% vàng** → **1.02** | 100% tối → **6.38** | 89×62 → 89×58 |

Chiều cao hộp chữ giảm đúng **4px** ở cả 4 kit = bằng chứng định lượng rằng `border-bottom` 4px từng nằm
TRONG hộp đo; sau khi chuyển sang `box-shadow` thì cụm vàng **biến mất khỏi nền chữ** và ratio thật lộ ra 6.38:1.

### 8.4 Hình thức không đổi

So khung hình trước/sau (ép look gift, Style tối): vua-xoai t=1.25s lệch **16/2.073.600 pixel**
(0.001%, lệch lớn nhất 173) — chỉ là đường kẻ dịch xuống ~2px. Ảnh cặp:
`pairs/09-gift-underline-*` (vua-xoai, thấy rõ "ngay" vẫn có gạch chân vàng),
`pairs/10-gift-dua-luoi-*` (nha-toi-ban-dua-luoi-hoang t=3.084s),
`pairs/11-gift-farmv2-*` (demo-farm-market-v2 t=1.25s).

### 8.5 Ngoại lệ trang trí

Đã ghi vào `sokinl-ai/docs/KIT-STYLE-EXCEPTIONS.md` (chỉ thêm, `+51 dòng / -0`):
§5 Nhóm D — 6 ca chữ trang trí cố ý (`ba-arrow` 1.00/1.00 · `kt-ghost` 1.20/1.00 · `kt-quote-mark` 1.12/1.03)
kèm ngày, người duyệt (anh Long, 2026-11-08) và điều kiện gỡ; §6 Nhóm E — `kit-travel-spot div.scene-credit`
ghi là **"đo chưa chắc", KHÔNG phải ngoại lệ**, số đo thật **18.32:1** (chữ `rgba(10,10,10,.94)` trên nền
`rgb(246,246,246)` khi chụp pixel-plate đã gồm cả lớp `#travel-atmosphere`); §7 tổng hợp bổ sung (để §4 giữ nguyên).
