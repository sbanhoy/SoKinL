> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Kế hoạch thi công: CEO thật cho HOUSE

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: dùng superpowers:subagent-driven-development hoặc superpowers:executing-plans để làm từng task. Bước có `- [ ]` để tick.

**Goal:** house thành công ty thật: anh giao việc, CEO hiểu cả house + RM + vay, tạo thẻ, việc chạy nền, xong thì báo.

**Architecture:** Tách hai bộ não. Planner chạy trong request chat (trần 20s) chỉ ra quyết định và thẻ việc; worker chạy nền bằng `dsh headless` không trần 120s. Bảng việc SQLite là nguồn sự thật; chuyển thẻ sang `doing` là cò khởi động job. Context nạp từ một file bộ não chung cộng ảnh chụp bảng và số liệu RM.

**Tech Stack:** Node 22 ESM, `node:test`, SQLite (`node:sqlite`), React/Vite (không đổi), Supabase Postgres (một hàm PL/pgSQL), `dsh headless` CLI.

**Spec:** `docs/superpowers/specs/2026-11-02-house-ceo-that-design.md`

## Global Constraints

- Không thêm dependency mới vào `sokinl-house/package.json`.
- Test chạy bằng `npm test` trong `sokinl-house/` (`node --test test/`), không dùng framework ngoài.
- Mọi thời gian trong DB là epoch ms (`Date.now()`); hiển thị theo giờ Việt Nam.
- Không sửa schema bảng `tasks` và `task_events`.
- Không đụng nhánh Telegram của `handleChatRequest` trong v1; chỉ đổi nhánh web.
- Push thẳng `main` được phép (anh Long, 2026-11-02).
- Không bịa số khách/lead. Không có dữ liệu thì nói "chưa nối RM".
- Mọi lời gọi LLM phải có timeout và phải có đường dự phòng, không bao giờ trả "gián đoạn".

## Review Focus

1. Planner treo quá 20 giây khi mạng chậm: phải cắt và trả plan tối thiểu, không để request treo.
2. Kéo thẻ qua lại `todo → doing → todo → doing`: không được sinh job thứ hai.
3. Job chết giữa đường (OOM, rút điện, `SIGKILL`): thẻ phải thành `blocked` có lý do, không kẹt `doing`.
4. Hai request chat cùng lúc: không được tạo hai thẻ cho cùng một câu lệnh.
5. Hàm `fn_house_brief` gọi với token sai: phải trả `null`, không lỗi 500, không lộ dữ liệu.

---

### Task 1: Bộ não chung của ba hệ

**Files:**
- Create: `docs/ECOSYSTEM-MAP.md`

**Interfaces:**
- Produces: file markdown, các mục cố định `## house`, `## RM`, `## vay`, `## studio`, `## Luật`. Task 2 đọc file này bằng `fs.readFileSync` và cắt theo heading.

- [ ] **Step 1:** Viết `docs/ECOSYSTEM-MAP.md` với đúng năm heading trên. Mỗi mục trả lời: là gì, ở đâu (đường dẫn repo, cổng, domain), dữ liệu nằm đâu, đọc/ghi bằng cách nào, ai duyệt.
- [ ] **Step 2:** Trong `## Luật`, ghi đúng bốn dòng: không bịa số; chi tiết khách chỉ vào prompt của job cần nó; push được `main` nhưng deploy production phải báo anh Long; job quá 20 phút thì dừng.
- [ ] **Step 3:** Kiểm: `grep -c '^## ' docs/ECOSYSTEM-MAP.md` trả `5`.
- [ ] **Step 4:** Commit: `git add docs/ECOSYSTEM-MAP.md && git commit -m "docs: bộ não chung house + RM + vay"`.

### Task 2: Dựng context cho planner

**Files:**
- Create: `sokinl-house/server/company-context.mjs`
- Test: `sokinl-house/test/company-context.test.mjs`
- Read: `docs/ECOSYSTEM-MAP.md`

**Interfaces:**
- Consumes: bảng `tasks` qua đối tượng `db` có `prepare(sql).all(...)` (như `tasks-db.mjs`).
- Produces:
  - `buildCompanyContext({ db, sessionId, now = Date.now(), brainPath }) -> string`
  - `boardSnapshot(db) -> {todo:number, doing:number, review:number, blocked:number, items:Array<{id,title,status,assignee,dueDate}>}`
  - `readRmSnapshot(dataDir) -> object|null` (đọc `data/company/rm-snapshot.json`, trả `null` nếu không có)

- [ ] **Step 1: Viết test thất bại**

