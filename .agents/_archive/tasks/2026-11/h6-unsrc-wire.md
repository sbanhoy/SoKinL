# Task: simple-draft — con số tự thêm là lỗi cứng khi viết nháp

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026)
approved_at=2026-11-15T09:30+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/h6-unsrc-wire/**
qc=node tools/studio-ci/checks/check-hedge.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. File ~110 KB: `grep -n` rồi đọc ±15 dòng. Không cần đọc thân `hedge.mjs`: chỉ dùng export `unsourcedNumbers(facts, sourceText, units)` → string[]. Nghĩ ngắn. Đúng 3 Edit.

## Bối cảnh (1 dòng)
Dựng thật 15/11: đề "pin chai sau vài năm" → kịch bản tự thêm "sau 2 năm" → bộ duyệt chặn. Bắt ngay lúc viết nháp để LLM viết lại.

## Việc phải làm (simple-draft.mjs)
1. Import: dòng `import { hedgeProblems, textUnits } from "./hedge.mjs";` → thêm `unsourcedNumbers`.
2. `export function evaluateDraftAttempt(parsed, { … facts = [], … } = {})`: thêm tham số `sourceText = ""`. Trong khối `if (Array.isArray(facts) && facts.length) { … hedgeProblems … }` đã có: tính `units` một lần (`textUnits({ title: parsed.title, scenes })`), dùng cho cả `hedgeProblems(facts, units)` và `unsourcedNumbers(facts, \`${prompt} ${sourceText}\`, units)`, `hard.push` từng mục của cả hai.
3. Chỗ gọi trong `draftProject` (`evaluateDraftAttempt(parsed, { budget, sceneCount, prompt, mandatorySpecs, facts: … })`): thêm `sourceText: product ? JSON.stringify(product) : ""` (biến `product` là tham số của `draftProject`).

## Cấm
Chỉ ghi trong `write_scope`. Không đổi gì khác. Không sửa bộ kiểm, `hedge.mjs`, `server.mjs`. Không restart, không render.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
