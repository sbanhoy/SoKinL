# Task: House CEO — runner chạy nền (Task 4)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-02T22:55+07:00
write_scope=sokinl-house/server/jobs.mjs
write_scope=sokinl-house/test/jobs.test.mjs
qc=cd sokinl-house && node --test test/jobs.test.mjs
-->

## Mục tiêu

Viết `sokinl-house/server/jobs.mjs`: nhận một thẻ việc, spawn `dsh headless` chạy nền không trần 120 giây, ghi log, cập nhật trạng thái thẻ khi xong. Kèm test `node:test` dùng `spawnFn` giả, không chạy tiến trình thật.

Đọc `docs/superpowers/plans/2026-11-02-house-ceo-that.md` mục Task 4 và spec mục 7.1, 7.2.

## Input

- `sokinl-house/server/tasks-db.mjs` (cách mở db, cách ghi task + task_events)
- `sokinl-house/server/telegram.mjs` (chữ ký `sendTelegramMessage(text, targetChatId, options)`)

## Việc phải làm

1. `jobDir(taskId)` trả `<SOKINL_HOUSE_ROOT>/data/jobs/<taskId>`; tạo thư mục nếu chưa có (dùng `fs.mkdirSync` recursive).
2. `startJob({taskId,title,note,assignee,dept},{db,spawnFn,notify,root})`:
   - Nếu `taskId` đã có tiến trình đang sống trong Map nội bộ thì trả `{already:true}` và KHÔNG spawn lần hai.
   - Ghi `JOB.md` vào `jobDir`: tiêu đề, người nhận, phòng, ghi chú, thời gian tạo, và bốn dòng luật (không bịa số, ghi RESULT.md, không sửa ngoài phạm vi, dừng sau 20 phút).
   - Spawn `dsh headless --patch <root>/.agents/config/dsh-headless-account.yml -` với `detached:true`, `cwd:root`, `stdio:['pipe','pipe','pipe']`.
   - Ghi prompt vào stdin: nội dung `JOB.md`, đường dẫn `docs/ECOSYSTEM-MAP.md`, yêu cầu ghi `RESULT.md` trong `jobDir`; rồi `end()`.
   - stdout và stderr nối vào `<jobDir>/worker.log` (append).
   - Cập nhật `tasks.status='doing'` qua `db` (dùng đúng hàm đã có trong `tasks-db.mjs`; nếu chưa có hàm cập nhật thì viết câu SQL ngay trong `jobs.mjs`, KHÔNG sửa `tasks-db.mjs`).
   - Trả `{jobId: taskId, pid, logPath}`.
   - Khi tiến trình `exit` mã 0: đặt `status='review'`, gọi `notify('Việc xong: <title>')`. Mã khác 0: đặt `status='blocked'` với `blocked_reason='worker exit <code>'`, gọi `notify`.
   - Khi `error`: như mã khác 0, lý do là `e.message`.
3. `isRunning(taskId)` trả boolean theo Map nội bộ.
4. `stopJob(taskId)` gửi `SIGTERM`, sau 5 giây còn sống thì `SIGKILL`, trả boolean.

## Acceptance (đo được)

- [ ] `cd sokinl-house && node --test test/jobs.test.mjs` pass, ≥5 test
- [ ] Có test: gọi `startJob` hai lần cùng `taskId` chỉ spawn một lần
- [ ] Có test: `spawnFn` phát `exit` mã 0 thì status thành `review`; mã 2 thì `blocked` kèm lý do
- [ ] Có test: `JOB.md` được tạo và chứa tiêu đề
- [ ] Không chạy tiến trình thật trong test; không gọi mạng
- [ ] Không sửa file ngoài `write_scope`

## Ràng buộc

- ESM, Node 22, không thêm dependency.
- Không import `telegram.mjs` trực tiếp trong `jobs.mjs`; nhận `notify` qua tham số, mặc định là hàm rỗng.
- Tiếng Việt đúng dấu trong mọi chuỗi.
