> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Bảng giao việc trong HOUSE — Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm bảng giao việc thật vào `house.kimminso.com`: tạo việc, giao cho persona AI hoặc người thật, hạn, trạng thái, người kiểm, lịch sử thay đổi, lưu trong SQLite của house.

**Architecture:** Server Node thuần hiện có (`server/index.mjs`, route viết tay) nhận thêm 2 module: `tasks-db.mjs` (SQLite qua `node:sqlite`) và `tasks-api.mjs` (route). UI React sẵn có thêm một trang `/viec`, tái dùng component và lib ngày từ `react-todo/`. Không thêm dependency.

**Tech Stack:** Node 26 + `node:sqlite`, `node:test` (test), React 18 + Vite (UI có sẵn), Cloudflare Access header cho danh tính.

**Spec:** `docs/superpowers/specs/2026-11-02-house-task-board-design.md`

## Global Constraints

- **Không deploy `viec.kimminso.com`.** Mọi thứ vào house; `react-todo/` chỉ còn là nguồn component/lib,
  không sửa, không deploy, không nhắc tới trong hướng dẫn vận hành.
- Không thêm dependency mới. Không framework server, không ORM, không UI kit.
- Repo đích `sokinl-house/` **chưa có git**: Task 0 khởi tạo trước khi sửa bất cứ gì.
- House đang chạy production bằng launchd `com.sokinl.house`, port 7787. Mọi thay đổi phải build được (`npm run build`) và restart được bằng `launchctl kickstart -k gui/$(id -u)/com.sokinl.house`.
- Dữ liệu mới nằm ở `data/house.db`; không sửa file JSONL cũ.
- Mọi chuỗi UI tiếng Việt có dấu; ngày `dd/MM`; giờ `Asia/Saigon`.
- Mọi thay đổi dữ liệu phải ghi một dòng `task_events` có `actor`; không bao giờ để `actor` trống.
- Route API mới đều nằm sau middleware session hiện có của house.
- Không đụng `/api/workflow`, không migrate `.agents/tasks`.
- Không dùng `timeout` trần trên macOS (không có lệnh này).

## Review Focus

1. **Hai người sửa cùng một việc**: người sau phải nhận 409 và thấy dữ liệu mới, không mất field của người trước.
2. **Access không gửi header email** (tunnel tắt, gọi nội bộ): app vẫn dùng được, `actor` là `local:<tên>`, không 500.
3. **Giao việc cho persona AI**: người nhận không đăng nhập được nhưng filter "việc của tôi" không được vỡ hay rỗng.
4. **Server restart giữa lúc thao tác**: không mất việc đã bấm, `version` không nhảy lung tung.
5. **Tiêu đề dài, tiếng Việt có dấu, emoji, ngày quá khứ**: không tràn layout điện thoại, không lỗi khi lưu.

---

### Task 0: Git baseline + test runner

**Files:**
- Create: `sokinl-house/.git`, `sokinl-house/server/tasks/` (thư mục test), `sokinl-house/test/migrate.test.mjs`
- Modify: `sokinl-house/package.json` (scripts), `sokinl-house/.gitignore`

**Interfaces:**
- Produces: `npm test` chạy `node --test test/`; commit baseline để rollback được.

- [ ] **Step 1:** `cd sokinl-house && git init -q && printf 'node_modules\ndist\n.npm-cache\ndata/house.db*\n' >> .gitignore && git add -A && git commit -qm "chore: baseline house v3.3 before task board"`
- [ ] **Step 2:** `package.json` thêm `"test": "node --test test/"`; tạo `test/` rỗng với `test/smoke.test.mjs`:
```js
import { test } from "node:test";
import assert from "node:assert/strict";
test("node:sqlite mở được db trong bộ nhớ", () => {
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE t(a INTEGER)");
  db.prepare("INSERT INTO t VALUES (1)").run();
  assert.equal(db.prepare("SELECT a FROM t").get().a, 1);
});
```
- [ ] **Step 3:** `npm test` → PASS (1 test).
- [ ] **Step 4:** commit `test: node:test baseline`.

---

### Task 1: `server/tasks-db.mjs` — schema, đọc/ghi, lịch sử

**Files:**
- Create: `server/tasks-db.mjs`, `test/tasks-db.test.mjs`
- Modify: `server/tasks-db.mjs` chỉ file này (không sửa `index.mjs` ở task này)

