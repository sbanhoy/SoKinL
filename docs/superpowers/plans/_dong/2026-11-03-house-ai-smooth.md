> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Bảng việc HOUSE — AI chạy mượt, leo bậc, có tiền — Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: use superpowers:subagent-driven-development. Steps use checkbox syntax.

**Goal:** Giao việc cho `ai:*` phải tự chọn model rẻ, tự leo bậc khi fail, không để run mồ côi, không báo tin sai, và hiện chi phí ngay trên bảng.

**Architecture:** `task_runs` thêm `attempt`/`model`; `board-dispatch` ghi run trước khi spawn và nhận `attempt`; `run-watcher` tự gọi lại dispatch khi fail (tối đa 3 lần thử) và chỉ báo Telegram khi nó thật sự đóng được run; `tasks-api` thêm `GET /api/ai-usage` và bỏ N+1; `ViecPage` thêm dòng tiền.

**Tech Stack:** Node 26, `node:sqlite`, `node:test`, React 18 + Vite, `cc-task`.

**Spec:** `docs/superpowers/specs/2026-11-03-house-ai-smooth-design.md`

## Global Constraints

- Không thêm dependency.
- `HOUSE_AI_DISPATCH=0` tắt sạch: dispatch, leo bậc, watcher, ghi trạng thái.
- Trần: `HOUSE_AI_DAILY_CAP=20`, `HOUSE_AI_WEEKLY_CAP=50`, chỉ số hữu hạn > 0 mới được tôn trọng.
- `MAX_ATTEMPTS = 3`; ladder `[z-ai/glm-5.3-flash, xiaomi/mimo-v2.6-pro, z-ai/glm-5.3-flashx, moonshotai/Kimi-K3.1-Pro]`.
- Mọi ghi DB có `actor` khác rỗng; worker là `worker:<persona>`.
- Migrate phải idempotent (`PRAGMA table_info`), không làm hỏng DB đang chạy production.
- Chuỗi tiếng Việt có dấu; giờ `Asia/Saigon`; không đụng `server/planner.mjs`, `server/jobs.mjs`, `server/chat.mjs` (workstream khác).
- Test nào boot server phải set `TELEGRAM_ENABLED=0` và `HOUSE_AI_DISPATCH=0`.

## Review Focus

1. Leo bậc không bao giờ vượt `MAX_ATTEMPTS`, không leo khi chạm trần, không leo với lỗi cấu hình (`note_too_short`).
2. `finishRun` điều kiện: hai watcher chỉ một tin Telegram; run đã đóng thì không đóng lại.
3. Ghi run trước spawn: spawn lỗi phải đóng dòng, không còn run "dispatched" mồ côi.
4. Việc người đã đóng không bị báo tin; chỉ event.
5. Migrate trên DB production đang có dữ liệu: chạy hai lần vẫn đúng, dữ liệu cũ nhận `attempt=1`.

---

### Task 1: DB — cột attempt/model, listRunsFor, finishRun có điều kiện

**Files:** Modify `server/tasks-db.mjs`; Test `test/task-runs.test.mjs`

**Interfaces:**
```js
export function listRunsFor(db, taskIds);          // Map<taskId, run>, một query, [] → Map rỗng
export function finishRun(db, taskId, {state, at, from?}); // null nếu không chuyển được
export function upsertRun(db, {taskId, runId, taskFile, persona, state, at, attempt, model});
```
- [ ] Step 1: Test fail — migrate thêm `attempt`/`model` (migrate hai lần vẫn một bộ cột); `upsertRun` mặc định `attempt=1`, lưu `model`; `listRunsFor` trả Map đúng và không gọi N lần (đếm bằng cách chỉ 1 query: kiểm 3 taskId → 3 entry); `finishRun` trả `null` khi run đã `done`, `null` khi task không có run.
- [ ] Step 2: `npm test` → FAIL.
- [ ] Step 3: Implement. `listRunsFor` dựng placeholder `IN (?,?,…)`; rỗng thì trả `new Map()`.
- [ ] Step 4: `npm test` → PASS.
- [ ] Step 5: commit `feat(house): run attempt columns and batch lookup`.

### Task 2: Dispatch — ghi run trước khi spawn, nhận attempt

**Files:** Modify `server/board-dispatch.mjs`; Test `test/board-dispatch.test.mjs`

**Interfaces:**
```js
export const MAX_ATTEMPTS = 3;
export function modelForAttempt(attempt, override);   // string
export function dispatchBoardTask(db, task, deps);     // deps.attempt
```
- [ ] Step 1: Test fail — `modelForAttempt(1/2/3/4)` đúng ladder và chặn trên ở bậc cuối; `override` thắng ladder; `dispatchBoardTask` ghi `task_runs` **trước** khi gọi runner (runner giả đọc DB và thấy dòng `dispatched`); runner lỗi → dòng run thành `failed`, trả `spawn_failed`; task file có hậu tố `-a2` và `write_scope` chứa `/a2/`.
- [ ] Step 2: `npm test` → FAIL.
- [ ] Step 3: Implement.
- [ ] Step 4: `npm test` → PASS.
- [ ] Step 5: commit `feat(house): dispatch writes run before spawn, takes attempt`.

### Task 3: Watcher — leo bậc, báo tin đúng, boot đúng thứ tự

**Files:** Modify `server/run-watcher.mjs`, `server/index.mjs`; Test `test/run-watcher.test.mjs`

- [ ] Step 1: Test fail — run fail bậc 1 → tự dispatch bậc 2 (spy `deps.dispatch`), event ghi model mới, đúng 1 Telegram; fail bậc 3 → `blocked` lý do nêu 3 model, không dispatch thêm; chạm trần → không leo; việc người đã ở `review` → không Telegram, chỉ event; `finishRun` trả null (đã đóng) → không Telegram.
- [ ] Step 2: `npm test` → FAIL.
- [ ] Step 3: Implement + đưa `startRunWatcher` vào callback `server.listen` sau `loadDotEnv`/`initTelegram`.
- [ ] Step 4: `npm test` → PASS.
- [ ] Step 5: commit `feat(house): escalate model ladder and quiet notifications`.

### Task 4: Tiền trên bảng + verify + docs

**Files:** Modify `server/tasks-api.mjs`, `src/viec/ViecPage.jsx`, `src/viec/viec.css`, `test/tasks-api.test.mjs`, `scripts/verify_viec.py`, `README-VIEC.md`

- [ ] Step 1: Test fail — `GET /api/ai-usage` trả `{today, week, dailyCap, weeklyCap}` khớp CSV mẫu; 401 khi chưa đăng nhập; danh sách việc không gọi `getRun` từng việc (trả `run` đúng từ Map).
- [ ] Step 2: `npm test` → FAIL.
- [ ] Step 3: Implement endpoint + dòng tiền trên bảng (ẩn khi 0, không tràn 390px).
- [ ] Step 4: `npm test`, `npm run build`, `python3 scripts/verify_viec.py` exit 0; `bash tools/impeccable-agent.sh check src/viec/viec.css`.
- [ ] Step 5: commit `feat(house): ai usage line and docs`.
