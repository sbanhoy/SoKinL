# Task: Đo trạng thái thật của Drive mount và RM (chỉ đọc), chốt còn thiếu gì trước khi làm mốc DRIVE

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-09T17:04+07:00
map_note=map/kenh/lo-trinh.md: mục "Hiện trạng so với mốc 08/12" cần dòng trạng thái DRIVE mới
muc_tieu_cha=M1208-DRIVE
write_scope=.agents/runs/do-trang-thai-drive-rm-0912/**
qc=test -s .agents/runs/do-trang-thai-drive-rm-0912/DRIVE-RM.md
qc=grep -c "M1208-DRIVE" .agents/runs/do-trang-thai-drive-rm-0912/DRIVE-RM.md
-->

## Mục tiêu
Mốc `M1208-DRIVE` ("RM ra khỏi bản lên Drive. Drive mount + thử khôi phục") đã quá hạn từ 08/12 và kế hoạch ngày đang hoãn vì ổ thấp. Trước khi hoãn tiếp cần biết chính xác đang thiếu cái gì: mount có sống không, RM còn trong bản không, cần bao nhiêu dung lượng. Đo bằng lệnh, không đoán.

## Input (chỉ đọc)
- `map/kenh/lo-trinh.md` mục "Mốc" dòng `M1208-DRIVE`.
- `mount | grep -i drive`, `ls -la ~/Library/CloudStorage/` (chỉ đọc tên mount, không mở nội dung).
- `df -h .`; tìm tham chiếu "RM" trong `sokinl-ai/` bằng `grep -rl` (chỉ đọc tên file, không sửa).
- `NOW.md` mục 4 (đĩa trống).

## Việc phải làm
1. Ghi 4 dòng trạng thái: mount Drive (có/không, đường dẫn) · RM còn trong bản (file nào, đường dẫn) · dung lượng cần để mount + khôi phục (ước lượng, ghi cách ước lượng) · ổ trống hiện tại.
2. Kết luận một câu: làm được ngay / phải chờ dọn ổ / phải chuyển anh, kèm lý do đo được.
3. Tuyệt đối không mount, không upload, không copy, không xoá.

## Acceptance (đo được)
- [ ] `DRIVE-RM.md` tồn tại và chứa chuỗi `M1208-DRIVE`.
- [ ] Có 4 dòng trạng thái, mỗi dòng kèm lệnh đã chạy hoặc file đã xem.
- [ ] Có đúng một câu kết luận.
- [ ] Không ghi ngoài `.agents/runs/do-trang-thai-drive-rm-0912/`, không tạo mount.

## Ràng buộc
- Chỉ đọc. Không mount/umount, không mạng, không xoá, không push, không launchctl.
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`.
- Thời gian tối đa: 25 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
