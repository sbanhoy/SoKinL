# KIT-STYLE-PIXEL-PROOF: Style FrameJam đổi màu thật, đo bằng pixel

- Ngày chạy: 2026-11-07 · **đo lại toàn bộ 2026-11-08 13:08 (750 giây, 52 kit, `--all --style midnight-launch`)** · Style áp: `midnight-launch` (Style tối) · Máy: Mac mini, hyperframes cache sẵn
- Dữ liệu gốc: [`KIT-STYLE-PIXELS.json`](KIT-STYLE-PIXELS.json) (bản đo lại `2026-11-08T06:08:34Z`) · Log lần đo lại: `/tmp/qc-pixels.log`
- Cách đo: chụp frame thật ở 3 mốc (3s, 20s, 85% thời lượng), gọi đúng `applyFramejamStyleToProject()` như Studio, chụp lại 3 mốc, đo độ sáng trung bình (mean luminance) bằng ImageMagick.
- Luật kết luận: `delta = mean(sau) - mean(trước)`. Style tối thì `delta <= -0.20` và đa số mốc cùng giảm ≥ 0.10 → `PASS`; `delta >= +0.15` → `INVERTED`; còn lại → `NO-EFFECT`. Có thêm một nhánh `PASS` cho kit vốn đã tối sẵn ở cực của Style: pixel giữ nguyên phía cực đó, không lật, thì tính là đúng. Nhánh này áp cho 6 kit quy ước ngược ở mục 4.

## 1. Tổng kết 52 kit

| Kết luận đo | Số kit | Nghĩa |
|---|---|---|
| PASS | 49 | Pixel đi đúng hướng, hoặc kit vốn đã tối sẵn và Style tối chạm đúng cực |
| PASS-SWAPPED | 0 | Không còn ca nào phải cứu ở bước hoán đổi của cổng pixel, vì bridge đã tự hoán đổi trước khi đo |
| NO-EFFECT | 3 | Pixel gần như không đổi, xem mục 3 để biết lý do từng kit |
| INVERTED | 0 | Không còn kit nào lật màu |
| **Tổng** | **52** | 49 `SUPPORTED` + 3 `UNSUPPORTED` có lý do |

Hai con số cần nói rõ để không hiểu sai. Con số **41** là số kit trong `TYPES` của Studio, còn thư mục `kits/` hiện có **52** kit có `index.html` hoặc `hyperframes.json`, nên cổng pixel quét đủ 52. Còn **`PASS-SWAPPED` = 0 không có nghĩa "không kit nào quy ước ngược"**: bridge `applyFramejamStyleToProject()` đã hoán đổi palette ngay khi áp, trước cả lúc cổng chụp frame "sau", nên 6 kit quy ước ngược được ghi `PASS` kèm `bridgeSwapped: true` trong JSON (`kit-english-listening`, `kit-hiring`, `kit-learning-path`, `kit-myth-busting`, `kit-product-launch`, `kit-travel-spot`).

## 2. Ảnh trước | sau

`kit-myth-busting`: 0.113 → 0.104 (Δ -0.010). Trước khi sửa, kit này lật sang 0.918 khi áp Style tối. Nay nền vẫn tối, chữ trắng đọc được.

![myth-busting trước và sau](kit-style-before-after-kit-myth-busting.jpg)

`kit-product-launch`: 0.094 → 0.105 (Δ +0.010). Cùng nhóm quy ước ngược, trước khi sửa cũng lật sang 0.90. Nay vẫn tối.

![product-launch trước và sau](kit-style-before-after-kit-product-launch.jpg)

`kit-woodcut-film`: 0.544 → 0.096 (Δ -0.449). Đây là ca đối chứng: trước khi sửa đã PASS, nay vẫn PASS, và vẫn đổi mạnh nhất trong ba ảnh ở đây.

![woodcut-film trước và sau](kit-style-before-after-kit-woodcut-film.jpg)

## 3. 3 kit NO-EFFECT, lý do từng kit

Δ nhỏ ở đây không cùng một nguyên nhân. Đã đối chiếu CSS/scene của từng kit. Số dưới đây là lần đo lại toàn bộ **2026-11-08 13:08**, khớp `KIT-STYLE-PIXELS.json`:

