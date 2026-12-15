# Task: P06 — gate-lock.mjs: khoá hash các bộ kiểm

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("OK, làm theo đề xuất" — đợt R1 kế tiếp, 24/11/2026)
approved_at=2026-11-24T22:20+07:00
resource=light
subagents=no
write_scope=tools/night/gate-lock.mjs
write_scope=.agents/runs/p06-gate-lock/**
qc=bash tools/night/checks/check-gate-lock.sh
qc=node --check tools/night/gate-lock.mjs
-->

## Bối cảnh
Cổng QC nằm trong workspace, worker có thể sửa bộ kiểm để dễ qua (lỗi P06). Tool này chụp hash mọi file bộ kiểm; quản lý lưu bản chụp NGOÀI workspace và cho `verify-task.sh` kiểm trước mỗi lần chấm (việc gắn không thuộc task này).

## Việc
Viết `tools/night/gate-lock.mjs` (Node thuần ESM, < 120 dòng):
- `snapshot [--root <dir>] --out <file>`: duyệt đệ quy mọi file thường dưới 3 thư mục tương đối `tools/night/checks/`, `tools/studio-ci/checks/`, `tools/kit-gate/` của root (bỏ qua mọi đường dẫn có `node_modules`, `.DS_Store`). Ghi JSON (2 dấu cách) `{"createdAt": ISO, "files": {"<đường dẫn tương đối, dùng />": "<sha256 hex>"}}`, khoá sắp xếp tăng dần. Thư mục nào không tồn tại thì bỏ qua.
- `verify [--root <dir>] --lock <file>`: so hiện trạng với bản chụp. Khớp hết → in `gate-lock: OK (<n> file)`, exit 0. Lệch → in từng dòng `SỬA <path>` / `THÊM <path>` / `MẤT <path>`, exit 1. File lock không đọc được → exit 2.
- Mặc định `--root` = workspace (thư mục cha của `tools/`, tính từ vị trí script). Lệnh sai/thiếu → in cách dùng, exit 2.
- Không chạy snapshot lên đường dẫn ngoài workspace.

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**`. RESULT.md có mục `Lệch spec`. RESULT.json ĐÚNG MẪU: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
