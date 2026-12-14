# Task: Smoke AI dispatch 00:08:32

<!-- meta
mode=accept-edits
effort=medium
model=z-ai/glm-5.3-flash
timeout_min=20
risk=normal
approved_by=board
approved_at=2026-11-03T07:08+07:00
resource=normal
subagents=no
write_scope=sokinl-house/out/board-90b0260f/**
-->

## Mục tiêu
Smoke AI dispatch 00:08:32

> Kiểm tra giao việc chạy thật từ API: ghi out/board-<short>/SMOKE.md ba dòng tóm tắt và nêu đã đọc task.

## Input
- Việc HOUSE: `53cd832a-a6e9-432c-8a76-7bbee37e90a3`
- Persona: `ai:staff-p1-1`
- Mô tả: ghi chú ở Mục tiêu là nguồn yêu cầu gốc, không cần file input khác.
- Hạn: 12/11/2026

## Việc phải làm
1. Đọc ghi chú ở Mục tiêu, xác định kết quả cuối cùng phải có.
2. Làm việc trong phạm vi write_scope, không sửa file ngoài phạm vi.
3. Ghi báo cáo kết quả vào `sokinl-house/out/board-90b0260f/` (file markdown ngắn gọn).
4. Tự chạy lệnh kiểm chứng phần mình vừa làm trước khi kết thúc.

## Acceptance
- [ ] Báo cáo tồn tại trong `sokinl-house/out/board-90b0260f/`, nêu việc đã làm và file đã ghi.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Không bịa số liệu, giá, giải thưởng; chỗ chưa kiểm chứng được thì ghi rõ.
- [ ] Kết thúc bằng một khối `## RESULT` ngắn: đã làm gì, file nào, còn thiếu gì.
