# Task: sell-facts — salesBudget, assignFacts, buildSellerFactsBlock, salesOutline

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
write_scope=.agents/runs/w3-budget/**
qc=node tools/studio-ci/checks/check-sell-facts.mjs --only=budget,block,outline,facts,price
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ ngắn. Chỉ viết THÂN 4 hàm `salesBudget`, `assignFacts`, `buildSellerFactsBlock`, `salesOutline` trong `sokinl-ai/app/tools/sell-facts.mjs` (`grep -n "export function salesBudget"`, đọc từ comment phía trên tới hết file). Không động vào `parsePrice`, `sellerFacts`.

## Việc phải làm
Làm đúng từng công thức/khuôn chữ trong comment của mỗi hàm — chép NGUYÊN VĂN các câu tiếng Việt trong khuôn (bộ kiểm so chuỗi):
1. `salesBudget(facts, base)`: công thức trong comment; facts rỗng/không phải mảng → `{ ...base }`.
2. `assignFacts(facts, sceneCount)`: chia lát liền nhau như comment.
3. `buildSellerFactsBlock(facts)`: khuôn nhiều dòng trong comment, nối bằng "\n"; dòng nhãn cấm dùng `GENERIC_LABELS.join(", ")`.
4. `salesOutline(facts, sceneCount)`: dùng `assignFacts`; đúng 4 khuôn dòng trong comment.

## Cấm
Chỉ ghi trong `write_scope`. Không đổi chữ ký, không đổi `GENERIC_LABELS`. Không restart, không render.

## Acceptance
- [ ] qc pass. RESULT.md ≤ 3 dòng.
