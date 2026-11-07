# KIT-STYLE-CONTRAST: tương phản chữ/nền sau khi áp Style

- Sinh lúc: 2026-11-07T12:57:14.583Z · Style: tối `midnight-launch`, sáng `mono-changelog` · Lệnh: `node tools/kit-style-contrast.mjs --only kit-niche-explainer --both-styles --write`
- Ngưỡng: chữ lớn **3**, chữ thường **4.5** (WCAG AA, chặt hơn mức độ sáng trung bình của cổng pixel)
- Đo bằng `hyperframes validate --json` (audit WCAG của hyperframes, headless Chrome), không tự viết engine.

## 1. Tổng kết

| Kết luận | Số kit | Nghĩa |
|---|---|---|
| PASS | 88 | Không phần tử nào dưới ngưỡng ở cả hai lần đo |
| STYLE-BROKEN | 2 | Gốc đạt, sau Style hỏng — lỗi do Style, phải sửa |
| ALREADY-BROKEN | 4 | Gốc đã dưới ngưỡng — lỗi sẵn của kit, không tính là đạt |
| NO-DATA | 10 | Không đo được phần tử tương phản nào — không tính là đạt |
| UNMEASURED | 0 | Đo bị mù: số phần tử tụt sau Style — không tính là đạt |
| **Tổng** | **104** |  |

## 2. Kit bị Style làm mất tương phản (STYLE-BROKEN)

| Kit | Style | Selector | Chữ | Ratio | Màu chữ | Màu nền |
|---|---|---|---|---|---|---|
| comic-hype-free-music-sfx-9x16 | midnight-launch | `span.w.rv` | KHO | **1.30** | `rgb(242,242,243)` | `rgb(227,207,242)` |
| comic-hype-free-music-sfx-9x16 | midnight-launch | `span.w.rv` | NHẠC | **1.21** | `rgb(242,242,243)` | `rgb(232,215,244)` |
| comic-hype-free-music-sfx-9x16 | midnight-launch | `i` | ✓ | **1.54** | `rgb(242,242,243)` | `rgb(27,215,255)` |
| comic-hype-free-music-sfx-9x16 | midnight-launch | `span.w.rv` | KHO | **1.33** | `rgb(242,242,243)` | `rgb(215,207,242)` |
| comic-hype-free-music-sfx-9x16 | midnight-launch | `span.w.rv` | SFX | **1.29** | `rgb(242,242,243)` | `rgb(231,207,242)` |
| comic-hype-free-music-sfx-9x16 | midnight-launch | `i` | ✓ | **1.54** | `rgb(242,242,243)` | `rgb(27,215,255)` |
| kit-app-teardown | mono-changelog | `div.at-kicker` | 04 / 05 — MACRO | **1.16** | `rgb(17,19,23)` | `rgb(28,34,44)` |
| kit-app-teardown | mono-changelog | `b` | MACRO 4× | **1.16** | `rgb(17,19,23)` | `rgb(28,34,44)` |
| kit-app-teardown | mono-changelog | `b` | TOL ±0.02 mm | **1.16** | `rgb(17,19,23)` | `rgb(28,34,44)` |
| kit-app-teardown | mono-changelog | `b` | LENS 100mm f/2.8 | **1.16** | `rgb(17,19,23)` | `rgb(28,34,44)` |

## 3. Kit vốn đã dưới ngưỡng (ALREADY-BROKEN)

| Kit | Style | Selector | Ratio |
|---|---|---|---|
| kit-website-build-reel | midnight-launch | `div.el.btn` | 1.12 |
| kit-website-build-reel | mono-changelog | `div.el.btn` | 1.12 |
| test6-product-promo-9x16 | midnight-launch | `div.name` | 2.44 |
| test6-product-promo-9x16 | mono-changelog | `div.name` | 2.44 |

## 6. Kit không đo được (NO-DATA)

- `con-noi-i-very-like` (midnight-launch)
- `con-noi-i-very-like` (mono-changelog)
- `explainer-ai-music-license-9x16` (midnight-launch)
- `explainer-ai-music-license-9x16` (mono-changelog)
- `gioi-thieu-toi-la-kien-truc` (midnight-launch)
- `gioi-thieu-toi-la-kien-truc` (mono-changelog)
- `hay-giai-thich-du-an-doanh` (midnight-launch)
- `hay-giai-thich-du-an-doanh` (mono-changelog)
- `moi-ve-5-mau-ao-he` (midnight-launch)
- `moi-ve-5-mau-ao-he` (mono-changelog)

## 7. Hạn chế của phép đo

- `validate` chỉ đo ở các mốc thời gian nó tự chọn, không phải mọi frame. Caption chỉ xuất hiện ngoài các mốc đó có thể lọt. Đây là lý do báo cáo ghi từng phần tử kèm `time`, không tuyên bố phủ 100% frame.
- Caption "chưa đọc tới" được thiết kế mờ có chủ ý. Nếu ratio nằm trong khoảng 3.0–4.5, cổng ghi cảnh báo riêng (`captionWarnings`) chứ không tính là hỏng: 3.0 là ngưỡng WCAG cho chữ lớn, và caption là chữ lớn.
- Kit phủ toàn khung bằng ảnh/video hoặc renderer không dựng DOM chữ sẽ ra `NO-DATA`/ít phần tử. Không được đọc là "đã đạt".

## 8. Lệnh tái lập

```bash
node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles
node tools/kit-style-contrast.mjs --both-styles --jobs 3
node tools/kit-style-contrast.mjs --lint
```
