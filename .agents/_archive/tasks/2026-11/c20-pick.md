# Task: cảnh "CHỌN NHANH" nói khi nào chọn, không lặp tên lựa chọn

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("làm đợt 2C nhé" + "Giao DSH kiểu mới" — 14/11/2026)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-oc.mjs
write_scope=sokinl-ai/app/tools/board-prompt.mjs
write_scope=.agents/runs/c20-pick/**
qc=node --check sokinl-ai/app/tools/board-oc.mjs && node --check sokinl-ai/app/tools/board-prompt.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
qc=node tools/studio-ci/checks/check-board-util.mjs
-->

## LUẬT LÀM VIỆC
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Chỉ đọc/sửa 2 file trong scope. Mỗi lượt nghĩ ngắn rồi gọi công cụ.

## Lỗi (Claude dựng thật 14/11 22:49, "Python, JavaScript hay Java")
Cảnh cuối hiện "PYTHON → PYTHON", "JAVASCRIPT → JAVASCRIPT": LLM ghi `rows[].text` = tên lựa chọn, trong khi kit cần "khi nào chọn" (≤ 28 ký tự).

## Việc phải làm
1. `board-oc.mjs` `ocLast`: dòng LLM có chữ trùng tên lựa chọn đó (so `fold`, bỏ khoảng trắng) → coi như không có, dùng dự phòng như hiện tại (chip đầu của lựa chọn → "?" dòng cuối). Ghi repairs. Dòng LLM khác tên thì giữ.
2. `board-prompt.mjs` (option-compare): câu về cảnh cuối nói rõ `"text"` là ĐIỀU KIỆN chọn (vd "Chưa rõ hướng", "Muốn làm web"), KHÔNG lặp tên lựa chọn.

## Cấm
Chỉ ghi 2 file trong scope. Không gọi LLM, không restart, không sửa bộ kiểm.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 5 dòng.
