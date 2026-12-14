# Task: error-map + job-journal + resource-guard cho studio

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T10:40+07:00
write_scope=sokinl-ai/app/error-map.mjs
write_scope=sokinl-ai/app/error-map.test.mjs
write_scope=sokinl-ai/app/job-journal.mjs
write_scope=sokinl-ai/app/job-journal.test.mjs
write_scope=sokinl-ai/app/resource-guard.mjs
qc=node --test sokinl-ai/app/error-map.test.mjs sokinl-ai/app/job-journal.test.mjs
-->

## Mục tiêu
3 module nhỏ, thuần Node (ESM, chỉ `node:` builtin), phục vụ việc "lỗi thì người dùng hiểu + không mất job".
Đọc `.agents/state/STUDIO-RESILIENCE-2026-11-01.md` §5 §6 §8.

## Việc phải làm

### A. `app/error-map.mjs`
1. `explainError(rawText, ctx = {})` → `{code, title, detail, actions:[...]}`.
   `rawText` = `job.error` + 20 dòng log cuối (ctx.logTail nếu có). Bảng **≥ 18 mẫu** đúng §6
   (đủ 16 code trong bảng + `no_artifact` + `unknown`). `title` ≤ 70 ký tự, `detail` ≤ 220 ký tự, tiếng Việt có dấu.
2. `detail` phải nói **việc cần làm**, không lặp lại lỗi thô; ví dụ `disk_full` →
   "Máy chủ hết dung lượng đĩa. Xoá bớt project cũ hoặc tải bản cứu hộ rồi thử lại."
3. `actions` chỉ chứa id thuộc tập: `retry_step|resume_job|open_advanced|export_capcut|rescue_zip|reduce_duration|free_disk|wait_queue`.
   Không HTML, không emoji.
4. Ưu tiên khớp theo thứ tự cố định (mảng PATTERNS), trả mẫu khớp đầu tiên; `unknown` là cuối.

### B. `app/job-journal.mjs`
1. `createJournal({dir = ".studio/jobs"})` → object với:
   `save(job)` (atomic: ghi `.<id>.json.tmp` rồi `rename`), `get(id)`, `list({limit=50})`,
   `appendLog(id, line)` (xoay file khi > 2 MB, giữ `.1`), `recover()` (job `running|queued` → state `interrupted`,
   `note:"server restart"`, trả mảng job đã sửa), `prune({keepDays=14})`.
2. File JSON chỉ chứa field: `id, projectId, action, state, error, step, steps[{id,label,state}],
   startedAt, endedAt, pgid, meta, queue` — **không** chứa `logs[]` (log ra file riêng).
3. Chịu được file hỏng (JSON parse lỗi → bỏ qua, không throw), dir chưa có → tự tạo.

### C. `app/resource-guard.mjs`
1. `diskFreeMB(path="/")` — `statfs` (Node ≥ 18.15 có `fs.statfsSync`), trả MB trống; lỗi → `null`.
2. `ramFreeMB()` — `os.freemem()/1MB` làm tròn.
3. `guard({ramFloorMB=2500, diskFloorMB=5000, path})` → `{ok, code, detail}`:
   đĩa dưới ngưỡng → `{ok:false, code:"disk_full"}`; RAM dưới ngưỡng → `{ok:false, code:"low_ram", wait:true}`;
   đủ → `{ok:true}`. `diskFreeMB` null thì bỏ qua kiểm đĩa (không chặn).

## Acceptance (đo được)
- [ ] `node --test sokinl-ai/app/error-map.test.mjs sokinl-ai/app/job-journal.test.mjs` → 0 fail, ≥ 20 test tổng.
- [ ] Test error-map phủ **cả 16 code** ở §6 + `unknown`; mỗi code kiểm `title` tiếng Việt và `actions` ⊆ tập cho phép.
- [ ] Test journal: ghi/đọc vòng, atomic (không còn `.tmp` sau save), recover biến 2 job đang chạy thành `interrupted`,
      file rác không làm throw, appendLog tạo file.
- [ ] Chỉ ghi 5 file trong `write_scope`; không sửa `jobs.mjs`/`server.mjs`.

## Ràng buộc
- Chỉ `node:` builtin. Không dependency. Không gọi mạng.
- Comment tiếng Việt; API đúng tên như design doc (task nối sẽ import đúng tên này).

## Báo cáo cần có
Tóm tắt; export của từng module; output test 1 dòng; rủi ro.
