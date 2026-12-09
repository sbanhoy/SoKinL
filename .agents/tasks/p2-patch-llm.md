# Task: draft-patch.mjs phần 2/2 — buildPatchMessages, patchDraft

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Làm luôn" — viết lại khoanh vùng sau duyệt chặn, 15/11/2026)
approved_at=2026-11-15T12:05+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/draft-patch.mjs
write_scope=.agents/runs/p2-patch-llm/**
qc=node tools/studio-ci/checks/check-draft-patch.mjs --only=pu,pm
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN. `parseJsonLoose`, `flaggedSceneIds`, `mergePatch` đã xong và đã kiểm — dùng lại, không sửa. Mỗi Edit thay đúng 1 hàm.

## Việc phải làm — thay thân 2 hàm trong `sokinl-ai/app/tools/draft-patch.mjs`
1. `buildPatchMessages({ prev, feedback, factsBlock, flagged })` — theo comment. System: dòng đầu = `PATCH_MARKER + "."`, sau đó đúng 5 dòng luật trong comment (chép nguyên văn phần sau "- "). User: các phần nối bằng `"\n\n"`, bỏ phần rỗng.
2. `patchDraft({ prev, feedback, factsBlock, generate })` — theo comment (try/catch quanh `await generate(messages)`; mọi lỗi → `null`; không ném ra ngoài).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, 3 hàm đã xong, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 3 dòng.