| Kit | Độ sáng 3 mốc (trước → sau) | Δ | Lý do |
|---|---|---|---|
| `kit-news-reel` | 0.606/0.282/0.605 → y hệt | 0.000 | `renderer-khong-doc-palette`: `news-reel.css` không khai `--paper`/`--ink` (0 khai báo, chỉ 1 chỗ dùng `var(--paper)`). File style có được link nhưng không có biến gốc để đọc |
| `chom-chom-vuon-quang-ngai-chi` | 0.747/0.398/0.393 → 0.263/0.426/0.421 | -0.143 | `scene-media-phu-toan-khung`: `<video id="clip">` + `farm.css` `object-fit: cover` phủ toàn khung, CSS chỉ đổi khung chữ. Mốc 1 đổi -0.484 là nội dung cảnh trôi, không phải palette |
| `comic-hype-free-music-sfx-9x16` | 0.478/0.640/0.240 → 0.353/0.458/0.313 | -0.078 | `scene-media-phu-toan-khung`: `theme.css` khai `--paper`/`--ink` 1 lần nhưng nền phần lớn là lớp ảnh texture (`grain.png`, `distress.png`, `graffiti-tags.png`) và cảnh đổi nội dung, nên không tách được đóng góp của palette |

**Bốn kit từng NO-EFFECT ngày 07/11 nay đã PASS** (ghi lại để đối chiếu, không còn là nợ):

| Kit | Đo lại 08/11 | Lý do cũ ghi ngày 07/11 |
|---|---|---|
| `kit-website-build-reel` | 0.620 → 0.127 (Δ -0.493) | `palette-khai-o-container` |
| `test6-product-promo-9x16` | 0.496 → 0.147 (Δ -0.349) | `renderer-khong-doc-palette` |
| `nha-toi-ban-mat-ong-rung` | 0.526 → 0.258 (Δ -0.268) | `scene-media-phu-toan-khung` |
| `kit-mascot-3d` | 0.621 → 0.091 (Δ -0.530) | `scene-media-phu-toan-khung` |

`verdict` trong JSON vẫn là số đo thô `NO-EFFECT` cho 3 kit đầu, không trộn với kết luận. Hai khoá `classification`/`unsupportedReason` **không có** trong JSON sau lần chạy `--all` ngày 08/11 vì `mergeReport()` ghi đè (xem §8); bảng ở mục này là nguồn lâu bền để gắn lại.

## 4. Sáu kit quy ước ngược, số liệu hiện tại

Δ nhỏ ở nhóm này rất dễ bị đọc thành "không đổi". Không phải vậy: các kit này vốn đã tối sẵn, cái đã sửa là chúng **không còn bị hoán đổi vai màu sang nền sáng** khi áp Style tối.

| Kit | Trước khi sửa | Hiện tại | Ghi chú |
|---|---|---|---|
| `kit-hiring` | 0.121 → 0.90 | 0.121 → 0.109 | Vốn tối sẵn; lỗi cũ là bị lật sáng |
| `kit-learning-path` | 0.118 → 0.90 | 0.118 → 0.106 | Vốn tối sẵn; lỗi cũ là bị lật sáng |
| `kit-myth-busting` | 0.112 → 0.918 | 0.112 → 0.104 | Vốn tối sẵn; lỗi cũ là bị lật sáng |
| `kit-product-launch` | 0.096 → 0.90 | 0.096 → 0.106 | Vốn tối sẵn; lỗi cũ là bị lật sáng |
| `kit-english-listening` | chưa có số đo lật cũ | 0.114 → 0.094 | Kit quy ước ngược, bridge hoán đổi palette (`bridgeSwapped: true`) |
| `kit-travel-spot` | chưa có số đo lật cũ | 0.236 → 0.232 | Kit quy ước ngược, bridge hoán đổi palette (`bridgeSwapped: true`) |

Bốn kit đầu có số đo trước/sau của lần hỏng cũ. Hai kit cuối mới chỉ được xác định là quy ước ngược bằng CSS, chưa có lần đo lật cũ trong tài liệu này, nên ghi đúng như vậy thay vì điền số.

Hai ca đổi mạnh để đối chiếu: `kit-woodcut-film` 0.648 → 0.154 (Δ -0.387) và `kit-animated-lecture` 0.892 → 0.294 (Δ -0.593).

## 5. Ca từng hỏng: dải caption woodcut — ĐÃ SỬA (2026-11-07)

