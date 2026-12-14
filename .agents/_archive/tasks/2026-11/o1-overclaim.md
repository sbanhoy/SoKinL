# Task: hedge.mjs — overclaimProblems (từ phóng rộng tự thêm)

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=12
risk=normal
approved_by=anh Long ("Làm luôn" — chặn từ phóng rộng lúc viết nháp, 15/11/2026)
approved_at=2026-11-15T11:40+07:00
resource=light
subagents=no
write_scope=sokinl-ai/app/tools/hedge.mjs
write_scope=.agents/runs/o1-overclaim/**
qc=node tools/studio-ci/checks/check-hedge.mjs --only=unit
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Nghĩ NGẮN: thuật toán ở comment đặc tả ngay trên hàm. Chỉ đọc phần cuối `sokinl-ai/app/tools/hedge.mjs` (từ dòng `// ---… từ phóng rộng`) và hàm `norm` đã có. Đúng 1 Edit: thay thân `overclaimProblems`.

## Việc phải làm
Thay thân `overclaimProblems(facts, sourceText, units)` theo đặc tả trong comment (dùng `norm`, `OVERCLAIM`, `OVERCLAIM_EXEMPT_AFTER`, `NEGATORS` đã có):
```
fs = (mảng facts hoặc []) lọc f có f.text là chuỗi khác rỗng; fs rỗng → []
SRC = norm(fs.map(f => f.text).join(" ") + " " + String(sourceText || ""))
out = []
với mỗi w trong OVERCLAIM:
  nếu SRC.includes(" " + w + " ") → tiếp
  wt = w.split(" "); hit = false
  với mỗi u trong (mảng units hoặc []):
    toks = norm(u).trim().split(" ")
    với i từ 0 tới toks.length - wt.length:
      nếu wt.every((x, k) => toks[i + k] === x)
        và !NEGATORS.includes(toks[i - 1])
        và !(OVERCLAIM_EXEMPT_AFTER[w] || []).includes(toks[i + wt.length]) → hit = true, dừng
    nếu hit → dừng
  nếu hit → out.push(`từ phóng rộng "${w}" không có trong sự thật nguồn hay câu người dùng: viết đúng phạm vi nguồn (vd "nhiều", "các … như …")`)
  nếu out.length >= 6 → trả out
trả out
```

## Cấm
Chỉ ghi trong `write_scope`. Không sửa hằng số, comment đặc tả, các hàm khác, bộ kiểm. Không restart, không render.

## Acceptance
- [ ] `qc=` pass (dòng cuối `check-hedge: PASS`). RESULT.md ≤ 3 dòng.