**Interfaces:**
```js
export const STATUSES = ["todo", "doing", "review", "done", "blocked"]; // thứ tự cột board
export function openDb(file = "data/house.db");           // DatabaseSync, WAL bật
export function migrate(db);                               // idempotent, tạo 3 bảng theo spec §7.1
export function listTasks(db, opts = {});                  // {filter, actor, dept, now}
export function getTask(db, id);
export function createTask(db, input, actor);              // input: {title, note?, dueDate?, assignee?, reviewer?, priority?}
export function patchTask(db, id, version, patch, actor);  // → {ok:true, task} | {ok:false, conflict: Task}
export function deleteTask(db, id, actor);                 // tombstone
export function restoreTask(db, id, actor);
export function listEvents(db, taskId, limit = 100);
export function upsertPerson(db, p);                       // {id, name, kind, dept?, active?}
export function listPeople(db);
```
Luật:
- `patchTask` so `version` với DB trước khi ghi; khác → `{ok:false, conflict}` (không ghi gì).
- Mỗi field đổi ghi một dòng `task_events` (`action='updated'`, `field`, `from_value`, `to_value`); đổi `status` ghi `action='status'`.
- Ghi + event trong một transaction (`BEGIN`/`COMMIT`, rollback khi throw).
- `listTasks` filter: `mine` (assignee = actor), `reviewing` (reviewer = actor), `assigned` (assignee not null), `dept`, `overdue` (due < hôm nay, chưa done), `all` (mặc định, ẩn tombstone, chưa xong trước, sắp theo hạn rồi priority).
- `title` cắt 200 ký tự, `note` cắt 4000; thiếu title → throw `Error("title_required")`.

- [ ] **Step 1:** Viết `test/tasks-db.test.mjs` với 8 case: migrate hai lần không lỗi; create ghi 1 event `created`; patch sai version → conflict và DB không đổi; patch đổi 2 field → 2 event; status event đúng `to_value`; delete ẩn khỏi `all` nhưng còn ở `overdue`/restore; `mine` chỉ trả việc của actor; create thiếu title throw.
- [ ] **Step 2:** `npm test` → FAIL (module chưa có).
- [ ] **Step 3:** Implement `tasks-db.mjs`.
- [ ] **Step 4:** `npm test` → 9 PASS.
- [ ] **Step 5:** commit `feat(house): tasks db layer`.

---

### Task 2: API `/api/tasks`

**Files:**
- Create: `server/tasks-api.mjs`, `test/tasks-api.test.mjs`
- Modify: `server/index.mjs` (gắn 5 route), `server/tasks-db.mjs` (chỉ thêm export nếu thiếu)

**Interfaces:**
```js
export function actorFrom(req, db);  // header Cf-Access-Authenticated-User-Email → upsert human, else "local:owner"
export async function handleTasksApi(req, res, url, ctx); // ctx: {db, actor, json, readBody}
```
Route:
- `GET /api/tasks?filter=&dept=` → `{tasks: Task[], counts: {todo,doing,review,done,blocked}}`
- `POST /api/tasks` body `{title, note?, dueDate?, assignee?, reviewer?, priority?}` → 201 `{task}`
- `PATCH /api/tasks/:id` body `{version, patch}` → 200 `{task}` / 409 `{conflict}` / 403 `{error:"forbidden", reason}` / 400
- `POST /api/tasks/:id/delete` và `/restore` → 200 `{task}`
- `GET /api/tasks/:id/events` → `{events}`
- `GET /api/people` → `{people}`

Quyền (spec §7.6): đổi trạng thái khi actor ∈ {assignee, reviewer, createdBy, "local:owner"} hoặc actor là `owner`; sửa nội dung khi actor ∈ {createdBy, assignee, owner}; xoá khi actor ∈ {createdBy, owner}; `assignee === reviewer` → 400 `same_reviewer`.

- [ ] **Step 1:** Test với server thật: `node --test` khởi động `server/index.mjs` với `HOUSE_DB=:memory:` trên port ngẫu nhiên, `fetch` các route; 9 case: tạo thiếu title 400; tạo ok 201 và có trong list; patch đúng version 200 và event tăng; patch sai version 409; delete rồi list không còn; restore trả lại; người nhận xoá → 403; người nhận tự kiểm → 400; `actorFrom` fallback `local:owner` khi không có header.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `tasks-api.mjs` + gắn route trong `index.mjs` (đặt trước nhánh static file).
- [ ] **Step 4:** `npm test` → PASS; `curl` thử tay một vòng.
- [ ] **Step 5:** commit `feat(house): tasks api`.

---

### Task 3: People — persona AI, người thật, CRUD

**Files:**
- Create: `server/people.mjs`, `test/people.test.mjs`
- Modify: `server/tasks-api.mjs` (route people), `server/index.mjs` (gọi seed lúc khởi động)

**Interfaces:**
```js
export function seedFromRoster(db, rosterPath = "roster.v3.json"); // upsert kind='ai', id='ai:<id>', dept theo phòng
export function resolveActor(db, req);       // Access email → upsert 'human'; không có → 'local:owner' (tạo nếu chưa có)
export function createPerson(db, {name, kind, dept}, actor);
export function updatePerson(db, id, patch, actor);
export function listPeople(db);              // active trước, theo dept
```
- `POST /api/people` `/ PATCH /api/people/:id` thêm vào `tasks-api.mjs`.
- Persona AI không được xoá cứng, chỉ `active = 0`; `id` bắt đầu `ai:` không đổi tên được.

