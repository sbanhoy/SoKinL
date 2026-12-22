# Task: Kiểm kê ổ đĩa hiện tại và lập danh sách ứng viên lô C

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
approved_at=2026-12-22T15:03:00+07:00
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
map_note=khong-doi: chỉ đo và báo cáo, không đổi hệ thống
muc_tieu_cha=M1208-O40
write_scope=.agents/reports/kiem-ke-o-dia-lo-c-1222/**
qc=test -s ".agents/reports/kiem-ke-o-dia-lo-c-1222/BAO-CAO.md"
-->

## Mục tiêu
Đo lại dung lượng ổ trống thực tế và lập danh sách ứng viên lô C để trình anh duyệt; chỉ báo cáo, không xoá hay di chuyển file.

## Input
- `NOW.md` mục 4 (Đĩa) và kế hoạch ngày `.agents/state/team/ke-hoach-2026-12-22.json` (mục đầu).
- `map/kenh/lo-trinh.md` mốc `M1208-O40`.
- Số liệu `df -h` và liệt kê kích thước thư mục/file trong workspace (chỉ đọc số liệu).

## Việc phải làm
1. Ghi số GB trống hiện tại và nêu rõ chênh lệch nếu kế hoạch ghi 9,9 GB còn `NOW.md` ghi 17,9 GB.
2. Liệt kê tối đa 10 ứng viên dọn được kèm đường dẫn tương đối, dung lượng, rủi ro và lý do đề xuất.
3. Không xoá, không chuyển file; ghi báo cáo `.agents/reports/kiem-ke-o-dia-lo-c-1222/BAO-CAO.md`.

## Acceptance (đo được)
- [ ] `.agents/reports/kiem-ke-o-dia-lo-c-1222/BAO-CAO.md` tồn tại, có số GB trống và ≥ 3 ứng viên kèm dung lượng.
- [ ] Không có lệnh xoá/di chuyển nào được chạy.
- [ ] Tất cả `qc=` pass.

## Ràng buộc
- Chỉ ghi trong `.agents/reports/kiem-ke-o-dia-lo-c-1222/**`.
- Không xoá file, không gọi mạng, không ghi vào `.agents/night-queue/` thật.
- Thời gian tối đa 20 phút.

## Lệch spec
không

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
