# Kit contrast: đóng nốt nợ sau commit 81bb064 (design ngắn)

Ngày: 2026-11-07 · Chat: `session-8c8b85cf` · Handoff nguồn: `HANDOFF-session-a3c8e9ed-…md`

## Ý định

Cổng `tools/kit-style-contrast.mjs` đã có và đã sửa 48 kit. Còn 4 nhóm nợ làm cổng chưa
dùng được như chốt chặn: 2 kit bị Style làm mất tương phản, 2 kit vốn đã dưới ngưỡng,
`--lint` báo 45/52 nên không ai tin, và 5 màu blend còn trong `kit-css-vars`.
Mục tiêu: sau mạch này, `node tools/kit-style-contrast.mjs` không còn kit nào ở nhóm
`STYLE-BROKEN`/`ALREADY-BROKEN`, `--lint` là cổng chặn dùng được, `kit-css-vars` về 0.

## Goals

- 4 kit đang lỗi (comic-hype-free-music-sfx-9x16, kit-app-teardown,
  kit-website-build-reel, test6-product-promo-9x16) → PASS ở cả Style tối và sáng.
- `--lint` chỉ bắt màu chữ/nền thật, không bắt bóng đổ/mask/pattern; có test.
- 5 màu blend trong 3 file CSS → token, giữ PASS.
- Báo cáo `KIT-STYLE-CONTRAST.{json,md}` sinh lại từ lần quét đầy đủ, số liệu thật.

## Non-goals

- Không đổi bảng màu nhận diện của kit (comic vẫn là comic, teardown vẫn tối).
- Không nới ngưỡng WCAG (chữ thường 4.5, chữ lớn 3).
- Không render video mới, không đụng `tools/harness2`, kids-story, các kit đang PASS khác.

## Cách làm: 3 phương án

- **A. Giữ thiết kế, thêm plate/backdrop + ink theo Style** (chọn). Chữ đặt trên một tấm
  nền bán trong suốt lấy từ `--surface`, màu chữ suy từ `rgb(var(--*-ink-rgb) / a)`.
  Giữ nhận diện kit, sửa cục bộ trong CSS của kit, đo lại được bằng cổng có sẵn.
- **B. Bỏ bảng màu comic / đổi sang nền tối đồng nhất.** Hết lỗi nhưng mất nhận diện,
  kéo theo ảnh mẫu và tài liệu kit phải làm lại. Loại.
- **C. Nới ngưỡng hoặc đánh dấu ngoại lệ cho 4 kit.** Che lỗi thật, phá giá trị của cổng. Loại.

## Quyết định của em (anh xem lại được)

1. Phương án A cho cả 4 kit; không đổi palette gốc.
2. Không dùng `color-mix()` cho màu chữ, dùng `rgb(var(--<prefix>-ink-rgb) / a)`.
3. 5 kit `NO-DATA` (con-noi-i-very-like, explainer-ai-music-license-9x16,
   gioi-thieu-toi-la-kien-truc, hay-giai-thich-du-an-doanh, moi-ve-5-mau-ao-he) không phải
   kit dựng bằng DOM/CSS — tách khỏi mẫu số (nhãn `NO-TEXT` + cờ `--include-legacy`),
   không tính là đạt, không giả vờ đã đo.
4. `sokinl-ai/app/**` (renderer/theme) không ai ghi trong mạch này; nếu bắt buộc phải sửa
   thì dừng và báo, em quyết.

## Chia việc (4 worker, vùng ghi rời nhau)

| Task | Vùng ghi | Việc | Acceptance |
|---|---|---|---|
| T1 lint | `tools/kit-style-contrast.mjs`, `tools/kit-style-contrast.test.mjs` | siết `--lint` theo thuộc tính màu chữ/nền; nhãn `NO-TEXT` cho kit không có DOM/CSS | test cũ 24 + test mới pass; `--lint` ≤ 12/52 và mọi hit còn lại là chữ thật |
| T2 style-broken | `kits/comic-hype-free-music-sfx-9x16/`, `kits/kit-app-teardown/` | plate/backdrop + ink theo Style | `--only <kit> --both-styles` PASS 0 lỗi |
| T3 already-broken | `kits/kit-website-build-reel/`, `kits/test6-product-promo-9x16/` | tìm nguồn màu (`theme.json`), sửa tại kit | PASS cả 2 Style |
| T4 css-vars | 3 file CSS: `kits/option-compare-editors-9x16/styles/layout-crt.css`, `kits/demo-farm-market-v2-chanh-mat-ong/styles/v2.css`, `kits/capcut-premiere-hay-ai-editor-cho-2/styles/layout-crt.css` | 5 màu blend → token | `kit-css-vars --report --path ../kits` = 0/298, 3 kit vẫn PASS |

Lead giữ: quét 52 kit cuối, sinh `KIT-STYLE-CONTRAST.{json,md}`, commit, báo cáo anh.

## Ràng buộc

- Sửa màu chữ phải đo lại ngay, không suy từ tên biến (đã gây 1 hồi quy niche-explainer 4→25).
- `kits/` nhiều thư mục untracked; chỉ `git add` đường dẫn file `.css`, không `git add kits/<kit>`,
  không `git add -A`.
- Chạy quét nhiều kit phải chạy nền (`terminal_open`), `nohup` trong tool call bị kill.
