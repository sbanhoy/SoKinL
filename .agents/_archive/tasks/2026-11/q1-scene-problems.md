# Task: hedge.mjs — sceneProblems (lỗi máy soát theo cảnh)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=10
risk=normal
approved_by=anh Long ("Làm luôn" — lượt sửa khoanh vùng sửa cả lỗi máy soát, 15/11/2026)
approved_at=2026-11-15T12:50+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/hedge.mjs
write_scope=.agents/runs/q1-scene-problems/**
qc=node tools/studio-ci/checks/check-hedge.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN. Chỉ đọc hàm cuối file `sokinl-ai/app/tools/hedge.mjs` (`sceneProblems`, comment là đặc tả). Đúng 1 Edit: thay thân `sceneProblems` (dùng `textUnits`, `hedgeProblems`, `unsourcedNumbers`, `overclaimProblems` đã có, không sửa chúng).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment, hàm khác, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 3 dòng.
