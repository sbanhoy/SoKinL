# Task: simple-draft — nâng trần token viết nháp + không sập khi cả 2 lượt hỏng

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026)
approved_at=2026-11-15T09:30+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/h4-draft-cap/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=cap,cli
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. File ~110 KB: `grep -n` rồi đọc ±15 dòng. Nghĩ ngắn. Đúng 2 Edit.

## Lỗi (Claude dựng thật 15/11 09:19, "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu", tech 80 s)
`.agents/state/llm-usage.jsonl`: lượt 1 `completion_tokens 12000, reasoning_tokens 12000, empty content`; lượt 2 `12000 / 11505` → JSON cụt. Cả 2 lượt `parsed = null` → `pickBestDraftAttempt` trả `null` → `TypeError: Cannot read properties of null (reading 'index')` ở dòng log `So 2 bản … nhận bản ${best.index + 1}` → job hỏng thay vì rơi về bản dự phòng.

## Việc phải làm
1. `export const DRAFT_MAX_TOKENS = 12000;` → `20000` (giữ comment cũ nếu có, thêm 1 dòng comment: dựng thật 15/11 tech 80 s suy luận ăn hết 12000).
2. Dòng `console.warn(\`[simple-draft] So 2 bản: … → nhận bản ${best.index + 1}\`)`: khi `best` là null thì ghi "không bản nào hợp lệ → dự phòng" thay vì `best.index + 1` (vd `${best ? \`nhận bản ${best.index + 1}\` : "không bản nào hợp lệ → dự phòng"}`). Không đổi gì khác: đoạn sau đã có `if (best?.parsed && …)` và nhánh dự phòng.

## Cấm
Chỉ ghi trong `write_scope`. Không đổi timeout, logic chọn bản, prompt. Không sửa bộ kiểm, `hedge.mjs`, `server.mjs`. Không restart, không render.

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
