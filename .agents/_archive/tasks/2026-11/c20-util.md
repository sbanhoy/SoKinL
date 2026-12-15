# Task: điền 6 hàm tiện ích trong `board-util.mjs` (file khung có sẵn)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=25
risk=normal
approved_by=anh Long ("Giao DSH kiểu mới" — 14/11/2026, lần giao thứ 4 cho việc board-contract)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-util.mjs
write_scope=.agents/runs/c20-util/**
qc=node --check sokinl-ai/app/tools/board-util.mjs
qc=node tools/studio-ci/checks/check-board-util.mjs
-->

## LUẬT LÀM VIỆC (bắt buộc — 3 phiên trước chết vì 1 lượt suy nghĩ quá dài chạm trần token)
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ CHẠY lệnh qc và đọc dòng `FAIL`.
- Không đọc file nào khác ngoài `board-util.mjs` và `text-clip.mjs` (để biết `clipWords`).
- Mỗi lượt: nghĩ ngắn rồi gọi công cụ. Mỗi Edit thay đúng 1 hàm `// TODO(DSH)`. Không đổi chữ ký, không xoá export.
- Điền xong 2 hàm thì chạy qc một lần.

## Đặc tả từng hàm (đủ để viết, không cần đọc gì thêm)
1. `spokenTokens(text)` → `Set`. NFC, chữ thường, tách theo khoảng trắng. Mỗi từ: bỏ ký tự `"'“”‘’()[]{}.,;:!?…*` ở ĐẦU và CUỐI từ, rỗng thì bỏ. Thêm: từ đó; các mảnh khi tách từ đó theo `-` `/` `–`; các số khớp `/\d+(?:[.,]\d+)*/g` trong từ. Ví dụ "MHz," → "mhz"; "9,6" giữ "9,6"; "90%" → "90%" và "90".
2. `isGenericText(s)` → `true` nếu (NFC, chữ thường, trim, bỏ `: . ! ? …` cuối) nằm trong `GENERIC_TEXTS`, hoặc khớp `/^(phần|bước|cách|lựa chọn|ý|option)\s*\d+$/`. Còn lại `false` ("LỰA CHỌN" một mình là `false`).
3. `polishText(s, maxLen)`: NFC → gộp khoảng trắng + trim → `clipWords(s, maxLen)` → lặp: nếu từ cuối (chữ thường, bỏ `, ; :`) thuộc `DANGLING_WORDS` và còn > 1 từ thì bỏ từ cuối → bỏ `, ; :` thừa ở cuối → chèn `WJ` ngay sau mỗi `-` nằm giữa chữ/số (`/([\p{L}\p{N}])-(?=[\p{L}\p{N}])/gu` → `"$1-" + WJ`). Chạy 2 lần không được chèn WJ kép (chuỗi đã có `-` + WJ thì regex trên không khớp vì sau `-` là WJ).
4. `polishDisplay(node, maxLen)`: bản sao sâu; chuỗi → `polishText`; mảng → từng phần tử; object → từng khoá, BỎ QUA (giữ nguyên giá trị) khoá thuộc `SKIP_KEYS`; số/boolean giữ nguyên. Không sửa đầu vào.
5. `cleanAnchors(node, tokens, repairs, sid)`: bản sao sâu, không sửa đầu vào. Đi mọi tầng; với khoá `at`, `atB`, hoặc `focus` có giá trị CHUỖI:
   - số → giữ;
   - chuỗi → từ = phần trước `#` (bỏ `#2`), chữ thường, bỏ dấu câu đầu/cuối như (1); có trong `tokens` thì giữ, không thì XOÁ khoá đó;
   - object có khoá `word` → xét `word` như chuỗi; sai thì xoá cả khoá `at`;
   - object KHÔNG có `word` (dạng map `{title:"x", sub:"y"}`, chỉ ở khoá `at`) → xét từng giá trị, xoá khoá con sai; map rỗng thì xoá `at`.
   - `focus` là mảng/object (vd `[{child:0, at:"x"}]`) → đi vào trong như object thường.
   Mỗi lần xoá push vào `repairs` 1 chuỗi có `sid`, vd `` `${sid} bỏ neo "${w}" (không có trong lời)` ``.
6. `anchorFor(text, tokens)`: từ đầu của `text` (NFC, chữ thường, bỏ dấu câu đầu/cuối như (1)); có trong `tokens` → trả từ đó, không → `undefined`.

## Cấm
Chỉ ghi `board-util.mjs`. Không gọi LLM, không restart, không sửa bộ kiểm (thấy bộ kiểm sai → ghi RESULT rồi dừng).

## Acceptance
- [ ] 2 lệnh `qc=` pass. RESULT.md ≤ 10 dòng.
