# Task: nối hợp đồng bảng hình vào simple-draft (tech + option-compare)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=45
risk=normal
approved_by=anh Long ("làm đợt 2C nhé" + "Giao DSH kiểu mới" — 14/11/2026)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/simple-draft-board.test.mjs
write_scope=.agents/runs/c20-wire/**
qc=node --check sokinl-ai/app/tools/simple-draft.mjs
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-pronounce.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-comic.test.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --live
qc=node tools/studio-ci/checks/check-draft-speed.mjs
qc=node tools/studio-ci/checks/check-length.mjs && node tools/studio-ci/checks/check-draft.mjs && node tools/studio-ci/checks/check-clip-words.mjs
qc=cd sokinl-ai && node --test app/*.test.mjs
-->

## LUẬT LÀM VIỆC (bắt buộc — các phiên trước chết vì 1 lượt suy nghĩ quá dài chạm trần token)
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ CHẠY lệnh qc, đọc dòng `FAIL`.
- `simple-draft.mjs` dài ~2060 dòng: KHÔNG đọc cả file. Chỉ đọc các đoạn dòng ghi dưới (`sed -n 'a,bp'`), cần thêm thì `grep -n` rồi đọc ±20 dòng.
- Mỗi lượt nghĩ ngắn rồi gọi công cụ. Mỗi Edit sửa 1 chỗ. Không tái cấu trúc.
- `simple-draft.mjs` chạy cho job thật: làm trên bản tạm `/tmp/sd-wire.mjs` (chép ra, sửa, `node --check`), xong mới chép đè MỘT lần.

## Đã có sẵn (không sửa): `sokinl-ai/app/tools/board-contract.mjs`
Export `boardPromptSpec(kit, {sceneCount})`, `normalizeTechBoard({scenes, boards, title, intent})` → `{scenes, repairs}`, `normalizeOptionCompareBoard({scenes, boards, options, title, intent})` → `{options, scenes, repairs}`, `fixCountWords(text, n)`. `scenes` vào = `[{id, voiceover, on_screen_text}]`.

## Việc phải làm
1. **Prompt** (`buildDraftUserPrompt`, ~dòng 624–705): kit `tech` / `option-compare` → nối `boardPromptSpec(kit, { sceneCount })` vào cuối prompt. Kit khác: prompt giữ nguyên từng chữ.
2. **Đọc kết quả LLM** (~dòng 1759–1815): trong `parsed.scenes.slice(0, sceneCount).map(...)` giữ thêm `board: s.board ?? null` (chỉ dùng nội bộ, KHÔNG ghi vào script.json — đoạn ghi script ~dòng 1874–1900 đã chọn trường tường minh, giữ nguyên). Lưu `parsed.options` vào biến `llmOptions` (mặc định `[]`).
3. **Hai lỗi nhỏ cùng đoạn đó:**
   - Cờ `outro: kit === "tech"` đang đặt theo `idx === parsed.scenes.length - 1` → đổi thành cảnh cuối THẬT sau khi cắt (`idx === Math.min(parsed.scenes.length, sceneCount) - 1`).
   - Câu đệm (~dòng 1798–1812): với `tech` / `option-compare`, nếu LLM trả ít cảnh hơn `sceneCount` nhưng ≥ tối thiểu (tech 4, option-compare 5) → KHÔNG chèn câu đệm, dùng đúng số cảnh đó (và cờ outro ở cảnh cuối). Dưới tối thiểu thì giữ cách cũ.
4. **option-compare — hook khớp số cột:** trước khi dựng `script` (~dòng 1874), nếu kit option-compare và ≥ 3 cảnh: `n = scenes.length - 2`; cảnh đầu: `voiceover`, `lines[].text`, `on_screen_text` đi qua `fixCountWords(…, n)`.
5. **Dựng storyboard** (~dòng 1918–1924): tech → `normalizeTechBoard`, option-compare → `normalizeOptionCompareBoard`; truyền `scenes.map(s => ({id: s.id, voiceover: s.voiceover, on_screen_text: s.on_screen_text}))`, `boards: scenes.map(s => s.board || null)`, `options: llmOptions`, `title`, `intent`. Gán `storyboard = { scenes }` (tech) hoặc `{ options, scenes }` (option-compare). `repairs` có thì `console.warn` 1 dòng: `[simple-draft] board: <số> chỗ vá — <3 chỗ đầu>`.
6. Hàm cũ `techStoryboard` / `optionCompareStoryboard` (~dòng 1033, 1087): file khác còn import → giữ export, thân đổi thành gọi normalizer tương ứng với `boards: []` (dựng `scenes` vào từ `ids`, `voiceoverLines`, `onScreenLines`).
7. `simple-draft-board.test.mjs` (không mạng): prompt tech/option-compare có spec, farm/comic không có; với LLM giả (xem cách `simple-draft-speed.test.mjs` giả LLM) board đi đúng vào storyboard; hook "Bốn cách" + 3 cột → "Ba cách"; cờ outro ở cảnh cuối.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `board-*.mjs`, `draft-validate.mjs`, `server.mjs`, `~/.claude/skills/**`, bộ kiểm. Thấy bộ kiểm hay board-*.mjs sai → ghi RESULT rồi dừng. Không restart. Gọi LLM thật ≤ 20 lần (các qc live đã tốn ~10).

## Acceptance
- [ ] 6 lệnh `qc=` pass. RESULT.md ≤ 20 dòng: mỗi ca THẬT của check-board-contract 1 dòng (chuỗi loại cảnh + tên options), số lần gọi LLM và thời gian viết nháp.
