# Task: 2 sửa nhỏ trong `board-util.mjs`

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Giao DSH kiểu mới" — 14/11/2026)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-util.mjs
write_scope=.agents/runs/c20-fix/**
qc=node --check sokinl-ai/app/tools/board-util.mjs
qc=node tools/studio-ci/checks/check-board-util.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
-->

## LUẬT LÀM VIỆC
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Chỉ đọc/sửa `board-util.mjs`. Mỗi lượt nghĩ ngắn rồi gọi công cụ.

## Claude soi kết quả thật thấy
1. Stat ra `"suffix":"Gbps"` (mất dấu cách → video hiện "46Gbps"): `polishDisplay` trim cả `suffix`. → Thêm `"suffix"` và `"prefix"` vào `SKIP_KEYS`.
2. Nhãn giữ dấu chấm cuối câu ("…mỗi tín hiệu."). → Trong `polishText`, sau bước bỏ `, ; :` cuối, bỏ thêm MỘT dấu "." cuối (không đụng "?", "!", "…").

## Cấm
Chỉ ghi `board-util.mjs`. Không gọi LLM, không restart, không sửa bộ kiểm.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 5 dòng.
