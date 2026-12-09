# Task: cổng bản đồ B — việc hằng ngày trong sre-daemon (`runMapUpkeep`)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=R1
approved_by=anh
approved_at=2026-11-26T20:15+07:00
resource=normal
depends_on=
subagents=no
constitution=
write_scope=tools/itops/map-upkeep.mjs
write_scope=tools/itops/map-upkeep.test.mjs
write_scope=tools/itops/sre-daemon.mjs
write_scope=.agents/task-template.md
write_scope=.agents/runs/map-upkeep-2611/**
qc=bash tools/night/checks/check-map-upkeep-2611.sh
qc=node --test tools/itops/map-upkeep.test.mjs
-->

## Mục tiêu
Mỗi 24h, lúc máy rảnh, `sre-daemon` tự quét ghi chú bản đồ cũ vào `.agents/state/map-stale.md` và dựng lại graphify nếu code đổi. Mẫu task có dòng `map_note=` để quản lý ghi rõ ghi chú DSH phải sửa.

## Đọc trước (bắt buộc)
- Spec: `docs/superpowers/specs/2026-11-26-cong-ban-do-design.md`
- Plan: `docs/superpowers/plans/2026-11-26-cong-ban-do.md`, mục **Global Constraints**, **Task 2** (Interfaces + 6 ca test + Step 3–5).
- `tools/map-gate.mjs`: task `map-gate-2611` đang viết SONG SONG với task này. Em KHÔNG viết, KHÔNG sửa, KHÔNG chờ nó. Chỉ gọi qua CLI đúng hợp đồng trong plan (`stale --root <r> --out <f>` luôn exit 0, ghi dòng đầu `# Bản đồ cũ: N ghi chú`; `graph-due --root <r> --log <f>` exit 0 = cần dựng, 1 = không). Test đơn vị của em stub `spawn` nên không cần file thật.
- Nếu lúc cuối `tools/map-gate.mjs` chưa có thì `check-map-upkeep-2611.sh` sẽ đỏ ở các mục cần nó: vẫn ghi `status=done` khi test đơn vị + các mục còn lại xanh, ghi rõ trong **Lệch spec**. Quản lý chạy lại bộ kiểm sau khi task kia xong.
- `tools/itops/sre-daemon.mjs`: hàm `runIdleDeepPatrol`, khối 6d (backup khi cũ hơn 24h) là khuôn mẫu. File có guard `process.argv[1]`, import an toàn.

## Việc phải làm
1. Viết `tools/itops/map-upkeep.test.mjs` (stub `spawn`) theo plan Task 2 Step 1. Chạy → phải đỏ.
2. Viết `tools/itops/map-upkeep.mjs`: `export function runMapUpkeep(state, workspaceRoot, opts = {})` → `{ran, actions}`; chu kỳ 24h theo `state.lastMapUpkeepAt`; không throw; không Telegram; timeout lệnh con 120 s; `opts.graphBuild` mặc định `process.env.GRAPH_BUILD || ~/claude-bridge/graph-build.sh`, `opts.graphLog` mặc định `process.env.GRAPH_LOG || ~/BAN_DO/graph/build-log.txt`.
3. `sre-daemon.mjs`: `import { runMapUpkeep } from "./map-upkeep.mjs";` và khối 6e ngay sau 6d trong `runIdleDeepPatrol` như plan Step 3. Không đổi gì khác.
4. `.agents/task-template.md`: thêm vào khối meta 1 dòng chú thích + `map_note=` và dòng `qc=python3 tools/map-lint.py map`.
5. Chạy cả 2 `qc=` tới khi xanh (xem ngoại lệ ở trên). KHÔNG khởi động lại `sre-daemon`, KHÔNG `launchctl`. KHÔNG sửa `tools/night/checks/**`.

## Acceptance
- [ ] `bash tools/night/checks/check-map-upkeep-2611.sh` → `KẾT LUẬN: PASS`.
- [ ] `node --test tools/itops/map-upkeep.test.mjs` → 0 fail, ≥6 test.
- [ ] Không đụng `tools/chat-handoff.sh`, `tools/map-gate*` (task song song).
- [ ] Chỉ ghi trong `write_scope`. RESULT.md có mục **Lệch spec**.
