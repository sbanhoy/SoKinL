# Audit độc lập cổng contrast sau task-1 — 2026-11-08

Người audit: `gate-audit` (task-4), không sửa `tools/kit-style-contrast.mjs`, không sửa `kits/`.
Báo cáo được audit: `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` `generatedAt 2026-11-08T10:14:56.761Z`,
`node tools/kit-style-contrast.mjs --both-styles --write`, mtime 17:14.
Baseline so sánh: `KIT-STYLE-CONTRAST.json` chụp 15:50 (generatedAt 06:35:53.346Z, 94 PASS).

## 1. KẾT LUẬN NGẮN

**REJECT (chưa được coi PASS của cổng là sự thật).**

Phần đo chữ mới làm đúng 3/4 điều kiện: giá trị không parse được → UNMEASURED, ngưỡng chữ lớn
đúng, không bỏ im lặng phần tử ẩn (đếm `skipped`). Nhưng **cách xác định NỀN có lỗ hệ thống**:
khi một tổ tiên có nền đục, cổng bỏ luôn các lớp SIBLING/overlay vẽ phía sau chữ, nên nền đo được
có thể sai hoàn toàn. Đã chứng minh bằng HTML tự dựng: cổng báo **ratio 16.67 PASS**, nền thật
`rgb(18,18,20)` → ratio thật **1.09**, tức **PASS giả**; và một ca ngược lại (1.07 FAIL trong khi
thật ~6.5). Hai kit thật (`tech-brief-wifi7`, `con-toi-noi-i-m-agree-moi`) cũng đo sai nền vì lý do này.

## 2. DIFF BASELINE CŨ → BÁO CÁO MỚI (bằng chứng "không tụt ngầm")

`node tools/kit-style-contrast-diff.mjs --strict --json tmp/contrast-diff.json` → **exit 1**
(15 PASS→không-PASS, chưa miễn trừ). Dòng đầy đủ: `diff-strict-new-2026-11-08.txt`.

| verdict | baseline | mới | Δ |
|---|---|---|---|
| PASS | 94 | 79 | −15 |
| STYLE-BROKEN | 0 | 12 | +12 |
| ALREADY-BROKEN | 0 | 3 | +3 |
| NO-TEXT | 10 | 10 | 0 |
| TOTAL | 104 | 104 | 0 |
| sample (bỏ NO-TEXT) | 94 | 94 | 0 |

Không có tụt ngầm kiểu xấu: dòng mất 0, dòng mới 0, entry thêm/mất 0, tụt mẫu số đo 0,
tụt ratio cùng verdict 0, kit blind nào PASS mà không có ratio: 0.

15 hồi quy đều là **lớp đo chữ mới phát hiện vi phạm thật**, không phải mất khả năng đo:
`capcut-premiere-hay-ai-editor-cho-2/dark`, `chom-chom-long-khanh-45k-kg/dark`,
`chom-chom-vuon-quang-ngai-chi/dark`, `comic-hype-free-music-sfx-9x16/light`, `con-toi.../light`,
`day-la-minh-nhot-1-dop/dark`, `kit-documentary/light`, `kit-english-listening/light`,
`kit-kinetic-type/dark+light`, `option-compare-editors-9x16/dark+light`, `tech-brief-wifi7-9x16/light`,
`video-ban-kho-muc-duc-loi/dark`, `xin-gioi-thieu-voi-moi-nguoi-6/dark`.

Cơ chế miễn trừ có lý do hoạt động: `--strict --exempt exemptions-2026-11-08.txt` → **exit 0**
(15 dòng, mỗi dòng có lý do). Miễn trừ thiếu reason bị từ chối (đã test).

Lớp đo chữ trong báo cáo mới (tổng hợp độc lập): 104 dòng kit, **7180 mẫu chữ, 5370 đo được,
1485 chưa đo được, 404 bỏ qua, 39 vi phạm** (22 mới do Style, 17 có từ gốc).

## 3. AUDIT 4 KIỂU PASS GIẢ

### 3.1 Giá trị không parse được → PASS? KHÔNG (đạt)

