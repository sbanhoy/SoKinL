# FACTS — Ra mắt tính năng Auto-edit của Studio (Kit comic sample)

Nguồn xác thực:
- `docs/superpowers/specs/2026-11-02-auto-edit-long-cut-design.md` — Thiết kế hệ thống auto-edit footage của studio (02/11/2026).
- `tools/auto-edit.sh` — Công cụ auto-edit tự động cắt khoảng lặng và từ lặp trong workspace.

## 1. Tính năng cốt lõi của Auto-edit
- Tự động nhận diện và gọt bỏ khoảng lặng dài, từ đệm, câu nói lặp lại.
- Giữ nguyên mạch nội dung và âm thanh gốc, không làm mất tiếng môi trường.
- Xuất video chuẩn 60 FPS, không hạ khung hình.

## 2. Các điểm nội dung trong 3 panel
- Panel 01: Dựng tay mệt — Quá trình lọc thủ công mất nhiều thời gian, rà soát từng câu nói vấp và khoảng lặng.
- Panel 02: Bấm Auto-edit — Thao tác kích hoạt một nút bấm, công cụ tự động phân tích và xử lý footage.
- Panel 03: Bản cắt gọn — Video sau xử lý sạch sẽ, liền mạch, giữ nguyên chất lượng 60 FPS để xuất bản ngay.

## 3. Quy chuẩn trung thực
- Không bịa đặt số lượng người dùng hay thời gian nhanh gấp X lần khi chưa đo lường độc lập.
- Không cam kết phi thực tế.
