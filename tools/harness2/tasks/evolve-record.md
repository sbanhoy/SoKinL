# Task `evolve-record`

write_scope=tools/evolve.sh
write_scope=tools/evolve-video.mjs
qc=T=$(mktemp -d) && export EVOLVE_ROOT=$T && C=$(bash tools/evolve.sh new probe | head -1 | sed 's/^CREATED //') && N=$(basename "$C") && for v in 0.6 0.7 0.8; do bash tools/evolve.sh record "$N" A qc "$v" >/dev/null; done && for v in 0.9 0.9 1; do bash tools/evolve.sh record "$N" B qc "$v" >/dev/null; done && bash tools/evolve.sh verdict "$N" | grep -qE '^(ADOPT|REJECT)' && [ "$(wc -l < "$C/scores.tsv" | tr -d ' ')" = 6 ] && [ "$(wc -l < "$C/verdict.txt" | tr -d ' ')" = 4 ] && bash tools/evolve.sh ledger "$N" probe >/dev/null && grep -qE '\| (ADOPT|REJECT)' "$T/LEDGER.md"
git_ref: d4cdc68^
timeout_min=10

## Mục tiêu

Sổ EVOLVE (`.agents/evolve/LEDGER.md` + `scores.tsv` + `verdict.txt`) ghi sai
cycle/verdict: một vòng `new` rồi `record` 3 probe mỗi arm phải ra đúng 6 dòng
`A|B <metric> <value>`, `verdict` phải in và ghi `ADOPT` hoặc `REJECT` kèm lý do,
và `verdict.txt` phải có 4 dòng (ngày, A, B, kết luận). Sửa `tools/evolve.sh`
(hoặc `tools/evolve-video.mjs` nếu lỗi nằm ở đó) để vòng chạy trong thư mục tạm
không rác và không ghi sai sổ.

## File gốc

- `tools/evolve.sh`
- `tools/evolve-video.mjs`
