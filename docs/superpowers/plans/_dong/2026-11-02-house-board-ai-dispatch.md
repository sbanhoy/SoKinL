> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Bảng việc HOUSE → chạy worker AI ngay khi giao — Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Giao việc cho persona `ai:*` trong `/viec` là worker Command Code chạy nền ngay, trạng thái việc và Telegram phản ánh đúng kết quả, có trần chi phí.

**Architecture:** Thêm `server/board-dispatch.mjs` (sinh spec `.agents/tasks/board-<short>.md`, kiểm tra trần chi phí từ `cc-usage.csv`, spawn `cc-task run`), bảng `task_runs` trong `tasks-db.mjs`, một watcher 10 giây trong `index.mjs` đọc thư mục run rồi cập nhật trạng thái qua `patchTask`, hook vào `tasks-api.mjs` sau khi ghi assignee.

**Tech Stack:** Node 26, `node:sqlite`, `node:test`, `cc-task` (`.agents/bin/cc-task`, routing `.agents/config/cc-routing.json`), React 18 + Vite hiện có.

**Spec:** `docs/superpowers/specs/2026-11-02-house-board-ai-dispatch-design.md`

## Global Constraints

- Không thêm dependency. Không dùng `gem-task` trừ bậc 5 (anh chọn rõ hoặc 4 bậc dưới fail).
- Model mặc định `z-ai/glm-5.3-flash` (0.15/0.50), ghi thẳng `model=` trong meta task.
- `HOUSE_AI_DISPATCH=0` tắt toàn bộ dispatch và watcher ghi trạng thái.
- `HOUSE_AI_DAILY_CAP` mặc định `20` (USD), `HOUSE_AI_WEEKLY_CAP` mặc định `50`.
- Mọi thay đổi dữ liệu ghi `task_events` với `actor` khác rỗng; actor của worker là `worker:<personaId>`.
- `write_scope` mặc định `sokinl-house/out/board-<short>/**`; `risk=normal`, `timeout_min=20`, `effort=medium`.
- Việc có ghi chú < 40 ký tự không dispatch: chuyển `blocked`, lý do "Thiếu mô tả để giao AI".
- Không đụng `server/dispatch.mjs`, `/api/workflow`, `server/tasks-db.mjs` ngoài phần thêm bảng.
- Chuỗi tiếng Việt có dấu; ngày `dd/MM`; giờ `Asia/Saigon`.

## Review Focus

1. Giao lại cùng persona khi run đang sống: không sinh task thứ hai, không trả 500.
2. Worker xong nhưng người đã sửa việc (version đổi): watcher không ghi đè, chỉ ghi event "worker xong".
3. `cc-usage.csv` thiếu file hoặc dòng hỏng: coi như chi 0, không crash.
4. Tên việc có emoji/tiêu đề 200 ký tự: spec sinh ra vẫn hợp lệ, không vỡ YAML/meta.
5. `cc-task` không tồn tại hoặc exit ngay: việc sang `blocked` có lý do, server không chết.

---

### Task 1: Bảng `task_runs` + helper DB

**Files:**
- Modify: `server/tasks-db.mjs` (thêm bảng trong `migrate`, thêm 4 export cuối file)
- Test: `test/task-runs.test.mjs`

**Interfaces:**
```js
export function upsertRun(db, {taskId, runId, taskFile, persona, state, at});  // INSERT OR REPLACE
export function getRun(db, taskId);            // run | null
export function listLiveRuns(db);              // state IN ('dispatched','running')
export function finishRun(db, taskId, {state, at});  // cập nhật state + finished_at, trả run | null
```

- [ ] **Step 1: Viết test fail** `test/task-runs.test.mjs` (5 case): migrate tạo bảng `task_runs`; `upsertRun` rồi `getRun` trả đúng field; `listLiveRuns` chỉ trả `dispatched|running`, không trả `done`; `finishRun` set `finished_at` và trả run; `upsertRun` lần hai cùng task thay dòng cũ (không nhân đôi).
- [ ] **Step 2:** `npm test` → FAIL (`is not a function`).
- [ ] **Step 3:** Thêm `CREATE TABLE IF NOT EXISTS task_runs (...)` đúng §5 của spec vào `migrate`, rồi 4 hàm trên (prepared statements, timestamp ms).
- [ ] **Step 4:** `npm test` → PASS, tổng 43 test (38 + 5).
- [ ] **Step 5:** commit `feat(house): task_runs table`.

### Task 2: `board-dispatch.mjs` — guard, spec, budget, spawn

**Files:**
- Create: `server/board-dispatch.mjs`
- Test: `test/board-dispatch.test.mjs`

**Interfaces:**
```js
export const DEFAULT_MODEL = "z-ai/glm-5.3-flash";
export const MODEL_LADDER = [DEFAULT_MODEL, "xiaomi/mimo-v2.6-pro", "z-ai/glm-5.3-flashx", "moonshotai/Kimi-K3.1-Pro"];
export function checkGuards({task, liveRun, env});      // {ok:true} | {ok:false, code, reason}
export function buildSpec(task, persona, {model, now}); // string markdown đúng template .agents/task-template.md
export function readSpend(usageCsvPath, now);           // {today, week} USD, thiếu file → {0,0}
export function checkBudget(spend, env);                // {ok:true} | {ok:false, code:"over_cap", reason}
export function dispatchBoardTask(db, task, deps);      // {ok:true, runId, taskFile} | {ok:false, code, reason}
// deps: {runner?: (args) => {ok, runId}, now?: () => number, env?: object, workspaceRoot?: string}
```

