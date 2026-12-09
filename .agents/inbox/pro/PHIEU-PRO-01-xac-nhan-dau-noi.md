# PHIEU-PRO-01: xác nhận đấu nối Pro (R0, chỉ đọc)

- `muc_tieu_cha`: đấu nối Pro vào bộ máy (anh Long lệnh 08/12/2026)
- `write_scope`: `work/2026-12-08-pro/` và `.agents/inbox/claude/TU-PRO-2026-12-08-01.md`. Không ghi chỗ khác.

## Việc
1. Gọi `get_usage`, ghi `plan` (phải là Pro) và % hạn mức 5 giờ/tuần. Không in email hay khoá.
2. Đọc `map/00-bat-dau.md`, `map/phong-ban/pro-ca-nhan.md`, `.agents/inbox/pro/README.md`.
3. Trả lời trong `work/2026-12-08-pro/BAO-CAO-PRO-01.md` (≤ 30 dòng): (a) mình là ai, (b) thấy được `$WS` chưa (liệt kê 3 file đầu của `.agents/inbox/pro/`), (c) hộp cũ trên PC `E:\AI\Claude\hop-viec\pro-ca-nhan\` còn phiếu chưa làm không (tên file, không chép nội dung), (d) chỗ nào trong hướng dẫn mơ hồ.
4. Ghi 1 dòng vào `TU-PRO-2026-12-08-01.md`: `xong phiếu 01, báo cáo ở work/2026-12-08-pro/BAO-CAO-PRO-01.md`.

## Dừng khi
Không gọi được `get_usage`, hoặc không đọc được `$WS`: ghi đúng lỗi vào báo cáo rồi dừng.
