# A11y fix — impeccable `check sokinl-ai/web` (task-10, nhánh I)

Thời điểm: 2026-11-08 13:35–13:45 (Asia/Saigon). Người làm: teammate `a11y-impeccable`.
Anh Long đã duyệt sửa UI a11y (lệnh 13:20 08/11).

## Kết quả cổng

| | Trước | Sau |
|---|---|---|
| Tổng findings | 79 | 70 |
| Lỗi a11y cứng (`tiny-text`, `low-contrast`) | 9 | **0** |
| Kết luận `bash tools/impeccable-agent.sh check sokinl-ai/web` | FAIL | **PASS** |

70 findings còn lại là design-slop (side-tab, dark-glow, cream-palette, buried-raster…),
không thuộc a11y — xem mục "Vì sao không sửa nốt" bên dưới.

## File đã sửa (chỉ 3 file)

| File | Thay đổi | Số chỗ |
|---|---|---|
| `sokinl-ai/web/simple.css` | mọi `font-size: 11px` / `11.5px` → `12px` | 39 khai báo |
| `sokinl-ai/web/workmap.html` | `font: 600/700 11px`, `10.5px`, `font-size: 11.5px` → `12px` | 6 khai báo |
| `sokinl-ai/web/studio-scroll-demo.html` | `::placeholder` `color-mix(--sc-ink-soft 78%)` → `88%` | 1 khai báo |

- Placeholder: `#7f7c74` trên `#fffefa` = 4.13:1 → `#6f6b63` cùng nền = **5.26:1** (≥ 4.5:1).
- Không đổi DOM, không đổi JS, không đổi nội dung chữ, không đổi palette (chỉ sắc độ chữ placeholder).
- Còn 3 rule < 12px cố ý giữ: `.kp-index` 9px, `.kp-meta` 8px (chữ trong mock preview 9:16 cỡ nhỏ,
  tăng lên 12px sẽ tràn khung), `.wgate` 9px (badge A/B/C trong danh sách dự án, checker không xếp vào body text).

## Ảnh trước/sau (1280×1500, full-page, chụp bằng `shot.mjs`)

- `idx-indexpage-before.png` / `idx-indexpage-after.png` / `idx-indexpage-diff.png`
- `idx-workmap-before.png` / `idx-workmap-after.png` / `idx-workmap-diff.png`
- `idx-demo-before.png` / `idx-demo-after.png` / `idx-demo-diff.png`

Pixel diff (ngưỡng 12/255): index 10.77% (chữ to hơn nên dòng reflow), workmap 9.83%,
demo 0.013% (đúng vùng placeholder). Không có khối nào đổi vị trí cấu trúc, không tràn/cắt chữ khi soi ảnh.

## Vì sao không sửa nốt 70 findings còn lại

| Nhóm | Số | Lý do |
|---|---|---|
| side-tab, border-accent-on-rounded | 24 | sửa = bỏ border/accent của card → đổi layout + nhận diện thương hiệu |
| dark-glow, repeating-stripes-gradient, organic-clip-path | 12 | hiệu ứng trang trí có chủ ý, không phải a11y |
| buried-raster | 8 | ảnh nền có chữ đè, sửa phải thiết kế lại ảnh |
| cramped-padding | 6 | khoảng cách = layout |
| overused-font | 4 | font hệ thống của app dựng sẵn (`assets/index-*.css`) |
| cream-palette | 3 | brief cấm đổi palette thương hiệu |
| pulsing-dot, bounce-easing, marquee | 7 | animation, ngoài phạm vi typography/màu |
| kicker-above-heading | 2 | phải xoá phần tử DOM |
| em-dash-overuse | 1 | nội dung chữ, brief cấm sửa |
| flat-type-hierarchy | 1 | đổi cỡ heading = đổi tương quan bố cục |
| wide-tracking | 2 | false positive: 0.06em nằm trên nhãn uppercase/mono, rule cho phép |

## Verify lại

```bash
bash tools/impeccable-agent.sh check sokinl-ai/web   # → PASS, 0 lỗi a11y
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:4317/health   # → 200
bash tools/impeccable-agent.sh check http://127.0.0.1:4317/           # → PASS, 0 findings
node tmp/a11y-before-after/shot.mjs <url> <out.png> [w] [h] [waitMs]
```