```js
test('boardSnapshot đếm đúng theo trạng thái', () => {
  const db = fakeDb([{id:'1',title:'A',status:'todo'},{id:'2',title:'B',status:'doing'}]);
  const s = boardSnapshot(db);
  assert.equal(s.todo, 1); assert.equal(s.doing, 1); assert.equal(s.items.length, 2);
});
test('buildCompanyContext nói rõ chưa nối RM khi không có snapshot', () => {
  const ctx = buildCompanyContext({ db: fakeDb([]), sessionId: 'web:test', brainPath: missing });
  assert.match(ctx, /chưa nối RM/);
});
```

- [ ] **Step 2:** Chạy `cd sokinl-house && npm test -- --test-name-pattern company`. Kỳ vọng: FAIL vì module chưa có.
- [ ] **Step 3:** Viết `company-context.mjs`. `buildCompanyContext` ghép bốn khối theo thứ tự: bộ não (tối đa 4000 ký tự), ảnh chụp bảng (tối đa 20 thẻ mới nhất), khối RM, và dòng cuối `Hôm nay: <dd/mm/yyyy HH:mm>`. Không có snapshot RM thì chèn đúng câu `Chưa nối RM, không có số liệu khách.`
- [ ] **Step 4:** Chạy lại test. Kỳ vọng: PASS.
- [ ] **Step 5:** Commit.

### Task 3: Planner có ba tầng dự phòng

**Files:**
- Create: `sokinl-house/server/planner.mjs`
- Test: `sokinl-house/test/planner.test.mjs`

**Interfaces:**
- Consumes: `buildCompanyContext` (Task 2).
- Produces:
  - `makePlan(text, context, { runDsh, runCmd, timeoutMs = 20000 }) -> {reply, clarify, plan, provider, latency_ms}`
  - `parsePlanPayload(rawText) -> {reply, clarify, plan}|null`
  - `heuristicPlan(text) -> {reply, plan}`
  - `plan` có dạng `{title, dept: 'p1'|'p2'|'p3'|'p4', owner, goal, steps: string[], effort: 'low'|'medium'|'high', risk: 'normal'}`

- [ ] **Step 1: Test thất bại** cho ba đường: `runDsh` trả JSON hợp lệ thì `provider='dsh'`; `runDsh` throw thì rơi sang `runCmd`; cả hai throw thì `provider='heuristic'` và `plan` vẫn khác `null` và `steps.length >= 1`.
- [ ] **Step 2:** Chạy test, kỳ vọng FAIL.
- [ ] **Step 3:** Viết `planner.mjs`. `parsePlanPayload` chấp nhận JSON thuần hoặc JSON nằm trong ```json ... ```; trả `null` nếu thiếu `reply` hoặc `plan.dept` không thuộc bốn phòng. `heuristicPlan` phân phòng bằng từ khoá: lead/khách/crm → p2; video/nội dung/seo/quảng cáo → p1; sản phẩm/in 3d/đơn hàng → p3; còn lại → p4. Mọi nhánh đều trả `reply` tiếng Việt ngắn.
- [ ] **Step 4:** Chạy test, kỳ vọng PASS.
- [ ] **Step 5:** Commit.

### Task 4: Runner chạy nền

**Files:**
- Create: `sokinl-house/server/jobs.mjs`
- Test: `sokinl-house/test/jobs.test.mjs`
- Modify: `sokinl-house/server/tasks-db.mjs` (thêm hàm đọc/ghi trạng thái nếu thiếu)

**Interfaces:**
- Consumes: `db` (SQLite), `spawn` từ `node:child_process`, `sendTelegramMessage` từ `telegram.mjs` (chỉ gọi khi có, không import cứng trong test).
- Produces:
  - `startJob({ taskId, title, note, assignee, dept }, { db, spawnFn, notify, root }) -> { jobId, pid, logPath }`
  - `isRunning(taskId) -> boolean`
  - `stopJob(taskId) -> boolean`
  - `jobDir(taskId) -> string` = `<root>/data/jobs/<taskId>`

- [ ] **Step 1: Test thất bại:** `startJob` ghi `JOB.md` trong `jobDir`, spawn đúng một lần, đặt `status='doing'`; gọi lần hai cùng `taskId` thì trả `{already:true}` và không spawn; khi `spawnFn` phát `exit` mã 0 thì `status='review'`, mã khác 0 thì `blocked` kèm lý do.
- [ ] **Step 2:** Chạy test, kỳ vọng FAIL.
- [ ] **Step 3:** Viết `jobs.mjs`. Lệnh spawn cố định: `dsh headless --patch <root>/.agents/config/dsh-headless-account.yml -`, `detached: true`, stdin ghi prompt rồi `end()`, stdout và stderr cùng ghi vào `<jobDir>/worker.log`. Prompt gồm: nội dung `JOB.md`, đường dẫn bộ não, luật, và yêu cầu ghi `RESULT.md` trong `jobDir`.
- [ ] **Step 4:** Chạy test, kỳ vọng PASS.
- [ ] **Step 5:** Commit.

### Task 5: Nối planner vào chat, nối `doing` vào runner

