# Task: hedge.mjs — unsourcedNumbers (con số tự thêm, không có nguồn)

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
write_scope=.agents/runs/h5b-hedge-unsrc/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=unit
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN: thuật toán cho sẵn. Các hàm khác đã xong và đã kiểm — dùng lại, không sửa. Đúng 1 Edit: thay thân `unsourcedNumbers`.

## Việc phải làm — thân `unsourcedNumbers(facts, sourceText, units)` trong `sokinl-ai/app/tools/hedge.mjs`
```
fs = (mảng facts hoặc []) lọc f có f.text là chuỗi khác rỗng
nếu fs rỗng → trả []
SRC = numbersIn(String(sourceText || "")) nối với numbersIn(f.text) của từng f trong fs
out = []; seen = new Set()
với mỗi u trong (mảng units hoặc []), mỗi S trong numbersIn(u):
  small = S.num không có "." và Number(S.num) < 10
  nếu small và (S.unit === "" hoặc COUNT_WORDS.includes(S.unit)) → bỏ qua
  nếu (S.raw.match(/\d/g) || []).length >= 8 → bỏ qua
  ok = SRC.some(N => N.num === S.num && (!S.unit || !N.unit || N.unit === S.unit))
  nếu ok → bỏ qua
  key = S.num + "|" + S.unit; nếu seen.has(key) → bỏ qua; seen.add(key)
  out.push(`con số "${S.raw}${S.unit ? " " + S.unit : ""}" không có trong sự thật nguồn hay câu người dùng: bỏ, hoặc chỉ dùng số có nguồn`)
  nếu out.length >= 6 → trả out
trả out
```

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, các hàm khác, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass (dòng cuối `check-hedge: PASS`). RESULT.md ≤ 3 dòng.
