# Task: board-fill cho bỏ cảnh

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Tạm ẩn, làm 11 kit", 24/11/2026)
approved_at=2026-11-24T18:10+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-fill.mjs
write_scope=.agents/runs/b5-drop/**
qc=node tools/studio-ci/checks/check-board-fill.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. KHÔNG sửa `board-specs.mjs`. Nghĩ ngắn, không gọi LLM, không restart.

## Việc (trong `sokinl-ai/app/tools/board-fill.mjs`) — cho bỏ cảnh
1. `export function dropList(spec, answer)`: id trong `answer.drop` (mảng) mà thuộc `spec.droppable` (mảng); thiếu gì → `[]`.
2. `checkFill`: ô có `scene` thuộc `dropList(spec, answer)` → bỏ qua mọi kiểm (kể cả so lặp câu).
3. `applyFill(slots, storyboard, script, answer)`: `answer.drop` (mảng, coi là đã lọc; thiếu → []) → sau khi điền, bỏ các cảnh có id đó khỏi `storyboard.scenes` và `script.scenes` của bản sao. `fillProject` truyền `{ ...answer, drop: dropList(spec, answer) }`; ghi `drop` vào `data/board-fill.json`; `cues.json` theo cảnh CÒN LẠI.
4. `mergeAnswer`: `drop = Array.isArray(patch.drop) ? patch.drop : prev.drop` (không có cả hai → không đặt khoá).
5. `buildFillMessages`: dòng `## <scene>` của cảnh thuộc `spec.droppable` nối thêm ` (được BỎ cả cảnh nếu người dùng không nói gì về ý này)`; khi `spec.droppable?.length`, dòng "Trả về" cuối có thêm khoá `"drop": ["<id cảnh bỏ>", …]` và câu: `Thà bỏ cảnh còn hơn viết câu rỗng kiểu "nhắn hỏi thêm" nhiều lần. Ô của cảnh đã bỏ thì không cần trả.` Không có droppable → không nhắc "drop".
6. `buildPatchMessages`: không liệt kê ô của cảnh trong `current.drop`; khi `spec.droppable?.length` thì khuôn trả về có thêm `"drop"` (chỉ khi muốn đổi danh sách cảnh bỏ).

## Cấm
Chỉ ghi trong `write_scope`. RESULT.md ≤ 3 dòng.