**Trước:** `kit-woodcut-film` qua cổng pixel nhưng dải caption đáy mất tương phản. Dòng "Không phải một lời dạy." có nền giấy sáng còn chữ thành màu kem, gần như không đọc được. Đo được: `span.cw` ratio **1.03** (`fg rgb(240,236,229)` trên `bg rgb(240,240,241)`). Cổng pixel vẫn kết luận `PASS` vì nó chỉ đo độ sáng trung bình của frame.

![dải chữ đáy woodcut trước khi sửa](kit-woodcut-film-footer-contrast.jpg)

**Nguyên nhân:** `woodcut.css` khai 5 token phụ bằng rgba **literal** của palette gốc. Style đổi `--paper`/`--ink` thì 2 token gốc đi theo, còn 5 token literal đứng yên.

**Đã sửa:** tông phụ suy từ bộ ba `--ink-rgb`/`--paper-rgb` của Style, hatch đổi sang mask tô `var(--wc-ink)`, vignette dùng token. Sau khi sửa: `span.cw` ratio **3.39** (Style tối) và **4.79** (Style sáng), 0 lỗi ở cả hai.

![dải chữ đáy woodcut sau khi sửa](kit-woodcut-film-footer-contrast-fixed.jpg)

**Bài học đo lường (quan trọng hơn cả bản sửa):** bản sửa đầu tiên dùng `color-mix()` và cổng tương phản báo `PASS` với worst ratio **17.69**. Con số đó là giả: Chrome serialize `color-mix()` thành `color(srgb …)`, và `hyperframes validate` bỏ qua màu không phải `rgb()/rgba()`, nên chính các phần tử hỏng biến khỏi danh sách đo (entries 36 → 8). Cổng tương phản nay có verdict `UNMEASURED` để tự bắt đúng ca này: số phần tử đo được tụt quá 20% sau khi áp Style thì kết luận là đo bị mù, không phải đạt.

**Cổng tương phản:** [`KIT-STYLE-CONTRAST.md`](KIT-STYLE-CONTRAST.md) + `node tools/kit-style-contrast.mjs`. Hai cổng đo hai thứ khác nhau và phải chạy cả hai: pixel đo độ sáng, contrast đo chữ trên nền.

## 6. Lệnh tái lập

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
# quét toàn bộ, chạy nền, ~30 phút vì kit woodcut 1,4GB (đỉnh đĩa ~1,5GB)
nohup node tools/kit-style-pixels.mjs --all --style midnight-launch > /tmp/kits-pixels.log 2>&1 &
tail -45 /tmp/kits-pixels.log
node tools/kit-style-pixels.mjs --report          # in lại JSON đã ghi
# một kit, giữ frame để soi bằng mắt
node tools/kit-style-pixels.mjs --kit kit-woodcut-film --style midnight-launch --keep
```

`--keep` in ra đường dẫn thư mục tạm chứa `snapshots-before/` và `snapshots-after/`. Ảnh trong tài liệu này dựng từ cặp `frame-00-at-3s.png` của hai thư mục đó, ghép bằng `magick +append`.

## 7. Verify kèm theo

| Lệnh | Kết quả |
|---|---|
| `cd sokinl-ai && node app/tools/kit-css-vars.mjs --report --path ../kits` | `DRY-RUN: 0/298 file cần đổi · 0 mã hex · 0 rgba · 0 token phụ · 0 màu blend · 0 nền trắng→surface · 0 alias kit` |
| `curl -s -m 5 http://127.0.0.1:4317/api/health` | `{"ok":true,"version":"1.0.0","workspace":".../Content Creater"}` |
| `node --test sokinl-ai/app/tools/kit-style-roles*.test.mjs tools/kit-style-pixels.test.mjs` | 15 test, 15 pass, 0 fail |
| `node --check` trên `framejam-bridge.mjs`, `kit-style-inject.mjs`, `tools/kit-style-pixels.mjs` | cả 3 tệp OK |

## 8. Rủi ro còn lại

