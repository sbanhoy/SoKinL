# Cycle: 2026-11-03-plan-cong-chan-plan-no

- Ngày: 2026-11-03 16:05
- Triệu chứng (lỗi thật đã thấy): 10 plan, 273 ô `- [ ]` chưa tick, 8/10 thiếu `.progress.md`, nhưng chat vẫn tạo handoff bình thường → quy trình chỉ nằm trên giấy.
- Mutant (đúng 1 thay đổi): thêm `tools/plan-gate.mjs` và gọi nó trong `tools/chat-handoff.sh new`; plan đang mở còn ô chưa tick hoặc thiếu ledger thì bị chặn (có `--force "<lý do>"`).
- File sẽ sửa: `tools/plan-gate.mjs` (mới), `tools/chat-handoff.sh`.
- Dự đoán: `qc` (số case chặn đúng trong 3 case thử) đi từ 0 lên 3; không đổi `minutes` đáng kể.
- Ngân sách: ≤ 3 task / ≤ 45 phút / ≤ 6 lần worker (thực tế 0 worker).
- Task dùng để probe (≥3): (1) plan còn ô chưa tick, không ledger; (2) plan đủ ledger nhưng còn ô; (3) plan có dòng `> Đóng:`.

## Probe
- A (trước, đo trên 3 handoff thật tạo trong ngày khi plan còn nợ): cả 3 đều tạo được → qc=0 mỗi case.
- B (sau, 3 case thử): cả 3 đều bị chặn, `--force` vẫn cho qua kèm lý do → qc=1 mỗi case.

## Verdict
ADOPT — B 3/3 so với A 0/3 (n=3 mỗi nhánh, `MIN_N=3`).

## Adopt / Revert
Đã adopt: giữ `plan-gate.mjs` + chặn trong `chat-handoff.sh`. Revert = bỏ 2 khối trong `chat-handoff.sh`.
