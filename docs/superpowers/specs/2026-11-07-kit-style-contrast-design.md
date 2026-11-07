# Cổng tương phản cho 52 kit + sửa lớp token literal — design

- Ngày: 2026-11-07 · Chat: `session-a3c8e9ed` · Tiếp sau: `HANDOFF-session-a3d0f5b6` (commit `4683388`)
- Trạng thái: anh Long đã chốt phạm vi (sửa cả 52 kit) và Style sáng đối chứng (`mono-changelog`)

## 1. Vì sao

Cổng pixel `tools/kit-style-pixels.mjs` chỉ đo **độ sáng trung bình** của frame. Nó chứng minh được "Style tối làm nền tối đi", nhưng không đo được **tương phản chữ trên nền**. Vì vậy `kit-woodcut-film` được ghi `PASS` (Δ -0.387) trong khi dải caption đáy gần như không đọc được: chữ `rgb(240,236,229)` trên nền `rgb(240,240,241)`, ratio **1.03**.

Đo thử trước khi thiết kế (đã chạy thật):

| Trạng thái kit woodcut | `contrastFailures` | Nặng nhất |
|---|---|---|
| Kit gốc, chưa áp Style | 0 | ratio 4.13 (`#wc-brand`) |
| Sau khi áp `midnight-launch` | 28 | ratio 1.03 (`span.cw` "lửa,") |

Nên cổng cũ không sai, nó **thiếu một phép đo**. Đó là việc của mạch này.

## 2. Nguyên nhân gốc (đã truy ra, không phải phỏng đoán)

`kits/kit-woodcut-film/woodcut.css` khai 5 token phụ bằng **rgba literal của palette gốc**, không đi theo biến palette:

```css
--wc-ink-70: rgba(42, 31, 22, 0.7);
--wc-ink-45: rgba(42, 31, 22, 0.66);
--wc-ink-18: rgba(42, 31, 22, 0.18);
--wc-paper-60: rgba(239, 230, 212, 0.6);
--wc-paper-42: rgba(239, 230, 212, 0.42);
```

Hai token gốc thì map đúng: `--wc-ink: var(--ink)`, `--wc-paper: var(--paper)`. Style đổi `--paper`/`--ink` nên hai token này chạy theo, còn 5 token literal đứng yên. Dải caption `#wc-band` lấy nền `var(--wc-ink)` (thành sáng), chữ chưa đọc lấy `--wc-paper-42` (vẫn kem) → kem trên kem.

Cùng một bệnh, cùng một file:

- `--wc-hatch`, `--wc-hatch-2`: `stroke='%232a1f16'` nằm trong data URI SVG, không dùng được `var()`.
- `.wc-vignette`: 2 inset shadow viết `rgba(42, 31, 22, ...)` trực tiếp.
- `.wc-title`: `text-shadow` dùng token `--wc-ink-18` nên sẽ tự đúng sau khi sửa token.

Đây là **một lớp lỗi**, không phải một kit: bất kỳ kit nào trộn `var(--paper)` với rgba literal của palette gốc đều vỡ khi Style đổi cực màu.

## 3. Mục tiêu

1. Có cổng đo **tương phản thật** trên DOM đã render, cho cả 52 kit, chạy lặp lại được, kết luận bằng số.
2. `kit-woodcut-film` về 0 lỗi tương phản ở **cả** Style tối (`midnight-launch`) và Style sáng (`mono-changelog`).
3. Sửa hết kit khác mà cổng phát hiện bị Style làm mất tương phản.
4. Không tái phát: có lint bắt token literal trả-trộn-palette ngay từ file CSS.

## 4. Không mục tiêu

- Không đổi bộ màu, không đổi bố cục, không đổi nội dung kịch bản của bất kỳ kit nào.
- Không sửa `framejam-bridge.mjs` / `kit-style-roles.mjs` trừ khi cổng chứng minh cần (mạch trước vừa chốt logic hoán đổi, không mở lại).
- Không đổi `TYPES` của Studio, không thêm kit mới.
- Không render MP4 hàng loạt; đo trên `hyperframes validate`, chỉ render khi cần ảnh bằng chứng.

## 5. Cách làm

### 5.1 Cổng: `tools/kit-style-contrast.mjs`

Không tự viết engine tương phản. Hyperframes `validate` đã có audit WCAG chạy headless Chrome và trả JSON từng phần tử:

```json
{ "time": 148.5, "selector": "span.cw", "text": "điển", "ratio": 5.18,
  "wcagAA": true, "large": true, "fg": "rgb(163,154,140)", "bg": "rgb(50,40,31)" }
```

