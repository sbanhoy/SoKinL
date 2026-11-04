# Task: scheduler.mjs — hàng đợi công bằng + ngân sách tài nguyên cho studio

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
write_scope=sokinl-ai/app/scheduler.mjs
write_scope=sokinl-ai/app/scheduler.test.mjs
qc=node --test sokinl-ai/app/scheduler.test.mjs
-->

## Mục tiêu
Viết module thuần JS (ESM, Node 20+, **không phụ thuộc package ngoài**, không đụng mạng/fs) quản lý hàng đợi
job cho studio, để 10 người dùng cùng dựng video không nghẽn và không ai bị bỏ đói.
Đọc kỹ `.agents/state/STUDIO-RESILIENCE-2026-11-01.md` §2 §3 §4 — đó là hợp đồng.

## Việc phải làm
1. `classifyStep(step)` → `"heavy" | "light"`: theo `step.id` trước
   (`snapshots|gateB|render|deliver|review-ui` = heavy), rồi `step.cmd` khớp
   `/snapshot-scenes|hyperframes|review-ui|\brender\b/i` = heavy, còn lại light.
2. `export class Scheduler` với constructor nhận `{maxHeavy=2, maxLight=3, clientRunning=2,
   clientQueued=3, queueMax=40, ramFloorMB=2500, now=Date.now, freemem=() => Number}`.
   - `acquire({jobId, clientId, klass, meta})` → `Promise<slot>`; slot = `{jobId, clientId, klass, startedAt, release()}`.
   - Cấp slot **round-robin theo client** (xoay từ client vừa được phục vụ) trong số job đủ điều kiện;
     điều kiện = `client.running < clientRunning` và `freemem()/1MB >= ramFloorMB`.
   - `release(slot)` → cấp slot cho job kế tiếp (đồng bộ, không await).
   - `cancelWaiting(jobId)` → gỡ khỏi hàng, resolve/reject promise đang chờ bằng lỗi `cancelled` (code).
   - `status(jobId)` → `{klass, position, etaSec, running:boolean, reason|null}`.
   - `snapshot()` → `{budget, heavy:{running,Queued}, light:{...}}` đúng shape §7.
   - `on("queued"|"started"|"finished", fn)` — phát `{jobId, clientId, klass, position, etaSec, reason}`.
   - Chặn client vượt `clientQueued` khi `acquire` → reject lỗi `{code:"client_busy", retryAfterSec}`;
     hàng đợi vượt `queueMax` → `{code:"queue_full", retryAfterSec}`.
3. ETA: EWMA theo class (khởi tạo heavy 150 s, light 40 s, alpha 0.3), cập nhật từ `release`.
   `etaSec = Math.max(0, Math.ceil((position + 1) / maxForClass) * ewmaSec)`.
4. `low_ram`: khi freemem dưới ngưỡng, job ở `queued` với `reason:"low_ram"`, tự thử lại mỗi 15 s
   (dùng `now`/timer inject được — test không được `setTimeout` thật quá 50 ms); chờ > 30 phút → reject `low_ram`.
5. Test (`node:test` + `node:assert`) ≥ 12 ca: đúng giới hạn heavy/light; round-robin 2 client;
   client gửi 5 job không chặn client mới; cancel khi đang chờ; cancel khi đang chạy; 429 queue_full;
   client_busy; ETA giảm dần khi slot trống; low_ram giữ hàng rồi nhả; classifyStep 6 mẫu.

## Acceptance (đo được)
- [ ] `node --test sokinl-ai/app/scheduler.test.mjs` → ≥ 12 test, 0 fail.
- [ ] `grep -c "setTimeout" sokinl-ai/app/scheduler.mjs` ≤ 2 (chỉ dùng cho retry RAM, có clear).
- [ ] Module không import gì ngoài `node:` builtin.
- [ ] Chỉ ghi 2 file trong `write_scope`; không sửa file khác.

## Ràng buộc
- Không đổi `app/jobs.mjs`, `app/server.mjs` (task sau nối vào).
- Comment + thông báo tiếng Việt, code tiếng Anh. Không thêm dependency.
- API đúng tên/field như §4 và §7 của design doc — task sau sẽ gọi đúng những tên này.

## Báo cáo cần có
Tóm tắt; danh sách hàm export; output `node --test` (1 dòng pass/fail); rủi ro.
