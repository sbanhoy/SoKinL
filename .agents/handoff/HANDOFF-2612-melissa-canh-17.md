# Handoff 26/12/2026 (bản 17): đã gửi 3 cuộn so sánh v2, chờ anh Long chấm

W = `work/2026-12-24-chu-melissaorta`, D = `W/ma-89`, SS = `D/so-sanh`, T = `assets/reusable/hieu-ung/premium/melissaorta`, S = `work/2026-12-18-bylucus-kit/remotion/src/melissaorta`.

## Đã xong
- Đo từng kiểu serif nghiêng. Đổi sang Castoro 11 kiểu: 11, 14, 17, 30, 31, 36, 53, 66, 68, 69, 74. Số đo và lý do giữ các kiểu khác: `D/castoro-do.tsv`; công cụ: `D/soi/castoro/`.
- Cuộn chia đôi theo số chuẩn (98 cảnh, 89 kiểu cộng biến thể): mã `S/so-sanh.tsx`, số liệu `S/so-sanh.data.json` do `SS/lap.py` sinh, chỉnh tay ở `SS/tay.json` (`chu` vùng chữ nhái theo số cũ, `vung` vùng gốc theo mốc, `luc` giờ vào/ra theo số chuẩn, `goc` đổi mốc, `rong` mốc gốc mở rộng). Bộ kiểm `SS/kiem.py`.
- v1 soi ra 41 lỗi thật, đã sửa gần hết; v2 QC 4/4 đạt. Đã gửi Telegram 26/12: `SS/ra/so-sanh-{01-30,31-60,61-89}.v2.mp4`. Anh CHƯA chấm.

## Còn khác gốc, đã báo anh
- 28: gốc dùng font chủ đề (chữ nhỏ giọt, chữ O xoắn), bản nhái vẫn font thường.
- 3, 15, 18: serif chữ «w» tròn, không phải Castoro, chưa tìm ra đúng font (gần nhất Poltawski Nowy 0,92-0,93).
- 12, 13, 25, 32, 44, 48, 50, 60, 64: chưa đo chắc font.
- 38: bản mới có hai mặt tường ở góc, nền tường là ảnh trơn đánh khối. 48: có mảng nền xám cuối cảnh.

## Anh đã quyết (26/12, «Oke.. làm đi em»)
Đã dọn 21 gói tạm Remotion, ổ trống lại 9,9 GB, chừa gói đang chạy của chat «bắt tiếng». Đã commit mã, CHƯA push vì anh chưa bảo. Còn lại là chờ anh chấm 3 cuộn v2.

## Lưu ý
- `kiem_nhom.py` có bước xoá thư mục tạm nên bị chốt an toàn chặn; quét dấu thì gọi thẳng `anh-tinh.mjs ... quet-<nhóm> 0` với `PUBLIC_DIR=SS/pub`.
- Python có numpy/scipy/PIL: `/opt/homebrew/bin/python3.11`. Clip gốc trong `SS/pub/goc` chỉ xem nội bộ, không commit.
- Ổ dưới 3 GB thì không render.
