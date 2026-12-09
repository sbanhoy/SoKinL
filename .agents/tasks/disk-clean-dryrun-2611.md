# Task: Job tự dọn ổ — chỉ DRY-RUN (liệt kê ứng viên xoá, không xoá gì)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
# R3 vì chủ đề là xoá dữ liệu. Task này CHỈ dry-run nên được giao DSH với approved_by=anh; phần xoá thật + plist là task R3 khác, anh bấm.
risk=R2
approved_by=anh
approved_at=2026-11-26T09:00+07:00
resource=normal
depends_on=
subagents=no
write_scope=tools/disk-clean/**
write_scope=.agents/runs/disk-clean-dryrun-2611/**
qc=bash tools/night/checks/check-disk-clean-dryrun.sh
qc=bash -n tools/disk-clean/disk-clean.sh
qc=bash -c '! grep -nE "(^|[^A-Za-z_-])(rm|rmdir|unlink|trash|shred)([[:space:]]|$)|-delete|--remove|rsync[^#]*--delete|launchctl|\.plist" tools/disk-clean/disk-clean.sh'
-->

## Bối cảnh
Ổ trống ~32 GiB, mốc 08/12 cần ≥ 40 GB (`map/kenh/lo-trinh.md`). Cần một script LIỆT KÊ thứ có thể dọn để anh duyệt. Task này không xoá, không cài lịch (§0.2, `map/phong-ban/may-launchd.md`: tự dọn 03:30 phải qua 3 ngày dry-run trước).

## LUẬT LÀM VIỆC
- KHÔNG sửa `tools/night/checks/check-disk-clean-dryrun.sh` — chỉ chạy, đọc dòng `FAIL`.
- CẤM tuyệt đối trong mã: `rm`, `rmdir`, `unlink`, `find -delete`, `trash`, `rsync --delete`, `mv` ra ngoài thư mục báo cáo, `launchctl`, tạo/sửa `.plist`. Không có chế độ xoá thật; cờ `--apply` phải in "chưa hỗ trợ (R3)" và thoát mã 2, không đụng gì.
- Không chạy script trên workspace thật khi chưa qua bộ kiểm; khi chạy thật chỉ ĐỌC (`stat`/`du`), ghi duy nhất file báo cáo.
- Không đọc/đo nội dung vùng cấm RM (`rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*`): loại khỏi quét, không in tên file trong đó.
- bash 3.2 (macOS), không cài gói. Đường dẫn có dấu cách phải chạy đúng. Không theo symlink ra ngoài `--root`.

## Hợp đồng CLI (bộ kiểm dựa vào đúng chỗ này)
`bash tools/disk-clean/disk-clean.sh [--root <dir>] [--report <file>] [--min-age-days N]` (mặc định root = gốc workspace, N=7, report = `.agents/runs/disk-clean-dryrun-2611/report.txt`). Mặc định là dry-run; không có cờ nào khác.
- Ứng viên = FILE thường (không symlink) có mtime cũ hơn N ngày, nằm dưới thư mục tên `tmp`, `.cache` hoặc `render-cache` ở độ sâu bất kỳ dưới root.
- Danh sách cấm (bỏ qua cả cây, không bao giờ xuất hiện trong báo cáo hay stdout, kể cả ở dạng "đã bỏ qua"): `skills/minimal-talking-head/`, `sokinl-ai/`, `history/`, mọi đường dẫn có `master` trong tên file (`out/*master*`), `work/*/input/`, `.agents/state/`, `.git/`, `rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay-*`.
- Báo cáo (ghi vào `--report`, đồng thời in ra stdout): mỗi ứng viên một dòng `CANDIDATE<TAB><bytes><TAB><đường dẫn tương đối root>`; dòng cuối `TOTAL_BYTES=<tổng bytes các ứng viên>` và `COUNT=<số ứng viên>`. Bytes = kích thước file (`stat`), tổng phải khớp từng dòng.
- Thoát 0 khi chạy dry-run thành công; root không tồn tại → mã 2.

## Acceptance (đo được)
- [ ] `check-disk-clean-dryrun.sh` → `KẾT LUẬN: PASS N/N`
- [ ] 3 qc ở meta xanh, grep cấm không bắt dòng nào
- [ ] Không file nào ngoài `write_scope` bị đổi (`git status --short` chỉ thấy `tools/disk-clean/` và `.agents/runs/disk-clean-dryrun-2611/`)
- [ ] RESULT.md có mục `Lệch spec`; RESULT.json đúng hợp đồng `{"status":..., "files":[...], "qc":[{"cmd":..., "status":"PASS|FAIL"}], "lech_spec":[]}`
- [ ] KHÔNG tự chạy trên workspace thật để "thử"; báo cáo thật do quản lý chạy sau.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `~/claude-bridge/**`, `AGENTS.md`, plist, gate-lock; không commit.
