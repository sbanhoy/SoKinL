# Task: disk-clean có --apply cho allowlist, dry-run "sạch", cổng 3 lần sạch liên tiếp (P0.5 plan sokinl-tu-chay)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
# R2: thêm khả năng xoá, nhưng worker chỉ chạy trên cây giả; chạy thật + plist là việc của quản lý (R3)
risk=R2
approved_by=anh
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-26T23:30+07:00
map_note=map/du-lieu/o-dia-va-don-dep.md
muc_tieu_cha=M1208-O40
write_scope=tools/disk-clean/disk-clean.sh
write_scope=tools/disk-clean/apply.mjs
write_scope=tools/disk-clean/allowlist.txt
write_scope=tools/disk-clean/apply.test.mjs
write_scope=map/du-lieu/o-dia-va-don-dep.md
write_scope=.agents/runs/p05-disk-apply-2711/**
qc=bash tools/night/checks/check-p05-disk-apply-2711.sh
qc=bash tools/night/checks/check-disk-clean-dryrun.sh
qc=bash -n tools/disk-clean/disk-clean.sh
qc=bash -c '! grep -nE "(^|[^A-Za-z_-])(rm|rmdir|unlink|trash|shred)([[:space:]]|$)|-delete|--remove|rsync[^#]*--delete|launchctl|\.plist" tools/disk-clean/disk-clean.sh'
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`tools/disk-clean/disk-clean.sh` vẫn dry-run mặc định (bộ kiểm cũ phải xanh), thêm: allowlist tường minh, định nghĩa dry-run **sạch**, lịch sử dry-run, và `--apply` chỉ chạy khi **3 lần dry-run sạch liên tiếp**; việc xoá nằm trong helper riêng `tools/disk-clean/apply.mjs`, helper tự kiểm lại từng file.

## Cấm (đọc trước)
- **KHÔNG chạy `disk-clean.sh` trên workspace thật hay thư mục thật nào, kể cả dry-run** (dry-run thật sẽ ghi lịch sử, tự đếm vào cổng 3 lần). Chỉ chạy với `--root` trong `mktemp -d`. Lịch sử thật do quản lý/plist tạo.
- Không xoá file thật nào. Không `launchctl`, không tạo/sửa `.plist`, không `tmutil`/snapshot, không đụng `~/Library`.
- `disk-clean.sh` **không được chứa** (kể cả trong comment) các từ khoá bộ kiểm cũ cấm: `rm`, `rmdir`, `unlink`, `trash`, `shred` đứng riêng, `-delete`, `--remove`, `rsync --delete`, `launchctl`, `.plist`. Việc xoá chỉ nằm trong `apply.mjs`.
- Không sửa `tools/night/checks/**` (bộ kiểm có khoá). Không sửa `skills/minimal-talking-head/**`, `sokinl-ai/**`.
- bash 3.2 (macOS): không `mapfile`, không mảng kết hợp, không `${x,,}`; mảng rỗng với `set -u` phải bọc an toàn. Đường dẫn có dấu cách phải chạy đúng.

## Hợp đồng `disk-clean.sh`
Giữ nguyên mọi hành vi cũ (quét thư mục tên `tmp|.cache|render-cache`, vùng cấm, bỏ tên chứa `master`, không theo symlink, `--root/--report/--min-age-days`, mã thoát 2 khi root không tồn tại). Thêm:

1. **Allowlist** `tools/disk-clean/allowlist.txt`: dòng `#` và dòng trống bỏ qua; đúng 3 mẫu `*/tmp/*`, `*/.cache/*`, `*/render-cache/*`. Mẫu là glob bash so với `"/<đường-tương-đối>"` (`*` khớp cả `/`). Cờ `--allowlist <file>` thay file khác. Vùng cấm luôn thắng allowlist.
2. **Báo cáo**: file quét được mà khớp allowlist → `CANDIDATE\t<bytes>\t<rel>` (như cũ); không khớp → `OUTSIDE\t<bytes>\t<rel>`. Cuối báo cáo, đúng thứ tự:
   `TOTAL_BYTES=` (chỉ CANDIDATE) · `COUNT=` · `OUTSIDE_COUNT=` · `OUTSIDE_BYTES=` · `PREV_TOTAL_BYTES=<số|->` · `CLEAN=<1|0>`. Stdout = nội dung báo cáo (như cũ). Stdout/báo cáo không được chứa chữ `master`, `history/`, `.agents/state`, tên vùng cấm (bộ kiểm cũ soi).
3. **Mặc định đường dẫn**: không có `--report` → `<ROOT>/.agents/state/disk-clean/report.txt`. Thư mục trạng thái = thư mục chứa report: `history.tsv` (lịch sử), `deleted.tsv` (sổ xoá).
4. **Lịch sử** `history.tsv`, mỗi lần dry-run (và mỗi lần apply thành công) nối 1 dòng, 9 cột TAB:
   `epoch  mode(dry|apply)  root  min_age  allowlist_sha  count  total_bytes  outside_count  clean(1|0)`
   - `root` = giá trị `ROOT` sau dòng `ROOT="$(cd "$ROOT" && pwd)"` hiện có; `allowlist_sha` = `shasum -a 256 <file allowlist> | cut -c1-64`.
   - "Cùng khoá" = cùng `root`, `min_age`, `allowlist_sha`. Apply bị từ chối **không** ghi dòng.
5. **Sạch**: `CLEAN=1` khi `OUTSIDE_COUNT=0` **và** (chưa có dòng `dry` cùng khoá trước đó, **hoặc** `total − prev_total ≤ max(prev_total/5, 104857600)`). `prev_total` = cột 7 của dòng `dry` cùng khoá gần nhất. Chỉ **tăng** mới tính lệch (giảm do đã dọn là bình thường); sàn 100 MiB để tổng nhỏ không chập chờn.
6. **`--apply`**, kiểm theo đúng thứ tự, từ chối thì in `REFUSED: <lý do>` và exit 2, không đổi gì:
   1. Root bị cấm: `/`, `/System*`, `/Library*`, `/Applications*`, `/Volumes*`, `/private/var/vm*`, `$HOME` (so với `$(cd "$HOME" && pwd)`), `$HOME/Library` và mọi thứ bên trong.
   2. Cổng: 3 dòng `dry` cùng khoá **gần nhất** đều `clean=1`, và dòng mới nhất cách hiện tại ≤ 86400 giây.
   3. Đang render: `pgrep -f "${DISK_CLEAN_BUSY_PATTERN:-ffmpeg|remotion|hyperframes|chrome-headless}"` có kết quả → in `BUSY: …`, **exit 3**.
   4. Quét mới (ghi đè report): `OUTSIDE_COUNT` phải 0; tổng mới không tăng quá ngưỡng ở mục 5 so với dòng dry mới nhất; tổng mới ≤ 5368709120 (5 GiB).
   5. Gọi `node "$SCRIPT_DIR/apply.mjs" --root "$ROOT" --report "$REPORT" --ledger "<thư mục trạng thái>/deleted.tsv" --min-age-days N --allowlist "<file>"`; thành công thì nối dòng `apply` vào lịch sử, exit 0.

## Hợp đồng `apply.mjs` (node built-in, không thư viện ngoài)
- Đọc các dòng `CANDIDATE\t<bytes>\t<rel>` của report; **tự kiểm lại từng dòng**, chỉ xoá (`fs.unlinkSync`) khi tất cả đúng: `rel` không tuyệt đối, không có đoạn `..`/`.`/rỗng · không thuộc vùng cấm (`skills/minimal-talking-head/`, `sokinl-ai/`, `.agents/state/`, đoạn `history`, `rm-bridge`, `rm-snapshot`, `.git`, `data/company`, `labs/vay-*`, `work/*/input` ở mọi độ sâu) · tên không chứa `master` · khớp allowlist · `lstat` là file thường, không symlink · `realpath` của file = `<realpath root>/<rel>` (cha không phải symlink) · cũ hơn `min-age-days` · `lsof -t <file>` (ưu tiên `/usr/sbin/lsof`) rỗng; không chạy được lsof thì bỏ qua file đó.
- In `DELETED <rel>`; bỏ qua in `SKIP <rel> <lý do>`, riêng vùng cấm in `SKIP [vung-cam]` **không kèm đường dẫn**. Dòng cuối `APPLY: xoá <n> file, <bytes> byte, bỏ qua <k>`.
- Mỗi file xoá nối `deleted.tsv`: `<ISO>\t<bytes>\t<rel>` (3 cột). Chỉ xoá file, không xoá thư mục.
- `apply.test.mjs` (tuỳ chọn, `node:test`, chỉ trong `os.tmpdir()`).

## `map/du-lieu/o-dia-va-don-dep.md`
- Mục "Job tự dọn": allowlist 3 mẫu, định nghĩa sạch, `history.tsv`/`deleted.tsv` ở `.agents/state/disk-clean/`, cổng 3 lần sạch + ≤24h, trần 5 GiB, exit 2/3. Ghi rõ plist `com.sokinl.disk-clean` CHƯA cài (quản lý làm). Cập nhật `cap_nhat:`.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-p05-disk-apply-2711.sh` → `KẾT LUẬN: PASS`
- [ ] `bash tools/night/checks/check-disk-clean-dryrun.sh` → `KẾT LUẬN: PASS`
- [ ] Các `qc=` còn lại xanh
- [ ] Không chạy disk-clean trên thư mục thật; không đụng file ngoài `write_scope`
- [ ] RESULT.json đúng hợp đồng; RESULT.md có mục **Lệch spec**

## Ngoài phạm vi (quản lý làm sau, R3)
- Chạy dry-run thật hằng ngày, plist `com.sokinl.disk-clean` (dry rồi `--apply`, 03:30 lệch giờ backup), mở rộng allowlist. Mốc `df ≥ 37 GB` của P0.5 **không** đạt được bằng task này (dọn tự động chỉ ~0,1 GB); xem `.agents/state/de-xuat-o-dia-2611.md`.

## Điều kiện dừng
- Bộ kiểm có khoá FAIL vì chính bộ kiểm sai → dừng, `status=blocked`, ghi rõ mục và lý do; không sửa bộ kiểm.
- Hai bộ kiểm mâu thuẫn nhau → dừng, blocked.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
