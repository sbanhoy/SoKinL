# Task: Xoá kits/kit-samples-1103/kinetic-type/node_modules (381 MB)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R1
superpowers=off
approved_by=anh-long-14-12
resource=normal
depends_on=ra-kit-samples-1103-1214
subagents=no
constitution=
approved_at=2026-12-14T22:50+07:00
map_note=map/du-lieu/o-dia-va-don-dep.md
muc_tieu_cha=M-NEN
write_scope=kits/kit-samples-1103/kinetic-type/node_modules/**
qc=test ! -e kits/kit-samples-1103/kinetic-type/node_modules
qc=test -f kits/kit-samples-1103/kinetic-type/package.json
qc=test -f kits/kit-samples-1103/kinetic-type/package-lock.json
qc=git diff --quiet -- kits/
qc=test -z "$(git status --porcelain -- kits/)"
-->

## Mục tiêu
Anh Long duyệt 14/12 22:50: thu hồi 381 MB. Phiếu rà `ra-kit-samples-1103-1214` đã chứng minh: node_modules không vào git (`.gitignore:112`), lockfile v3 khớp, `npm ci` tạo lại được, không tool nào đọc lúc chạy.

## Việc phải làm
1. Kiểm trước: `git ls-files kits/kit-samples-1103/kinetic-type/node_modules | wc -l` phải = 0; khác 0 thì DỪNG, không xoá. Ghi `du -sk` trước khi xoá.
2. `rm -rf kits/kit-samples-1103/kinetic-type/node_modules` (đúng đường dẫn này, không gì khác).
3. Ghi `df -h /System/Volumes/Data` sau khi xoá.

## Điều kiện dừng
- Chỉ xoá đúng một thư mục trên. Không `npm install`, không đụng file khác trong `kits/`.

## Acceptance
- [ ] Mọi `qc=` xanh. RESULT.md ≤ 8 dòng: kB đã xoá, dung lượng trống sau xoá.
