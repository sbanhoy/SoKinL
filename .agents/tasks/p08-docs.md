# Task: P08 phần tài liệu — PROTOCOL.md, result.schema.json v2, MODEL-ROUTING.md khớp AGENTS.md v3

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("Duyệt, áp v3" — AGENTS.md v3, 25/11/2026)
approved_at=2026-11-25T07:20+07:00
resource=light
subagents=no
write_scope=.agents/PROTOCOL.md
write_scope=.agents/result.schema.json
write_scope=.agents/MODEL-ROUTING.md
write_scope=.agents/runs/p08-docs/**
qc=bash tools/night/checks/check-p08-docs.sh
-->

## Bối cảnh
Anh Long vừa duyệt và áp AGENTS.md v3 (commit 766f746). Đọc `AGENTS.md` §0, §0.1, §0.2, §10, §16 và `.agents/proposals/AGENTS-md-v3.md` trước. Ba tài liệu dưới đây còn ghi theo mô hình cũ, cần sửa cho khớp. Sửa tối thiểu, giữ giọng văn và cấu trúc cũ, không viết lại phần đúng.

## Việc
1. `.agents/PROTOCOL.md`:
   - Bảng §1 dòng "Quản lý": Claude PC điều phối; Claude Mac làm tại chỗ khi PC giao; một thời điểm chỉ một bản giao việc cho DSH.
   - Dòng "Claude gọi DSH qua SSH…": đổi thành gọi qua `~/claude-bridge/run-task.sh <id>` (detached) rồi `verify-task.sh <id>`; wrapper tự ghi RESULT dự phòng, sổ run, sổ token; `verify-task` từ chối khi bộ kiểm bị sửa (gate-lock).
   - §2: thêm 1 dòng quy đổi meta cũ: `risk=normal|low` = R1, `risk=high` = R3.
   - §3 bước 4: ban ngày dùng `run-task.sh`.
   - §4 mục 4: RESULT.json theo `.agents/result.schema.json` (status, files, qc[{cmd,status}], lech_spec).
   - §10: thêm 1 dòng "Khi chạy headless: WORKER.md > PROTOCOL.md > AGENTS.md cho phần quy trình (AGENTS.md đầu file)" và 1 dòng trỏ AGENTS.md §16 (cấm đụng `skills/minimal-talking-head/` tới 15/12).
   - Tổng thay đổi file ≤ 40 dòng (thêm + xoá).
2. `.agents/result.schema.json`: viết lại thành JSON Schema v2 (≤ 50 dòng) khớp `tools/night/result-check.mjs`: `required: ["status","files","qc"]`; `status` enum `["done","failed","blocked"]`; `files` mảng chuỗi; `qc` mảng object `required ["cmd","status"]` (thêm `evidence` tuỳ chọn); `lech_spec` mảng chuỗi; `summary`, `assumptions`, `risks`, `needs_user`, `next` tuỳ chọn. Bỏ `files_written`. Không sửa `result-check.mjs`.
3. `.agents/MODEL-ROUTING.md`: dòng bảng `| \`free\` | reflection/beam:free | ...` đổi model thành `deepseek-v4.1-flash` và ghi chú "beam:free bị Command Code chặn 403 từ 09/11; không còn đường 0đ". KHÔNG đụng các dòng khác (file đang có sửa dở của người khác).

## Kết thúc
Chạy đủ `qc=`; fail thì sửa tối đa 2 vòng. KHÔNG đọc/sửa `tools/night/checks/**`. RESULT.md có mục `Lệch spec`. RESULT.json đúng mẫu: {"status":"done|failed|blocked","files":[...],"qc":[{"cmd":"...","status":"PASS|FAIL"}],"lech_spec":[]}.
