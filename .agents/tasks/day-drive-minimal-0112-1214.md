# Task: Đẩy 2 thư mục minimal 01/12 (17,6 GB) lên Drive rồi gỡ media nặng ở máy

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=180
risk=R2
approved_by=anh-long-14-12
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-14T11:00+07:00
map_note=map/du-lieu/o-dia-va-don-dep.md
muc_tieu_cha=M-NEN
write_scope=work/2026-12-01-minimal-long-ghep/**
write_scope=work/2026-12-01-minimal-nang-cao/**
write_scope=tmp/drive-0112/**
write_scope=map/du-lieu/o-dia-va-don-dep.md
qc=test -s work/2026-12-01-minimal-long-ghep/_DRIVE-MANIFEST.json
qc=test -s work/2026-12-01-minimal-nang-cao/_DRIVE-MANIFEST.json
qc=test -f work/2026-12-01-minimal-long-ghep/team/luat-L1-L7.v2.md
qc=test -d work/2026-12-01-minimal-long-ghep/team/goi-sua-skill
qc=test -f work/2026-12-01-minimal-nang-cao/JOB.md
qc=bash -c 'test $(du -sk work/2026-12-01-minimal-long-ghep work/2026-12-01-minimal-nang-cao | awk "{s+=\$1} END {print s}") -lt 2097152'
qc=bash -c 'test ! -e tmp/drive-0112 || test -z "$(ls -A tmp/drive-0112)"'
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
Anh Long duyệt 14/12: đưa `work/2026-12-01-minimal-long-ghep/` (~10 GB) và `work/2026-12-01-minimal-nang-cao/` (~7,6 GB) lên Google Drive, kiểm khớp từng phần, rồi xoá media nặng ở máy. Giữ lại mọi file chữ vì skill `minimal-talking-head` và bản đồ còn trỏ tới (vd `team/luat-L1-L7.v2.md`, `team/goi-sua-skill/`, `tu-skill/`, `thu2/`, `JOB.md`, `huong-dan/`). Sau khi xong, hai thư mục cộng lại < 2 GB.

## Công cụ (có sẵn, không viết công cụ mới)
- `node tools/gdrive/backup-client.mjs upload <file> --name <tên>`: upload resumable vào thư mục Drive `SoKinL-backup`, in JSON có `id`, `size`, `md5`. Hàm này đọc cả file vào RAM nên **mỗi phần ≤ 1900 MB**.
- Token Drive do `tools/gdrive/drive.mjs` tự nạp. KHÔNG mở, KHÔNG in file khoá (`.secrets/`, `secrets.env`).

## Việc phải làm (làm lần lượt từng thư mục, xong thư mục 1 mới sang thư mục 2; bước nào lỗi thì DỪNG, không xoá gì)
1. Kiểm trước: `bash tools/core/render-lock.sh status` trống; `lsof +D <thư mục>` không có tiến trình nào đang mở file. Có thì DỪNG, ghi vào RESULT.
2. Đóng gói: `mkdir -p tmp/drive-0112`, rồi `tar cf - -C work <tên-thư-mục> | split -b 1900m - tmp/drive-0112/<tên-thư-mục>.tar.part-`. Không nén gzip (media đã nén sẵn).
3. Ghi sha256 và md5 của từng phần (`shasum -a 256`, `md5 -q`).
4. Upload từng phần, tên trên Drive `work-<tên-thư-mục>-1214.tar.part-xx`. So `md5` Drive trả về với md5 ở máy và `size` với số byte ở máy. Lệch phần nào thì upload lại phần đó 1 lần; lệch lần 2 thì DỪNG, không xoá.
5. Ghi `work/<tên-thư-mục>/_DRIVE-MANIFEST.json` gồm: ngày, tổng byte trước khi dọn, danh sách phần (tên, byte, sha256, md5, drive_id), lệnh khôi phục (`cat <các phần> | tar xf - -C work`), và danh sách đường dẫn file đã xoá ở bước 6.
6. Chỉ khi MỌI phần đã khớp: xoá trong thư mục đó các file > 1 MB, **trừ** file chữ (`*.md *.json *.py *.mjs *.js *.ts *.tsx *.txt *.srt *.vtt *.yml *.yaml *.html *.css *.sh *.csv`). Dùng `find ... -type f -size +1M ! -name ...`, xem danh sách trước, đếm số file rồi mới `-delete`. Không xoá thư mục, không đụng file ≤ 1 MB.
7. Xoá các phần `.tar.part-*` trong `tmp/drive-0112/` của thư mục vừa xong.
8. Xong cả 2 thư mục: trong `map/du-lieu/o-dia-va-don-dep.md`, dòng "Nguồn ăn ổ chính đang chạy: vòng `vong-mnc`..." đổi thành ghi chú: 14/12 đã đẩy 2 thư mục minimal 01/12 lên Drive (`SoKinL-backup`, tên `work-...-1214.tar.part-*`), media ở máy đã gỡ, khôi phục theo `_DRIVE-MANIFEST.json`. Chạy `python3 tools/map-lint.py map`.

## Acceptance (đo được)
- [ ] Hai file `_DRIVE-MANIFEST.json` có đủ trường; md5 của mọi phần khớp giữa Drive và máy.
- [ ] Hai thư mục cộng lại < 2 GB; các file chữ skill trỏ tới vẫn còn.
- [ ] `tmp/drive-0112/` rỗng hoặc không còn.
- [ ] Tất cả `qc=` xanh; không đụng file ngoài `write_scope`.
- [ ] RESULT.md ≤ 40 dòng: số GB trước/sau, số phần, số file đã xoá, md5 khớp bao nhiêu/bao nhiêu.

## Điều kiện dừng
Không có mạng hoặc Drive báo lỗi quyền/hết dung lượng → DỪNG, không xoá gì, ghi lỗi (không in token) vào RESULT.
