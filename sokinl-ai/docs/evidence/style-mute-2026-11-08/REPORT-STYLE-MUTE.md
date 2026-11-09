# STYLE MUTE — tái sinh `--mute`/`--muted` ở tầng Style (task-14)

**Ngày:** 09/11/2026 · **Teammate:** `caption-fix` · **Task:** `task-14`
**Tệp sửa (duy nhất):** `sokinl-ai/app/tools/kit-style-inject.mjs` — `git diff --stat` = **+39 / −2**.
**Không sửa:** `kits/**`, `tools/**`, `sokinl-ai/QC.md`, `sokinl-ai/data/**`, tệp nào khác trong `sokinl-ai/app/**`.
**Căn cứ số ca:** `docs/evidence/contrast-baseline-2026-11-08/REPORT-TRIAGE-V3.md` §3b (14 ca / 5 kit).

---

## 1. Thay đổi (chỉ token chữ phụ)

1. `ROLE_NAMES` thêm vai trò `muted: ["muted", "mute", "cap-wait"]` — **chỉ tên có thật trong `kits/**`**:
   `--muted` (81 tệp), `--mute` (18), `--cap-wait` (13 tệp *tham chiếu*, chưa kit nào khai báo nên hiện không sinh alias).
   **Không** thêm `--sub` / `--dim` / `--caption`: grep không có khai báo nào.
2. `ROOT_VARS` thêm `--mute`, `--muted`: hai token này do `framejam-style.css` quyết định, không tự bind/alias chính nó.
3. `ensureStyleSheet()` phát thêm trong `:root`:
   `--mute: color-mix(in srgb, var(--ink) 85%, var(--paper));` và `--muted: var(--mute);`
   — cả nhánh "sheet chưa có" **và** nhánh "sheet đã có" (quan trọng: `applyFramejamStyleToProject()` của
   `framejam-bridge.mjs` tự ghi `framejam-style.css` TRƯỚC khi gọi `injectKitStylePalette`, nên chỉ sửa nhánh
   "tạo mới" sẽ **không có tác dụng** — đây là điểm phân tích §9.4 của REPORT-GATE-FIX đọc thiếu).
4. `bindInlinePalette()`: bỏ qua khai báo trùng tên vai trò (chống `--muted: var(--muted)` đệ quy).
5. `injectKitStylePalette()` gọi `ensureStyleSheet()` vô điều kiện ở bước alias (kit không có alias nào vẫn nhận token).

**Vì sao 85% ink (không phải 62% như gợi ý ban đầu):** các ca hỏng nằm trên **nền ẢNH xám trung bình**
(rgb 156–173). Theo mô hình sRGB, để đạt 4,5 trên nền 168–173 thì chữ phải ≤ rgb 63 ⇒ ≥ 78% ink.
Bảng mô hình (chữ phụ trên nền `--paper` của từng Style):

| X% ink | muted (Style sáng) | tương phản vs paper sáng | muted (Style tối) | tương phản vs paper tối | cách ink |
|---|---|---|---|---|---|
| 62 | rgb(101) | 5,58 | rgb(154) | 7,04 | 91 / 88 mức |
| 70 | rgb(82) | 7,49 | rgb(172) | 8,72 | 72 / 70 |
| **85** | **rgb(46)** | **13,0** | **rgb(207)** | **12,7** | **36 / 35** |
| 94 | rgb(24) | 17,0 | rgb(228) | 15,6 | 14 / 14 |

X=85 là mức **nhỏ nhất** phủ được 4/5 ca nền ảnh mà vẫn giữ ~36 mức tách khỏi mực (chữ phụ còn nhận ra).
X=62 và 70 **đạt ngưỡng trên nền theme** nhưng không dứt được ca nào (đã đo, xem §2).

---

## 2. Trước → sau (cùng một bản cổng: `tools/kit-style-contrast.mjs` sha `d5f7a00`, không đổi giữa 2 lần đo)

| Kit | Trước (X cũ, kit tự khai) | Sau X=70 (đã thử) | Sau X=85 (chốt) | Ghi chú |
|---|---|---|---|---|
| `kit-app-teardown` (mono) | **4** vi phạm (2,91 · 2,72 · 1,97 · 3,14) | 4 (3,46 · 3,22 · 2,52 · 3,18) | **0** | 4 ca muted đều dứt |
| `kit-woodcut-film` (mono) | 1 | 1 | **0** | |
| `tech-brief-wifi7-9x16` (mono) | 0 (verdict UNMEASURED) | 1 (2,30 — X=70 làm NẶNG thêm) | **0** | X=70 thoái hoá, X=85 hết |
| `kit-documentary` (mono) | 9 | 10 | 8 | còn lại **không phải muted** |
| `kit-kinetic-type` (mono) | 5 | 5 | 5 | còn lại **không phải muted** |

