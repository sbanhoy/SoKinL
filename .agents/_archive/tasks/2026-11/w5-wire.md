# Task: nối sell-facts vào simple-draft (video bán hàng farm / product-promo)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=20
risk=normal
approved_by=anh Long ("Sửa khâu viết trước" — hợp đồng dữ liệu video bán hàng, 24/11/2026)
approved_at=2026-11-24T07:00+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/simple-draft.mjs
write_scope=.agents/runs/w5-wire/**
qc=node tools/studio-ci/checks/check-sell-facts.mjs
qc=node tools/studio-ci/checks/check-hedge.mjs
qc=node tools/studio-ci/checks/check-draft-patch.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. `simple-draft.mjs` dài: dùng `grep -n` theo từng điểm neo dưới đây rồi đọc ±10 dòng. Nghĩ ngắn. Đúng 7 chỗ sửa, không tái cấu trúc. `sell-facts.mjs` đã xong — chỉ import, KHÔNG sửa.

## Việc phải làm (trong `sokinl-ai/app/tools/simple-draft.mjs`)
1. Import (cạnh dòng `import { hedgeProblems, … } from "./hedge.mjs";`):
   `import { sellerFacts, salesBudget, assignFacts, buildSellerFactsBlock, salesOutline, parsePrice } from "./sell-facts.mjs";`
2. `buildDraftUserPrompt({ … story = false })`: thêm tham số `sellerOutline = null`. Trong nhánh `else` cuối của khối dựng outline (nhánh có dòng `- Cảnh 1 (hook): câu móc 3 giây…`): nếu `Array.isArray(sellerOutline) && sellerOutline.length` thì `outline.push(...sellerOutline)` THAY cho các dòng hook / cảnh giữa / cảnh cuối (giữ nguyên dòng `- Tổng lời đọc khoảng ${budget.wordsTotal} từ…` khi có `budget`). Không có `sellerOutline` → y như cũ.
3. Trong `draftProject`, dòng `const factsBlock = research ? buildResearchPromptBlock(research) : "";` → đổi `const` thành `let`.
4. Ngay SAU dòng `const budgetBase = draftBudget({ kit, runtime, sales });` thêm:
   `const sellFacts = sales ? sellerFacts(prompt, product) : [];`
   `if (sellFacts.length) factsBlock = buildSellerFactsBlock(sellFacts) + (Array.isArray(research?.facts) && research.facts.length ? "\n\n" + buildResearchPromptBlock(research) : "");`
5. Ngay SAU khối `if (listedOverride) { … }` (khối đi sau `let budget = budgetBase;`) thêm: `if (sellFacts.length) budget = salesBudget(sellFacts, budgetBase);`
6. Giá: thay khối `const priceMatch = prompt.match(…)` + biểu thức `const price = product?.price ? {…} : priceMatch ? {…} : null;` bằng: giữ nguyên nhánh `product?.price`, nhánh còn lại `: parsePrice(prompt)`. Xoá biến `priceMatch` nếu không còn ai dùng (`grep -n priceMatch` trước khi xoá).
7. Lời gọi LLM:
   - dòng `const promptPlan = listedOverride ? null : plan;` → `const promptPlan = listedOverride || sellFacts.length ? null : plan;`
   - `buildDraftUserPrompt({ … story })` (dòng ngay dưới) → thêm `sellerOutline: sellFacts.length ? salesOutline(sellFacts, sceneCount) : null` và truyền `story: sellFacts.length ? false : story`.
   - `getDraftSystemPrompt(kit, intent, { … story })` → cũng `story: sellFacts.length ? false : story`.
   - Lời gọi `farmStoryboard(ids, sceneVoLines, …, existsSync(…clip…))` (gần cuối hàm): thêm tham số thứ 11 `sellFacts.length ? assignFacts(sellFacts, ids.length) : null`.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `sell-facts.mjs`, `farmStoryboard`, bộ kiểm, `server.mjs`. Không restart, không render.

## Acceptance
- [ ] 3 lệnh `qc=` pass (check-sell-facts toàn bộ, gồm nhóm wire + regress). RESULT.md ≤ 3 dòng.
