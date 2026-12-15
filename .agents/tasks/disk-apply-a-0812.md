# Task: dọn nhóm A (anh Long duyệt 08/12) — 4 node_modules cũ + tmp, ~4,5 GB

<!-- meta
mode=accept-edits
model=
timeout_min=30
risk=R2
approved_by=anh-long
resource=normal
depends_on=disk-dryrun-0812
subagents=no
constitution=
approved_at=2026-12-08T23:45+07:00
map_note=map/du-lieu/o-dia-va-don-dep.md
muc_tieu_cha=M-NEN
write_scope=.agents/runs/disk-apply-a-0812/**
write_scope=work/2026-12-01-minimal-long-ghep/remotion/node_modules
write_scope=work/2026-11-30-mth-luot3-kin/remotion/node_modules
write_scope=work/2026-11-30-dsh-talking-head-the/remotion/node_modules
write_scope=work/2026-12-01-kin-kallaway-the/remotion/node_modules
write_scope=.studio/tmp/npm-cache
write_scope=tmp/chrome-userloop
write_scope=tmp/eyes
write_scope=tmp/ref
qc=for d in work/2026-12-01-minimal-long-ghep work/2026-11-30-mth-luot3-kin work/2026-11-30-dsh-talking-head-the work/2026-12-01-kin-kallaway-the; do test ! -e $d/remotion/node_modules && test -s $d/remotion/package.json || exit 1; done
qc=test ! -e .studio/tmp/npm-cache && test ! -e tmp/chrome-userloop && test -z "$(find tmp/eyes tmp/ref -type f -mtime +7 2>/dev/null | head -1)"
qc=test -d work/2026-12-01-minimal-nang-cao && test -d skills/minimal-talking-head && test -d .agents/backups && test -s .agents/runs/disk-apply-a-0812/deleted.txt
-->

## Mục tiêu
Anh Long duyệt "nhóm A" trong `.agents/runs/disk-dryrun-0812/de-xuat.md`. Xoá ĐÚNG danh sách dưới, không gì khác. Lấy lại ~4,5 GB.

## Danh sách xoá (chỉ những mục này)
1. Xoá cả thư mục `remotion/node_modules` trong 4 dự án (giữ `package.json`, lockfile, mọi thứ khác):
   - `work/2026-12-01-minimal-long-ghep/remotion/node_modules`
   - `work/2026-11-30-mth-luot3-kin/remotion/node_modules`
   - `work/2026-11-30-dsh-talking-head-the/remotion/node_modules`
   - `work/2026-12-01-kin-kallaway-the/remotion/node_modules`
2. Xoá cả thư mục `.studio/tmp/npm-cache` và `tmp/chrome-userloop`.
3. Trong `tmp/eyes` và `tmp/ref`: CHỈ xoá file cũ hơn 7 ngày (`find <dir> -type f -mtime +7 -delete`), rồi xoá thư mục con rỗng. File mới hơn 7 ngày GIỮ.

## Trước khi xoá mỗi mục
- `test -L` → là symlink thì BỎ QUA, ghi lý do.
- `lsof +D <dir>` (ưu tiên `/usr/sbin/lsof`) có tiến trình giữ file → BỎ QUA mục đó, ghi tên tiến trình.
- `realpath` phải nằm trong workspace `/Users/luongthanhvanlong/VScode/Content Creater`; không thì bỏ qua.

## Cấm
- KHÔNG đụng `work/2026-12-01-minimal-nang-cao/**` (pid 12331 đang giữ khoá render), `skills/minimal-talking-head/**`, `sokinl-ai/**`, `.agents/backups/**`, `.agents/state/**`, `~/` ngoài workspace, `out/`.
- Không dùng glob rộng (`rm -rf work/*/...`); gõ đúng từng đường dẫn đã liệt kê, đặt trong ngoặc kép (đường dẫn có dấu cách).
- Không chạy `npm install` lại. Không `disk-clean.sh --apply`.

## Ghi kết quả
- `.agents/runs/disk-apply-a-0812/deleted.txt`: mỗi mục 1 dòng `<đường dẫn>\t<du -sk trước>\t<đã xoá|bỏ qua: lý do>`.
- RESULT.md: `df -k /` trước/sau (cột Available), tổng KB đã xoá.