`parseColor` (dòng 209) trả `null` cho giá trị lạ; `resolveTextColor` (dòng 437-465) trả
`ok:false` = UNMEASURED. Đã thử bằng API thật: `oklch(0.7 0.1 200)`, `lab(50 40 30)`,
`hwb(120 10% 20%)`, `not-a-color`, `2rem` → tất cả UNMEASURED, không ca nào thành PASS.
`color(srgb …)` (dạng Chrome serialize `color-mix()`) parse đúng.

Lưu ý: Chrome serialize `oklch()`/`lab()` computed **giữ nguyên oklch/lab** (script `audit-bug-repro`).
Hiện 0 kit khai `color`/`-webkit-text-fill-color` trực tiếp bằng oklch/lab (đã grep + không có
unmeasured nào lý do "không đọc được màu chữ"), nên chưa thành lỗ. Nếu kit sau này khai vậy sẽ ra
UNMEASURED chứ không PASS — an toàn nhưng mất phủ.

### 3.2 Nền không xác định mà coi là trắng? PHẦN LỚN ĐẠT, NHƯNG CÓ LỖ LỚN (bug)

- Gặp gradient/ảnh trong chuỗi NỀN TỔ TIÊN ⇒ `ok:false` UNMEASURED (dòng 407-427). Đúng.
- 1664 mục unmeasured trong báo cáo có lý do "nền có gradient/ảnh", không ca nào bị coi là trắng.
- **LỖ**: `probeSurfaces` chỉ hỏi `elementsFromPoint` cho lớp SIBLING khi **không** có tổ tiên đục:
  `const chainOpaque = backgroundLayers.some(...)` (dòng 833) rồi `if (!chainOpaque && …)` (dòng 838/840).
  Khi `div#root` (paper) đục, mọi lớp sibling vẽ giữa nó và chữ bị bỏ qua. Thêm nữa `resolveBackground`
  ghép phẳng `[...ancestorLayers, ...behindLayers]` (dòng 411) nên thứ tự sơn thật (tổ tiên → sibling
  → tổ tiên khác → chữ) không được bảo toàn.
- Chứng minh 1 (HTML tự dựng, `audit-bug-repro.mjs` + `audit-bug-repro-index.html`):
  `#root` paper 250, sibling `#glow` radial-gradient tối, chữ `#1a1a1a`:
  cổng → `ratio=16.67 bg=rgb(250,250,250)` (PASS); pixel thật → `rgb(18,18,20)` ⇒ **ratio thật 1.09**.
  Ca ngược (chữ sáng trên nền tối): cổng `1.07` fail, pixel `rgb(75,75,76)` ⇒ thật ~6.5 (false FAIL).
- Chứng minh 2 (kit thật): `tech-brief-wifi7-9x16/light @ em "2,4 lần"` — cổng 1.76 với
  bg `rgb(250,250,250)`, nhưng stack có `div#glow` radial-gradient tối ngay dưới chữ; pixel tại
  t=1.25 → `rgb(112,132,126)`. Tương tự `con-toi-noi-i-m-agree-moi/light @ #wordmark` (1.47 vs
  `rgb(250,250,250)`) cũng có `#glow` dưới chữ; pixel `rgb(0,0,0)` ở frame load.
  6 kit dùng đúng cặp `#stage-bg`+`#glow`: `con-toi…`, `gemini-4-agron…`, `kit-kids-story`,
  `so-sanh-suc-manh-giua-gemini`, `tech-brief-wifi7-9x16`, `video-videoagent-kit-9x16`.
  `comic-hype…` dùng bộ layer `#u-cyan/#edge/#tone/...` (gradient) dưới chữ, cũng bị bỏ qua:
  `span.w.rv "9" @4.718` cổng bg `rgb(231,231,231)`, pixel `rgb(39,181,243)`.

### 3.3 Ngưỡng chữ lớn 24px / 18.66px+700? ĐẠT

`isLargeText` (dòng 346) đúng cho 24/23.9/18.66+700/18.66+600/18+700/20+700. 39/39 vi phạm trong
báo cáo có `fontPx>=24` đều threshold 3. Tự tính lại 39/39 ratio từ `fg`/`bg` đã ghi: **0 lệch**
(sai số ≤0.02). Không có ca threshold bị nới.

