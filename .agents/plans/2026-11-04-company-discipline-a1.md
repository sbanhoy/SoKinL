# Kỷ luật công ty cho sokinl-house, phương án A1, kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (anh Long yêu cầu DSH tự viết code, không giao worker). Steps use checkbox (`- [ ]`) syntax for tracking. Tick vào `<plan>.progress.md` sau mỗi task.

**Goal:** Biến `sokinl-house` từ sơ đồ tổ chức thành công ty có cửa sản phẩm, định mức, sổ sản lượng và tự tắt người không ra việc.

**Architecture:** Siết tại ba cửa đã tập trung sẵn: `migrate()` trong `tasks-db.mjs`, `patchRoute()` trong `tasks-api.mjs`, `settle()` trong `jobs.mjs`. Thêm module mới `server/company-ledger.mjs` lo tính sổ, kỷ luật và cron. UI thêm chế độ `so` trong `ViecPage`.

**Tech Stack:** Node 26 (`node:sqlite` DatabaseSync), ESM, React 18 + Vite, `node --test`.

**Spec:** `sokinl-house/docs/2026-11-04-company-discipline-design.md`

## Global Constraints

- Chỉ ghi trong `sokinl-house/**`; chỉ đọc `.agents/state/cc-usage.csv`.
- Toàn bộ chữ hiển thị và thông báo: tiếng Việt có dấu.
- SQLite qua `node:sqlite`, không thêm dependency.
- Migrate idempotent, không `DROP`, không xoá dòng người.
- Ngày tính theo `Asia/Saigon`; mốc bắt đầu `COMPANY_LEDGER_START`, mặc định `2026-11-04`.
- Cờ tắt: `COMPANY_RULES=off` (bỏ R1, R2), `COMPANY_LEDGER=off` (không chạy cron).
- Không đụng scene 3D, `agents-state.mjs`, `run-watcher.mjs` ngoài phần đã ghi.
- Mỗi task kết thúc bằng `npm test` xanh và một commit.

## Review Focus

1. Đường dẫn sản phẩm nằm ngoài workspace hoặc là symlink trỏ ra ngoài: phải bị từ chối, không được ghi vào DB.
2. Việc do máy chạy xong nhưng thiếu `RESULT.md`: phải `blocked` và **không** có `artifact_ok`.
3. Người bị tắt còn việc đang mở: không được để task mồ côi, phải chuyển về trưởng phòng và có dấu vết.
4. Ledger chạy hai lần trong cùng ngày: kết quả phải y hệt, `strikes` không cộng dồn sai.
5. Ngày đầu bật cờ: không ai bị tắt oan vì thiếu lịch sử trước `COMPANY_LEDGER_START`.

---

### Task 1: Schema cho kỷ luật

**Files:**
- Modify: `server/tasks-db.mjs` (`migrate`, thêm `ensureCompanySchema`)
- Test: `test/company-schema.test.mjs`

**Interfaces:**
- Produces: `ensureCompanySchema(db)` gọi trong `migrate(db)`; cột `tasks.artifact_path`, `tasks.artifact_ok`, `tasks.output_kind`, `people.quota_week`, `people.last_output_at`, `people.strikes`, `people.fired_reason`; bảng `ledger_days`, `discipline_events`.

- [ ] **Step 1: Viết test fail**

```js
test("migrate thêm cột và bảng kỷ luật, chạy hai lần không lỗi", (t) => {
  const db = openDb(":memory:");
  t.after(() => db.close());
  migrate(db);
  migrate(db);
  const taskCols = db.prepare("PRAGMA table_info(tasks)").all().map((c) => c.name);
  assert.ok(taskCols.includes("artifact_path"));
  assert.ok(taskCols.includes("artifact_ok"));
  assert.ok(taskCols.includes("output_kind"));
  const peopleCols = db.prepare("PRAGMA table_info(people)").all().map((c) => c.name);
  assert.deepEqual(
    ["quota_week", "last_output_at", "strikes", "fired_reason"].filter((c) => !peopleCols.includes(c)),
    [],
  );
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name);
  assert.ok(tables.includes("ledger_days"));
  assert.ok(tables.includes("discipline_events"));
});
```

- [ ] **Step 2: Chạy test, phải fail** `node --test test/company-schema.test.mjs`
- [ ] **Step 3: Thêm `ensureCompanySchema(db)`**, gọi cuối `migrate()`, dùng đúng pattern `PRAGMA table_info` + `ALTER TABLE ADD COLUMN` của `ensureRunColumns`
- [ ] **Step 4: Chạy lại, phải pass** `node --test test/company-schema.test.mjs`
- [ ] **Step 5: Commit** `git add -A sokinl-house && git commit -m "feat(house): schema cho cửa sản phẩm, định mức, sổ sản lượng"`