- **Hai nguồn nhận diện vai trò lệch nhau.** `roles` của cổng pixel và `styleRoles` của bridge không luôn giống nhau: `kit-hiring`, `kit-learning-path`, `kit-travel-spot` có `roles.inverted: false` nhưng `styleRoles.inverted: true, swapped: true`. Trọng tài cuối là pixel, không phải heuristic, nhưng ai sửa luật đếm về sau phải biết chỗ này.
- **JSON bị ghi đè khi chạy lại cổng.** `mergeReport()` dựng lại toàn bộ object báo cáo, nên chạy lại `--all` (hoặc `--kit`) sẽ làm mất trường `classification`/`unsupportedReason` và block `classification` cấp cao nhất. Việc này đã xảy ra một lần trong chính phiên làm việc này và được gắn lại bằng tay; script gắn lại nằm ở `/tmp/kit-style-classify.mjs` (file tạm, mất sau khi reboot), còn bảng ở mục 3 là nguồn lâu bền để gắn lại.
- **Style sáng chưa quét.** Toàn bộ số liệu trên là Style tối `midnight-launch`. Nhánh Style sáng mới có luật đối xứng trong hàm quyết định, chưa có lần chạy toàn bộ nào.
- **Ảnh so sánh chỉ ở mốc 3s.** Ba ảnh trong mục 2 là một mốc đại diện, không phải toàn bộ timeline; số liệu ba mốc nằm trong JSON.

## 9. Cổng tương phản chữ/nền — giới hạn đo đã biết (2026-11-07, commit 8452c30)

Cổng `tools/kit-style-contrast.mjs` quét 52 kit × 2 Style, đo bằng `hyperframes validate --json`.
Sau mạch này: **94 PASS / 0 STYLE-BROKEN / 0 ALREADY-BROKEN / 0 UNMEASURED / 10 NO-TEXT** (mẫu số 94).
Đo lại toàn bộ **2026-11-08 13:35** bằng `--both-styles --surface-report` (2 346 giây, 104 dòng): khớp nguyên 94 PASS / 0 lỗi / 10 NO-TEXT, thêm **0 VANISHED** và **0 SURFACE-STUCK** (`probed 104`, `probeErrors 0`).

- **NO-TEXT khác NO-DATA.** 5 kit (con-noi-i-very-like, explainer-ai-music-license-9x16,
  gioi-thieu-toi-la-kien-truc, hay-giai-thich-du-an-doanh, moi-ve-5-mau-ao-he) không dựng chữ bằng
  DOM/CSS nên **không có gì để đo**. Chúng ra khỏi mẫu số đạt/không đạt; `--include-legacy` để tính vào.
  Đừng gộp lại: gộp thì 5 kit bị tính là "nợ tương phản" trong khi lỗi nằm ở kỳ vọng, không ở kit.
- **Đo mù im lặng là lỗi thật, không phải giả thuyết.** `.cta` của `demo-farm-market-v2-chanh-mat-ong`
  dùng `var(--surface)`; Style inject `--surface: color-mix(...)` → Chrome serialize `color(srgb …)` →
  `hyperframes validate` bỏ phần tử đó (`if (!fg) continue`). Số phần tử đo được tụt 25 → 24 (**4%**),
  dưới ngưỡng UNMEASURED 20%, nên cổng báo PASS trong khi tương phản thật ~2.1 (dưới 3.0).
  Sửa: `color: var(--surface-soft)` (token kit khai, Style không ghi đè) → entries 25/25, PASS thật.
- **Ngưỡng 20% của UNMEASURED bỏ lọt ca tụt 1 phần tử — ĐÃ BỊT 08/11/2026.** Verdict mới `VANISHED`
  so **danh tính phần tử** (`selector|text`, multiset) giữa lần gốc và lần Style: phần tử có ở lần gốc
  mà mất sau Style là đo mù cấp phần tử, không tính là đạt. Cờ `--allow-vanish` tắt nhóm này.
  Rủi ro báo oan: `validate` tự chọn mốc thời gian, phần tử chỉ hiện ngoài mốc đó có thể bị báo mất —
  đọc selector trước khi kết luận. Quét 52 kit × 2 Style ngày 08/11: **0 VANISHED**.
- **BLIND-TEXT: 6/52 kit, 6 khai báo** màu chữ dùng `color-mix()/color()/lab()/oklch()/hwb()` (đo bằng `--lint` ngày 08/11).
  Những khai báo đó **không được đo**. Quy ước: màu chữ chỉ viết `rgb(var(--<x>-rgb) / a)`, không `color-mix()`.
- **`--lint` giờ là cổng dùng được:** 45/52 → **12/52**, chỉ còn khai báo `color`/`background` thật
  (bỏ box-shadow/mask/border/gradient pattern/token chết). Còn 12 kit là nợ token thật, không phải false positive.
- **`kit-css-vars`:** 3/298 → **0/298** (5 màu blend thay bằng token). Chạy `--write` rồi **đo lại tương phản ngay**;
  màu nền đổi nhẹ (drift ≤ 4.8/255) vẫn có thể làm tụt ratio.
