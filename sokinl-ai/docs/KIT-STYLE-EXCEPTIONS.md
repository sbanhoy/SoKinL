# KIT-STYLE-EXCEPTIONS — ngoại lệ chính thức của cổng Style

Chốt ngày 2026-11-08. File này là **nguồn duy nhất** định nghĩa "100%" của cổng Style:
kit nào đạt thật, kit nào là ngoại lệ cố ý, kit nào còn nợ và đang chờ lệnh.
Luật nền: `AGENTS.md` §14.1 — cổng **không được có ngoại lệ ngầm**; ngoại lệ phải nằm trong file này.

## 0. Cổng và báo cáo liên quan

| Cổng | Lệnh | Báo cáo | Sinh lúc |
|---|---|---|---|
| Đổi Style có đổi pixel | `node tools/kit-style-pixels.mjs` | `docs/KIT-STYLE-PIXELS.json` | 2026-11-08T02:43Z |
| Contrast WCAG + đo mù | `node tools/kit-style-contrast.mjs --both-styles` | `docs/KIT-STYLE-CONTRAST.json` | 2026-11-08T01:42Z |
| Danh sách màu chữ không đo được | `node tools/kit-style-contrast.mjs --lint` | in ra stdout (nhóm BLIND-TEXT) | chạy lại 2026-11-08 |

Số liệu gốc đang dùng: **52 kit** trong phép đo pixel → 49 PASS / 3 NO-EFFECT / 0 INVERTED (bản lưu
`2026-11-08T06:08Z`; **đo lại 2026-11-09 = 50 PASS / 2 NO-EFFECT / 0 INVERTED** — xem nhóm A bên dưới);
**104 dòng** (52 kit × 2 style) trong phép đo contrast → 94 PASS / 10 NO-TEXT.

## 1. Nhóm A — NO-EFFECT cố ý (2 kit)

Đổi Style mà pixel không đổi. **Cố ý**, vì đổi màu là đổi nhận diện của chính format đó.

| kit | loại | lý do | ngày | ai quyết |
|---|---|---|---|---|
| `kit-news-reel` | NO-EFFECT | 7 ảnh NASA phủ full-bleed toàn khung; muốn đổi màu phải duotone lên ảnh, mà duotone là đổi nhận diện bản tin | 2026-11-08 | anh Long (cố ý) |
| `chom-chom-vuon-quang-ngai-chi` | NO-EFFECT | Project cũ trong `kits/`, không phải kit live trong `sokinl-ai/app/kits.mjs`; giữ nguyên để đối chiếu lịch sử | 2026-11-08 | anh Long (cố ý) |

Bằng chứng: lần đo lại **toàn bộ 52 kit ngày 2026-11-09** (cùng cổng `tools/kit-style-pixels.mjs`) →
`byVerdict.NO-EFFECT = 2`, đúng 2 kit trên, không có kit thứ ba; số lưu ở
`docs/evidence/style-mute-2026-11-08/KIT-STYLE-PIXELS-after-mute.json`.
Lưu ý: `docs/KIT-STYLE-PIXELS.json` **đang lưu** vẫn là bản `2026-11-08T06:08Z` (49 PASS / 3 NO-EFFECT) — cần
chạy lại `node tools/kit-style-pixels.mjs --all` để bản chính thức khớp số mới (ngoài quyền ghi của task-15).

**Cập nhật 2026-11-09 (task-14):** `comic-hype-free-music-sfx-9x16` đã RỜI nhóm này — không còn là
NO-EFFECT mà chuyển sang **PASS** (Δ −0.069), sau khi tầng Style tái sinh token chữ phụ `--mute/--muted`
(`sokinl-ai/app/tools/kit-style-inject.mjs`, `color-mix(in srgb, var(--ink) 85%, var(--paper))`) nên
chữ phụ của kit đi theo Style. Bằng chứng: `docs/evidence/style-mute-2026-11-08/KIT-STYLE-PIXELS-after-mute.json`
(tổng 52 kit = PASS 50 · NO-EFFECT 2 · INVERTED 0). Palette nhận diện comic-hype vẫn cố định như cũ —
chỉ lớp chữ phụ nay đổi theo Style.

