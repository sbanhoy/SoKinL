#!/usr/bin/env bash
# cc-replay — chạy lại loạt task CC đã fail vì hết quota (exit5).
# 2 lane song song, tự chờ 10' khi gặp quota, guard ngân sách ngày (mặc định $16).
#   bash .agents/bin/cc-replay.sh            # chạy nền: nohup ... &
#   tail -f /tmp/cc-replay-*.log
set -u
cd "$(dirname "$0")/../.." || exit 1
LOG="/tmp/cc-replay-$(date +%Y%m%d-%H%M).log"
USAGE=".agents/state/cc-usage.csv"
CAP="${CC_REPLAY_CAP:-16}"

say() { echo "$(date '+%F %T') $*" | tee -a "$LOG"; }

spent_today() {
  awk -F, -v d="$(date +%F)" '$1 ~ d {s+=$8} END{printf "%.2f", s+0}' "$USAGE" 2>/dev/null
}
over_cap() { awk -v s="$(spent_today)" -v c="$CAP" 'BEGIN{exit !(s+0>=c+0)}'; }
last_status() { tail -1 "$USAGE" | cut -d, -f9; }

run_task() { # $1=task id  $2=lane
  local t="$1" lane="$2" a rc st
  for a in 1 2 3 4; do
    if over_cap; then say "[$lane] CAP \$$(spent_today) >= \$$CAP — dừng toàn bộ"; return 9; fi
    say "[$lane] START $t (attempt $a) · đã tiêu hôm nay \$$(spent_today)"
    bash .agents/bin/cc-task run ".agents/tasks/$t.md" >>"$LOG" 2>&1
    rc=$?; st="$(last_status)"
    if [ "$rc" -eq 0 ]; then say "[$lane] OK $t ($st)"; return 0; fi
    case "$st" in
      *exit5*|*exit429*|*exit529*) say "[$lane] QUOTA $t ($st) — chờ 10' rồi thử lại"; sleep 600 ;;
      *) say "[$lane] FAIL $t ($st rc=$rc) — thử lại sau 30s"; sleep 30 ;;
    esac
  done
  say "[$lane] GIVEUP $t"
  return 1
}

lane() { local n="$1"; shift; local t; for t in "$@"; do run_task "$t" "$n"; done; }

say "=== cc-replay start · cap=\$$CAP · $(date)"
lane A kit17-research-claude hypit-3kit-comic-1030 hypit-v2-1030 &
pa=$!
lane B hypit-3kit-bigcanvas-1030 hypit-3kit-promo-1030 &
pb=$!
wait "$pa"; wait "$pb"
say "=== lane video xong — chạy review 3 kit"
run_task hypit-3kit-vision-review-1030 R
say "=== cc-replay DONE · tiêu hôm nay \$$(spent_today)"
