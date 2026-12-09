# Task: Hợp đồng dữ liệu bảng hình cho tech + option-compare (module thuần, CHƯA nối vào simple-draft)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long ("làm đợt 2C nhé" — 14/11/2026)
approved_at=2026-11-14T20:34+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-contract.mjs
write_scope=sokinl-ai/app/tools/board-contract.test.mjs
write_scope=.agents/runs/c19-board-norm/**
qc=node --check sokinl-ai/app/tools/board-contract.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs
qc=node --test sokinl-ai/app/tools/board-contract.test.mjs
qc=node tools/studio-ci/checks/check-clip-words.mjs
-->

## Bối cảnh (Claude dựng thật 14/11 17:26–18:17)
- tech "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu": bảng gần rỗng — tiêu đề "Chi tiết", mỗi khung 1 dòng; bước flow cảnh 2 lấy chữ màn hình của cảnh 3; "1024-QAM" ngắt dòng thành "1024-" / "QAM".
- option-compare "CapCut, Premiere hay AI editor": tên lựa chọn là chữ màn hình ("MIỄN PHÍ, DỄ LÀM QUE"), chip nào cũng "ĐÁNG THỬ", lời đọc "Ba lựa chọn" mà bảng hiện "4 CÁCH".
- Gốc: `sokinl-ai/app/tools/simple-draft.mjs` `techStoryboard()` (~dòng 1033) và `optionCompareStoryboard()` (~1087) dựng bảng chỉ từ 1 dòng `on_screen_text` mỗi cảnh, chữ cứng "Chi tiết", "ĐÁNG THỬ", `count.unit: "CÁCH"`. Khuôn kit làm được nhiều hơn nhiều — đọc kỹ:
  `~/.claude/skills/agentvid-motion-tech-brief-9x16/references/storyboard-reference.md`,
  `~/.claude/skills/agentvid-motion-option-compare-basic-9x16/references/storyboard-reference.md`.

Kiến trúc (Claude chốt): lần gọi LLM viết kịch bản (đã có) sẽ trả thêm `board` cho mỗi cảnh (+ `options` ở gốc cho option-compare). Module mới KIỂM + VÁ dữ liệu đó theo khuôn kit, có đường dự phòng dựng từ lời đọc khi LLM không đưa hoặc đưa sai. **Task này chỉ viết module thuần** (không I/O, không gọi mạng). Task sau mới nối vào simple-draft.

## Việc phải làm — `sokinl-ai/app/tools/board-contract.mjs` (ESM; chỉ import `./text-clip.mjs`, `./draft-validate.mjs`)
1. `boardPromptSpec(kit, { sceneCount })` → chuỗi tiếng Việt < 4000 ký tự dạy LLM viết `board`; kit khác → `""`.
   - tech: cảnh đầu `{type:"title", title, sub}`, cuối `{type:"outro", question, cta}`. Cảnh giữa chọn loại hợp ý: `compare` (so 2 thứ: a.name, b.name, rows), `flow` (2–5 bước / nguyên nhân → kết quả), `stat` (CHỈ khi lời đọc cảnh đó có đúng số ấy), `bars` (2–4 số đều có trong lời đọc), `tree` (1 khái niệm → 2–4 phần), `stack` (2–5 dòng thông số), `segments` (chỉ cho mã/định danh). Cảnh giữa dùng ≥ 2 loại khác nhau. Mỗi `"at"` là MỘT từ có trong voiceover của chính cảnh đó. Chữ ≤ 28 ký tự, cụ thể, cấm chung chung. Kèm 1 ví dụ JSON ngắn.
   - option-compare: gốc JSON thêm `"options"` ĐÚNG N = sceneCount − 2 phần tử `{name ≤ 12 ký tự = tên lựa chọn 1–2 từ (vd "CapCut"), icon ∈ OPTION_ICONS}` theo thứ tự cảnh; hook nói đúng số N; cảnh 1 `{type:"stack", unit:"<danh từ hook dùng>", alert:{text ≤ 18, at}}`; mỗi cảnh option nhắc tên lựa chọn trong voiceover, `{type:"option", chips:[{text ≤ 19 = ưu/nhược CỤ THỂ, at}] 2–3}`; cảnh cuối `{type:"pick", title:{text,at}, rows:[{opt, text ≤ 28 = khi nào chọn, at}]}` (intent knowledge: `{type:"outro", line ≤ 40}`). Chuỗi phải chứa chữ số N.
2. `normalizeTechBoard({ scenes, boards, title, intent })` → `{ scenes, repairs }`. Vào: `scenes = [{id, voiceover, on_screen_text}]`, `boards` cùng độ dài (phần tử có thể null/thiếu/sai). Ra: đúng id + thứ tự; đầu `title`, cuối `outro`; cảnh giữa ∈ {flow, compare, bars, stat, tree, stack, segments, code}.
   - Board hợp lệ (đúng loại, đủ nội dung theo khuôn kit) thì GIỮ NGUYÊN ý. Sai thì vá, hoặc dựng dự phòng từ CHÍNH lời đọc + chữ màn hình của cảnh đó (không bao giờ của cảnh khác). Gợi ý: lời có số kèm đơn vị (Gbps, MHz, %, GB, năm, lần…) → `stat`; ≥ 2 vế (tách dấu phẩy/chấm/"còn"/"nhưng") → `flow`; còn lại → `tree` gốc = chữ màn hình cảnh đó, nhánh = các cụm của lời đọc.
   - `stat`/`bars`: số phải có trong lời đọc của cảnh, không thì bỏ — không bịa số.
   - Mọi neo `at`/`atB`/`focus` phải là từ có đọc trong cảnh, tách từ giống runtime kit (tìm hàm phân giải neo trong `~/.claude/skills/agentvid-motion-tech-brief-9x16/template/runtime/`, ghi tên hàm vào RESULT); sai thì bỏ neo (kit tự rải đều).
   - Chữ hiển thị: `clipWords` (≤ 40 ký tự ở cảnh giữa); bỏ hư từ treo cuối ("và", "theo", "của", "cho"…); cấm chữ chung chung ("Chi tiết", "Tổng quan", "Xử lý", "Khởi tạo", "Tóm tắt nhanh", "Đặc tính kỹ thuật", "Thông tin thêm", "Phần N"…).
   - Gạch nối giữa chữ/số trong chữ hiển thị: chèn U+2060 (word joiner) ngay sau "-" (`"1024-⁠QAM"`) để không ngắt dòng. KHÔNG đụng neo `at`.
   - `repairs`: mảng chuỗi ngắn, 1 dòng mỗi chỗ đã vá (vd `"s04 stat: số 99 không có trong lời đọc → flow"`).
3. `normalizeOptionCompareBoard({ scenes, boards, options, title, intent })` → `{ options, scenes, repairs }`.
   - N = số cảnh − 2 (cảnh option là cảnh 2..N+1). `options` cắt/bù về đúng N.
   - Tên: nhận tên LLM chỉ khi ≤ 12 ký tự NGUYÊN BẢN (không cắt), không dấu phẩy, không chung chung, và từ đầu có trong lời đọc cảnh option tương ứng. Không thì lấy từ lời đọc: ưu tiên danh sách tên ở hook ("…: CapCut, Premiere và AI editor") — tên nào có trong lời cảnh đó; không có thì cụm từ viết hoa đầu câu.
   - Icon ∈ `OPTION_ICONS` (draft-validate.mjs); sai thì lấy theo thứ tự.
   - Chip: giữ chip LLM (≤ 3, ≤ 19 ký tự bằng clipWords, bỏ trùng, bỏ chung chung như "ĐÁNG THỬ", "Lựa chọn 2"); còn < 1 chip → cụm từ lời đọc cảnh đó. Cảnh option có `at` = từ đầu của tên nếu cảnh có đọc.
   - `stack`: 1 item mỗi lựa chọn (`at` = từ đầu của tên nếu hook có đọc); `count.unit` = danh từ hook dùng ("lựa chọn" → "LỰA CHỌN", "cách" → "CÁCH", "công cụ"…), không thấy thì "LỰA CHỌN"; alert lấy từ board hoặc chữ màn hình cảnh 1.
   - Cảnh cuối: intent "knowledge" → `outro` có `line`; còn lại → `pick` N dòng (`opt` 1..N, chữ ≤ 28; dòng cuối được là "?").
   - Cùng luật neo / gạch nối / hư từ treo / repairs như tech.
4. `fixCountWords(text, n)`: đổi số đếm đứng ngay trước danh từ lựa chọn (cách, lựa chọn, phương án, công cụ, ứng dụng, app, loại, kiểu, lối) thành n — chữ (hai…năm, giữ hoa/thường chữ cái đầu) hoặc số (3 → 4). Không đụng số đứng trước danh từ khác ("Hai bạn").
5. `board-contract.test.mjs` (node --test, không mạng): ≥ 10 ca, gồm đúng các lỗi ca thật ở trên.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `simple-draft.mjs`, `draft-validate.mjs`, `text-clip.mjs`, `~/.claude/skills/**`, `tools/studio-ci/checks/**` (bộ kiểm của Claude — thấy bộ kiểm sai thì ghi vào RESULT, không sửa). Không gọi LLM. Không restart.

## Acceptance
- [ ] 4 lệnh `qc=` pass. RESULT.md ≤ 30 dòng: tên hàm phân giải neo của kit + 2 ví dụ trước/sau (1 tech, 1 option-compare).