**Điều kiện để gỡ ngoại lệ**
- Kit phải được thiết kế lại để có **ít nhất một lớp màu trung tính** (nền `--paper`, chữ `--ink`) tách khỏi lớp nhận diện, và chứng minh bằng `kit-style-pixels.mjs` ra `PASS` hoặc `PASS-SWAPPED`.
- Với `kit-news-reel`: thêm pipeline duotone nhận `--accent` làm màu tint, đo lại bằng pixel gate.
- Với `chom-chom-vuon-quang-ngai-chi`: hoặc nâng thành kit live (đăng ký trong `kits.mjs` + có playbook/style), hoặc chuyển khỏi `kits/` sang kho lưu trữ. Chưa làm cả hai thì ngoại lệ còn hiệu lực.

## 2. Nhóm B — BLIND-TEXT (6 kit)

Màu chữ khai bằng `color-mix()` / `color()` / `lab()` / `oklch()` / `hwb()`. Chrome serialize các hàm này thành dạng hyperframes bỏ qua, nên **phần tử đó không được đo** — cổng không thể kết luận đạt hay hỏng. Đây là **đo mù**, không phải "đã đạt".

| kit | loại | lý do | ngày | ai quyết |
|---|---|---|---|---|
| `chom-chom-vuon-quang-ngai-chi` | BLIND-TEXT | `styles/fresh.css:17` → `color: color-mix(in srgb, var(--paper) 12%, var(--ink))` cho `.jl-top, .jl-bottom`. Project cũ ngoài kit live | 2026-11-08 | anh Long |
| `day-la-minh-nhot-1-dop` | BLIND-TEXT | Cùng khai báo `styles/fresh.css:17` (`.jl-top, .jl-bottom`). Project cũ ngoài kit live | 2026-11-08 | anh Long |
| `gemini-4-agron-vs-claude-fable` | BLIND-TEXT | `styles/grid-whiteboard.css:39` → `color: color-mix(in srgb, var(--tone) 62%, #000)` cho `.tb-chip`. Project cũ ngoài kit live | 2026-11-08 | anh Long |
| `gioi-thieu-toi-la-kien-truc` | BLIND-TEXT | `styles.css:73` → `color: var(--mute, color-mix(...))` cho `[data-style="swiss-grid"] .spec-label`. Project cũ ngoài kit live | 2026-11-08 | anh Long |
| `nha-toi-ban-mat-ong-rung` | BLIND-TEXT | `styles/kraft.css:109` → `color: color-mix(in srgb, var(--paper) 32%, white)` cho `.hook-line`. Project cũ ngoài kit live | 2026-11-08 | anh Long |
| `so-sanh-suc-manh-giua-gemini` | BLIND-TEXT | `styles/grid-whiteboard.css:39` → `color: color-mix(in srgb, var(--tone) 62%, #000)` cho `.tb-chip`. Project cũ ngoài kit live. (Tên thư mục thật là `so-sanh-suc-manh-giua-gemini`) | 2026-11-08 | anh Long |

Bằng chứng: `node tools/kit-style-contrast.mjs --lint` in `6/52 kit có khai báo màu chữ không đo được`, đúng 6 kit và 6 dòng file:line ở trên.

**Điều kiện để gỡ ngoại lệ**
- Thay mọi khai báo `color-mix()/color()/lab()/oklch()/hwb()` ở thuộc tính `color` bằng token serialize được: `rgb(var(--ink-rgb))`, `var(--ink)`, hoặc hex trực tiếp.
- Hoặc đổi phép đo: lấy `getComputedStyle(el).color` (đã resolve) thay vì đọc style attribute. Làm cách này thì không cần sửa 6 kit, nhưng phải sửa `tools/kit-style-contrast.mjs` và ghi lại vào `KIT-STYLE-CONTRAST.md`.
- Nghiệm thu: `--lint` trả `0/52 kit` và `--both-styles` không còn dòng nào ở nhóm `NO-TEXT` vì lý do color-mix.

## 3. Nhóm C — HM#1 còn thiếu 2 kit (`property`, `review`)

Hai kit này chưa đọc lớp token Style (`--paper` / `--ink` / `--accent`) như 41 kit còn lại.

