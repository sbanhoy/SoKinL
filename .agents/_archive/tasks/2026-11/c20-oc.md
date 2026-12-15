# Task: điền 5 hàm trong `board-oc.mjs` (file khung có sẵn)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=30
risk=normal
approved_by=anh Long ("Giao DSH kiểu mới" — 14/11/2026)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-oc.mjs
write_scope=.agents/runs/c20-oc/**
qc=node --check sokinl-ai/app/tools/board-oc.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --only=oc
qc=node tools/studio-ci/checks/check-board-util.mjs
-->

## LUẬT LÀM VIỆC (bắt buộc — các phiên trước chết vì 1 lượt suy nghĩ quá dài chạm trần token)
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ CHẠY lệnh qc và đọc dòng `FAIL`.
- Chỉ đọc `board-oc.mjs` và `board-util.mjs` (tiện ích đã xong: `spokenTokens`, `isGenericText`, `polishText`, `polishDisplay`, `cleanAnchors`, `anchorFor`, `clipWords`). Không sửa `board-util.mjs`.
- Mỗi lượt nghĩ ngắn rồi gọi công cụ; mỗi Edit thay đúng 1 hàm `// TODO(DSH)`. Điền xong cả 5 hàm mới chạy qc, rồi sửa từng dòng FAIL (mỗi lần 1 hàm).

## Vào / ra
`normalizeOptionCompareBoard({ scenes, boards, options, title, intent })`: `scenes = [{id, voiceover, on_screen_text}]`; `boards[i]` board LLM của cảnh i (có thể null/sai); `options` = mảng `{name, icon}` LLM đưa (có thể thừa/thiếu/sai). Ca thật 14/11 cần sửa: tên lựa chọn là chữ màn hình ("MIỄN PHÍ, DỄ LÀM QUE"), chip nào cũng "ĐÁNG THỬ", lời "Ba lựa chọn" mà bảng "4 CÁCH".
Trả `{ options, scenes, repairs }`. N = số cảnh − 2; cảnh 1 = stack, cảnh 2..N+1 = option (opt 1..N), cảnh cuối = pick/outro.

## Đặc tả
`fold(s)` (hàm nội bộ): NFC, chữ thường, bỏ dấu (`normalize("NFD")` + xoá `̀-ͯ`, "đ" → "d"). "Từ đầu có trong lời" = `fold(từ đầu của tên)` nằm trong `fold(lời).split(/[^a-z0-9]+/)`.

1. `ocName(i, llmOption, optScene, hookScene)` → tên (giữ hoa/thường gốc). Nhận `llmOption.name` khi: ≤ 12 ký tự NGUYÊN BẢN (không cắt), không có `, ; :`, không `isGenericText`, và từ đầu có trong lời cảnh `optScene`. Không thì lần lượt:
   a. Danh sách tên ở hook: phần lời cảnh hook sau dấu ":" đầu tiên (không có ":" thì cả câu), bỏ dấu câu cuối, tách theo `,` / " và " / " hay " / " hoặc ", trim; lấy ứng viên ≤ 12 ký tự đầu tiên có từ đầu nằm trong lời `optScene`.
   b. Cụm từ viết hoa liên tiếp ở đầu lời `optScene` (từ bắt đầu bằng chữ hoa hoặc số, tối đa 2 từ, ≤ 12 ký tự).
   c. Phần trước ":" của chữ màn hình `optScene`, `clipWords(…, 12)`.
2. `ocChips(board, optScene, name, repairs)` → `[{text, at?}]` 1–3 chip. Chip LLM (`board.chips`, phần tử `{text, at}` hoặc chuỗi) → `text = polishText(text, 19)` → bỏ rỗng / `isGenericText` (gồm "ĐÁNG THỬ", "Lựa chọn 2") → bỏ trùng (so `fold`) → tối đa 3. Còn 0 → dự phòng từ lời `optScene`: tách theo `[,.;:]` rồi theo " nhưng " / " còn "; trim; bỏ từ nối đầu vế ("nhưng", "còn", "và", "mà"); bỏ các từ của `name` ở đầu vế; giữ vế ≥ 2 từ; `polishText(vế, 19)`; tối đa 2 chip, `at = anchorFor(vế, spokenTokens(lời))` (undefined thì không ghi khoá). Push repairs khi bỏ chip hoặc dùng dự phòng.
3. `ocStack(hookScene, board, names, repairs)` → `{id, type:"stack", count:{unit}, items, alert}`.
   - `unit` theo lời hook, ưu tiên: có "lựa chọn" → "LỰA CHỌN"; có từ riêng "cách" → "CÁCH"; rồi "công cụ" → "CÔNG CỤ", "phương án" → "PHƯƠNG ÁN", "ứng dụng" → "ỨNG DỤNG", "app" → "APP", "loại" → "LOẠI"; không có → "LỰA CHỌN".
   - `items = names.map((nm, i) => ({opt: i + 1, at: anchorFor(nm, spokenTokens(lời hook))}))` (at undefined thì không ghi).
   - `alert = {text: polishText(board.alert.text → chữ màn hình hook → "DỄ CHỌN NHẦM", 18), at: board.alert.at (nếu có)}`.
4. `ocLast(lastScene, board, names, chipsByOpt, title, intent, repairs)`:
   - intent "knowledge" → `{id, type:"outro", line: polishText(board.line → chữ màn hình cảnh cuối → title, 40)}`.
   - còn lại → `{id, type:"pick", title:{text, at?}, rows}`: `title.text` = `board.title.text` (không chung chung) → "CHỌN NHANH", `at` = `board.title.at` hoặc `anchorFor(text, tokens cảnh cuối)`. `rows` đúng N dòng, `opt` 1..N theo thứ tự: chữ = row LLM cùng `opt` (`polishText(…, 28)`, không chung chung, kèm `at` của nó) → chip đầu của lựa chọn đó (`chipsByOpt[i][0].text`) → dòng cuối "?" / dòng khác tên lựa chọn.
5. `normalizeOptionCompareBoard`: N = max(0, số cảnh − 2). `names[i] = ocName(i, options[i], scenes[i+1], scenes[0])`; `options` ra = `[{name: names[i], icon: (options[i]?.icon ∈ OPTION_ICONS ? giữ : OPTION_ICONS[i % OPTION_ICONS.length])}]`. Cảnh option i: `{id, type:"option", opt: i+1, at: anchorFor(names[i], tokens cảnh đó), chips: ocChips(boards[i+1], scenes[i+1], names[i], repairs)}`. Ghép `[ocStack, …option, ocLast]`. Mọi cảnh: `polishDisplay(…, 40)` rồi `cleanAnchors(cảnh, spokenTokens(lời cảnh đó), repairs, id)`. Số cảnh < 3 → trả `{options: [], scenes: [], repairs: ["quá ít cảnh"]}`.

## Cấm
Chỉ ghi `board-oc.mjs`. Không gọi LLM, không restart, không sửa bộ kiểm (thấy bộ kiểm sai → ghi RESULT rồi dừng).

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 10 dòng: options + chip ra của ca "oc hỏng".