Tổng 5 kit: **19 → 13 vi phạm**, trong đó **6 ca dứt hoàn toàn** (4 app-teardown + woodcut + tech-brief).

**13 ca còn lại — không phải `--mute`/`--muted`, không sửa được ở tầng Style:**
- `kit-documentary` (5): `span.credit-line` fg `rgb(52,52,52)` — màu khai trực tiếp trong kit, **không đổi** khi X đổi.
- `kit-documentary` (3): `div "TÀU/CAN/BÊN"` — chữ trắng `#fffdf7` trên **ảnh** xám (lớp headline, không dùng token phụ).
- `kit-kinetic-type` (5): `kt-ghost` (ngoại lệ trang trí, xem KIT-STYLE-EXCEPTIONS §5), `kt-line`/`kt-number` fg `rgb(10)` (mực trên ảnh tối), `kt-credit` fg `rgb(42)` (literal, không đổi theo X).
→ Muốn dứt nhóm này phải **thêm scrim trong kit** (ngoài quyền ghi của task-14) hoặc để cổng v4 xử lý lớp nền ảnh.

---

## 3. Kiểm hồi quy (quan trọng nhất — token dùng chung ảnh hưởng mọi kit)

Chạy **toàn bộ 52 kit** bằng một **bản copy** của cổng pixel trỏ báo cáo vào `tmp/` (để không ghi
`sokinl-ai/docs/KIT-STYLE-PIXELS.json` — ngoài quyền ghi của task):

```
Ghi tmp/mute/KIT-STYLE-PIXELS.tmp.json · tổng 52 kit = PASS 50 · PASS-SWAPPED 0 · NO-EFFECT 2 · INVERTED 0
```

So với mốc: **49 PASS / 3 NO-EFFECT / 0 INVERTED** → **không tụt**: INVERTED vẫn 0, PASS **+1**.
Kit chuyển NO-EFFECT → PASS: **`comic-hype-free-music-sfx-9x16`** (Δ −0.069) — vì chữ phụ của kit này
nay đi theo Style nên phép đo pixel thấy khác đi. 2 NO-EFFECT còn lại: `chom-chom-vuon-quang-ngai-chi`, `kit-news-reel`.

⚠️ **Hệ quả cần Lead quyết:** `sokinl-ai/docs/KIT-STYLE-EXCEPTIONS.md` §1 (Nhóm A) đang ghi comic-hype là
NO-EFFECT cố ý và §4 ghi "3 kit NO-EFFECT". Sau thay đổi này con số thật là **2**, nên file ngoại lệ cần
sửa 1 dòng + 1 dòng bảng. Em **không sửa** vì ngoài write-scope task-14.

Test liên quan: `node --test sokinl-ai/app/tools/kit-css-vars.test.mjs kit-style-roles.test.mjs kit-style-roles.integration.test.mjs`
→ **15/15 pass**.

---

## 4. Bằng chứng

- `evidence/style-mute-2026-11-08/gate-logs/` — log `--only` trước (before__*) và sau X=85 (after85__*) của 5 kit,
  + log đầy đủ lần chạy 52 kit của cổng pixel.
- `KIT-STYLE-PIXELS-after-mute.json` — báo cáo pixel của lần chạy 52 kit sau thay đổi.
- `kit-app-teardown__before/after.jpg`, `kit-documentary__before/after.jpg` — frame ở mốc 4.286s.
  Đo khác biệt: **6.047/2.073.600 pixel (0.29%)** đổi giữa trước/sau, dồn vào các nhãn `EMI shield`,
  `VAPOR CHAMBER`, `HDI 12L`… (chữ nhỏ, xoay) — tức chữ phụ đậm lên vừa phải, không phá bố cục;
  documentary gần như không đổi (ca còn lại không dùng token phụ).

## 5. Ghi chú kỹ thuật để người vá cổng biết

