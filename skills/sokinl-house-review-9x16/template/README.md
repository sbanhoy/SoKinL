# Review nhà: tour căn hộ

1. Tải video tour **dọc** lên (hoặc chép vào `assets/footage.mp4`).
2. Bước «Lưới footage» → xem `qc/luoi-1fps-*.jpg`, ghi giây từng phòng.
3. Sửa `project.json` → `canh[]`: `a` (giây), `play` (khung chạy), `hold` (khung dừng), `tieuDe`, `nhan[]`.
   Toạ độ nhãn đọc trên ảnh `qc/dung-*.jpg` (bước lưới với `--at a+play`). Dữ liệu mẫu là của video Diamond Sky.
4. Chữ hook + thẻ kết ở `data/storyboard.json`; SĐT: thêm `"lienHe": {"nhan": "Liên hệ …", "so": "09…"}` vào `ket`.
5. Chỉ ghi thiết bị NHÌN THẤY trong video; số/giá chỉ khi có nguồn + ngày (cảnh tuỳ chọn `viTri`, `soLieu`).

**`"mau": true` trong project.json** = chưa đặt nhãn: engine tự chia cảnh đều, KHÔNG chiếu nhãn/tên phòng của mẫu lên footage khác. Đặt `canh[]` xong thì xoá dòng này để nhãn hiện.
