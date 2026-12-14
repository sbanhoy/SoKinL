# Task: hedge.mjs — 2 chỗ báo oan: khoảng số "300 - 500"/"300 tới 500" và số trong ngoặc

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Làm luôn" — 15/11/2026; sửa báo oan của module vừa làm)
approved_at=2026-11-15T12:35+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/hedge.mjs
write_scope=.agents/runs/h8-range-paren/**
qc=node tools/studio-ci/checks/check-hedge.mjs
qc=node tools/studio-ci/checks/check-draft-patch.mjs --only=pu,pm
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ ngắn. Đúng 2 Edit nhỏ, không đổi gì khác.

## Lỗi (Claude soát kịch bản dựng thật 15/11 12:31, đề pin)
- Nguồn "300 - 500 chu kỳ" → `numbersIn` lấy token "-" làm đơn vị của 300; kịch bản "300 tới 500 chu kỳ" → đơn vị "tới" → hai bên khác đơn vị → `unsourcedNumbers` báo "300 tới" là số tự thêm (oan).
- Nguồn "điện áp thấp hơn (4V)" → `hedgedNumbers` coi "hơn" là giới hạn của 4 (oan: "hơn" là so sánh, số trong ngoặc là chú thích).

## Việc phải làm (sokinl-ai/app/tools/hedge.mjs)
1. `numbersIn`: ngay sau khi có `unitTok` (trước khi lowercase/bỏ dấu cuối), nếu `unitTok` chỉ gồm ký tự nối khoảng (`/^[-–—~\/]+$/`) hoặc là "tới"/"đến" (so chữ thường) → `unit = ""`.
2. `hedgedNumbers`: nếu ký tự ngay trước số là `"("` → số đó KHÔNG có giới hạn (bỏ qua, không push).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, hàm khác, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
