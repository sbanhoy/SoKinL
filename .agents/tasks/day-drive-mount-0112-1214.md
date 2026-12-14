# Task: Đẩy 2 thư mục minimal 01/12 lên Drive qua ổ Google Drive đã gắn (không xoá gì)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=120
risk=R1
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T11:20+07:00
map_note=khong-doi: lượt này chỉ chép lên Drive, chưa xoá; map sửa ở phiếu xoá sau
muc_tieu_cha=M-NEN
write_scope=work/2026-12-01-minimal-long-ghep/_DRIVE-MANIFEST.json
write_scope=work/2026-12-01-minimal-nang-cao/_DRIVE-MANIFEST.json
qc=test -s work/2026-12-01-minimal-long-ghep/_DRIVE-MANIFEST.json
qc=test -s work/2026-12-01-minimal-nang-cao/_DRIVE-MANIFEST.json
qc=bash -c 'test $(du -sk work/2026-12-01-minimal-long-ghep | cut -f1) -gt 9000000'
-->

## Mục tiêu
Phiếu `day-drive-minimal-0112-1214` FAIL vì token `tools/gdrive` chết (`invalid_grant`). Anh Long 14/12: tiếp tục bằng DSH, không chờ đăng nhập lại. Dùng ổ Google Drive for desktop đã gắn sẵn:
`MOUNT="$HOME/Library/CloudStorage/GoogleDrive-long.luongthanhvan@gmail.com/My Drive/SoKinL-backup"` (thư mục có sẵn). Đích: `$MOUNT/work-0112-1214/`. Ghi ngoài $WS chỉ đúng thư mục đích này (anh duyệt).

## Việc phải làm (từng thư mục một; lỗi thì DỪNG)
1. `test -d "$MOUNT"`; không có thì DỪNG. `render-lock.sh status` trống; `lsof +D` thư mục nguồn rỗng. `df` phải còn ≥ 25 GiB trước mỗi thư mục (DriveFS giữ bản đệm đến khi tải xong).
2. Đóng gói thẳng vào ổ Drive, không qua tmp: `tar cf - -C work <tên> | split -b 1900m - "$MOUNT/work-0112-1214/<tên>.tar.part-"`.
3. Đọc lại từng phần trong ổ (sha256, byte) và so với `tar cf - -C work <tên> | shasum -a 256` tổng (ghép `cat parts | shasum` phải bằng). Lệch → DỪNG.
4. Ghi `work/<tên>/_DRIVE-MANIFEST.json`: ngày, tổng byte nguồn, đích, từng phần (tên, byte, sha256), sha256 tổng, lệnh khôi phục `cat <đích>/<tên>.tar.part-* | tar xf - -C work`, `"da_xoa_may": false`.
5. **KHÔNG xoá file nào ở máy.** Việc xoá chỉ làm ở phiếu sau, khi chỉ huy đã xác nhận Drive tải xong.

## Acceptance
- [ ] 2 manifest đủ trường; sha256 ghép khớp cả 2 thư mục. Nguồn còn nguyên (qc 3).
- [ ] RESULT.md ≤ 25 dòng: số phần, GiB, sha256 tổng, df trước/sau.
