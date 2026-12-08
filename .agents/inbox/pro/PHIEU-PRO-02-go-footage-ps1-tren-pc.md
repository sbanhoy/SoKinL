# PHIEU-PRO-02: gỡ file engine Footage F1 còn sót trên PC (R1, xoá có danh sách)

- `muc_tieu_cha`: dọn engine Footage F1/F2 (anh Long lệnh 08/12/2026: "giao Pro xoá được"). Mac đã gỡ xong, commit `8c20658`.
- `write_scope`: chỉ các file nêu ở mục Việc trong `E:\AI\Claude\`, và `work/2026-12-08-pro/BAO-CAO-PRO-02.md` + `.agents/inbox/claude/TU-PRO-2026-12-08-02.md` trên Mac. Không ghi chỗ khác.

## Việc
1. Chỉ XOÁ đúng các file này nếu có (đường dẫn gốc `E:\AI\Claude\`):
   - `tools\footage.ps1`
   - `tools\footage-intake.ps1`
2. TÌM (không xoá ngay): thư mục job engine F1 cũ trên PC, tên dạng `work\*footage*` hoặc `jobs\*f1*`. Chỉ liệt kê đường dẫn + dung lượng vào báo cáo; việc xoá chờ chỉ huy duyệt.
3. Sau khi xoá, chạy `Test-Path` cho từng file ở mục 1, ghi kết quả (False = đã xoá).
4. Báo cáo `work/2026-12-08-pro/BAO-CAO-PRO-02.md` (≤ 20 dòng): file đã xoá, file không thấy, danh sách mục 2. Ghi 1 dòng vào `TU-PRO-2026-12-08-02.md`: `xong phiếu 02, báo cáo ở work/2026-12-08-pro/BAO-CAO-PRO-02.md`.

## KHÔNG được động vào
- `E:\AI\Claude\ANH LONG\` (cả `00-moi-quay`): đó là footage gốc của anh.
- Mọi file khác trong `tools\`, và thư mục `hop-viec\`.
- Không xoá bằng ký tự đại diện (`*`) hay `-Recurse` trên thư mục cha. Mỗi file một lệnh, đường dẫn đầy đủ.

## Dừng khi
Không thấy `E:\AI\Claude\`, hoặc tên file khác với danh sách trên: ghi đúng lỗi vào báo cáo rồi dừng, không đoán.
