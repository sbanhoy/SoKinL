# Task: sell-facts — sellerFacts (dữ kiện người bán)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long ("Sửa khâu viết trước" — hợp đồng dữ liệu video bán hàng, 24/11/2026)
approved_at=2026-11-24T07:00+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/sell-facts.mjs
write_scope=.agents/runs/w2-facts/**
qc=node tools/studio-ci/checks/check-sell-facts.mjs --only=facts,price
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ ngắn. Chỉ sửa THÂN hàm `sellerFacts` trong `sokinl-ai/app/tools/sell-facts.mjs` (`grep -n "export function sellerFacts"`, đọc comment ~20 dòng phía trên). Không động vào `parsePrice` (đã xong).

## Việc phải làm
Viết thân `sellerFacts(prompt, product)` đúng THUẬT TOÁN + VÍ DỤ trong comment. Lưu ý:
- Đếm từ = tách theo khoảng trắng. Mẩu < 2 từ thì bỏ.
- Regex tiếng Việt dùng cờ `u`; `\b` không chạy đúng với chữ có dấu → dùng `(?<![\p{L}])` / `(?![\p{L}])` quanh từ khoá.
- `prompt` không phải chuỗi → coi là "". Trường product chỉ lấy khi là chuỗi/số khác rỗng.

## Cấm
Chỉ ghi trong `write_scope`. Không đổi chữ ký/hàm khác. Không restart, không render.

## Acceptance
- [ ] qc pass (facts + price vẫn xanh). RESULT.md ≤ 3 dòng.
