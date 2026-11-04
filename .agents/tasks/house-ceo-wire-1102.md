# Task: House CEO — nối planner vào chat web và cò `doing` (Task 5)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-02T23:15+07:00
write_scope=sokinl-house/server/planner-runners.mjs
write_scope=sokinl-house/server/chat.mjs
write_scope=sokinl-house/server/tasks-api.mjs
write_scope=sokinl-house/server/index.mjs
write_scope=sokinl-house/test/chat-plan.test.mjs
qc=cd sokinl-house && node --test test/
qc=cd sokinl-house && node --test test/chat-plan.test.mjs
-->

## Mục tiêu

Nối ba module đã có (`company-context.mjs`, `planner.mjs`, `jobs.mjs`) vào đường chat web và vào bảng việc, để: chat web luôn trả về một `plan` và tạo thẻ; chuyển thẻ sang `doing` thì job khởi động.

Đọc `docs/superpowers/plans/2026-11-02-house-ceo-that.md` mục Task 5 và spec mục 7.1, 7.2.

## Input (đã có, không sửa)

- `sokinl-house/server/company-context.mjs`: `buildCompanyContext({db, sessionId, now, brainPath})`
- `sokinl-house/server/planner.mjs`: `makePlan(text, context, {runDsh, runCmd, timeoutMs})`, `heuristicPlan(text)`
- `sokinl-house/server/jobs.mjs`: `startJob({taskId,title,note,assignee,dept}, {db, spawnFn, notify, root})`
- `sokinl-house/server/chat.mjs`: hàm `handleChatRequest(text, options)`; nhánh `chatMode === 'dsh'` hiện gọi `callDshChatBridge`
- `sokinl-house/server/tasks-db.mjs`, `sokinl-house/server/tasks-api.mjs`

## Việc phải làm

1. **Tạo `sokinl-house/server/planner-runners.mjs`**, hai hàm, dùng `node:child_process`:
   - `runDshPlanner(prompt, { timeoutMs = 20000 } = {}) -> Promise<string>`: spawn `dsh headless --patch <root>/.agents/config/dsh-headless-account.yml -`, ghi prompt vào stdin rồi `end()`, gom stdout, quá `timeoutMs` thì `SIGKILL` và throw `Error('dsh timeout')`, exit khác 0 thì throw kèm 200 ký tự stderr.
   - `runCmdPlanner(prompt, { timeoutMs = 15000 } = {}) -> Promise<string>`: spawn `command-code -p -m reflection/beam:free --no-session --safe-mode`, cùng luật.
   - Cả hai nhận `bin` qua tham số thứ ba tuỳ chọn để test tiêm được.

2. **`chat.mjs`**, chỉ nhánh web:
   - Khi `channel === 'web'` và `chatMode !== 'off'`: gọi `buildCompanyContext`, rồi `makePlan(text, ctx, { runDsh: runDshPlanner, runCmd: runCmdPlanner, timeoutMs: 20000 })`.
   - Tạo thẻ trong `tasks` với `title=plan.title`, `assignee=plan.owner || 'ai:staff-'+dept+'-1'`, `note` chứa `goal` + các bước (mỗi bước một dòng, tối đa 8 dòng), `created_by='ai:director'`, `status='todo'`.
   - Trả về `chatResult` có thêm `task_id`; `plan` khác null; `provider` lấy từ `makePlan`.
   - Không đổi nhánh Telegram (`channel === 'telegram'`), không đổi `chatMode === 'off'`.
   - Nếu `makePlan` throw bất ngờ: dùng `heuristicPlan`, vẫn tạo thẻ, không trả lỗi.

3. **`tasks-api.mjs`**: sau khi PATCH thành công làm thẻ chuyển sang `status='doing'` và `assignee` bắt đầu bằng `ai:`, gọi `startJob(...)` đúng một lần. `startJob` đã idempotent, không cần tự chặn. Cần truyền `db` và `notify` (dùng `sendTelegramMessage` nếu import được; nếu vòng import gây lỗi thì để mặc định hàm rỗng và ghi chú).

4. **`index.mjs`**: truyền `houseDb` vào chỗ khởi tạo tasks-api nếu cần; không đổi route khác.

5. **Test `test/chat-plan.test.mjs`** (dùng `node:test`, tiêm runner giả qua tham số `options` của `handleChatRequest` nếu cần; nếu `handleChatRequest` không nhận runner thì thêm `options.plannerRunners` cho mục đích test):
   - `handleChatRequest('soạn kịch bản gọi lại cho lead mới', {channel:'web', db})` trả `plan.dept === 'p2'` và `task_id` khác null.
   - Câu lệnh rỗng hoặc toàn khoảng trắng vẫn trả plan và tạo thẻ.
   - `makePlan` ném lỗi thì vẫn có `task_id` (đường heuristic).
   - Gọi PATCH `status='doing'` với assignee `ai:staff-p1-1` thì `startJob` được gọi đúng một lần (dùng `spawnFn` giả).

## Acceptance (đo được)

- [ ] `cd sokinl-house && node --test test/` pass toàn bộ, gồm test cũ
- [ ] `cd sokinl-house && node --test test/chat-plan.test.mjs` pass, ≥4 test
- [ ] `node --check sokinl-house/server/chat.mjs` và `tasks-api.mjs` không lỗi cú pháp
- [ ] Không thêm dependency
- [ ] Không đổi hành vi nhánh Telegram và `chatMode === 'off'`

## Ràng buộc

- ESM, Node 22.
- Mọi lời gọi tiến trình phải có timeout và phải kill được.
- Không để `handleChatRequest` treo quá 45 giây trong mọi trường hợp.
- Tiếng Việt đúng dấu.
