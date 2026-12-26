# Handoff 25/12/2026 (bản 2): chữ @melissaortarealtor, đã có font và mã tiếng Việt

Lệnh anh Long 24/12: chép toàn bộ font, cách dựng, zoom, màu, chuyển động chữ của Melissa Orta vào bộ quy tắc; Việt hoá sau.

## Đã xong
- **Bộ quy tắc:** `assets/reusable/hieu-ung/premium/melissaorta/` (`QUY-TAC-CHU.md`, `README.md`, `kieu/` 89 kiểu).
- **Poppins VN:** `assets/reusable/fonts/poppins-vn/`, 18 nét. `kiem.py` 18/18 đạt, `kiem_am.py` bắt 6/6 bản cố ý làm hỏng.
- **Mã 8 kiểu tiếng Việt:** `melissaorta/ma/` (đọc `README.md` ở đó). Bản đang chạy: `work/2026-12-18-bylucus-kit/remotion/src/melissaorta/`; sửa ở đây rồi chép sang `ma/`.
- **Kiểm:** 17 test; quét 840 câu ngẫu nhiên 0 dấu bị đè, đối chứng bắt 141/175. Soát độc lập 2 lượt, các lỗi xác nhận đã sửa.
- Lượt sửa cuối chỉ tự kiểm (test, quét, soi 8 cảnh), chưa có người soát thứ hai.

## Chuyển chat (11:45)
- learn: đã lưu `khoa-khoi-chu-viet-theo-muc`, `bo-kiem-phai-co-doi-chung`, bổ sung `viet-hoa-font-ofl`; memory cập nhật.
- Chat cũ `session_01PeAP366vy8BWbrBcmB9qT8` (cùng tên): chat mới lưu trữ khi nó đã IDLE. Đã gom 8 chat đời cũ, còn giữ «số đo nhà, bản dọc», «Video review bất động sản», «Dọn dung lượng đĩa và đồng bộ VPS»; đừng lưu trữ ba chat này.
- Đã trả mọi khoá thư mục; sửa mã thì claim lại.

## Cập nhật 12:35 (chat mới)
- Render xong ở lượt 2 (lượt 1 hết giờ vì chờ khoá). 3 `qc=` chạy lại xanh, đã soi lưới, khung vào và ra, phóng to dấu cảnh 1, 2, 4, 6. Chat cũ đã lưu trữ.
- Mẫu gửi anh qua `tools/tg.sh`; chờ anh gọi số. Hai chỗ em thấy yếu: cảnh 4 «Sài Gòn» xám trên nền xám hơi chìm; cảnh 3 chữ «i» của «cuối» bị tay che một phần.
- Mục «Đang chạy» và «Việc tiếp» số 1 bên dưới đã xong.

## Đang chạy
- Kiểm: `pgrep -fl "run-task.sh mau-melissa"` và `.agents/runs/mau-melissaorta-render-2512/` (có `finished` hoặc `exit` là xong). Chết theo chat cũ thì chạy lại.
- Phiếu DSH `mau-melissaorta-render-2512`: render cuộn mẫu 8 kiểu ra `work/2026-12-24-chu-melissaorta/mau/mau-8-kieu.v1.mp4` + `luoi.jpg`. Lúc ghi handoff còn chờ khoá render của chat «số đo nhà, bản dọc». Hết giờ (40 phút) thì chạy lại `~/claude-bridge/run-task.sh mau-melissaorta-render-2512` khi `tools/core/render-lock.sh status` trống.

## Việc tiếp
1. Render xong: chạy lại `qc=`, soi lưới và vài khung lúc vào, lúc ra; gửi anh bằng `tools/tg.sh`.
2. Anh xem mẫu, gọi số kiểu ưng, kiểu cần sửa. Anh cũng chưa xem 4 tờ bảng 89 kiểu gửi sáng nay.
3. Kiểu tiếp theo nếu anh muốn: chữ dán tường, nằm sàn, trên mái, khối 3D. Các kiểu này phải khớp góc máy từng cảnh.
4. Chưa thử: dựng trên VPS, video 25 hình/giây thật, clip có người di chuyển (mẫu mới dùng ảnh tĩnh tách nền).
5. Chưa commit gì (anh chưa bảo). `luoi2/` 128 MB xoá được khi anh gật.

## Bẫy đã gặp
- Từ đảo màu: thẻ cha có `transform` là ra trắng trơn, nên không gọi qua `<ChuKieu>` của kit cũ.
- Cổng D1 (màu) chặn thư mục `work/<ngày>-...` mới; việc này thuộc `work/2026-12-24-chu-melissaorta/` (đã khai `loai: hieu-ung`).
- `anh-tinh.mjs` tự xoá gói tạm; gọi `bundle()` tay thì mỗi lần để lại hơn 200 MB trong thư mục tạm.
- `swift` trên máy này hỏng (lệch SDK); tách người bằng `ma/tach_nguoi.py`.
- PIL vẽ dấu nét mảnh sai, soi font bằng Chrome.
