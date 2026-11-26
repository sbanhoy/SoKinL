# Cổng bản đồ (map/ + graphify) — Implementation Plan

> Đóng: 2026-11-26 20:3x — commit 92b6334 + 35a26ed, verify 2/2 mỗi task, sre-daemon MAP_UPKEEP ok 20:28, graphify 20:29.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> **Ở workspace này:** Task 1–2 giao DSH headless qua `~/claude-bridge/run-task.sh <id>` (AGENTS.md §0, §10). Task 0 và 3 do Claude quản lý làm.

**Goal:** Chat không bàn giao được khi đã đổi hệ thống mà chưa sửa `map/`; graphify và danh sách ghi chú cũ tự làm mới mỗi ngày.

**Architecture:** Một CLI Node thuần `tools/map-gate.mjs` (3 lệnh: `check`, `graph-due`, `stale`) là lõi duy nhất. `chat-handoff.sh new` gọi `check` + `graph-due` (cổng A). `tools/itops/map-upkeep.mjs` gọi `stale` + `graph-due` mỗi 24h trong vòng tuần tra rảnh của `sre-daemon` (B).

**Tech Stack:** Node ≥20 (`node:test`, `child_process.spawnSync`), bash, git.

**Spec:** `docs/superpowers/specs/2026-11-26-cong-ban-do-design.md`

## Global Constraints
- Không thư viện npm mới. Không sửa plist/launchd. Không sửa `AGENTS.md`, `tools/night/checks/**` (bộ kiểm có khoá), `skills/minimal-talking-head/**`.
- "Đổi hệ thống" = file thuộc `tools/`, `sokinl-ai/`, `kits/`, `hypit-lab/`, `.agents/config/`, `.agents/PROTOCOL.md`, `.agents/WORKER.md`, `.agents/MODEL-ROUTING.md`, `.agents/task-template.md`, `AGENTS.md`; trừ `*.test.*`, `**/fixtures/**`, `tools/night/checks/**`.
- `--since` mặc định = 8 giờ trước. Chu kỳ upkeep = 24h. Timeout mỗi lệnh con 120 s.
- `GRAPH_BUILD` mặc định `~/claude-bridge/graph-build.sh`; `GRAPH_LOG` mặc định `~/BAN_DO/graph/build-log.txt`; `MAP_GATE_NO_GRAPH=1` tắt graphify.
- Graphify lỗi hoặc không có: chỉ cảnh báo, không bao giờ chặn bàn giao.
- Không gửi Telegram từ cơ chế này.

## Review Focus
- Đường dẫn tiếng Việt/khoảng trắng trong `git status` (git mặc định quote) → vẫn nhận đúng. Test ở Task 1 (`porcelain unicode`).
- File đổi tên (`R old -> new`) trong `tools/` → tính là đổi hệ thống. Test ở Task 1 (`porcelain rename`).
- Chạy ngoài repo git hoặc thư mục không có `map/` → exit 2 kèm lời báo, handoff coi exit 2 là cảnh báo, không chặn. Test ở Task 1 (`khong phai git`, `khong co map`).
- Ghi chú thiếu `cap_nhat` hoặc frontmatter hỏng → bỏ qua ghi chú đó, không crash. Test ở Task 1 (`stale frontmatter hong`).
- `stale` trên repo thật (~44 ghi chú) phải xong < 20 s. Claude đo ở Task 3.

---

### Task 0 (Claude): bộ kiểm có khoá + 2 task file

**Files:**
- Create: `tools/night/checks/check-map-gate-2611.sh`, `tools/night/checks/check-map-upkeep-2611.sh`
- Create: `.agents/tasks/map-gate-2611.md`, `.agents/tasks/map-upkeep-2611.md`

- [x] **Step 1:** Viết 2 bộ kiểm hộp đen, dựng repo git tạm trong `mktemp -d`, chép `tools/map-gate.mjs`, `tools/chat-handoff.sh` (và `tools/itops/map-upkeep.mjs`) vào đó, không đụng repo thật. In `KẾT LUẬN: PASS|FAIL`.
- [x] **Step 2:** Chạy cả 2 trên code hiện tại → phải `FAIL` (RED, vì file chưa tồn tại).
- [x] **Step 3:** `node tools/night/gate-lock.mjs snapshot --out ~/claude-bridge/checks/gate-lock.json` → `OK 85`.
- [x] **Step 4:** Viết 2 task file (meta `write_scope`, `qc=`, `depends_on=map-gate-2611` cho task 2).

### Task 1 (DSH `map-gate-2611`): `tools/map-gate.mjs` + cổng trong `chat-handoff.sh`

**Files:**
- Create: `tools/map-gate.mjs`, `tools/map-gate.test.mjs`
- Modify: `tools/chat-handoff.sh` (nhánh `new`, `write_registry`)

