# Task: probe cầu Gemini B — kiểm tra credit còn dùng được không

<!-- meta
mode=accept-edits
effort=medium
model=gpt-oss-120b-medium
timeout_min=5
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T09:50+07:00
qc=test -f .agents/state/probe-1030-b.txt
-->

## Mục tiêu
Chỉ kiểm tra cầu: ghi đúng 1 dòng `PONG-B` vào file `.agents/state/probe-1030-b.txt`.

## Việc phải làm
1. Tạo file `.agents/state/probe-1030-b.txt` nội dung `PONG-B` (1 dòng).
2. Không làm gì khác.

## Acceptance
- [ ] `.agents/state/probe-1030-b.txt` tồn tại, nội dung `PONG-B`
- [ ] Báo cáo JSON đúng schema

## Ràng buộc
- Không sửa file nào ngoài `.agents/state/probe-1030-b.txt`. Tối đa 5 phút.

## Báo cáo cần có
- status/summary/file đã ghi/qc/next.
