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

Số liệu gốc đang dùng: **52 kit** trong phép đo pixel → 49 PASS / 3 NO-EFFECT / 0 INVERTED;
**104 dòng** (52 kit × 2 style) trong phép đo contrast → 94 PASS / 10 NO-TEXT.

## 1. Nhóm A — NO-EFFECT cố ý (3 kit)

Đổi Style mà pixel không đổi. **Cố ý**, vì đổi màu là đổi nhận diện của chính format đó.

| kit | loại | lý do | ngày | ai quyết |
|---|---|---|---|---|
| `comic-hype-free-music-sfx-9x16` | NO-EFFECT | Palette cố định (halftone + giấy báo + mực đen) chính là nhận diện format comic-hype; đổi sang style khác là thành video khác format, không còn là comic | 2026-11-08 | anh Long (cố ý) |
| `kit-news-reel` | NO-EFFECT | 7 ảnh NASA phủ full-bleed toàn khung; muốn đổi màu phải duotone lên ảnh, mà duotone là đổi nhận diện bản tin | 2026-11-08 | anh Long (cố ý) |
| `chom-chom-vuon-quang-ngai-chi` | NO-EFFECT | Project cũ trong `kits/`, không phải kit live trong `sokinl-ai/app/kits.mjs`; giữ nguyên để đối chiếu lịch sử | 2026-11-08 | anh Long (cố ý) |

Bằng chứng: `KIT-STYLE-PIXELS.json` → `byVerdict.NO-EFFECT = 3`, đúng 3 kit trên, không có kit thứ tư.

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
| A. NO-EFFECT cố ý | 3 | Có hiệu lực, không tính là nợ | cần thiết kế lại kit, anh Long duyệt |
| B. BLIND-TEXT | 6 | Có hiệu lực, là **đo mù**, không phải đạt | dọn color-mix hoặc sửa phép đo |
| C. HM#1 còn thiếu | 2 | **Nợ thật**, đang chờ lệnh | chỉ anh Long |

Tổng: **11 ngoại lệ / 3 nhóm**. Con số "100% Style" chỉ được tuyên bố khi:
`52 kit` của phép đo pixel = 49 PASS + 3 NO-EFFECT nhóm A, **và** `--lint` về `0/52`, **và** nhóm C xong hoặc vẫn nằm trong file này kèm điều kiện gỡ.

Quy tắc: thêm ngoại lệ mới phải thêm một dòng vào đúng bảng, kèm **ngày**, **ai quyết**, **điều kiện gỡ**. Không có ngoại lệ ngầm, không có ngoại lệ `legacy` trong code cổng.
