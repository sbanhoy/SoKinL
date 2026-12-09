# Task: P13 — ledger-sync.mjs dựng sổ run-ledger.csv từ .agents/runs

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("OK, tiến hành đi em. Giao việc đơn giản cho DSH" — sửa 25 lỗi DSH, 24/11/2026)
approved_at=2026-11-24T18:30+07:00
resource=light
subagents=no
write_scope=tools/night/ledger-sync.mjs
write_scope=.agents/state/run-ledger.csv
write_scope=_archive/run-ledger-20261124.csv
write_scope=.agents/runs/p13-ledger-sync/**
qc=bash tools/night/checks/check-ledger-sync.sh
qc=node tools/night/ledger-sync.mjs
qc=grep -E '^w5-wire,' .agents/state/run-ledger.csv | grep -qF ',failed,'
qc=grep -E '^w1-price,' .agents/state/run-ledger.csv | grep -qF ',done,'
qc=test "$(tail -n +2 .agents/state/run-ledger.csv | wc -l)" -ge "$(ls -d .agents/runs/*/ | wc -l)"
-->

## Bối cảnh
Sổ `.agents/state/run-ledger.csv` dừng từ 13/11 dù có hơn 130 run sau đó (lỗi P13). Cần một tool máy tự dựng sổ từ chính các thư mục run.

## LUẬT LÀM VIỆC
- KHÔNG sửa và KHÔNG cần đọc kỹ `tools/night/checks/check-ledger-sync.sh` — chỉ chạy, đọc dòng `FAIL`. Đây là bộ kiểm của quản lý.
- Node thuần (ESM, `node:fs`, `node:path`), không cài package. Nghĩ ngắn, viết gọn (< 200 dòng).
- Không mở `err.txt`/`out.txt`/`prompt.txt` của các run (có thể chứa mảnh token). Tool chỉ đọc: `started`, `finished`, `exit`, `RESULT.json`, `QC.json`.

## Việc phải làm
1. Trước khi chạy tool lần đầu trên sổ thật: chép `.agents/state/run-ledger.csv` hiện có sang `_archive/run-ledger-20261124.csv` (cp, không xoá).
2. Viết `tools/night/ledger-sync.mjs`:
   - CLI: `node tools/night/ledger-sync.mjs [--runs <dir>] [--out <file>]`. Mặc định `--runs .agents/runs`, `--out .agents/state/run-ledger.csv` (tính từ thư mục làm việc). Thư mục runs không tồn tại → in lỗi, exit 2.
   - Header cố định: `id,started,finished,sec,exit,result_status,qc_pass,qc_total,note`.
   - Mỗi thư mục con trong runs = 1 dòng, `id` = tên thư mục.
     - `started`/`finished`: đọc số giây epoch trong file cùng tên, đổi ra giờ máy dạng `YYYY-MM-DD HH:MM:SS`; không có file → rỗng.
     - `sec` = finished − started (cả hai có thì mới ghi). `exit` = nội dung file `exit` (trim), không có → rỗng.
     - `result_status`: `RESULT.json` đọc được và có `status` chuỗi → giá trị đó; không có RESULT.json mà có `started` và chưa có `exit` → `running`; còn lại → `missing`.
     - `qc_total` = `QC.json.total`, `qc_pass` = `total − failed`; không có QC.json → rỗng cả hai.
     - `note`: nếu sổ cũ đã có dòng cùng id thì giữ nguyên note cũ; không có thì rỗng.
   - Upsert: dòng trong sổ cũ mà id không còn thư mục run → giữ NGUYÊN VĂN dòng đó. Mỗi id chỉ 1 dòng.
   - CSV đúng chuẩn: trường có `,` `"` hoặc xuống dòng thì bọc `"…"`, `"` nhân đôi. Đọc sổ cũ cũng phải hiểu trường bọc ngoặc.
   - Thứ tự tất định: dòng có `started` xếp theo started tăng dần rồi theo id; dòng không có started xếp cuối theo id. Chạy 2 lần liên tiếp phải ra file y hệt.
   - Ghi nguyên tử: ghi file tạm cạnh `--out` rồi `rename`.
   - In 1 dòng tóm tắt: `ledger: N dòng (mới X, cập nhật Y, giữ Z)`.
3. Chạy đủ các `qc=` trong meta. Fail thì sửa tối đa 2 vòng.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `~/claude-bridge/**`, không sửa bộ kiểm, không restart, không render, không commit.

## Acceptance (đo được)
- [ ] `bash tools/night/checks/check-ledger-sync.sh` → `KẾT LUẬN: PASS 12/12`
- [ ] Sổ thật có dòng `w5-wire` (failed) và `w1-price` (done); số dòng ≥ số thư mục run
- [ ] Bản cũ nằm ở `_archive/run-ledger-20261124.csv`
- [ ] RESULT.md + RESULT.json ở `.agents/runs/p13-ledger-sync/`