**Interfaces:**
- Produces (CLI, đều nhận `--root <dir>`, mặc định `path.resolve(dirname(script), '..')`):
  - `node tools/map-gate.mjs check [--since <ISO>] [--json]` → exit 0 sạch · 1 thiếu map · 2 lỗi môi trường. `--json`: `{ok, since, system:[path], map:[path], suggest:[notePath]}`.
  - `node tools/map-gate.mjs graph-due [--log <file>]` → exit 0 + stdout `due` · exit 1 + `fresh`.
  - `node tools/map-gate.mjs stale [--out <file>] [--json]` → luôn exit 0 (2 khi không phải git). `--json`: `[{note, cap_nhat, path, date, commit}]`.
- Produces (module): `export function classify(paths: string[]): {system: string[], map: string[]}` để test thuần.

- [x] **Step 1: Test hỏng trước** `tools/map-gate.test.mjs` (`node:test`, repo tạm `git init`, commit có `GIT_AUTHOR_DATE`/`GIT_COMMITTER_DATE` cố định):
  - `classify`: `['tools/a.mjs','tools/a.test.mjs','tools/x/fixtures/f.json','tools/night/checks/c.sh','work/b.md','map/n.md','AGENTS.md']` → `system` = `['tools/a.mjs','AGENTS.md']`, `map` = `['map/n.md']`.
  - `check thieu map`: commit `tools/foo/a.mjs` → exit 1, stdout chứa `tools/foo/a.mjs`.
  - `check co map`: thêm commit `map/cong-cu/foo.md` → exit 0.
  - `check chua commit`: file mới chưa add `tools/bar.mjs` → exit 1.
  - `check since`: commit `tools/old.mjs` ngày 2026-01-01, `--since 2026-06-01T00:00:00Z`, cây sạch → exit 0.
  - `check goi y`: `map/cong-cu/foo.md` chứa `` `tools/foo/` ``; đổi `tools/foo/a.mjs` → `--json` có `suggest` chứa `map/cong-cu/foo.md`.
  - `porcelain unicode`: file chưa commit `tools/tiếng việt/a.mjs` → `system` chứa đúng chuỗi đó.
  - `porcelain rename`: `git mv tools/a.mjs tools/b.mjs` (chưa commit) → `system` chứa `tools/b.mjs`.
  - `graph-due`: log mtime sau commit cuối đụng `tools/` → exit 1; commit `tools/` mới sau mtime → exit 0 `due`; log không tồn tại → exit 0.
  - `stale cu`: ghi chú `cap_nhat: 2026-11-01` nhắc `` `$WS/tools/foo/a.mjs` `` trong body; commit file đó ngày 2026-11-20 → `--json` có `{note:'map/x.md', path:'tools/foo/a.mjs', date:'2026-11-20'}`; đổi `cap_nhat: 2026-11-21` → rỗng.
  - `stale loc`: nhắc `` `tools/khong-ton-tai.mjs` `` và `` `.agents/state/x.json` `` → không xuất hiện.
  - `stale out`: `--out <tmp>/s.md` ghi file có dòng đầu đúng `# Bản đồ cũ: 1 ghi chú` (đếm ghi chú khác nhau), chứa `map/x.md` và `| ghi chú |`, exit 0; không có ghi chú cũ → dòng đầu `# Bản đồ cũ: 0 ghi chú`.
  - `stale frontmatter hong`: ghi chú không có `cap_nhat` → bỏ qua, exit 0.
  - `khong phai git`: `--root` thư mục rỗng → exit 2. `khong co map`: repo git không có `map/` → `check` exit 0, `stale` in `[]`.
- [x] **Step 2:** `node --test tools/map-gate.test.mjs` → FAIL (chưa có module).
- [x] **Step 3:** Viết `tools/map-gate.mjs`. Dùng `git -c core.quotePath=false status --porcelain=v1 -z --untracked-files=all` và `git -c core.quotePath=false log --since=<ISO> --name-only --format= -z`. Trích đường dẫn: chuỗi trong backtick và dòng `nguon:`, bỏ tiền tố `$WS/`, bỏ dấu câu cuối, giữ khi `git ls-files -- <p>` khác rỗng; bỏ `.agents/(state|runs|tasks|logs)/`.
- [x] **Step 4:** `node --test tools/map-gate.test.mjs` → PASS.
- [x] **Step 5:** `chat-handoff.sh new`: đọc cờ `$3..` theo vòng lặp (`--force "<lý do>"` như cũ, thêm `--map-ok "<lý do>"`). Sau cổng plan: `node tools/map-gate.mjs check` (chỉ khi file tồn tại); exit 1 và không `--map-ok` → in output + `CHẶN: đổi hệ thống mà chưa sửa map/.` + gợi ý cú pháp, exit 1; có `--map-ok` → `- cổng bản đồ: bỏ qua có lý do — <lý do>` vào file handoff; exit 2 → in `cổng bản đồ: CẢNH BÁO ...`, đi tiếp. Rồi nếu `MAP_GATE_NO_GRAPH` khác `1`, `$GRAPH_BUILD` tồn tại và `graph-due --log "$GRAPH_LOG"` exit 0 → chạy (perl alarm 120), in 1 dòng cuối; lỗi chỉ cảnh báo. Thứ tự: cổng → graphify → ghi file handoff → registry → trả khoá.
- [x] **Step 6:** `write_registry`: đọc số N ở dòng đầu `# Bản đồ cũ: N ghi chú` của `.agents/state/map-stale.md`; N ≥ 1 → thêm `- Bản đồ cũ: N ghi chú (xem \`.agents/state/map-stale.md\`)` ngay dưới dòng `- Cập nhật:`.
- [x] **Step 7:** `bash tools/night/checks/check-map-gate-2611.sh` → `KẾT LUẬN: PASS`.

