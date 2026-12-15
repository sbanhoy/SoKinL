# Task: lượt sửa khoanh vùng sửa luôn lỗi máy soát (patchDraft + simple-draft)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Làm luôn" — lượt sửa khoanh vùng sửa cả lỗi máy soát, 15/11/2026)
approved_at=2026-11-15T12:50+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/draft-patch.mjs
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/q2-patch-machine/**
qc=node tools/studio-ci/checks/check-draft-patch.mjs
qc=node tools/studio-ci/checks/check-hedge.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. `simple-draft.mjs` lớn: `grep -n "patchDraft" sokinl-ai/app/tools/simple-draft.mjs` rồi đọc ±15 dòng. Nghĩ ngắn. Đúng 3 Edit.

## Việc phải làm
1. `draft-patch.mjs` — thân `patchDraft`: làm theo phần "THÊM 15/11" trong comment (chữ ký đã đổi sẵn: `extraFeedback`, `alsoFlag`). Phần còn lại giữ như cũ.
2. `simple-draft.mjs` — import: thêm `sceneProblems` vào dòng import từ `./hedge.mjs`.
3. `simple-draft.mjs` — khối `if (patch) { … patchDraft({ prev: prevParsed, feedback: …, factsBlock, generate }) … }`: ngay trước lời gọi `patchDraft`, tính
```
const machine = Array.isArray(research?.facts) && research.facts.length
  ? sceneProblems(research.facts, `${prompt} ${product ? JSON.stringify(product) : ""}`, prevParsed.scenes)
  : [];
const extraFeedback = machine.length
  ? "MÁY SOÁT THÊM (sửa luôn):\n" + machine.map((m) => `cảnh ${m.id}: ${m.problems.join("; ")}`).join("\n")
  : "";
```
   và truyền thêm `extraFeedback, alsoFlag: machine.map((m) => m.id)` vào `patchDraft({ … })`.

## Cấm
Chỉ ghi trong `write_scope`. Không đổi gì khác. Không sửa bộ kiểm, `hedge.mjs`, `server.mjs`. Không restart, không render.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
