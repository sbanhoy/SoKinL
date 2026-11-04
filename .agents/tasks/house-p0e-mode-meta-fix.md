# Task: House P0E — Fix mode meta cho gem-task + notify watchdog

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=20
risk=normal
approved_by=lead
approved_at=2026-10-26T09:15+07:00
resource=normal
depends_on=
subagents=no
write_scope=sokinl-house/server/**
write_scope=sokinl-house/scripts/**
qc=cd sokinl-house && node --check server/dispatch.mjs
qc=node sokinl-house/scripts/test-p0c.mjs
qc=node sokinl-house/scripts/test-p0d.mjs
-->

## Lỗi cần sửa (bằng chứng)
Sau P0C, spec do `createDraft` sinh ra có `mode=report` hoặc `mode=execute` trong khối meta. Nhưng `gem-task` chỉ chấp nhận `mode=accept-edits|plan`; chạy dispatch thực tế báo:
`gem-task: mode không hợp lệ: 'report' (accept-edits|plan)`
→ worker không khởi động; task kẹt; user thấy "running" rồi im.

Bằng chứng: `sokinl-house/data/jobs/task_1792980769358_c67kx.run.log`; error.log có `gem-task không khởi động` (watchdog P0D đã bắt được nhưng chưa báo Telegram).

## Việc phải làm
1. `server/dispatch.mjs` — khối tạo `specContent` (khoảng dòng 258–290):
   - Meta phải luôn là `mode=accept-edits` (giá trị hợp lệ cho gem-task).
   - Thêm dòng `house_mode=${mode}` (report|execute) ngay sau `mode=accept-edits` để giữ ngữ nghĩa nội bộ.
   - Logic mô tả "Việc phải làm"/"Acceptance" vẫn dựa trên biến `mode` nội bộ như hiện tại (không đổi hành vi).
2. `server/dispatch.mjs` — watchdog 5s sau spawn (P0D): khi phát hiện không có run dir/queue running:
   - Giữ `logError`.
   - Thêm thông báo Telegram best-effort (không throw, không chặn): `import('./telegram.mjs')` động rồi `sendTelegramMessage('❌ Worker không khởi động cho ' + taskId + ' — xem error.log để biết lý do.')`, bọc try/catch. Nếu import/gửi lỗi thì bỏ qua.
3. `scripts/test-p0c.mjs`: cập nhật assertion theo meta mới — spec phải chứa `mode=accept-edits` và `house_mode=report` (hoặc `house_mode=execute` cho case execute); các test cũ còn lại giữ nguyên.
4. Không sửa frontend/dist/plist.

## Acceptance (đo được)
- [ ] `grep` spec mẫu (trong test) thấy `mode=accept-edits` + `house_mode=`.
- [ ] `node sokinl-house/scripts/test-p0c.mjs` và `test-p0d.mjs` pass.
- [ ] Không còn `mode=report` trong khối meta của spec sinh ra (mode chỉ xuất hiện dạng house_mode=).
- [ ] Không file ngoài scope.
