# SoKinL Studio · Chiến lược 500 USD/tháng

Báo cáo tư vấn 15 trang A4. Mọi con số sinh ra từ `model.mjs`, không gõ tay vào bản in.

## Dựng lại

```bash
node model.mjs      # tính toán + bộ kiểm bất biến + cổng nguồn → out/model.json
node src/build.mjs  # → out/report.html (một nguồn số)
node src/shots.mjs  # → out/SoKinL-500usd-strategy.pdf + out/pages/*.png
```

`node model.mjs` trả exit ≠ 0 nếu: doanh thu lệch tổng kênh, chi phí lệch, biên vô lý,
nguồn dẫn không tồn tại trong `evidence/sources.json`, hoặc trung vị nằm ngoài P10-P90.

## Cấu trúc

| File | Việc |
|---|---|
| `model.mjs` | Một nguồn số: giá, kênh, giờ, ba kịch bản, ma trận, độ nhạy, cổng bằng chứng |
| `evidence/sources.json` | 14 nguồn dữ liệu (D, có URL đọc được 29/11/2026) + 6 giả định (G) |
| `src/build.mjs` | Dựng 15 trang HTML từ `out/model.json` |
| `src/charts.mjs` | SVG: dải giá thị trường, ba kịch bản, thác nước chi phí, tải giờ, sparkline |
| `src/report.css` | Hệ thiết kế in A4 |
| `src/shots.mjs` | PDF + ảnh từng trang để soi, kèm đo tràn trang |
| `project.json` | Định danh dự án + danh sách cổng |

## Cổng đã chạy

```bash
node model.mjs                                          # invariants OK
bash tools/impeccable-agent.sh check projects/sokinl-studio-strategy   # PASS a11y/cỡ chữ
bash tools/giong-check.sh out/report.html               # 0 lỗi CẤM
curl -I <14 URL trong sources.json>                     # tất cả 200
```

## Số liệu

- Mục tiêu 500 USD/tháng; doanh thu gộp cần 643,18 USD (10,6% phí sàn + 75 USD Connects).
- Kịch bản cơ sở chạm mốc ở tháng 3; thận trọng không chạm (250 USD/tháng); tích cực tháng 2.
- Chi phí thật 21,2% doanh thu ở kịch bản cơ sở (Connects là cố định nên tỉ lệ này giảm khi doanh thu tăng).