---

### Task 2: Cửa sản phẩm khi đổi trạng thái

**Files:**
- Modify: `server/tasks-api.mjs` (`patchRoute`, thêm `assertArtifact`), `server/tasks-db.mjs` (PATCH_FIELDS)
- Test: `test/company-rules.test.mjs`

**Interfaces:**
- Consumes: `migrate` Task 1.
- Produces: lỗi `422 { error: "artifact_required" }` và `422 { error: "artifact_invalid" }`; lỗi `409 { error: "person_inactive" }`; patch nhận `artifactPath`, `artifactOk`, `outputKind` (camelCase) map sang cột snake.

- [ ] **Step 1: Test fail** bốn ca: sang `review` không có `artifactPath` → 422 `artifact_required`; `artifactPath` là file thật trong workspace → 200; `artifactPath` = `../../../etc/passwd` → 422 `artifact_invalid`; assignee `active=0` → 409 `person_inactive`; sau `done` thì `getTask().artifactOk === 1` và `people.last_output_at > 0`
- [ ] **Step 2: Chạy fail** `node --test test/company-rules.test.mjs`
- [ ] **Step 3: Implement `assertArtifact(db, task, patch)`**: `realpathSync` file, phải `startsWith(WORKSPACE_ROOT + sep)`, `statSync().isFile()`, `size > 0`; lưu đường dẫn tuyệt đối. Bọc trong `if (process.env.COMPANY_RULES !== "off")`. Trong `patchRoute`, chạy **trước** `patchTask`, sau `ensureDistinctPeople`
- [ ] **Step 4: Chạy pass** và `npm test`
- [ ] **Step 5: Commit**

---

### Task 3: Việc máy chạy ghi sản phẩm (R6)

**Files:**
- Modify: `server/jobs.mjs` (`updateTaskStatus`, `settle`, nhánh khôi phục dòng 468)
- Test: `test/jobs-artifact.test.mjs`

**Interfaces:**
- Produces: `updateTaskStatus(db, taskId, status, actor, blockedReason, artifact = null)` với `artifact = { path, kind }`.

- [ ] **Step 1: Test fail**: giả lập job có `data/jobs/<id>/RESULT.md` → task sang `review` và `artifactPath` kết thúc bằng `RESULT.md`, `artifactOk = 1`; không có file → `blocked`, `artifactPath === null`
- [ ] **Step 2: Chạy fail**
- [ ] **Step 3: Implement**: trong `settle`, khi `status === 'review'` truyền `artifact = { path: path.join(targetJobDir, 'RESULT.md'), kind: 'doc' }`; nhánh khôi phục: nếu `hasUsableResult` thì `review` kèm artifact, không thì `blocked`
- [ ] **Step 4: Chạy pass** + `npm test`
- [ ] **Step 5: Commit**

---

### Task 4: Tắt người và chuyển việc (R7)

**Files:**
- Create: `server/company-ledger.mjs` (phần `recordDiscipline`, `onPersonDeactivated`)
- Modify: `server/tasks-api.mjs` (nhánh PATCH `/api/people/:id` gọi hook)
- Test: `test/company-fire.test.mjs`

**Interfaces:**
- Produces: `recordDiscipline(db, personId, kind, detail, at)`, `onPersonDeactivated(db, personId, actor, at)` trả `{ reassigned: number }`.

- [ ] **Step 1: Test fail**: người `ai:staff-p1-1` có 2 task `todo` và 1 `doing`; PATCH `{ active: false }` → 2 task `todo` chuyển sang `ai:head-p1`, task `doing` giữ nguyên; có dòng `discipline_events` kind `manual`; chạy lại hook lần hai không nhân đôi event
- [ ] **Step 2: Chạy fail**
- [ ] **Step 3: Implement**: suy dept từ id `ai:staff-<dept>-<n>` → `ai:head-<dept>`; cập nhật qua `patchTask` để có `task_events`; ghi `discipline_events`
- [ ] **Step 4: Chạy pass** + `npm test`
- [ ] **Step 5: Commit**

---

### Task 5: Tính sổ và kỷ luật

**Files:**
- Modify: `server/company-ledger.mjs`
- Test: `test/ledger.test.mjs`

**Interfaces:**
- Produces: `readUsageRows(csvPath)`, `runLedger(db, { now, startDate, usageCsvPath })` → `{ days, persons, fired, warned, rows }`, `listLedger(db, days)`.

