# Task: Kịch bản đủ dài theo thời lượng kit (Đợt 2A — video hesman chỉ 12 s thay vì ~35 s)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T10:45+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/simple-draft-length.test.mjs
write_scope=.agents/runs/c16-length/**
qc=node --check sokinl-ai/app/tools/simple-draft.mjs
qc=node tools/studio-ci/checks/check-length.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs
qc=node tools/studio-ci/checks/check-draft.mjs
qc=node tools/studio-ci/checks/check-length.mjs --live
-->

## Bối cảnh (Claude đã đo)
Video "làm video về hesman" 14/11 (kit comic, `runtime` 35): kịch bản 4 cảnh, 41 từ → giọng VieNeu đọc 12,1 s (**≈ 3,4 từ/giây**), video ra 12 s. Gốc ở `draftProject` (`simple-draft.mjs`): với `runtime < SHORTFORM_MIN_SEC` số cảnh = `min(5, max(4, clauses+2))` và prompt không nói tổng số từ, nên LLM viết rất ngắn. Anh Long muốn câu ngắn, ngắt nghỉ rõ (giọng miền Nam đọc nhanh) — nên **nhiều câu ngắn hơn**, không phải câu dài hơn.

## Việc phải làm (không tái cấu trúc phần khác)
1. Thêm và export `draftBudget({ kit, runtime, sales })` → `{ sceneCount, wordsTotal, wordsPerScene: [min, max] }`:
   - `wordsTotal = Math.round(runtime * 3.4)`.
   - `runtime < SHORTFORM_MIN_SEC`: `sceneCount = clamp(round(runtime / 6), 4, 7)`; `sales` → tối thiểu 5 (giữ cảnh CTA); `option-compare` giới hạn 5–6 (khuôn kit). `runtime ≥ SHORTFORM_MIN_SEC`: giữ `planShortform(runtime).sceneCount` như cũ.
   - `wordsPerScene` = khoảng quanh `wordsTotal / sceneCount` (≥ 8, ≤ 40).
2. `draftProject` dùng `draftBudget` cho số cảnh; user prompt nói rõ **tổng ~N từ lời đọc, mỗi cảnh A–B từ, mỗi câu ≤ 15 từ, nhiều câu ngắn có dấu chấm/phẩy**.
3. Kiểm sau khi LLM trả: tổng từ < 0,8 × `wordsTotal` hoặc > 1,25 × → coi là chưa đạt, đưa vào `feedback` để vòng thử lại hiện có viết lại (nói rõ đang bao nhiêu từ, cần bao nhiêu). `checkWordRate` phải dùng thời lượng cảnh = `runtime / sceneCount` (không cố định 4 s) để không mâu thuẫn với luật mới.
4. Không làm hỏng: khuôn kit (`validateDraft`), luật sự thật có nguồn (`research.json`), cấm tiêu đề cảnh chung chung, đường `fallback-regex`.
5. `simple-draft-length.test.mjs`: test `draftBudget` + test phần kiểm tổng từ (không gọi mạng).

## Cấm
- Chỉ ghi trong `write_scope`. File này được studio chạy như tiến trình con cho từng job: viết bản mới ra file tạm, `node --check` đạt rồi mới thay file thật MỘT lần. Không restart dịch vụ. Gọi LLM thật ≤ 25 lần.

## Acceptance
- [ ] 5 lệnh `qc=` pass. RESULT.md ≤ 30 dòng: bảng 3 ca thật (kit · số cảnh · số từ · câu dài nhất).
