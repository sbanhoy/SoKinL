# KIT-STYLE-CONTRAST: tương phản chữ/nền sau khi áp Style

- Sinh lúc: 2026-11-08T06:35:53.346Z · Style: tối `midnight-launch`, sáng `mono-changelog` · Lệnh: `node tools/kit-style-contrast.mjs --both-styles --surface-report`
- Ngưỡng: chữ lớn **3**, chữ thường **4.5** (WCAG AA, chặt hơn mức độ sáng trung bình của cổng pixel)
- Đo bằng `hyperframes validate --json` (audit WCAG của hyperframes, headless Chrome), không tự viết engine.

## 1. Tổng kết

| Kết luận | Số kit | Nghĩa |
|---|---|---|
| PASS | 94 | Không phần tử nào dưới ngưỡng ở cả hai lần đo |
| STYLE-BROKEN | 0 | Gốc đạt, sau Style hỏng — lỗi do Style, phải sửa |
| ALREADY-BROKEN | 0 | Gốc đã dưới ngưỡng — lỗi sẵn của kit, không tính là đạt |
| NO-DATA | 0 | Không đo được phần tử tương phản nào — không tính là đạt |
| UNMEASURED | 0 | Đo bị mù: số phần tử tụt sau Style — không tính là đạt |
| VANISHED | 0 | Đo mù cấp phần tử: có phần tử ở lần gốc biến mất sau Style — không tính là đạt |
| SURFACE-STUCK | 0 | Nền sau Style đã tối nhưng khối (>=2000px², hai chiều >=16px) vẫn nền gần trắng (>=235/255) — lỗi do Style, phải sửa |
| NO-TEXT | 10 | Không có phần tử CHỮ để đo (kit không dựng chữ bằng DOM/CSS) — tách khỏi mẫu số |
| **Tổng** | **104** | mẫu số đạt/không đạt: **94** |

NO-TEXT ra khỏi mẫu số nên mẫu số đạt/không đạt là **94**, không phải 104. Chạy `--include-legacy` để tính cả nhóm này vào mẫu số.

## 6b. Kit không có phần tử chữ để đo (NO-TEXT)

Validate chạy được nhưng không trả phần tử chữ nào (`counts.entriesBaseline = 0`):
kit không dựng chữ bằng DOM/CSS nên không có gì để chấm tương phản.
Nhóm này KHÔNG tính là đạt và cũng KHÔNG phải kit tương phản kém; mặc định nó ra khỏi mẫu số.

| Kit | Style | Phần tử chữ đo được |
|---|---|---|
| con-noi-i-very-like | midnight-launch | 0 |
| explainer-ai-music-license-9x16 | midnight-launch | 0 |
| gioi-thieu-toi-la-kien-truc | midnight-launch | 0 |
| hay-giai-thich-du-an-doanh | midnight-launch | 0 |
| moi-ve-5-mau-ao-he | midnight-launch | 0 |
| con-noi-i-very-like | mono-changelog | 0 |
| explainer-ai-music-license-9x16 | mono-changelog | 0 |
| gioi-thieu-toi-la-kien-truc | mono-changelog | 0 |
| hay-giai-thich-du-an-doanh | mono-changelog | 0 |
| moi-ve-5-mau-ao-he | mono-changelog | 0 |

## 7. Hạn chế của phép đo

- `validate` chỉ đo ở các mốc thời gian nó tự chọn, không phải mọi frame. Caption chỉ xuất hiện ngoài các mốc đó có thể lọt. Đây là lý do báo cáo ghi từng phần tử kèm `time`, không tuyên bố phủ 100% frame.
- Caption "chưa đọc tới" được thiết kế mờ có chủ ý. Nếu ratio nằm trong khoảng 3.0–4.5, cổng ghi cảnh báo riêng (`captionWarnings`) chứ không tính là hỏng: 3.0 là ngưỡng WCAG cho chữ lớn, và caption là chữ lớn.
- Kit phủ toàn khung bằng ảnh/video hoặc renderer không dựng DOM chữ sẽ ra `NO-TEXT` (không có phần tử chữ) hoặc `NO-DATA` (validate lỗi). Không được đọc là "đã đạt".
- Màu chữ khai bằng `color-mix()`/`color()`/`lab()`/`oklch()`/`hwb()` bị Chrome serialize thành dạng hyperframes bỏ qua ⇒ phần tử đó KHÔNG được đo. `--lint` liệt kê các khai báo này ở nhóm BLIND-TEXT để không im lặng bỏ qua.
- Nhóm VANISHED so `selector` + `text`. Vì `validate` tự chọn mốc thời gian, một phần tử CHỈ xuất hiện ngoài các mốc đó có thể bị báo "biến mất" oan. Cờ `--allow-vanish` để tắt khi nghi báo động giả; mặc định BẬT vì bỏ lọt ca đo mù nguy hiểm hơn.
- Nhóm SURFACE-STUCK cần Chrome thật (puppeteer-core có sẵn trong môi trường hyperframes). Nếu không mở được Chrome, nhóm này KHÔNG đo được và ghi lỗi vào `errors`: không được đọc là "đã đạt". Phần tử ẩn bằng `display:none`/diện tích 0 ở thời điểm đo sẽ lọt (báo động giả thấp, bỏ sót cao hơn).

## 8. Lệnh tái lập

```bash
node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles
node tools/kit-style-contrast.mjs --both-styles --jobs 3
node tools/kit-style-contrast.mjs --lint
node tools/kit-style-contrast.mjs --both-styles --include-legacy   # tính cả nhóm NO-TEXT vào mẫu số
node tools/kit-style-contrast.mjs --both-styles --allow-vanish    # tắt nhóm VANISHED (đo mù cấp phần tử)
node tools/kit-style-contrast.mjs --surface-report --no-contrast-report  # chỉ quét + ghi KIT-SURFACE-STUCK.json
node tools/kit-style-contrast.mjs --only kit-hiring --allow-surface-stuck # tắt nhóm SURFACE-STUCK cho 1 kit
```