**Files:**
- Modify: `sokinl-house/server/chat.mjs` (chỉ nhánh `channel === 'web'`)
- Modify: `sokinl-house/server/index.mjs` (khởi động runner, truyền `db`)
- Test: `sokinl-house/test/chat-plan.test.mjs`

**Interfaces:**
- Consumes: `makePlan`, `buildCompanyContext`, `startJob`.
- Produces: `handleChatRequest` trả `plan` khác `null` cho mọi câu lệnh web; `POST /api/tasks/:id` với `status='doing'` khởi động job.

- [ ] **Step 1: Test thất bại:** gọi `handleChatRequest('soạn kịch bản gọi lại cho lead mới', {channel:'web'})` với planner giả trả plan p2, kỳ vọng `result.data.plan.dept === 'p2'` và có `result.data.task_id`.
- [ ] **Step 2:** Chạy test, FAIL.
- [ ] **Step 3:** Sửa `chat.mjs`: nhánh web gọi `buildCompanyContext` rồi `makePlan`, tạo thẻ qua `tasks-db`, trả kèm `task_id`. Giữ nguyên nhánh `chatMode === 'dsh'` cũ cho Telegram.
- [ ] **Step 4:** Sửa `tasks-api.mjs`: sau khi cập nhật `status` thành `doing` và `assignee` bắt đầu bằng `ai:`, gọi `startJob` một lần (idempotent).
- [ ] **Step 5:** Chạy `npm test`, kỳ vọng toàn bộ PASS.
- [ ] **Step 6:** Commit.

### Task 6: Cổng đọc RM

**Files:**
- Create: `sokinl-house/sql/fn_house_brief.sql`
- Create: `sokinl-house/server/rm-bridge.mjs`
- Test: `sokinl-house/test/rm-bridge.test.mjs`

**Interfaces:**
- Produces:
  - `fetchRmBrief({ url, key, token, fetchFn, timeoutMs = 15000 }) -> object|null`
  - `refreshCache({ dataDir, ... }) -> object|null` ghi `data/company/rm-snapshot.json`
  - `readRmSnapshot(dataDir) -> object|null`

- [ ] **Step 1:** Viết `sql/fn_house_brief.sql`: bảng `public.house_config(k text primary key, v text)`, hàm `public.fn_house_brief(p_token text) returns jsonb security definer`, so `extensions.digest(p_token,'sha256')` với hash lưu trong `house_config`, sai thì `return null`. Trả đúng shape JSON trong spec §7.4. `revoke all ... from public; grant execute ... to anon;`
- [ ] **Step 2: Test thất bại:** `fetchRmBrief` với `fetchFn` giả trả `[]` thì phải trả `null` (RPC trả jsonb rỗng), với `[{}]` thì trả object; timeout thì trả `null` và không throw.
- [ ] **Step 3:** Chạy test, FAIL.
- [ ] **Step 4:** Viết `rm-bridge.mjs`. POST tới `<url>/rest/v1/rpc/fn_house_brief` với `apikey` và `Authorization: Bearer <key>`, body `{"p_token": token}`. Chỉ ghi cache khi kết quả khác `null`.
- [ ] **Step 5:** Chạy test, PASS. Commit.
- [ ] **Step 6:** Ghi vào handoff: cần anh Long dán file SQL vào Supabase SQL Editor và đặt `HOUSE_RM_TOKEN` trong `sokinl-house/.env`.

### Task 7: Dọn nợ và nghiệm thu

**Files:**
- Modify: `~/Library/LaunchAgents/com.sokinl.house.plist` (bỏ `HOUSE_LOCAL_MODEL`)
- Modify: `sokinl-house/.env` (thêm `HOUSE_RM_TOKEN`)

- [ ] **Step 1:** Bỏ khoá `HOUSE_LOCAL_MODEL` khỏi plist, `launchctl unload && launchctl load`.
- [ ] **Step 2:** Chuyển thẻ `6b82aa6e-7dfd-407e-b980-a5e6a73c6dbe` sang `blocked` với lý do "job cũ không có runner".
- [ ] **Step 3:** Nghiệm thu 1: gán một thẻ cho `ai:staff-p1-1`, kéo sang `doing`, đo thời gian tới khi có `worker.log`: phải ≤ 10 giây.
- [ ] **Step 4:** Nghiệm thu 2: chat "hôm nay có lead mới nào" qua API, đo thời gian: ≤ 20 giây, và câu trả lời phải khớp `rm-snapshot.json`.
- [ ] **Step 5:** Nghiệm thu 3: giao "soạn 3 kịch bản gọi lại cho 3 lead mới nhất", theo dõi tới khi Telegram báo, tổng ≤ 10 phút.
- [ ] **Step 6:** Ghi kết quả ba phép đo vào `.agents/state/GOAL-15-11-nhat-ky.md` hoặc handoff của phiên.
