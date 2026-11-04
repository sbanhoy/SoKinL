# Task: nối scheduler + watchdog + journal vào jobs.mjs

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
resource=normal
depends_on=studio-scheduler-1101,studio-error-journal-1101
subagents=no
approved_at=2026-11-01T10:40+07:00
write_scope=sokinl-ai/app/jobs.mjs
write_scope=sokinl-ai/app/jobs.test.mjs
qc=node --test sokinl-ai/app/jobs.test.mjs
qc=node --check sokinl-ai/app/jobs.mjs
-->

## Mục tiêu
`JobRunner` phải: xếp hàng qua scheduler (không để job "running" mà thực ra đang chờ lock 15 phút),
có watchdog timeout, kill **cả nhóm tiến trình**, ghi journal để sống sót restart, và giải thích lỗi.
Đọc `.agents/state/STUDIO-RESILIENCE-2026-11-01.md` §1–§6 §8 và 2 module vừa xong:
`app/scheduler.mjs`, `app/job-journal.mjs`, `app/error-map.mjs`, `app/resource-guard.mjs`.

## Việc phải làm
1. **Queue thay vì block trong bước**: trước mỗi step, `scheduler.acquire({jobId, clientId, klass: classifyStep(spec)})`
   (clientId lấy từ `job.meta.clientId`, thiếu thì `"local"`). Trong lúc chờ: `job.state` vẫn `running` nhưng
   `job.queue = {klass, position, etaSec, reason}` và broadcast SSE `queue`; khi có slot → `started`, xoá `queue`.
   Bỏ hẳn `acquireBrowserLock()` khỏi đường chạy job (giữ hàm + hằng số để agent render ngoài vẫn dùng file lock —
   hoặc export nó ra, miễn không chặn job).
2. **Watchdog**: mỗi step có hạn `SOKINL_STEP_TIMEOUT_MIN` (20) và mỗi job `SOKINL_JOB_TIMEOUT_MIN` (40).
   Quá hạn → `killTree()`, step `failed` với `error.code="timeout"`. Không có log mới > 10 phút khi đang chạy →
   coi là treo, kill, `error.code="stuck"`.
3. **Kill cả nhóm**: spawn với `detached: true`, lưu `job.pgid = child.pid`; huỷ/timeout →
   `process.kill(-pgid, "SIGTERM")`, sau 5 s còn sống → `SIGKILL`. `cancel()` phải huỷ được cả job **đang chờ slot**
   (`scheduler.cancelWaiting(jobId)`) lẫn job đang chạy.
4. **Journal**: `createJournal()` một lần trong constructor (dir `.studio/jobs` dưới `process.cwd()`).
   Gọi `save()` khi: tạo job, đổi step, đổi state, lỗi, kết thúc; `appendLog()` cho từng dòng (đã throttle sẵn).
   Khi boot: `recover()` → broadcast/ghi chú job `interrupted`, `kill(-pgid)` nếu pgid còn sống.
5. **Giải thích lỗi**: khi job fail, `job.explain = explainError(job.error, {logTail: 20 dòng cuối, projectDir})`.
   `publicJob()` trả thêm `queue` và `explain` (giữ nguyên field cũ — không phá UI đang chạy).
6. **Resume**: `create({..., skipStepIds: [...]})` → step có id trong danh sách được set `state:"done"` + `skipped:true`
   và không chạy. (server sẽ truyền danh sách step đã xong của job cũ.)
7. **Dry-run**: nếu `process.env.SOKINL_JOB_DRYRUN === "1"`, mỗi step chạy `sleep 2` thay cho `spec.cmd`
   (classification vẫn theo `spec.id`/`cmd` gốc, để test đúng lớp heavy/light).
8. **Không xoá job cũ khỏi RAM**: giữ tối đa 200 job gần nhất (xoá cũ nhất) để `GET /api/jobs/:id` còn trả được.
9. Test `jobs.test.mjs` (`node:test`, dry-run, projectDir tạm): 3 job heavy → chỉ 2 chạy song song, job thứ 3 có
   `queue.position === 0`; cancel job đang chờ → state `cancelled`, không chiếm slot; cancel job đang chạy → tiến trình con chết
   (kiểm `process.kill(-pgid,0)` ném ESRCH); timeout 1 s → `error.code === "timeout"`; journal có file cho job;
   `explain` có `code` khác rỗng; resume bỏ qua step đã `done`.

## Acceptance (đo được)
- [ ] `node --test sokinl-ai/app/jobs.test.mjs` → 0 fail, ≥ 7 test.
- [ ] `node --check sokinl-ai/app/jobs.mjs` sạch.
- [ ] `grep -n "acquireBrowserLock" sokinl-ai/app/jobs.mjs` không còn lời gọi trong `runCmd`/`run`.
- [ ] Không sửa `server.mjs`, `projects.mjs`, `web/**`.

## Ràng buộc
- Giữ nguyên shape `publicJob()` cũ + 2 field mới; giữ `367`–`400` dòng log/`MAX_LOG_LINES` như cũ.
- `house-activity` vẫn emit như trước (thêm phase "xếp hàng" khi chờ slot là được).
- Không thêm dependency; chỉ `node:` + 4 module nội bộ.

## Báo cáo cần có
Tóm tắt; test pass/fail; 1 dòng chứng minh queue (job thứ 3 position 0); rủi ro.