- [ ] **Step 1: Test fail** `test/board-dispatch.test.mjs` (8 case): `checkGuards` chặn ghi chú < 40 ký tự; chặn khi đã có liveRun; chặn khi `HOUSE_AI_DISPATCH=0`; `buildSpec` có `model=z-ai/glm-5.3-flash`, `write_scope=sokinl-house/out/board-<short>/**`, tiêu đề 200 ký tự + emoji vẫn nằm gọn trong meta block; `readSpend` với CSV mẫu tính đúng tổng hôm nay và 7 ngày; CSV thiếu → `{today:0,week:0}`; `checkBudget` chặn khi `today >= 20`; `dispatchBoardTask` với `runner` giả ghi `task_runs` state `dispatched` và gọi runner đúng tham số `["run", taskFile]`; runner lỗi → trả `{ok:false, code:"spawn_failed"}` và không ghi run.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. Sinh spec theo đúng `.agents/task-template.md`: meta block `mode=accept-edits`, `effort=medium`, `model=`, `timeout_min=20`, `risk=normal`, `approved_by=board`, `resource=normal`, `subagents=no`, `write_scope=`, rồi `## Mục tiêu` (tiêu đề + ghi chú), `## Input` (mô tả, hạn), `## Việc phải làm`, `## Acceptance` (RESULT.json status=done + báo cáo trong `sokinl-house/out/board-<short>/`). Runner mặc định spawn `bash .agents/bin/cc-task run <file>` với `detached: true`, `stdio: 'ignore'`, trả `runId` = `<short>-<ts>`; ghi file vào `.agents/tasks/`.
- [ ] **Step 4:** `npm test` → PASS (51).
- [ ] **Step 5:** commit `feat(house): board dispatch to cc-task`.

### Task 3: Hook API + watcher đồng bộ trạng thái + Telegram

**Files:**
- Create: `server/run-watcher.mjs`
- Modify: `server/tasks-api.mjs` (sau mỗi lần ghi assignee, gọi dispatch), `server/index.mjs` (khởi động watcher)
- Test: `test/run-watcher.test.mjs`, thêm 3 case vào `test/tasks-api.test.mjs`

**Interfaces:**
```js
export function readRunState(workspaceRoot, runId);   // 'dispatched'|'running'|'done'|'failed'|null
export function syncOnce(db, {workspaceRoot, now, telegram});  // {synced: n}
export function startRunWatcher(db, opts);            // {stop()}
```
Ánh xạ: `done` → `review`; `failed` → `blocked` (reason = 3 dòng cuối RESULT.md); `running` → `doing` (chỉ khi việc còn `todo`).

- [ ] **Step 1: Test fail**: `readRunState` với thư mục giả (không có gì → `dispatched`; có `.agents/queue/.running/<id>.md` → `running`; có `RESULT.json` `status:"ok"` → `done`; `status:"exit8"` → `failed`); `syncOnce` đổi việc `doing`→`review`, ghi event actor `worker:ai:staff-p1-1`, gọi telegram giả 1 lần; việc đã bị người sửa (version lệch) → không ghi đè, chỉ thêm event; `HOUSE_AI_DISPATCH=0` → `synced:0`. API test: PATCH assignee `ai:*` với ghi chú ≥40 → có `task_runs`; ghi chú ngắn → 200 nhưng việc `blocked`; assignee `human` → không dispatch.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement watcher (setInterval 10s, `unref()`, chạy ngay 1 lần khi start), hook `tasks-api.mjs` sau `patchTask`/`createTask` thành công, gọi `startRunWatcher` trong `index.mjs` sau khi migrate.
- [ ] **Step 4:** `npm test` → PASS (57).
- [ ] **Step 5:** commit `feat(house): run watcher and ai dispatch hook`.

### Task 4: UI chip trạng thái AI + verify + README

**Files:**
- Modify: `src/viec/ViecPage.jsx` (chip `AI đang chạy`/`AI xong, chờ kiểm`/`AI lỗi` + nút `Xem run` mở `/` kèm hash Job AI), `src/viec/viec.css`, `scripts/verify_viec.py`, `README-VIEC.md`

**Interfaces:**
- Dữ liệu run đọc từ `GET /api/tasks` (thêm `run: {state, runId, persona}` vào mỗi task có run — một dòng trong `tasks-api.mjs`).

- [ ] **Step 1:** Thêm `run` vào payload list (server) + test 1 case: việc có `task_runs` trả `run.state`; việc không có → `run: null`.
- [ ] **Step 2:** Chip + nút `Xem run` trong thẻ và sheet; `Xem run` mở `/` (3D HUD) nơi có Job AI, không thêm route mới.
- [ ] **Step 3:** `scripts/verify_viec.py`: thêm phase "giao AI" chạy với `HOUSE_AI_DISPATCH=0` (chỉ kiểm chip hiển thị khi có run giả trong DB), và assert không tràn 390px cho chip mới.
- [ ] **Step 4:** `README-VIEC.md` thêm mục "Giao cho AI": mặc định glm-5.3-flash, bậc thang, trần chi phí, cách tắt (`HOUSE_AI_DISPATCH=0`), nơi xem tiền (`cc-usage.csv`).
- [ ] **Step 5:** `npm test`, `npm run build`, `python3 scripts/verify_viec.py` (exit 0), commit `feat(house): ai run chips and docs`.

## Self-review notes

- Spec §4.1 model ladder → Task 2 (`DEFAULT_MODEL`, `MODEL_LADDER`), Task 2 chỉ dùng bậc 1 trong v1; leo bậc để v2 (ghi trong README).
- Spec §7 trần chi phí → Task 2 `checkBudget` + biến môi trường.
- Spec §6 giao diện → Task 4.
- Spec §8 nghiệm thu 1-6 → Task 3 (1-5), Task 4 (6).
- Không làm `HOUSE_AI_FREE_ONLY` trong v1 (ghi README), không làm rollback model tự động.