### Task 2 (DSH `map-upkeep-2611`, depends_on `map-gate-2611`): việc hằng ngày trong sre-daemon

**Files:**
- Create: `tools/itops/map-upkeep.mjs`, `tools/itops/map-upkeep.test.mjs`
- Modify: `tools/itops/sre-daemon.mjs` (import + gọi ở mục 6e trong `runIdleDeepPatrol`, ngay sau khối 6d backup)
- Modify: `.agents/task-template.md` (meta `map_note=` + `qc=python3 tools/map-lint.py map`)

**Interfaces:**
- Consumes: CLI `map-gate.mjs stale --out`, `map-gate.mjs graph-due --log` (Task 1).
- Produces: `export function runMapUpkeep(state: object, workspaceRoot: string, opts?: {now?: number, intervalMs?: number, graphBuild?: string, graphLog?: string, spawn?: typeof spawnSync}) => {ran: boolean, actions: string[]}`. Ghi `state.lastMapUpkeepAt` (ISO) khi chạy. Không throw.

- [x] **Step 1: Test hỏng trước** `tools/itops/map-upkeep.test.mjs` (stub `spawn` ghi lại các lệnh đã gọi):
  - `lan dau`: `state={}` → `ran:true`; đã gọi `map-gate.mjs stale --out <root>/.agents/state/map-stale.md`; `state.lastMapUpkeepAt` có giá trị.
  - `trong 24h`: `lastMapUpkeepAt` = now − 1h → `ran:false`, không gọi lệnh nào.
  - `qua 24h`: now − 25h → `ran:true`.
  - `graph due`: stub `graph-due` trả status 0 và `graphBuild` là file có thật → gọi `bash <graphBuild>`; status 1 → không gọi.
  - `graph thieu`: `graphBuild` không tồn tại → không gọi, vẫn `ran:true`, `actions` có chữ `bỏ qua graphify`.
  - `stale loi`: stub trả status 2 → không throw, `actions` có chữ `lỗi`.
- [x] **Step 2:** `node --test tools/itops/map-upkeep.test.mjs` → FAIL.
- [x] **Step 3:** Viết `map-upkeep.mjs` (gọi `node <root>/tools/map-gate.mjs stale --root <root> --out <root>/.agents/state/map-stale.md`, tạo thư mục nếu thiếu; `graph-due --root <root> --log <graphLog>`; thiếu `map-gate.mjs` hoặc root hỏng → action lỗi, không throw); trong `sre-daemon.mjs` thêm khối 6e: `const r = runMapUpkeep(state, workspaceRoot); actions.push(...r.actions); if (r.ran) recordAction(state, "MAP_UPKEEP", "ok", r.actions.join("; "));`.
- [x] **Step 4:** `node --test tools/itops/map-upkeep.test.mjs` → PASS; `node --check tools/itops/sre-daemon.mjs`; `bash tools/itops/test-itops.sh` không đỏ thêm so với trước.
- [x] **Step 5:** `.agents/task-template.md`: thêm 2 dòng meta (`map_note=` có chú thích 1 dòng, `qc=python3 tools/map-lint.py map`).
- [x] **Step 6:** `bash tools/night/checks/check-map-upkeep-2611.sh` → `KẾT LUẬN: PASS`.

### Task 3 (Claude): nghiệm thu thật + ghi bản đồ

- [x] **Step 1:** `~/claude-bridge/verify-task.sh map-gate-2611` và `map-upkeep-2611` → PASS; đọc `git diff` của `chat-handoff.sh` và `sre-daemon.mjs`.
- [x] **Step 2:** Repo thật: `time node tools/map-gate.mjs stale --out .agents/state/map-stale.md` < 20 s; xem 5 dòng đầu có hợp lý.
- [x] **Step 3:** Sửa `map/quy-trinh/bao-cao-va-ban-giao.md` (mục cổng bản đồ + `--map-ok`) và `map/cong-cu/do-thi-code.md` (tự dựng lúc bàn giao + hằng ngày); `python3 tools/map-lint.py map` → 0 lỗi.
- [x] **Step 4:** Commit + push; `launchctl kickstart -k gui/$(id -u)/com.sokinl.sre-daemon`; sau ≤ 2 vòng đọc `.agents/state/sre-status.json` thấy `MAP_UPKEEP` hoặc `lastMapUpkeepAt`.
- [x] **Step 5:** Kết chat bằng `chat-handoff.sh new` thật: cổng bản đồ đi qua vì map đã sửa, graphify tự dựng.
