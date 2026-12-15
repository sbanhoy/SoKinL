# Task: Đo ổ trống và xếp hạng ứng viên dọn an toàn (chỉ đọc)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T00:20+07:00
map_note=khong-doi: chỉ đọc, không xoá gì
muc_tieu_cha=M-NEN
write_scope=.agents/reports/truc-ca-20261215-0017/o-dia/**
qc=test -f .agents/reports/truc-ca-20261215-0017/o-dia/bao-cao.md
qc=test -f .agents/reports/truc-ca-20261215-0017/o-dia/ung-vien.csv
-->

## Mục tiêu
`NOW.md` ghi ổ trống 36.3 GB, dưới ngưỡng 40 GB của `M-NEN` ("ổ luôn ≥40 GB"). Cần một bản đo mới và danh sách ứng viên dọn kèm mức an toàn, để quản lý ra phiếu xoá sau. Task này KHÔNG xoá gì.

## Input
- `NOW.md` mục "4. Đĩa".
- `tools/disk-top.sh` (đọc cách dùng trước khi chạy; chỉ chạy chế độ đọc).
- `.agents/night-queue/tom-lo-c-trinh-anh-1213.md` để không đề xuất trùng lô C.

## Việc phải làm
1. Đo ổ trống hiện tại (số GB), ghi cả thời điểm đo và lệnh đã dùng.
2. Liệt kê tối đa 10 thư mục chiếm chỗ lớn nhất trong workspace và ngoài workspace ở mức được phép đọc; mỗi mục ghi đường dẫn + dung lượng.
3. Chấm mỗi ứng viên: `an-toan` (rác tái sinh được) / `can-duyet` (có dữ liệu người dùng) / `cam` (backup, dữ liệu chưa có bản sao).
4. Với mục `can-duyet`, ghi rõ cần phiếu `xoa-backup` hay cần anh quyết.
5. Không xoá, không nén, không di chuyển file. Không đụng ổ ngoài, không mount/umount.

## Acceptance (đo được)
- [ ] `.agents/reports/truc-ca-20261215-0017/o-dia/bao-cao.md` tồn tại, ≤ 40 dòng, có số GB trống và lệnh đo.
- [ ] `.agents/reports/truc-ca-20261215-0017/o-dia/ung-vien.csv` tồn tại, mỗi dòng `duong_dan,dung_luong_gb,muc_an_toan,ly_do`.
- [ ] Không có lệnh xoá/di chuyển trong log; không ghi file ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc. Cấm `rm`, `mv`, `rsync --delete`, nén, `mount`, `launchctl`.
- Không gọi mạng.
- Thời gian tối đa 20 phút; quá thì dừng và ghi phần còn lại.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
