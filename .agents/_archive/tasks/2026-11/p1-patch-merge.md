# Task: draft-patch.mjs phần 1/2 — parseJsonLoose, flaggedSceneIds, mergePatch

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
write_scope=.agents/runs/p1-patch-merge/**
qc=node tools/studio-ci/checks/check-draft-patch.mjs --only=pu
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN: comment trên mỗi hàm là ĐẶC TẢ đủ chi tiết. Mỗi Edit thay đúng 1 hàm. KHÔNG đụng `buildPatchMessages`, `patchDraft` (vẫn để `throw`).

## Việc phải làm — thay thân 3 hàm trong `sokinl-ai/app/tools/draft-patch.mjs`
1. `parseJsonLoose(raw)` — theo comment.
2. `flaggedSceneIds(scenes, feedback)` — theo comment. Gợi ý: hàm phụ nội bộ `norm(s)` và `sceneText(sc)` (gom chuỗi board đệ quy); tập từ = `new Set(norm(x).split(" "))`; luật 70%: `const qs = [...new Set(q.split(" "))]; qs.length >= 4 && qs.filter((w) => set.has(w)).length >= 0.7 * qs.length`.
   Ví dụ: feedback có `'Loại này mỏng, nhẹ, nhưng không bền mãi'` (nháy đơn) và `"Điện thoại cất tủ cả năm mà pin vẫn chai"` (nháy kép) → khớp nguyên câu ở 2 cảnh; `"Mỗi lần như vậy, một ít ion lithium kẹt lại làm tạp chất"` khớp cảnh "Mỗi lần sạc, một ít ion lithium kẹt lại làm tạp chất." theo luật 70%.
3. `mergePatch(prev, patches, allowedIds = [])` — theo comment (structuredClone; chỉ PATCH_FIELDS; chuỗi rỗng bỏ qua; so JSON.stringify).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, 2 hàm còn lại, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 3 dòng.