Cổng chỉ làm 4 việc: điều phối, phân loại, ngưỡng riêng của video, và lint tĩnh.

Luồng một kit:

1. Copy kit sang `tmp/` (bỏ `snapshots/renders/out/review/history` như cổng pixel đang làm).
2. `hyperframes validate --json` trên bản gốc → `baseline` (lỗi có sẵn của kit, không phải do Style).
3. `applyFramejamStyleToProject(dir, { styleId, kitId })` → `hyperframes validate --json` lần hai → `styled`.
4. Phân loại và ghi.

Ngưỡng (chặt hơn `large` mặc định của hyperframes, vì caption video xem trên điện thoại):

| Loại chữ | Ngưỡng |
|---|---|
| Caption (`#wc-captions`, `.cap`, `.cap-box`, `.cw`) | 4.5 |
| Chữ thường | 4.5 |
| Chữ lớn (display title) | 3.0 |

Kết luận mỗi kit:

| Kết luận | Điều kiện |
|---|---|
| `PASS` | Không phần tử nào dưới ngưỡng ở cả hai lần đo |
| `STYLE-BROKEN` | Gốc đạt, sau Style có phần tử dưới ngưỡng → **lỗi của mạch này, phải sửa** |
| `ALREADY-BROKEN` | Gốc đã có phần tử dưới ngưỡng → kit tự hỏng, ghi riêng, sửa sau |
| `NO-DATA` | `validate` không trả phần tử tương phản nào (kit renderer không dựng DOM chữ) |

Ra: `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` + `sokinl-ai/docs/KIT-STYLE-CONTRAST.md`.

Cờ: `--only <kit>`, `--style <id>`, `--both-styles` (tối + sáng), `--jobs N`, `--report`, `--timeout <ms>`.

### 5.2 Lint tĩnh (trong cùng tool, chế độ `--lint`)

Quét CSS của từng kit, tìm màu **literal** trùng họ palette gốc mà không đi qua `var()`:

- `rgba(r,g,b,a)` hoặc `#rrggbb` khớp (sai khác ≤ 3 mỗi kênh) với `--paper`/`--ink` mặc định của kit, khai trong `:root`.
- `stroke='%23rrggbb'` trong data URI.

Mục đích: bắt đúng lớp lỗi woodcut **trước khi** Style chạm vào, chạy 52 kit trong vài giây. Không thay cổng đo, chỉ là lưới an toàn.

### 5.3 Sửa kit

Công thức chung, không đổi giá trị thị giác khi palette trùng mặc định:

```css
/* trước */            /* sau */
rgba(42,31,22,.7)   →  color-mix(in srgb, var(--wc-ink) 70%, transparent)
rgba(239,230,212,.42) → color-mix(in srgb, var(--wc-paper) 42%, transparent)
```

Với `stroke='%23...'` trong data URI (không dùng được `var()`), đổi pattern sang **mask** rồi tô màu bằng biến:

```css
/* trước: SVG nét đen cứng, tô bằng background-image */
/* sau:   SVG nét trắng, dùng mask-image, nền tô var(--wc-ink) */
background-color: var(--wc-ink);
-webkit-mask-image: var(--wc-hatch); mask-image: var(--wc-hatch);
```

Kit khác sửa theo cùng nguyên tắc, mỗi kit một commit nhỏ, xác nhận lại bằng `--only <kit> --both-styles` trước khi sang kit tiếp.

### 5.4 Verify

```bash
node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles   # 0 lỗi ở cả 2 Style
node tools/kit-style-contrast.mjs --report --both-styles --jobs 3         # 52 kit
node --test tools/kit-style-contrast.test.mjs
node tools/kit-style-pixels.mjs --report                                  # không hồi quy cổng cũ
cd sokinl-ai && node app/tools/kit-css-vars.mjs --report --path ../kits   # 0/298
```

## 6. Các cách đã cân nhắc

| Cách | Đo được | Vì sao không chọn / chọn |
|---|---|---|
| Bọc `hyperframes validate --contrast` | Tương phản thật, WCAG chuẩn, đã chứng minh bắt được lỗi woodcut | **Chọn.** Không viết lại thứ đã có |
| Tự viết engine Puppeteer | Kiểm soát mọi text node, tự tô nền lấy bg thật | Bỏ: ~600 dòng trùng chức năng, dễ lệch bản khi hyperframes nâng cấp |
| Chỉ soi CSS tĩnh | Bắt token literal, 52 kit trong vài giây | Giữ làm **lint phụ**, không làm cổng chính: không đo được nền chồng lớp, ảnh nền, opacity thật |

