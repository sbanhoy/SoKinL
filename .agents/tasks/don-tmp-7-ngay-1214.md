# Task: Dọn `tmp/` của repo, xoá file cũ hơn 7 ngày

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T11:00+07:00
map_note=khong-doi: chỉ dọn file tạm một lần, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=tmp/**
qc=bash -c 'test $(find tmp -type f -mtime +7 ! -name "*.lock" ! -path "tmp/drive-0112/*" | wc -l) -eq 0'
qc=bash -c 'test -d tmp'
-->

## Mục tiêu
Anh Long duyệt 14/12 (đề xuất Gem, mục 1): xoá file trong `tmp/` của repo cũ hơn 7 ngày (đo lúc giao: 675 file, `tmp/` ~498 MB). Giữ khoá và file đang mở.

## Việc phải làm
1. `bash tools/core/render-lock.sh status` phải trống; không trống thì DỪNG.
2. Lập danh sách: `find tmp -type f -mtime +7 ! -name '*.lock' ! -path 'tmp/drive-0112/*'`. Bỏ khỏi danh sách mọi file `lsof` báo đang mở.
3. Ghi số file + tổng byte, rồi xoá đúng danh sách đó. Sau đó `find tmp -mindepth 1 -type d -empty -delete` (không xoá chính `tmp/`).
4. `du -sh tmp` trước và sau.

## Acceptance
- [ ] `qc=` xanh; không đụng ngoài `tmp/`.
- [ ] RESULT.md ≤ 15 dòng: số file đã xoá, MB trước/sau, file bị bỏ qua vì đang mở (nếu có).
