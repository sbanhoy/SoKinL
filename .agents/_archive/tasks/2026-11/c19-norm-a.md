# Task: board-contract.mjs PHẦN A — prompt + sửa số đếm + tech (giao lại, phạm vi hẹp)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=35
risk=normal
approved_by=anh Long ("làm đợt 2C nhé" — 14/11/2026)
approved_at=2026-11-14T20:34+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-contract.mjs
write_scope=sokinl-ai/app/tools/board-contract.test.mjs
write_scope=.agents/runs/c19-norm-a/**
qc=node --check sokinl-ai/app/tools/board-contract.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --only=prompt,count,tech
qc=node --test sokinl-ai/app/tools/board-contract.test.mjs
-->

## Vì sao giao lại
Task `c19-board-norm` (đọc `.agents/tasks/c19-board-norm.md` — mô tả đầy đủ 4 hàm, giữ nguyên) bị ngắt sau 20 phút suy luận mà CHƯA ghi file nào. Lần này chỉ làm phần A, các quyết định thiết kế Claude đã chốt sẵn bên dưới — không bàn lại, cứ thế viết.

## CÁCH LÀM (bắt buộc)
1. **5 phút đầu:** tạo `board-contract.mjs` có đủ 4 export: `boardPromptSpec` + `fixCountWords` làm thật; `normalizeTechBoard` tạm; `normalizeOptionCompareBoard` để stub `throw new Error("chưa làm — c19-norm-b")`. Chạy `node tools/studio-ci/checks/check-board-contract.mjs --only=prompt,count`.
2. Viết tiện ích chung (dưới) + `normalizeTechBoard`, chạy `--only=prompt,count,tech`, sửa theo từng dòng FAIL.
3. Không tự chạy thử từng ca kiểm trong đầu quá 1 đoạn: ghi code rồi chạy bộ kiểm. Mỗi lần sửa dùng Edit nhỏ một hàm, không viết lại cả file.

## Quyết định đã chốt
- **Export tiện ích chung** (phần B dùng lại): `spokenTokens(text)` (tách từ giống runtime kit — ghi tên hàm runtime bạn dựa theo vào RESULT), `cleanAnchors(node, tokens, repairs, sid)` (bỏ `at`/`atB`/`focus` chuỗi không có trong lời đọc; `at` dạng map thì xét từng giá trị; số giây giữ nguyên), `polishDisplay(node, maxLen)`, `isGenericText(s)`.
- `polishDisplay`: đệ quy trên chuỗi hiển thị, BỎ QUA khoá `at, atB, focus, type, id, tone, tagTone, valueTone, icon, src, logo, side, transition, accent, word, dim, opt`. Mỗi chuỗi: NFC, gộp khoảng trắng → `clipWords(maxLen)` → bỏ lặp hư từ treo cuối (`và hay hoặc nhưng thì là của cho với để khi mà theo từ vào các những`) → chèn U+2060 ngay sau "-" nằm giữa chữ/số.
- Chữ LLM quá dài: CẮT bằng clipWords (không bỏ). Chữ chung chung: BỎ mục đó; khung còn thiếu mục → dựng dự phòng.
- Giới hạn: title ≤ 60, sub ≤ 40, chữ cảnh giữa ≤ 40, câu hỏi outro ≤ 60.
- **Dự phòng tech cho 1 cảnh giữa** (theo thứ tự, chỉ dùng lời đọc + chữ màn hình của CHÍNH cảnh đó):
  1. Lời có số kèm đơn vị (`Gbps Mbps MHz GHz GB TB MB % năm tháng ngày giờ phút lần triệu tỷ nghìn W mAh`) → `stat` {label: chữ màn hình cảnh (nếu không chung chung) hoặc các từ trước số, value: Number, suffix: " " + đơn vị, at: {value: token số}}.
  2. Tách vế theo `[,.;:!?]` và " còn / nhưng / rồi / sau đó "; vế ≥ 2 từ; có ≥ 2 vế → `flow` (≤ 4 bước, label = clipWords(vế, 28), at = từ đầu của vế).
  3. Còn lại → `tree` {root: {text: chữ màn hình cảnh}, children: 2 nửa lời đọc (title clipWords 28, at = từ đầu)}.
- Cảnh đầu: `title` = board.title hợp lệ → chữ màn hình cảnh 1 → `title` tham số; `sub` = board.sub hợp lệ, không có thì BỎ trường (không "Tóm tắt nhanh").
- Cảnh cuối: `question` = board.question → chữ màn hình cảnh cuối → câu có "?" trong lời đọc → clipWords(lời, 60); `cta` = board.cta → (intent "sales" ? "Nhắn tin để nhận tư vấn" : "Lưu video để xem lại"); `credit: "SoKinL Studio"`.
- `repairs`: 1 chuỗi ngắn mỗi chỗ vá.

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa file khác, không sửa bộ kiểm (thấy bộ kiểm sai → ghi RESULT). Không gọi LLM. Không restart.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 20 dòng: tên hàm tách từ của runtime kit + 1 ví dụ trước/sau của ca "tech hỏng".
