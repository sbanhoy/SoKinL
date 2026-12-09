# Task: Sửa nhỏ quy trình v2 — hàng đợi ca đêm tránh daemon cũ, sổ chạy đủ run, bộ kiểm trong CI

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T08:00+07:00
resource=normal
depends_on=c13-process-v2
subagents=no
write_scope=tools/night/**
write_scope=.agents/night-queue/**
write_scope=.agents/queue/README.md
write_scope=.agents/PROTOCOL.md
write_scope=.agents/README.md
write_scope=.agents/WORKER.md
write_scope=.agents/state/run-ledger.csv
write_scope=AGENTS.local.md
write_scope=tmp/ci/**
write_scope=.agents/runs/c13-fixups-process/**
qc=bash -n tools/night/night-run.sh
qc=bash tools/night/night-run.sh --dry-run --queue tools/night/fixtures/queue
qc=bash tools/night/night-run.sh --dry-run
qc=test -f .agents/night-queue/README.md
qc=! grep -n "agents/queue" .agents/PROTOCOL.md tools/night/night-run.sh tools/night/README.md
qc=node tools/night/brief.mjs --date 2026-11-13 --out tmp/ci/brief-test.md && grep -q "c13-core-fix-a" tmp/ci/brief-test.md
-->

## Mục tiêu
Task `c13-process-v2` phát hiện daemon cũ `com.sokinl.agy-worker` (cầu Gemini đã chết) vẫn canh thư mục `.agents/queue/` và tự chuyển file trong đó sang `.done`. Hàng đợi ca đêm mới KHÔNG được dùng chung thư mục với daemon cũ. Việc nhỏ, sửa thẳng.

## Việc phải làm
1. Đổi thư mục hàng đợi ca đêm sang **`.agents/night-queue/`** (kèm `.running/ .done/ .failed/ .blocked/`): mặc định của `tools/night/night-run.sh`, mọi nhắc tới trong `tools/night/README.md`, `.agents/PROTOCOL.md` §6 (chỉ sửa đúng đường dẫn, giữ nguyên phần còn lại), `.agents/README.md`, `.agents/WORKER.md`, `AGENTS.local.md` §19, `tools/night/brief.mjs` (mục "Chờ anh duyệt" đọc `.agents/night-queue/.blocked/`), file mẫu plist. Tạo `.agents/night-queue/README.md` (nội dung từ `.agents/queue/README.md` cũ, sửa đường dẫn). Trong `.agents/queue/README.md` chỉ để lại 3 dòng: thư mục này thuộc daemon cũ `agy-worker`, hàng đợi ca đêm ở `.agents/night-queue/`. KHÔNG tắt daemon cũ, KHÔNG sửa plist (việc anh duyệt).
2. `night-run.sh`: trước khi chạy mỗi task, nếu phát hiện tiến trình `dsh headless` khác đang chạy (`pgrep -f "dsh.*headless"` hoặc file `pid` còn sống trong `.agents/runs/*/pid`) thì chờ tối đa 10 phút rồi mới chạy (tránh 2 phiên cùng sửa một vùng); ghi rõ trong log. `--dry-run` in cả tình trạng này.
3. Sổ chạy: nạp bổ sung vào `.agents/state/run-ledger.csv` các run `c13-*` còn thiếu (đọc `started/finished/exit` + `QC.json` + `RESULT.json` trong `.agents/runs/c13-*/`), không tạo dòng trùng id.
4. `tools/night/README.md` thêm mục "Chạy tay một task ban ngày" (3 lệnh: đặt task, chạy, kiểm độc lập) và mục "Dừng khẩn cấp" (`touch .agents/STOP`).

## Acceptance
- [ ] 6 lệnh `qc=` pass. RESULT liệt kê mọi file đã đổi đường dẫn và 10 dòng cuối của sổ chạy.

## Ràng buộc
- Không cài LaunchAgent, không `launchctl`, không gửi Telegram, không chạy `night-run.sh` thật. Không sửa `AGENTS.md`.
- Thời gian tối đa 25 phút.