## 7. Rủi ro đã biết

- `validate` chỉ đo ở các mốc thời gian nó tự chọn, không phải mọi frame. Caption chỉ xuất hiện ngoài các mốc đó có thể lọt. Giảm thiểu: kit woodcut 165s vẫn ra 36 phần tử ở nhiều cảnh, đủ phủ; ghi rõ hạn chế này trong báo cáo, không nói "đã phủ 100% frame".
- 52 kit × 2 Style × 2 lần đo = 208 lượt Chrome. Chạy `--jobs 3`, nền, log `/tmp/kits-contrast.log`. Không chạy song song với render khác.
- Kit không dựng DOM chữ (`scene-media-phu-toan-khung`, renderer không đọc palette) sẽ ra `NO-DATA` hoặc ít phần tử. Ghi đúng là `NO-DATA`, không tính là đạt.

## 8. Phần để người thi công tự quyết

- Tên khoá trong JSON, thứ tự khoá, có thêm `unsupportedReason` hay không.
- Cách chia lô khi sửa 52 kit (theo thư mục, theo mức độ nặng, theo cùng một pattern lỗi).
- Có thêm lint này vào `tools/kit-gate/theme-gate.mjs` hay để rời thành cổng riêng.

## 9. Kết quả (chạy thật 2026-11-07, 19:55 +0700)

`node tools/kit-style-contrast.mjs --both-styles` · 52 kit × 2 Style = 104 lượt đo.

| Kết luận | Lượt | Nghĩa |
|---|---|---|
| PASS | 88 | 44 kit đạt cả 2 Style |
| STYLE-BROKEN | 2 | 2 kit: `comic-hype-free-music-sfx-9x16` (Style tối, 10 lỗi, còn 1.30) và `kit-app-teardown` (Style sáng, 4 lỗi, còn 1.16) |
| ALREADY-BROKEN | 4 | 2 kit lỗi sẵn từ trước, không do Style: `kit-website-build-reel`, `test6-product-promo-9x16` |
| NO-DATA | 10 | 5 kit không dựng DOM chữ: con-noi-i-very-like, explainer-ai-music-license-9x16, gioi-thieu-toi-la-kien-truc, hay-giai-thich-du-an-doanh, moi-ve-5-mau-ao-he |
| UNMEASURED | 0 | Không còn kit nào bị đo mù |

Trước mạch này: chưa có cổng tương phản nào; woodcut 28 lỗi, ratio 1.03.

### Hai kit còn STYLE-BROKEN, lý do cụ thể (không giả vờ đã xong)

- `comic-hype-free-music-sfx-9x16`: bảng màu nhận diện là **màu cố định** (vàng `#ffd21f`, cyan, magenta, tím) dùng cho cả tấm nền lẫn chữ. Đã sửa phần rẻ nhất (chữ trên tấm vàng cố định đổi sang màu tối cố định): 28 → 10 lỗi. 10 lỗi còn lại là chữ `--ink` (đi theo Style) nằm trên các mảng gradient cố định, muốn hết phải bỏ bảng màu comic hoặc dựng thêm tấm nền sau chữ — cả hai đều là đổi thiết kế, cần anh duyệt.
- `kit-app-teardown`: chữ nằm trên **ảnh macro nền tối cố định**, không phải nền theme. CSS không sửa được, cần thêm plate/backdrop phía sau chữ.

### Hai kit lỗi sẵn (không do Style)

`kit-website-build-reel` và `test6-product-promo-9x16` lấy màu từ `theme.json`/renderer chứ không từ CSS, và cả hai nằm trong nhóm `UNSUPPORTED` đã ghi ở mạch trước (`palette-khai-o-container`, `renderer-khong-doc-palette`). Sửa được nhưng phải đụng renderer/theme, ngoài phạm vi "sửa CSS".

### Việc còn lại (ghi để chat sau làm tiếp)

1. `node tools/kit-style-contrast.mjs --lint` báo 45/52 kit còn màu literal trùng palette. Đây là **lưới thô**: nó tính cả bóng đổ, mask, pattern không phải chữ. Muốn dùng làm cổng chặn thì phải siết lại (chỉ tính thuộc tính `color`/`background` có chữ, bỏ qua mask/shadow).
2. `kit-css-vars --report` hiện **3/298** (trước mạch là 0/298): 5 chỗ dùng hàm blend mà tool muốn thay bằng token. Là gợi ý convention, không phải lỗi tương phản.
3. `--only ... --write` đã thêm để cập nhật đúng dòng vừa đo vào báo cáo, không phải quét lại 52 kit.