| kit | loại | lý do | ngày | ai quyết |
|---|---|---|---|---|
| `property` (`~/.claude/skills/agentvid-property-9x16`) | HM#1 thiếu | Template JSON-driven (`template/project.json` + ảnh), **không có** tệp theme/token; renderer `tools/map-video` không đọc theme nên đổi Style không đổi màu | 2026-11-08 | chờ anh Long cho lệnh |
| `review` (`~/.claude/skills/agentvid-house-review-9x16`) | HM#1 thiếu | Template JSON-driven (`template/project.json`, `map.json`, `map-spokes.json`, `sokinl-kit.json` = `{"kit":"review"}`), **không có** tệp theme/token; renderer `tools/house-review/build.mjs` không có tham chiếu `theme` | 2026-11-08 | chờ anh Long cho lệnh |

Cả hai nằm trong **tầng đóng băng** `~/.claude/skills/**`, theo `AGENTS.md` §9 thì không được sửa khi chưa có lệnh của anh Long.

**Ghi chú kiểm chứng (khác với mô tả ban đầu của task)**
Task ghi "có `data/theme.json` nhưng renderer chưa đọc". Kiểm tra thực tế ngày 2026-11-08: **không có** `theme.json` trong hai thư mục đó; chúng chỉ có `template/` và `assets/`. Vì vậy nợ thật lớn hơn một bước: phải **tạo** lớp token trước rồi mới nối renderer.

**Điều kiện để gỡ ngoại lệ**
1. Anh Long cho lệnh động vào tầng đóng băng `~/.claude/skills/agentvid-property-9x16` và `agentvid-house-review-9x16`.
2. Thêm `theme.json` (hoặc `data/theme.json`) khai `paper` / `ink` / `accent` + bản `*-rgb` cho từng kit.
3. Sửa `tools/map-video` và `tools/house-review/build.mjs` đọc token đó thay vì màu cứng; giữ mặc định cũ khi thiếu theme để không vỡ video đã giao.
4. Chạy lại HM#1 và cập nhật `docs/KIT-CSS-VARS-REPORT.json` (bản 07/11 bị audit ghi là rác: `root` trỏ sai, `tokens.values is not a function`).
5. Nghiệm thu: đổi Style trên 2 kit này làm pixel đổi, đo bằng `kit-style-pixels.mjs`.

## 4. Tổng hợp và quy tắc cập nhật

| Nhóm | Số kit | Trạng thái | Ai gỡ được |
|---|---|---|---|
| A. NO-EFFECT cố ý | 2 | Có hiệu lực, không tính là nợ (3 → 2 ngày 2026-11-09: comic-hype chuyển PASS) | cần thiết kế lại kit, anh Long duyệt |
| B. BLIND-TEXT | 6 | Có hiệu lực, là **đo mù**, không phải đạt | dọn color-mix hoặc sửa phép đo |
| C. HM#1 còn thiếu | 2 | **Nợ thật**, đang chờ lệnh | chỉ anh Long |

Tổng: **10 ngoại lệ / 3 nhóm** (11 → 10 ngày 2026-11-09: comic-hype rời nhóm A). Con số "100% Style" chỉ được tuyên bố khi:
`52 kit` của phép đo pixel = **50 PASS + 2 NO-EFFECT nhóm A** (đo lại 2026-11-09, trước là 49 + 3), **và** `--lint` về `0/52`, **và** nhóm C xong hoặc vẫn nằm trong file này kèm điều kiện gỡ.

Quy tắc: thêm ngoại lệ mới phải thêm một dòng vào đúng bảng, kèm **ngày**, **ai quyết**, **điều kiện gỡ**. Không có ngoại lệ ngầm, không có ngoại lệ `legacy` trong code cổng.

## 5. Nhóm D — chữ trang trí cố ý (2 kit, 6 ca) · thêm 2026-11-08 (task-10)

Chữ **cố ý** để mờ/ghost, không mang nội dung cần đọc. Đây là ngoại lệ của **cổng contrast**
(`kit-style-contrast.mjs`), không phải ngoại lệ của cổng pixel.

| kit | selector | chữ | ratio đo được (Style tối / Style sáng) | lý do | ngày | ai quyết |
|---|---|---|---|---|---|---|
| `explainer-ai-music-license-9x16` | `div.ba-arrow` | `→` | 1.00 / 1.00 (nền cùng màu mũi tên, paint-stack) | Mũi tên chỉ hướng giữa 2 khối "trước/sau" — trang trí, không mang nội dung đọc; bản thân nó được vẽ trùng màu nền có chủ ý | 2026-11-08 | anh Long |
| `kit-kinetic-type` | `div.kt-ghost` | `MUA RẺ` | 1.20 / 1.00 (pixel-plate) | Chữ ghost cỡ lớn nằm sau tiêu đề chính như lớp texture động học; nội dung đọc nằm ở `.kt-line` phía trên | 2026-11-08 | anh Long |
| `kit-kinetic-type` | `div.kt-quote-mark` | `“` | 1.12 / 1.03 (pixel-plate) | Dấu ngoặc kép trang trí (một ký tự) mở đầu câu trích; không mang nội dung | 2026-11-08 | anh Long |

