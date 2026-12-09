# Task: Sửa lỗi trang chủ không bao giờ "tải xong" làm hỏng ca tự động 06h (14/11)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=20
risk=normal
approved_by=Claude (R2, sửa lỗi live trong phạm vi Đợt 1 anh đã duyệt 14/11; HANDOFF việc #1 "kiểm ca 06h")
approved_at=2026-11-14T09:20+07:00
resource=light
subagents=no
write_scope=sokinl-ai/web/studio-next.js
write_scope=sokinl-ai/web/studio-next.html
write_scope=.agents/runs/c15-recent-fix/**
qc=node --check sokinl-ai/web/studio-next.js
qc=node tools/studio-ci/checks/check-recent-idle.mjs
qc=bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home / --only asset-versions
qc=bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home / --only ui-next
qc=node tools/studio-ci/checks/check-shift-text.mjs --base http://127.0.0.1:4317
-->

## Bối cảnh (Claude đã dựng lại lỗi bằng Chrome thật)
Ca 06h ngày 14/11 hỏng cả 3 lần (06:00, 06:30, 07:30): `page.goto("/", {waitUntil:"networkidle2", timeout:90000})` hết giờ. Gốc: `checkRecentExpiry()` trong `sokinl-ai/web/studio-next.js` (khoảng dòng 2011) gọi `fetch('/api/projects/<id>')` cho từng "video gần đây", xem `r.status` nhưng **không đọc thân phản hồi** → Chrome giữ request ở trạng thái đang tải. Hồ sơ trình duyệt của ca có 3 project đã hết hạn → 3 request treo > ngưỡng 2 của `networkidle2`. Máy chủ trả 404 đầy đủ trong 11 ms (đã đo), không phải lỗi máy chủ.

## Việc phải làm
1. `checkRecentExpiry()`: luôn tiêu thụ hoặc huỷ thân phản hồi (vd `await r.text().catch(() => {})` hoặc `r.body?.cancel()`), kể cả khi lỗi; giữ nguyên hành vi gắn nhãn hết hạn. Rà cả file: chỗ nào khác `fetch` mà bỏ qua thân phản hồi thì sửa cùng kiểu (liệt kê trong RESULT).
2. Cập nhật `?v=` của `studio-next.js` trong `studio-next.html` bằng `node tools/studio-ci/stamp-versions.mjs` (đọc cách dùng trong file đó), để trình duyệt không giữ JS cũ.
3. Ghi file an toàn: viết bản mới ra file tạm, `node --check` đạt rồi mới thay file thật (trang này đang LIVE, phục vụ thẳng từ đĩa).

## Cấm
- Chỉ ghi trong `write_scope`. Không đổi chữ/selector nào khác (ca tự động khớp theo chữ). Không sửa `studio-3d-live.*`, `server.mjs`, `tools/**`. Không restart dịch vụ.
- `check-shift-text.mjs` tạo 1 project thật rồi huỷ job — được phép chạy đúng 1 lần.

## Acceptance
- [ ] 5 lệnh `qc=` pass. RESULT.md ≤ 30 dòng: dòng đã sửa, `?v=` trước → sau.
