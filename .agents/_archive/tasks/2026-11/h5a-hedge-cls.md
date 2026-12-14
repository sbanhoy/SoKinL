# Task: hedge.mjs — từ giới hạn phải CÙNG NHÓM nghĩa với nguồn (hasHedge, hedgeClass, hedgeProblems)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Sửa khâu viết" — 15/11/2026)
approved_at=2026-11-15T09:30+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/hedge.mjs
write_scope=.agents/runs/h5a-hedge-cls/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=num,fact,units,prob,cls
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN. Đúng 3 Edit nhỏ. KHÔNG đụng `unsourcedNumbers` (vẫn để `throw`, task sau làm).

## Bối cảnh (1 dòng)
Bộ duyệt thật chặn "Wi-Fi 6 tối đa 9,6 Gbps" vì nguồn ghi "khoảng 9,6 Gbps": kịch bản có từ giới hạn nhưng KHÁC NGHĨA. Claude đã thêm hằng `HEDGE_CLASS` (4 nhóm, mỗi nhóm `{ words, symbols }`) và sửa comment đặc tả trong `sokinl-ai/app/tools/hedge.mjs`.

## Việc phải làm
1. `hasHedge(str, list = HEDGES, symbols = HEDGE_SYMBOLS)` (chữ ký đã đổi sẵn): dòng kiểm ký hiệu đang dùng `HEDGE_SYMBOLS` → dùng tham số `symbols`. Phần còn lại giữ nguyên.
2. `hedgeClass(h)` (đang `throw`): duyệt `Object.entries(HEDGE_CLASS)`, trả khoá `k` đầu tiên mà `v.words.includes(h) || v.symbols.includes(h)`; không có → `""`.
3. `hedgeProblems`: trong vòng lặp `for (const F of hedgedNumbers(f.text))`, sau khi có `F`, tính
   `const c = hedgeClass(F.hedge); const words = c ? HEDGE_CLASS[c].words : HEDGES; const syms = c ? HEDGE_CLASS[c].symbols : HEDGE_SYMBOLS;`
   và đổi dòng điều kiện bỏ qua thành
   `if (hasHedge(before, words, syms) || hasHedge(after, words, syms) || syms.some((x) => sym.includes(x))) continue;`
   Không đổi gì khác (mẫu chữ lỗi, dedupe, cửa sổ giữ nguyên).

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, các hàm khác, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 3 dòng.
