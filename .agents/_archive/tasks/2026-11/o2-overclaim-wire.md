# Task: simple-draft — từ phóng rộng tự thêm là lỗi cứng + dặn giữ "như" trong prompt

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Làm luôn" — chặn từ phóng rộng lúc viết nháp, 15/11/2026)
approved_at=2026-11-15T11:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/o2-overclaim-wire/**
qc=node tools/studio-ci/checks/check-hedge.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. File ~110 KB: `grep -n` rồi đọc ±15 dòng. Không cần đọc thân `hedge.mjs`: chỉ dùng export `overclaimProblems(facts, sourceText, units)` → string[]. Nghĩ ngắn. Đúng 3 Edit.

## Việc phải làm (simple-draft.mjs)
1. Import: dòng `import { hedgeProblems, textUnits, unsourcedNumbers } from "./hedge.mjs";` → thêm `overclaimProblems`.
2. `evaluateDraftAttempt`: trong khối `if (Array.isArray(facts) && facts.length) { … }` (đang gọi `hedgeProblems` và `unsourcedNumbers` với cùng `units`), thêm `for (const p of overclaimProblems(facts, \`${prompt} ${sourceText}\`, units)) hard.push(p);`
3. `buildResearchPromptBlock`: ở dòng luật bắt đầu bằng `- KHÔNG THÊM KHẲNG ĐỊNH:`, nối thêm vào CUỐI dòng đó (cùng dòng) đúng câu:
   ` Nguồn nêu ví dụ ("các thiết bị như smartphone, laptop") thì giữ chữ "như", không đổi thành "mọi máy", "khắp nơi", "ai cũng".`

## Cấm
Chỉ ghi trong `write_scope`. Không đổi gì khác. Không sửa bộ kiểm, `hedge.mjs`, `server.mjs`. Không restart, không render.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