- [ ] **Step 1:** Test: seed 2 lần không nhân đôi; roster thiếu file → không throw; `resolveActor` với header tạo human đúng email; không header → `local:owner`; tạo người trùng id → 409.
- [ ] **Step 2:** `npm test` → FAIL → implement → PASS.
- [ ] **Step 3:** commit `feat(house): people from roster and access`.

---

### Task 4: UI `/viec` — danh sách, tạo nhanh, chi tiết

**Files:**
- Create: `sokinl-house/src/viec/ViecPage.jsx`, `sokinl-house/src/viec/api.js`, `sokinl-house/src/viec/viec.css`
- Modify: `sokinl-house/src/v3-entry.jsx` (thêm tab + route hash `#/viec`), `sokinl-house/src/index.css` nếu cần token

**Interfaces:**
```js
// src/viec/api.js
export function listTasks(params), createTask(input), patchTask(id, version, patch),
       deleteTask(id), restoreTask(id), listEvents(id), listPeople();
// src/viec/ViecPage.jsx
export default function ViecPage({ actor });  // tự fetch, poll 15s khi tab hiện
```
UI: nút "+ Việc" mở ô nhập ở đầu danh sách; dòng việc hiện tiêu đề, người nhận, hạn (đỏ nhạt khi quá hạn), chip trạng thái; bấm mở sheet chi tiết (note textarea, chọn người nhận/kiểm trong `people`, hạn `<input type=date>`, nút chuyển trạng thái, lịch sử). 409 → toast "Việc này vừa bị người khác sửa" và reload dòng đó.

- [ ] **Step 1:** Dựng `api.js` + trang đọc danh sách (chưa có tạo) và xác nhận bằng `npm run build` + mở `/viec` thấy dữ liệu từ `curl` đã tạo.
- [ ] **Step 2:** Thêm tạo nhanh + sheet chi tiết + filter `Của tôi / Tôi kiểm / Tôi giao / Tất cả / Quá hạn`.
- [ ] **Step 3:** Build + `launchctl kickstart` + kiểm bằng Playwright một vòng: tạo, đổi trạng thái, reload còn dữ liệu.
- [ ] **Step 4:** commit `feat(house): /viec page`.

---

### Task 5: Board 4 cột + polish di động

**Files:**
- Create: `sokinl-house/src/viec/ViecBoard.jsx`
- Modify: `ViecPage.jsx` (toggle List/Board), `viec.css`, `scripts/verify_viec.py` (mới, Playwright)

**Interfaces:**
- `ViecBoard({tasks, onMove(taskId, status)})` — 4 cột `todo/doing/review/done` + cột `blocked` gập lại.
- `onMove` gọi `patchTask(id, version, {status})`; 409 → toast + refetch.

- [ ] **Step 1:** Board đọc dữ liệu thật, kéo-thả chỉ bật khi `matchMedia("(hover: hover)")`.
- [ ] **Step 2:** Mobile: mặc định List, chạm ≥ 44px, input 16px, `padding-bottom: env(safe-area-inset-bottom)`.
- [ ] **Step 3:** `scripts/verify_viec.py`: 390×844, tạo 3 việc, đổi trạng thái, chụp 2 screenshot, assert không tràn ngang và `page_errors == []`.
- [ ] **Step 4:** commit `feat(house): board view and mobile polish`.

---

### Task 6: Build, restart, kiểm trên máy thật, README

**Files:**
- Create: `sokinl-house/README-VIEC.md`
- Modify: `README-V3.3-GOLIVE.md` (thêm 1 dòng trỏ sang)

- [ ] **Step 1:** `npm run build` → `launchctl kickstart -k gui/$(id -u)/com.sokinl.house` → `curl -s localhost:7787/api/tasks` trả JSON.
- [ ] **Step 2:** Kiểm trên điện thoại thật qua `https://house.kimminso.com/viec`: tạo việc, đổi trạng thái, tải lại, không lỗi.
- [ ] **Step 3:** README-VIEC.md: cách bảng hoạt động, hai loại người nhận, cách bật "Send JWT to origin" của Access, cách backup `data/house.db` (`sqlite3 data/house.db ".backup ..."`), cách rollback về commit trước.
- [ ] **Step 4:** commit `docs(house): task board readme`.

---

## Self-review notes

- Spec §8 nghiệm thu 1-8 → Task 2 (409), Task 4 (tạo thấy trên máy khác), Task 5 (mobile), Task 6 (restart, thật).
- Spec §7.3 hai loại người → Task 3.
- Spec §7.6 quyền → Task 2.
- Không làm phase 2 (Telegram, SSE): ngoài phạm vi, không có task.