Bằng chứng: `docs/evidence/contrast-baseline-2026-11-08/gatefix/triage.json` → `byKind.decor = 6`, đúng 6 ca
(3 selector × 2 Style) của 2 kit trên, không có ca `decor` thứ tư.

**Điều kiện để gỡ ngoại lệ**
- Kit đổi thiết kế (bỏ lớp ghost/arrow/quote-mark), hoặc phần tử đó bắt đầu mang nội dung cần đọc (đổi
  thành nhãn, chú thích, CTA…).
- Hoặc cổng có luật riêng cho "trang trí" (ví dụ khai báo `data-decor` trên phần tử và cổng bỏ qua), khi
  đó phải ghi luật vào `docs/KIT-STYLE-CONTRAST.md` thay vì danh sách tay.
- Nghiệm thu: chạy `node tools/kit-style-contrast.mjs --both-styles` và `byKind.decor` còn 0 ca.

## 6. Nhóm E — "đo chưa chắc", KHÔNG phải ngoại lệ (1 ca) · thêm 2026-11-08 (task-10)

Ca dưới đây **không đạt vì cổng không đo được**, không phải vì tương phản kém. Ghi ở đây để người đọc
báo cáo không hiểu nhầm là nợ chưa xử lý.

| kit | selector | trạng thái cổng | số đo thật (đo lại 2026-11-08) | cách đo | ngày | ai quyết |
|---|---|---|---|---|---|---|
| `kit-travel-spot` | `div.scene-credit` | `chưa đo được: có lớp gradient phía trên chữ` | **18.32:1** (chữ `rgba(10,10,10,.94)` trên nền `rgb(246,246,246)`) | chụp pixel-plate đúng hộp chữ sau khi ẩn toàn bộ chữ (`tmp/caption-fix/plate2.mjs`), nền gồm cả lớp phủ `#travel-atmosphere` | 2026-11-08 | anh Long (ghi nhận) |

Nguyên nhân cổng không đo được: `#travel-atmosphere` (`z-index: 20`, `mix-blend-mode: screen`) nằm **trên**
khối credit, nên đường ghép nền `elementsFromPoint` gặp gradient và trả `UNMEASURED` (không đoán).

**Điều kiện để đóng mục này**
- Cổng đo được nền có gradient/blend phía trên chữ (đường pixel-plate đã sửa bug key — xem
  `docs/evidence/caption-fix-2026-11-08/REPORT-CAPTION-FIX.md` §6.4), hoặc
- Đưa khối credit ra ngoài lớp `#travel-atmosphere` (nằm trong `#travel-stage` với `z-index` thấp hơn),
  khi đó đường computed đo được và ca này tự khỏi.
- Nghiệm thu: `--only kit-travel-spot --both-styles` không còn dòng `div.scene-credit` ở nhóm "chưa đo được".

## 7. Tổng hợp bổ sung 2026-11-08 (task-10)

| Nhóm | Số ca / số kit | Trạng thái | Ai gỡ được |
|---|---|---|---|
| D. Chữ trang trí cố ý (mục 5) | 6 ca / 2 kit | Có hiệu lực, không tính là nợ | thiết kế lại kit, anh Long duyệt |
| E. Đo chưa chắc — `kit-travel-spot div.scene-credit` (mục 6) | 1 ca / 1 kit | **Không phải ngoại lệ**, không phải nợ tương phản | cổng đo được lớp blend, hoặc đổi z-index khối credit |

Ghi chú: bảng tổng hợp ở §4 ("11 ngoại lệ / 3 nhóm") lập trước hai nhóm này; mục này ghi phần bổ sung
theo đúng luật "thêm mục, không sửa mục cũ" ở §4. Muốn gộp con số vào §4 thì sửa 1 dòng tổng — cần anh
Long hoặc Lead duyệt.