### 3.4 Phần tử có chữ bị bỏ qua im lặng? CƠ BẢN ĐẠT, có 3 hạn chế phải biết

- Ẩn/`opacity` 0/không hiển thị được đếm `skipped` (404 mẫu), không im lặng; nền không ghép được đếm
  `unmeasuredTotal` (1485). Chữ chỉ do pseudo-element (`content:"·"`, `content:"▸"`) không được đo,
  nhưng grep 52 kit chỉ thấy dấu trang trí — ảnh hưởng không đáng kể.
- Hạn chế 1 (đáng kể): **verdict PASS không bị chặn bởi độ phủ unmeasured**. 52 dòng PASS còn mẫu
  chưa đo được; nặng nhất `kit-documentary/dark` đo 20/114 (~17%), `kit-english-listening/dark` 8/48,
  `demo-farm-market-v2/dark` 52/84. Các dòng này vẫn PASS vì unmeasured không được tính là "không đạt"
  trong `classifyKit` (chỉ `textCollapsed` khi số đo tụt <80% so với baseline).
- Hạn chế 2: `selector` trong báo cáo **không duy nhất** (tag + 3 class): nhiều phần tử khác scene trùng
  selector+text (đã gặp `span.w.rv "9"`), nên `selector|text` gộp nhiều phần tử làm một khi so baseline↔styled
  và khi diff. Không tạo PASS giả nhưng làm việc đối chiếu tay phải lọc theo `at`.
- Hạn chế 3: kit không có `window.__timelines` chỉ được đo ở frame load (tech-brief: 145/145 mẫu `at=null`);
  frame load của kit này trong Chrome headless chụp ra đen, nên số đo 1-frame là rủi ro riêng.

## 4. SPOT-CHECK 6 VI PHẠM NẶNG NHẤT (tự đo, không tin số tác giả)

Tự dựng lại bản Style (bridge `applyFramejamStyleToProject`), seek đúng mốc của báo cáo, đọc
`getComputedStyle`, tự tính WCAG, và lấy nền thật bằng pixel (ẩn mọi chữ rồi chụp điểm giữa).
Chi tiết: `spotcheck-6-cases.json`, ảnh `tmp/audit-spotcheck/*.png`.

| # | kit/style · selector | cổng | tôi đo | nền cổng | nền pixel |
|---|---|---|---|---|---|
| 1 | chom-chom-vuon-quang-ngai-chi/dark · `div.no.rv` | 1.29 | **1.29** | rgb(255,210,63) | rgb(255,210,63) ✔ |
| 2 | comic-hype…/light · `span.w.rv` | 1.17 | **1.17** | rgb(231,231,231) | rgb(39,181,243) ✘ |
| 3 | kit-english-listening/light · `div.vi` | 1.04 | **1.04** | rgb(236,236,236) | rgb(236,236,236) ✔ |
| 4 | tech-brief-wifi7-9x16/light · `em` | 1.76 | **1.76** | rgb(250,250,250) | rgb(112,132,126) ✘ (bug 3.2) |
| 5 | con-toi-noi-i-m-agree-moi/light · `#wordmark` | 1.47 | **1.47** | rgb(250,250,250) | rgb(0,0,0) ✘ (bug 3.2) |
| 6 | kit-kinetic-type/dark · `div.kt-ghost` | 1.31 | **1.31** | rgb(10,10,11) | rgb(19,28,36) ~ |

Số học của cổng đúng (tôi tính lại ra đúng từng ca), nhưng **nền của ca 2/4/5 sai** vì bug 3.2.
Cả 6 đều là vi phạm thật (ratio <3), không ca nào là "chữ ghost/stroke/opacity" bị bắt oan:
`div.kt-ghost` là chữ 12% trắng trên nền tối (đúng), `span.w.rv` là chữ vàng trên backdrop xanh,
`div.no.rv` là chip vàng + chữ trắng (đúng). Không có ca nào PASS giả từ 6 vi phạm này.

## 5. 6 KIT TỪNG BLIND-TEXT

