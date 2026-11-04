# Task: beam-code-probe-1031 — đo khả năng code

<!-- meta
mode=accept-edits
effort=low
model=reflection/beam:free
timeout_min=8
risk=normal
approved_by=lead
resource=normal
subagents=no
approved_at=2026-10-31T13:32+07:00
write_scope=.tmp-beam3/**
qc=node -e "import('./.tmp-beam3/calc.mjs').then(m=>{const f=m.median;const t=[[[1,2,3,4],2.5],[[],null],[[5],5],[[3,1,2],2],[[10,2,8,4],6]];for(const [a,e] of t){const g=f(a);if(g!==e){console.error('fail',JSON.stringify(a),g,e);process.exit(1)}}})"
-->

## Việc
Tạo `.tmp-beam3/calc.mjs` (ESM) export hàm `median(arr)`:
- trả trung vị số học; mảng chẵn → trung bình 2 số giữa (có thể .5)
- mảng rỗng → `null`; không mutate mảng đầu vào
- chỉ dùng JS thuần, không thư viện

Không tạo file nào khác. Xong khi `qc=` pass.