- [ ] **Step 1: Test fail**: fixture 2 nhân viên, 3 run, 1 FAIL trong csv → `runLedger` cho đúng `outputs`, `runs`, `fails`, `tokens`, `costUsd`; chạy hai lần cùng `now` cho cùng kết quả; `strikes` = 3 sau ba ngày trống → có `warn3`; ngày thứ 7 → `active = 0` + `fire7` khi `startDate` đặt trước đó 10 ngày; `ai:head-p1` chỉ nhận `warn3`, không bị tắt; `local:owner` không bao giờ bị tắt
- [ ] **Step 2: Chạy fail**
- [ ] **Step 3: Implement** đúng §7.3 của spec: chỉ tính ngày `>= startDate`, `strikes` là chuỗi ngày liền nhau, ghi `ledger_days` bằng `INSERT ... ON CONFLICT(day, person_id) DO UPDATE`, tái dùng `readUsageRows` cho cả `readSpend`
- [ ] **Step 4: Chạy pass** + `npm test`
- [ ] **Step 5: Commit**

---

### Task 6: Cron và HTTP

**Files:**
- Modify: `server/company-ledger.mjs` (`startLedgerCron`, `handleLedgerApi`), `server/index.mjs` (gọi cron trong `startServer`, route `/api/ledger` trước nhánh static)
- Test: `test/ledger-api.test.mjs`

**Interfaces:**
- Produces: `GET /api/ledger?days=7` → `{ rows: [...] }`; `POST /api/ledger/run` (chỉ `local:owner`) → `{ days, persons, fired, warned }`; `startLedgerCron(db, { notify, usageCsvPath })` chạy 00:10 mỗi ngày, có bù nếu quá 24h.

- [ ] **Step 1: Test fail**: GET trả đủ khóa; POST bởi người không phải owner → 403; POST owner → 200 và tăng số dòng `ledger_days`
- [ ] **Step 2: Chạy fail**
- [ ] **Step 3: Implement** route + cron, tôn trọng `COMPANY_LEDGER=off`
- [ ] **Step 4: Chạy pass** + `npm test`
- [ ] **Step 5: Commit**

---

### Task 7: Chế độ "Sổ" trong UI

**Files:**
- Create: `src/viec/SoPage.jsx`
- Modify: `src/viec/api.js` (`fetchLedger`, `runLedger`), `src/viec/ViecPage.jsx` (`VIEWS` thêm `{ id: 'so', label: 'Sổ' }`, render `SoPage`), `src/components/EmployeeDrawer.jsx` (badge định mức, số ngày trống)
- Test: không có hạ tầng test component; kiểm bằng build và danh sách kiểm tay dưới đây.

**Interfaces:**
- Consumes: `GET /api/ledger?days=7` Task 6.
- Produces: `fetchLedger(days)` → `{ rows }`, `runLedger()` → `{ days }`.

- [ ] **Step 1: Thêm `fetchLedger`/`runLedger` vào `api.js`** cùng kiểu lỗi `ViecApiError` như các hàm khác
- [ ] **Step 2: Viết `SoPage.jsx`**: bảng người, phòng, định mức, 7 ngày, 30 ngày, token, lỗi, trạng thái; nút "cho nghỉ"/"cho làm lại" chỉ hiện với owner; nút "tính lại sổ"
- [ ] **Step 3: Gắn vào `ViecPage`**: thêm `so` vào `VIEWS`, render khi `view === 'so'`, giữ nguyên board/list
- [ ] **Step 4: Kiểm tay**: đăng nhập, mở trang việc, bấm "Sổ" thấy 8 người active; bấm "tính lại sổ" không lỗi; thu hẹp cửa sổ về 390px, bảng không tràn ngang
- [ ] **Step 5: Build và commit** `npm run build`

---

### Task 8: Migrate thật và đối soát

**Files:**
- Modify: `server/company-ledger.mjs` (`reconcileIdleStaff`)
- Create: `sokinl-house/docs/RUNBOOK-company-2026-11-04.md`
- Test: `test/reconcile.test.mjs`

**Interfaces:**
- Produces: `reconcileIdleStaff(db, { startDate, at })` → `{ deactivated: string[] }`, chỉ tác động người `ai:staff-*` không có task nào và chưa từng có run.

- [ ] **Step 1: Test fail**: 3 staff, 1 có task → chỉ 2 người bị tắt; chạy hai lần không tắt thêm
- [ ] **Step 2: Chạy fail**
- [ ] **Step 3: Implement**
- [ ] **Step 4: Chạy pass** + `npm test`
- [ ] **Step 5: Chạy thật**: `cp data/house.db data/backup-house-20261104.db`, khởi động server, gọi `runLedger` một lần, `reconcileIdleStaff`, in bảng sổ ra terminal, đối chiếu với số trong spec §1
- [ ] **Step 6: Commit** kèm runbook ghi rõ cách tắt cờ và cách phục hồi người đã tắt