| kit | style | verdict mới | mẫu đo được | vi phạm | worst |
|---|---|---|---|---|---|
| chom-chom-vuon-quang-ngai-chi | dark | STYLE-BROKEN | 18/32 | 3 | 1.29 |
| chom-chom-vuon-quang-ngai-chi | light | PASS | 18/32 | 0 | — |
| day-la-minh-nhot-1-dop | dark | STYLE-BROKEN | 39/43 | 1 | 1.29 |
| day-la-minh-nhot-1-dop | light | PASS | 39/43 | 0 | — |
| gemini-4-agron-vs-claude-fable | dark/light | PASS | 92/92 | 0 | — |
| nha-toi-ban-mat-ong-rung | dark/light | PASS | 45/56 | 0 | — |
| so-sanh-suc-manh-giua-gemini | dark/light | PASS | 51/51 | 0 | — |
| gioi-thieu-toi-la-kien-truc | dark/light | NO-TEXT | 0/0 | 0 | — |

Xác nhận: 5 kit từng BLIND nay ĐO THẬT (entries `color-mix()` trước đây hyperframes bỏ qua).
`--lint` mới: 5/52 kit còn khai báo blind, **tất cả đã được đo** (`lint-after.txt`).
`gioi-thieu-toi-la-kien-truc` NO-TEXT là đúng: `index.html` có **0 text node** (template chưa nạp data).
Không kit nào PASS mà thiếu ratio trong danh sách blind (`blindStill=0`).
Ca 1 spot-check chính là kit từng blind → ratio 1.29 khớp cả pixel, chứng minh "đo thật" không phải khai khống.

## 6. VIỆC CẦN SỬA TRƯỚC KHI DÙNG PASS LÀM CỔNG

1. `resolveBackground` (dòng 407-427) + `probeSurfaces` (dòng 833-871): bỏ short-circuit theo
   `chainOpaque`; luôn lấy stack `elementsFromPoint` phía sau chữ và ghép THEO THỨ TỰ SƠN
   (tổ tiên gần ↔ sibling đúng vị trí). Cách rẻ và an toàn hơn: nếu tồn tại sibling/overlay có
   `background-image` hoặc nền alpha>0 nằm GIỮA tổ tiên đục và chữ, trả UNMEASURED thay vì ghép.
   Thêm cảnh báo khi có lớp vẽ TRÊN chữ (overlay/vignette) phủ vùng chữ.
2. Chặn PASS khi độ phủ thấp: nếu `unmeasuredTotal / samples > ngưỡng` (đề xuất 20%) → verdict
   `UNMEASURED` (hoặc nhãn `PASS-PARTIAL`) thay vì PASS. Hiện 52/94 dòng PASS còn mẫu chưa đo được.
3. `selector` nên kèm chỉ số/thứ tự hoặc `at` để phân biệt phần tử trùng selector (đang gộp
   nhiều phần tử khác scene vào một khoá `selector|text`).
4. (Nhỏ) đo pseudo-element chữ (`::before/::after` có `content` chữ) hoặc ghi rõ là ngoài phạm vi.

Giữ nguyên những gì đã tốt: parse/composite WCAG, ngưỡng 4.5/3.0 + 24/18.66+700, quy tắc
`ok:false` cho gradient/ảnh/clip-text/chữ trong suốt, đếm `skipped`, attribution
introduced/preexisting theo `selector|text`, và cơ chế báo cáo `textUnmeasured/textViolations`.

## 7. CÁCH TÁI LẬP (đã chạy thật trong audit này)

```bash
node tools/kit-style-contrast-diff.mjs --strict                    # exit 1, 15 hồi quy
node tools/kit-style-contrast-diff.mjs --strict \
  --exempt sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/exemptions-2026-11-08.txt   # exit 0
node --test tools/kit-style-contrast-diff.test.mjs                 # 16/16 pass
node tools/kit-style-contrast.mjs --lint                           # 5/52 blind, đều đã đo
MAPVIDEO_CHROME_NO_SANDBOX=1 node sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/audit-bug-repro.mjs
node sokinl-ai/docs/evidence/contrast-baseline-2026-11-08/audit-code-checks.mjs
```
