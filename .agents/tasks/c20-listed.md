# Task: option-compare dùng ĐÚNG các lựa chọn người dùng đã nêu (không bịa thêm cột)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=35
risk=normal
approved_by=anh Long ("làm đợt 2C nhé" + "Giao DSH kiểu mới" — 14/11/2026)
approved_at=2026-11-14T21:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/board-prompt.mjs
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=sokinl-ai/app/tools/simple-draft-board.test.mjs
write_scope=.agents/runs/c20-listed/**
qc=node --check sokinl-ai/app/tools/board-prompt.mjs && node --check sokinl-ai/app/tools/simple-draft.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --only=listed,prompt,count
qc=node --test sokinl-ai/app/tools/simple-draft-board.test.mjs sokinl-ai/app/tools/simple-draft-length.test.mjs sokinl-ai/app/tools/simple-draft-speed.test.mjs
qc=node tools/studio-ci/checks/check-board-contract.mjs --live
qc=node tools/studio-ci/checks/check-draft-speed.mjs && node tools/studio-ci/checks/check-length.mjs
-->

## LUẬT LÀM VIỆC
- **KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`.
- `simple-draft.mjs` ~2040 dòng: không đọc cả file; `grep -n` rồi đọc ±20 dòng. Làm trên bản tạm, `node --check`, chép đè MỘT lần.
- Mỗi lượt nghĩ ngắn rồi gọi công cụ; mỗi Edit sửa 1 chỗ.

## Lỗi (Claude soi kết quả c20-wire)
"CapCut, Premiere hay AI editor cho người mới?" → kit option-compare 45 s luôn ép 6 cảnh = 4 cột → LLM bịa thêm "DaVinci". "Học tiếng Anh bằng app, trung tâm hay gia sư?" → bịa thêm "học nhóm". Sai ý người dùng.

## Việc phải làm
1. `board-prompt.mjs`: thêm `export function listedOptions(prompt)` → mảng tên (giữ hoa/thường gốc), không có danh sách thì `[]`:
   - NFC, trim, bỏ `? ! .` cuối. Tách theo `,` rồi theo ` hay ` / ` hoặc ` / ` và ` / ` vs ` (không phân biệt hoa thường); trim; bỏ rỗng.
   - Mục ĐẦU: bỏ phần đứng trước (và chính) từ dẫn CUỐI CÙNG trong mục thuộc `so sánh | chọn | nên | mua | dùng | bằng | giữa | học` (vd "Học tiếng Anh bằng app" → "app", "Nên mua iPhone" → "iPhone", "So sánh Notion" → "Notion").
   - Mục CUỐI: cắt từ chỗ gặp từ ngữ cảnh đầu tiên thuộc `cho | để | khi | nào | ở | trong | tại | thì | nên` (vd "AI editor cho người mới" → "AI editor", "Google Docs để ghi chú" → "Google Docs").
   - < 2 mục, hoặc có mục > 4 từ → `[]`.
   Ví dụ: "CapCut, Premiere hay AI editor cho người mới?" → ["CapCut","Premiere","AI editor"] · "Nên mua iPhone, Samsung, Xiaomi hay Oppo" → 4 mục · "Python hay JavaScript cho người mới" → ["Python","JavaScript"] · "Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu" → [] · "Cách học tiếng Anh hiệu quả" → [].
2. `simple-draft.mjs`, chỉ kit `option-compare`: `names = listedOptions(prompt)`; nếu 3 ≤ `names.length` ≤ 4:
   - `sceneCount = names.length + 2` (ghi đè số cảnh của ngân sách; giữ TỔNG số từ của ngân sách, chia lại số từ mỗi cảnh — tìm chỗ `draftBudget` được dùng trong `draftProject`).
   - Thêm vào prompt viết kịch bản: `Người dùng đã nêu đúng ${k} lựa chọn: ${names.join(", ")}. Chỉ so sánh đúng các lựa chọn này theo thứ tự đó, KHÔNG thêm lựa chọn khác; "options" dùng đúng các tên này.`
   - < 3 hoặc không có danh sách: giữ cách cũ.
3. `simple-draft-board.test.mjs`: thêm test (LLM giả) — prompt nêu 3 lựa chọn → 5 cảnh, prompt có danh sách tên; prompt không có danh sách → số cảnh như cũ.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `board-util/tech/oc/contract.mjs`, `draft-validate.mjs`, `server.mjs`, bộ kiểm. Không restart. Gọi LLM thật ≤ 15 lần.

## Acceptance
- [ ] 5 lệnh `qc=` pass. RESULT.md ≤ 12 dòng: options ra của 2 ca option-compare THẬT.
