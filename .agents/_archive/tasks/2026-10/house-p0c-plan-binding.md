# Task: House P0C — Duyệt bám plan, task làm thật, lệnh /xem

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=35
risk=normal
approved_by=lead
approved_at=2026-10-26T08:35+07:00
resource=normal
depends_on=house-p0b-chat-memory-local
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/**
write_scope=sokinl-house/src/**
write_scope=sokinl-house/dist/**
qc=cd sokinl-house && node --check server/dispatch.mjs && node --check server/telegram.mjs && node --check server/index.mjs
qc=node sokinl-house/scripts/test-p0c.mjs
qc=cd sokinl-house && npm run build
-->

## Mục tiêu
Không được vứt plan khi duyệt: draft phải lưu `plan` (title/dept/goal/steps/effort/risk) và spec giao worker phản ánh đúng plan; hỗ trợ task `report` (như hiện tại) và `execute` (write_scope + acceptance do plan chỉ định, có validate an toàn); thêm `/xem <task_id>` để tra trạng thái; sửa lỗi truyền tham số `onDispatch` phía UI.

## Việc phải làm
1. `server/dispatch.mjs`:
   - `createDraft(text, plan = null)`: chuẩn hoá plan (`title`, `dept` alpha|beta, `goal`, `steps` ≤5, `effort`, `risk='normal'`, `scope` optional, `acceptance` optional array).
     * Lưu registry `DATA_DIR/tasks/<taskId>.json` = `{task_id,text,plan,created_at,status:'draft',source}` (dùng safe-fs).
     * Spec markdown: thêm section `## Kế hoạch` liệt kê steps; meta thêm `mode=report|execute`; nếu `scope` hợp lệ (bắt đầu `sokinl-house/`, không `..`, path.resolve nằm trong WORKSPACE_ROOT) → `write_scope=<scope>`, `mode=execute`, QC = các `acceptance` đã validate; ngược lại giữ `write_scope=sokinl-house/data/jobs/<id>/**`, `mode=report`.
     * Validate acceptance: chỉ cho phép lệnh bắt đầu bằng `test `, `node `, `grep `, `ls `, `cat `, `ffprobe `; từ chối nếu chứa `;`, `&&`, `|`, `rm `, `sudo`, `curl`. Nếu plan.acceptance không hợp lệ → fallback report (ghi lý do vào spec/registry).
   - `dispatchTask(taskId, options)`: truyền `options.approved_by` vào meta (mặc định 'web'); ghi history `plan` summary; trả `data.plan_summary`.
2. `server/telegram.mjs`:
   - Free text: truyền `data.plan` vào `createDraft(text, data.plan)`; reply thêm `• Phòng: ... • Steps: ...` (≤8 dòng).
   - `/duyet [id]`: sau dispatch thành công reply kèm `plan.title`, `dept`, `status`, và nhắc `/xem <id>`.
   - Thêm command `/xem <task_id>`: đọc registry `data/tasks/<id>.json` + history entry + quét `.agents/runs/<task_id>__*` (mới nhất) lấy `RESULT.json.status/summary` nếu có; reply ≤10 dòng: draft/queued/running/done/failed + tóm tắt. Nếu không thấy → báo không tìm thấy. Dùng safe-fs.
3. `server/index.mjs`:
   - `POST /api/command` nhận `{text, plan}` → `createDraft(text, plan)`.
   - `POST /api/dispatch` truyền `approved_by: 'web'`; trả nguyên `plan_summary`.
   - `GET /api/task-spec` giữ nguyên.
4. Frontend:
   - `src/scene/CloudChatBubble.jsx`: `handleCreateDraftFromPlan(plan, originalUserText)` gửi kèm `plan` lên `/api/command` (qua hook `createDraftTask(text, plan)`); quick draft giữ không plan.
   - `src/hooks/useAgentsState.js`: `createDraftTask(text, plan)` gửi body `{text, plan}`; `dispatchApprovedTask(taskId, options)` giữ signature object; sửa `CloudChatBubble` gọi `onDispatch(draft.task_id, { dept: draft.assigned_dept })`; hook dùng `data.dept || options.dept || 'alpha'`.
   - `src/App.jsx` không cần đổi.
5. `scripts/test-p0c.mjs` (Node ESM, temp SOKINL_DATA_DIR):
   - `createDraft('làm video test', {title:'Test',dept:'alpha',goal:'g',steps:['a','b','c'],effort:'medium'})` → assert spec chứa `## Kế hoạch`, `a`,`b`,`c`, meta `mode=report`; registry JSON tồn tại và có plan.
   - `createDraft('sửa readme', {..., scope:'sokinl-house/README-V2.0.md', acceptance:['test -f sokinl-house/README-V2.0.md']})` → assert `mode=execute`, `write_scope=sokinl-house/README-V2.0.md`.
   - plan.scope `'../evil'` hoặc `'sokinl-house/../x'` → fallback report (không throw), spec không chứa path xấu.
   - acceptance chứa `rm -rf x` → bị từ chối, fallback report.
   - assert `dispatchTask(taskId)` với task không tồn tại trả status 404 (không throw).
   - In `TEST-P0C PASS`, exit 0.
6. `npm run build` (QC).

## Ràng buộc
- Chỉ ghi trong `write_scope`; không đụng `sokinl-house/data/**` thật; test dùng temp.
- Không thêm dependency; không đổi shape API cũ (chỉ thêm field).
- Không tự restart service; không gọi mạng.

## Acceptance (đo được)
- [ ] Draft từ chat có registry plan + spec chứa steps.
- [ ] `mode=execute` chỉ khi scope/acceptance hợp lệ; path xấu bị chặn.
- [ ] `/xem <id>` trả trạng thái; test in `TEST-P0C PASS`; build pass.
- [ ] Không file ngoài scope.

## Báo cáo cần có
Tóm tắt; files_written; qc; rủi ro; next.
