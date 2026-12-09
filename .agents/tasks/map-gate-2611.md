# Task: cổng bản đồ A — `tools/map-gate.mjs` + chặn trong `chat-handoff.sh`

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=R1
approved_by=anh
approved_at=2026-11-26T20:15+07:00
resource=normal
depends_on=
subagents=no
constitution=
write_scope=tools/map-gate.mjs
write_scope=tools/map-gate.test.mjs
write_scope=tools/chat-handoff.sh
write_scope=.agents/runs/map-gate-2611/**
qc=bash tools/night/checks/check-map-gate-2611.sh
qc=node --test tools/map-gate.test.mjs
-->

## Mục tiêu
Chat không bàn giao được (`chat-handoff.sh new`) khi trong 8 giờ qua đã đổi file hệ thống mà không sửa file nào trong `map/`, trừ khi ghi `--map-ok "<lý do>"`. Lúc bàn giao, graphify tự dựng lại nếu code đổi. Có lệnh `stale` liệt kê ghi chú bản đồ cũ.

## Đọc trước (bắt buộc)
- Spec: `docs/superpowers/specs/2026-11-26-cong-ban-do-design.md`
- Plan: `docs/superpowers/plans/2026-11-26-cong-ban-do.md`, mục **Global Constraints**, **Review Focus**, **Task 1** (Interfaces + 14 ca test + Step 3–6). Làm đúng tên lệnh, cờ, exit code, định dạng dòng đầu `# Bản đồ cũ: N ghi chú`.
- File đang có: `tools/chat-handoff.sh` (108 dòng, cổng plan ở nhánh `new`), `tools/plan-gate.mjs` (khuôn Node của một cổng).

## Việc phải làm
1. Viết `tools/map-gate.test.mjs` theo danh sách ca test của plan Task 1 Step 1 (repo git tạm trong `os.tmpdir()`, ngày commit cố định qua `GIT_AUTHOR_DATE`/`GIT_COMMITTER_DATE`). Chạy → phải đỏ.
2. Viết `tools/map-gate.mjs` (Node thuần, không npm): `check`, `graph-due`, `stale`, cờ `--root`, `--since`, `--json`, `--log`, `--out`; export `classify(paths)`. Dùng `git -c core.quotePath=false ... -z`, `status --untracked-files=all`.
3. Sửa `tools/chat-handoff.sh` theo plan Step 5–6: đọc cờ theo vòng lặp (`--force`, `--map-ok`), cổng bản đồ sau cổng plan, graphify trước khi ghi file handoff (`GRAPH_BUILD`, `GRAPH_LOG`, `MAP_GATE_NO_GRAPH`), dòng `Bản đồ cũ` trong registry. Giữ nguyên hành vi cũ của `list|latest|registry` và `--force`.
4. Chạy cả 2 `qc=` cho tới khi xanh. KHÔNG chạy `chat-handoff.sh new` trên repo thật (chỉ trong repo tạm). KHÔNG sửa `tools/night/checks/**`.

## Acceptance
- [ ] `bash tools/night/checks/check-map-gate-2611.sh` → `KẾT LUẬN: PASS`.
- [ ] `node --test tools/map-gate.test.mjs` → 0 fail, ≥14 test.
- [ ] Chỉ ghi trong `write_scope`. RESULT.md có mục **Lệch spec**.
