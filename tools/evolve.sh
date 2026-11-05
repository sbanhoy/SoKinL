#!/usr/bin/env bash
# tools/evolve.sh — vòng tiến hoá harness của DSH. Xem .agents/EVOLVE.md
# Dùng: bash tools/evolve.sh new|record|verdict|status|ledger ...
set -uo pipefail
cd "$(dirname "$0")/.." || exit 2

ROOT="${EVOLVE_ROOT:-.agents/evolve}"
LEDGER="$ROOT/LEDGER.md"
MIN_N="${EVOLVE_MIN_N:-3}"
TOK_GUARD="${EVOLVE_TOK_GUARD:-1.15}"
MIN_GUARD="${EVOLVE_MIN_GUARD:-1.25}"

usage() { sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 2; }

new_cycle() {
  local slug="${1:?slug}"; [ -n "$slug" ] || usage
  local d="$ROOT/$(date +%Y-%m-%d)-$slug"
  if [ -d "$d" ]; then echo "EXISTS $d"; exit 1; fi
  mkdir -p "$d"
  cat > "$d/proposal.md" <<EOF
# Cycle: $(basename "$d")

- Ngày: $(date '+%Y-%m-%d %H:%M')
- Triệu chứng (lỗi thật đã thấy):
- Mutant (đúng 1 thay đổi):
- File sẽ sửa:
- Dự đoán: metric nào đổi, bao nhiêu, vì sao
- Ngân sách: ≤ 3 task / ≤ 45 phút / ≤ 6 lần worker
- Task dùng để probe (≥3):

## Probe (ghi số bằng: bash tools/evolve.sh record $(basename "$d") A|B metric value)
## Verdict
## Adopt / Revert
EOF
  echo "CREATED $d"
  echo "  next: bash tools/evolve.sh record $(basename "$d") <A|B> <qc|first_try|tokens|minutes> <value>"
}

rec_metric() {
  local c="${1:-}" arm="${2:-}" m="${3:-}" v="${4:-}"
  [ -n "$c" ] && [ -n "$arm" ] && [ -n "$m" ] && [ -n "$v" ] || usage
  local d="$ROOT/$c"
  [ -d "$d" ] || { echo "FAIL không thấy cycle $d"; exit 1; }
  case "$arm" in A|B) ;; *) echo "FAIL arm phải là A hoặc B"; exit 1;; esac
  case "$m" in qc|first_try|tokens|minutes) ;; *) echo "FAIL metric phải là qc|first_try|tokens|minutes"; exit 1;; esac
  [[ "$v" =~ ^[0-9]+([.][0-9]+)?$ ]] || { echo "FAIL value không phải số: $v"; exit 1; }
  printf '%s\t%s\t%s\n' "$arm" "$m" "$v" >> "$d/scores.tsv"
  echo "OK $c $arm $m=$v"
}

