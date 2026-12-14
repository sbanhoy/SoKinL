# Task: nối hedge.mjs vào simple-draft — luật viết + lỗi cứng khi bỏ từ giới hạn

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026)
approved_at=2026-11-15T09:30+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/h2-hedge-wire/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=unit,prompt,draft,cli
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. `simple-draft.mjs` ~110 KB: dùng `grep -n` tìm dòng rồi chỉ đọc ±30 dòng, KHÔNG đọc cả file. Không cần đọc thân `hedge.mjs` (đã xong, đã kiểm): chỉ dùng 2 hàm export `textUnits(script, storyboard)` → string[] và `hedgeProblems(facts, units)` → string[] (mỗi mục dạng `giữ từ giới hạn "lên đến" khi nói 46 (nguồn: "…")`). Nghĩ ngắn, mỗi Edit 1 chỗ.

## Việc phải làm (4 Edit trong simple-draft.mjs)
1. Import: thêm `import { hedgeProblems, textUnits } from "./hedge.mjs";` cạnh các import `./board-*.mjs` / `./board-contract.mjs` sẵn có.
2. `export function buildResearchPromptBlock(research)`: CHỈ ở nhánh CÓ facts, chèn 3 dòng dưới đây vào sau dòng `- Số liệu, năm, tên riêng và mọi khẳng định cụ thể CHỈ được lấy từ danh sách này hoặc từ câu người dùng.` (giữ nguyên các dòng cũ; nhánh không có facts giữ nguyên). Chép ĐÚNG nguyên văn:
```
- GIỮ TỪ GIỚI HẠN: sự thật nào có "khoảng", "gần", "lên đến", "tối đa", "hơn", "có lúc", "một số", "có thể"… thì lời đọc, chữ trên màn hình và chữ trên bảng nhắc tới con số hay ý đó PHẢI giữ từ đó. Ví dụ nguồn "Wi-Fi 7 lên đến 46 Gbps": lời đọc "Wi-Fi 7 lên đến 46 Gbps", màn hình/bảng "Tối đa 46 Gbps" (sai: "Wi-Fi 7 chạm 46 Gbps"). Không biến con số tối đa/lý thuyết thành con số chắc chắn.
- KHÔNG ĐỔI VIỆC: tính năng, số liệu của tên nào chỉ gán cho đúng tên đó; giữ đúng động từ của nguồn (nguồn "hỗ trợ chỉnh sửa video 4K" thì không viết "xuất video 4K").
- KHÔNG THÊM KHẲNG ĐỊNH: không tự thêm "không cần…", "luôn", "duy nhất", "mọi", "tốt nhất", chi tiết cấu tạo hay con số mà danh sách trên không có. Lựa chọn chưa có sự thật riêng (vd "AI editor") thì chỉ nói điều người dùng đã nêu hoặc nhận định chung có rào ("thường", "tuỳ công cụ"), không mượn tính năng của tên khác.
```
3. `export function evaluateDraftAttempt(parsed, { … } = {})`: thêm tham số `facts = []` vào object tham số. Ngay trước `return` cuối cùng của nhánh có `scenes` (sau các kiểm hiện có), thêm: với `Array.isArray(facts) && facts.length`, lấy `hedgeProblems(facts, textUnits({ title: parsed.title, scenes }))` và `hard.push(...)` từng mục. Không đổi các kiểm khác.
4. Chỗ gọi trong `draftProject`: `evaluateDraftAttempt(parsed, { budget, sceneCount, prompt, mandatorySpecs })` → thêm `facts: Array.isArray(research?.facts) ? research.facts : []` (biến `research` đã có ở đầu `draftProject`, đọc từ `data/research.json`).

## Cấm
Chỉ ghi trong `write_scope`. Không đổi tên/chữ ký khác, không tái cấu trúc. Không sửa bộ kiểm, `hedge.mjs`, `server.mjs`, `~/.claude/skills/**`. Không restart, không render.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 4 dòng.