- Sheet Style thật do **`framejam-bridge.mjs:1581-1609`** ghi; `ensureStyleSheet()` trong
  `kit-style-inject.mjs` chỉ là nơi *bổ sung* token. Ai sửa token phải sửa ở nhánh "sheet đã có".
- `--cap-wait` được 13 tệp **tham chiếu** (`color: var(--cap-wait)`) nhưng **chưa kit nào khai báo** ⇒ hiện
  các caption đó thừa hưởng màu cha. Nếu muốn chữ "chưa đọc tới" có màu phụ thật thì chỉ cần thêm
  `--cap-wait: var(--mute)` vào sheet (1 dòng, cùng chỗ) — em **chưa làm** vì ngoài phạm vi được duyệt.

---

## 6. Thay đổi hành vi (ĐỌC TRƯỚC KHI SỬA TOKEN)

Từ 09/11/2026, mọi project áp Style đều nhận thêm 2 token trong `framejam-style.css`:

```css
--mute:  color-mix(in srgb, var(--ink) 85%, var(--paper));
--muted: var(--mute);
```

### 6.1 Vì sao 85% — và vì sao **KHÔNG được hạ về 62%**

Tài liệu triage gợi ý X = 62%, nhưng **đo thực tế cho thấy 62% không dứt được ca nào**:
chữ phụ `rgb(101)` trên nền ảnh xám `rgb(156–173)` chỉ đạt ~2,4–2,9:1. Với X = 70 còn **thoái hoá**
`tech-brief-wifi7-9x16` (0 → 1 vi phạm) vì chữ đậm lên nhưng nền là ảnh xám trung bình.
Theo mô hình sRGB, để đạt 4,5 trên nền 168–173 thì chữ phải ≤ `rgb(63)` ⇒ **≥ 78% ink**; X = 85 là mức
nhỏ nhất phủ được 4/5 ca mà vẫn cách mực ~36 mức ở cả hai Style (chữ phụ còn phân biệt được).
→ **Đừng "tối ưu" về 62 hay 70**: đã đo, cả hai đều kém hơn. Muốn hạ X thì phải chứng minh bằng
`--only <kit> --both-styles` trên đúng 5 kit trong §2, kèm log.

Con số tham chiếu (mô hình, khớp số đo thật trong §2):

| X% ink | muted Style sáng | vs paper sáng | muted Style tối | vs paper tối |
|---|---|---|---|---|
| 62 | rgb(101) | 5,58 | rgb(154) | 7,04 |
| 70 | rgb(82) | 7,49 | rgb(172) | 8,72 |
| **85 (đang dùng)** | **rgb(46)** | **13,0** | **rgb(207)** | **12,7** |

### 6.2 Ảnh hưởng toàn cục (52 kit) — kiểm hồi quy

| Phép đo | Trước | Sau (09/11/2026) |
|---|---|---|
| `kit-style-pixels` (52 kit) | 49 PASS · 3 NO-EFFECT · 0 INVERTED | **50 PASS · 2 NO-EFFECT · 0 INVERTED** |
| Kit đổi nhóm | — | `comic-hype-free-music-sfx-9x16`: NO-EFFECT → **PASS** (Δ −0.069) |
| `kit-style-contrast --only` 5 kit muted | 19 vi phạm | **13** (6 ca dứt: app-teardown 4, woodcut 1, tech-brief 1) |
| Test đơn vị liên quan | — | `node --test` 3 tệp (`kit-css-vars`, `kit-style-roles`, `.integration`) = **15/15 pass** |

Hệ quả tài liệu: `sokinl-ai/docs/KIT-STYLE-EXCEPTIONS.md` Nhóm A đã cập nhật **3 → 2 kit** + dòng tổng
§4 (11 → 10 ngoại lệ) + §0 ghi rõ số lưu `2026-11-08T06:08Z` là bản cũ, cần chạy lại
`node tools/kit-style-pixels.mjs --all` để bản chính thức khớp 50/2/0.

### 6.3 Đề xuất (CHƯA làm — cần anh Long duyệt riêng)

`--cap-wait` đang được 13 tệp tham chiếu (`color: var(--cap-wait)`) nhưng **không kit nào khai báo**, nên
chữ "chưa đọc tới" đang thừa hưởng màu chữ cha. Nếu muốn nó có màu phụ thật thì thêm **1 dòng**
`--cap-wait: var(--mute);` ngay cạnh 2 token trên — nhưng đây là **đổi hình thức hiển thị caption**,
phải anh Long duyệt riêng, không tự làm.