verdict_calc() {
  local c="${1:-}"; [ -n "$c" ] || usage
  local d="$ROOT/$c" f="$d/scores.tsv"
  [ -f "$f" ] || { echo "NEED-MORE chưa có $f"; exit 3; }
  awk -F'\t' -v minN="$MIN_N" -v tg="$TOK_GUARD" -v mg="$MIN_GUARD" '
  $1=="A"||$1=="B" {
    k=$1"|"$2; cnt[k]++; sum[k]+=$3;
  }
  END {
    nA=cnt["A|qc"]+0; nB=cnt["B|qc"]+0;
    mean["A|qc"]=(nA? sum["A|qc"]/nA:0); mean["B|qc"]=(nB? sum["B|qc"]/nB:0);
    # first_try mặc định 0 nếu chưa ghi
    fa=(cnt["A|first_try"]? sum["A|first_try"]/cnt["A|first_try"]:0);
    fb=(cnt["B|first_try"]? sum["B|first_try"]/cnt["B|first_try"]:0);
    ta=(cnt["A|tokens"]? sum["A|tokens"]/cnt["A|tokens"]:0);
    tb=(cnt["B|tokens"]? sum["B|tokens"]/cnt["B|tokens"]:0);
    ma=(cnt["A|minutes"]? sum["A|minutes"]/cnt["A|minutes"]:0);
    mb=(cnt["B|minutes"]? sum["B|minutes"]/cnt["B|minutes"]:0);
    qa=mean["A|qc"]; qb=mean["B|qc"];
    printf "A  qc=%.3f first_try=%.3f tokens=%.0f minutes=%.1f (n=%d)\n", qa, fa, ta, ma, nA;
    printf "B  qc=%.3f first_try=%.3f tokens=%.0f minutes=%.1f (n=%d)\n", qb, fb, tb, mb, nB;
    if (nA < minN || nB < minN) { printf "NEED-MORE cần ≥%d probe/arm (đang %d/%d)\n", minN, nA, nB; exit 2 }
    better = (qb > qa + 1e-9) || (qb >= qa - 1e-9 && fb > fa + 1e-9);
    worse  = (qb < qa - 1e-9) || (fb < fa - 1e-9);
    gtok = (ta > 0) ? (tb <= ta*tg) : 1;
    gmin = (ma > 0) ? (mb <= ma*mg) : 1;
    reasons="";
    if (!better) reasons = reasons "không thắng strictly[q/f]; ";
    if (worse)  reasons = reasons "tệ hơn[q/f]; ";
    if (!gtok) { reasons = reasons sprintf("token phình %.0f>%.0f; ", tb, ta*tg) }
    if (!gmin) { reasons = reasons sprintf("chậm hơn %.1f>%.1f; ", mb, ma*mg) }
    if (better && !worse && gtok && gmin) print "ADOPT — được phép sửa artifact, nhớ ghi ledger";
    else printf "REJECT — %s\n", (reasons=="" ? "không đạt luật" : reasons);
  }' "$f"
}

verdict_write() {
  local c="${1:-}"; [ -n "$c" ] || usage
  local d="$ROOT/$c" out
  out="$(verdict_calc "$c")"; local rc=$?
  if [ "$rc" -ne 0 ]; then printf '%s\n' "$out"; exit "$rc"; fi
  printf '%s\n%s\n' "$(date '+%Y-%m-%d %H:%M')" "$out" > "$d/verdict.txt"
  echo "$out"
  exit 0
}

status() {
  [ -d "$ROOT" ] || { echo "chưa có cycle nào ($ROOT)"; exit 0; }
  local found=0
  for d in "$ROOT"/*/; do
    [ -d "$d" ] || continue
    found=1; local n; n="$(basename "$d")"
    if [ -f "$d/verdict.txt" ]; then
      printf '%-40s %s\n' "$n" "$(grep -m1 -E '^(ADOPT|REJECT|NEED-MORE)' "$d/verdict.txt")"
    else
      printf '%-40s %s\n' "$n" "(chưa verdict — $(wc -l < "$d/scores.tsv" 2>/dev/null || echo 0) dòng số)"
    fi
  done
  [ $found -eq 0 ] && echo "chưa có cycle nào"
  echo "--- LEDGER (10 dòng cuối) ---"
  [ -f "$LEDGER" ] && tail -10 "$LEDGER" || echo "(chưa có ledger)"
}

ledger_add() {
  local c="${1:-}" desc="${2:-}"
  [ -n "$c" ] || usage
  local d="$ROOT/$c"
  [ -d "$d" ] || { echo "FAIL không thấy cycle $d"; exit 1; }
  local v="(chưa verdict)"; [ -f "$d/verdict.txt" ] && v="$(grep -m1 -E '^(ADOPT|REJECT|NEED-MORE)' "$d/verdict.txt" | cut -c1-40)"
  [ -d "$ROOT" ] || mkdir -p "$ROOT"
  if [ ! -f "$LEDGER" ]; then
    printf '# LEDGER — sổ tiến hoá harness (append-only, mới nhất ở dưới)\n\n| ngày | cycle | mutant | verdict |\n|---|---|---|---|\n' > "$LEDGER"
  fi
  printf '| %s | %s | %s | %s |\n' "$(date +%Y-%m-%d)" "$c" "${desc:-—}" "$v" >> "$LEDGER"
  echo "LOGGED $c"
}

cmd="${1:-}"; shift || true
case "$cmd" in
  new)     new_cycle "$@";;
  record)  rec_metric "$@";;
  verdict) verdict_write "$@";;
  status)  status;;
  ledger)  ledger_add "$@";;
  *)       usage;;
esac
