# Task: điền 5 hàm trong `board-tech.mjs` (file khung có sẵn)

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
write_scope=sokinl-ai/app/tools/board-tech.mjs
write_scope=.agents/runs/c20-tech/**
qc=node --check sokinl-ai/app/tools/board-tech.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --only=tech
qc=node tools/studio-ci/checks/check-board-util.mjs
-->

## LUẬT LÀM VIỆC (bắt buộc — các phiên trước chết vì 1 lượt suy nghĩ quá dài chạm trần token)
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ CHẠY lệnh qc và đọc dòng `FAIL`.
- Chỉ đọc `board-tech.mjs` và `board-util.mjs` (tiện ích đã xong: `spokenTokens`, `isGenericText`, `polishText`, `polishDisplay`, `cleanAnchors`, `anchorFor`, `clipWords`). Không sửa `board-util.mjs`.
- Mỗi lượt nghĩ ngắn rồi gọi công cụ; mỗi Edit thay đúng 1 hàm `// TODO(DSH)`. Điền xong cả 5 hàm mới chạy qc, rồi sửa từng dòng FAIL (mỗi lần 1 hàm).

## Vào / ra
`normalizeTechBoard({ scenes, boards, title, intent })`: `scenes = [{id, voiceover, on_screen_text}]`, `boards[i]` = board LLM của cảnh i (có thể null, sai loại, thiếu nội dung). Trả `{ scenes, repairs }`: storyboard đúng số cảnh, đúng id + thứ tự; cảnh đầu `title`, cuối `outro`, giữa thuộc `TECH_MID_TYPES`. `repairs` = mảng chuỗi ngắn, mỗi chỗ vá 1 dòng có id cảnh.

## Đặc tả
`numSpoken(v, tokens)` (viết hàm nội bộ): `n = Number(String(v).replace(",", "."))`; hợp lệ nếu `String(n)`, `String(n).replace(".", ",")` hoặc `n.toLocaleString("vi-VN")` có trong `tokens`.

1. `techMidValid(board, tokens)` → bản sao ĐÃ LÀM SẠCH, hoặc `null` nếu không dùng được. Board phải là object, `type` ∈ `TECH_MID_TYPES`. Làm sạch: bỏ mục con có chữ chung chung (`isGenericText` của label/title/text/name); `title` cấp cảnh chung chung thì xoá. Sau làm sạch phải còn đủ:
   flow: 2–6 `steps` có `label` · compare: `a.name`, `b.name` và ≥ 1 `rows` · bars: 1–4 `bars`, mỗi bar có `parts` hoặc `numSpoken(value)` · stat: `numSpoken(value)` · tree: `root.text` và 2–4 `children` có `title` · stack: ≥ 2 `rows` · segments: ≥ 2 `parts` · code: ≥ 2 `lines`. Thiếu → `null`.
2. `techFallback(scene, tokens)` — CHỈ dùng lời đọc + chữ màn hình của chính cảnh này, theo thứ tự:
   a. Tách vế: tách lời theo `[,.;:!?]`, rồi tách tiếp theo ` còn ` / ` nhưng ` / ` rồi ` / ` sau đó `; trim; bỏ từ nối đầu vế ("còn", "nhưng", "và", "mà"); giữ vế ≥ 2 từ. Có ≥ 2 vế → `{type:"flow", steps:[{label: polishText(vế, 28), at: anchorFor(vế, tokens)}]}` (tối đa 4 bước; `at` undefined thì không ghi khoá).
   b. Không thì tìm số kèm đơn vị: `/(\d+(?:[.,]\d+)?)\s*(Gbps|Mbps|MHz|GHz|GB|TB|MB|%|năm|tháng|ngày|giờ|phút|lần|triệu|tỷ|nghìn|W|mAh)(?=$|[\s,.;:!?)])/i`. Có → `{type:"stat", label, value: Number(số với "," → "."), dec: <số chữ số thập phân>, suffix: (đơn vị "%" ? "%" : " " + đơn vị), at: {value: <chuỗi số như trong lời>}}`; `label` = phần lời đọc TRƯỚC con số → `polishText(…, 28)`; nếu < 2 từ thì dùng chữ màn hình bỏ cụm số đó.
   c. Còn lại → `{type:"tree", root:{text: polishText(chữ màn hình, 28) — chung chung hoặc rỗng thì polishText(lời, 28)}, children: 2 nửa số từ của lời đọc, mỗi nửa {title: polishText(nửa, 28), at: anchorFor(nửa, tokens)}}`.
3. `techTitle(scene, board, title, repairs)` → `{id, type:"title", title, sub?}`. `title` = `board.title` (board type "title", không rỗng, không chung chung) → chữ màn hình cảnh → tham số `title` → `clipWords(lời, 60)`; đi qua `polishText(…, 60)`. `sub` chỉ thêm khi `board.sub` không rỗng, không chung chung (`polishText(…, 40)`); KHÔNG tự đặt "Tóm tắt nhanh". Mỗi lần phải lùi xuống nguồn dự phòng thì push repairs.
4. `techOutro(scene, board, intent, repairs)` → `{id, type:"outro", question, cta, credit:"SoKinL Studio"}`. `question` = `board.question` → chữ màn hình cảnh → câu có "?" trong lời đọc → `clipWords(lời, 60)`; `polishText(…, 60)`. `cta` = `board.cta` → (intent "sales" ? "Nhắn tin để nhận tư vấn" : "Lưu video để xem lại").
5. `normalizeTechBoard`: với mỗi cảnh i, `tokens = spokenTokens(scene.voiceover)`, `b = boards[i]` (không phải object → null). i = 0 → `techTitle`; i = cuối (n > 1) → `techOutro`; còn lại → `techMidValid(b, tokens)` hoặc (push repairs `"<id> <type|không có board> → dự phòng"`) `techFallback`, rồi `polishDisplay(…, 40)`. Mọi cảnh: gán `id` = id cảnh, rồi `cleanAnchors(cảnh, tokens, repairs, id)`. `scenes` rỗng → `{scenes: [], repairs: []}`.

## Cấm
Chỉ ghi `board-tech.mjs`. Không gọi LLM, không restart, không sửa bộ kiểm (thấy bộ kiểm sai → ghi RESULT rồi dừng).

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 10 dòng: chuỗi loại cảnh ra của ca "tech hỏng".
