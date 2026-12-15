# Task: nối board-fill vào server, framejam-bridge, content-review

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Tạm ẩn, làm 11 kit", 24/11/2026)
approved_at=2026-11-24T17:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/server.mjs
write_scope=sokinl-ai/app/tools/framejam-bridge.mjs
write_scope=sokinl-ai/app/tools/content-review.mjs
write_scope=.agents/runs/b4-wire/**
qc=node tools/studio-ci/checks/check-board-fill.mjs --only=wire node --test sokinl-ai/app/tools/content-review.test.mjs node tools/studio-ci/checks/check-content-review.mjs node --check sokinl-ai/app/server.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Đặc tả nằm NGUYÊN trong khối chú thích trên từng hàm của `sokinl-ai/app/tools/board-fill.mjs` — đọc kỹ, làm đúng từng chữ. KHÔNG sửa chú thích, tên export, `board-specs.mjs`. Viết từng hàm một, nghĩ ngắn. Không gọi LLM, không restart, không render.
`server.mjs` dài: dùng `grep -n` theo điểm neo rồi đọc ±12 dòng. Đúng các chỗ sau, không tái cấu trúc:

### A. `sokinl-ai/app/server.mjs`
1. Cạnh `import { reviewDraft } from "./tools/content-review.mjs";` thêm `import { BOARD_SPECS, FILL_KITS } from "./tools/board-specs.mjs";`
2. Trong `registerCustom("content-review"`: điều kiện bỏ qua đầu hàm đổi thành `if (!DRAFT_KITS.has(kitId) && !FILL_KITS.has(kitId)) {`.
3. Cùng hàm, khối viết lại `if (DRAFT_KITS.has(kitId)) {` → `if (DRAFT_KITS.has(kitId) || FILL_KITS.has(kitId)) {`; đường script gọi: `path.join(APP_DIR, "tools", FILL_KITS.has(kitId) ? "board-fill.mjs" : "simple-draft.mjs")`. Phần `validateDraft(...)` + ghi `check.repaired` + log `check.ok` bên dưới chỉ chạy khi `DRAFT_VALIDATE_KITS.has(kitId)`; `reviewDraft`/`record(2, …)` vẫn luôn chạy.
4. Trong `registerCustom("quickstart-draft"`: ngay TRƯỚC chú thích `// [GEMINI-V5 — làm thay DSH]: Chuyển đổi nội dung mô tả` thêm khối `if (FILL_KITS.has(kitId)) { … return; }`:
   - nếu `readPipelineFlags().research && BOARD_SPECS[kitId].mode === "knowledge"`: chạy research.mjs y hệt nhánh DRAFT_KITS (chép đoạn `const rr = await execFileAsync(…research.mjs…)` + 3 dòng log).
   - `const filled = await adaptKitTemplateDraft(dir, kitId, productLine, product);` — KHÔNG bọc try/catch (lỗi phải làm job dừng).
   - `ctx.log(\`✓ điền bảng hình: ${filled.slots} ô · ${filled.calls} lượt · "${filled.title}"\`, "system");`
   - ghi `data/quality.json` giống nhánh cuối hàm (mode: "board-fill", selected_kit: kitId, playbookId, styleId: framejamStyleId, personaMode, reason: route.reason) bằng `writeJsonAtomic` trong try/catch.
### B. `sokinl-ai/app/tools/framejam-bridge.mjs`
- import `FILL_KITS` từ "./board-specs.mjs" và `fillProject` từ "./board-fill.mjs".
- Trong `adaptKitTemplateDraft`, ngay sau dòng `if (!cleanPrompt) return …`: `if (FILL_KITS.has(kitId)) { const r = await fillProject({ dir, kit: kitId, prompt: cleanPrompt, product }); syncStoryboardToIndexHtml(dir); return r; }`
### C. `sokinl-ai/app/tools/content-review.mjs`
- import `FILL_KITS` từ "./board-specs.mjs".
- `boardStrings(storyboard, wide = false)`: khi `wide`: (a) khoá được nhận khi khớp `BOARD_TEXT_KEY` HOẶC `/note|point|claim|badge|sub|source|value|unit|highlight|rumor|section/i`; (b) mảng có phần tử CHUỖI dưới khoá được nhận thì lấy từng chuỗi (≥ 2 ký tự, chưa có); (c) ngoài `scenes` còn đi qua `storyboard.stations`. `wide=false` → y hệt hành vi cũ. Giới hạn 120 mục: khi `wide` nâng lên 240. evidence: object có cả `value` và `unit` là chuỗi thì lấy thêm `${value} ${unit}`.
- `scriptBlock`, `buildMessages`, `buildStrictMessages` gọi với `wide = FILL_KITS.has(kitId)` (truyền kitId xuống `scriptBlock` nếu cần; tham số cũ giữ nguyên thứ tự).

## Cấm
Chỉ ghi trong `write_scope`. RESULT.md ≤ 3 dòng.
