#!/bin/bash
# Bộ kiểm cho luật AGENTS.md §0.2 «Task dài: script detached, mỗi turn đọc 1 dòng trạng thái».
# Tác giả: Claude Team, 09/12/2026 (phiếu HO-20261209-sua-3-bo-kiem-luat). Worker KHÔNG sửa file này.
# Đo hai thứ thật:
#   1. Cầu ~/claude-bridge/run-task.sh vẫn chạy được detached (nohup) và ghi file trạng thái 1 dòng
#      ($RUN/verify-status) cùng các mốc started/exit.
#   2. Các run đã xong gần nhất trong .agents/runs/ (có started + exit) đều có verify-status đúng 1 dòng
#      PASS|FAIL, tức chat chỉ cần đọc 1 dòng mỗi turn.
# Chạy: bash tools/night/checks/check-task-detached.sh   (biến test: BRIDGE_RUN_TASK, SOKINL_RUNS, SO_RUN)
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
RT="${BRIDGE_RUN_TASK:-$HOME/claude-bridge/run-task.sh}"
RUNS="${SOKINL_RUNS:-$WS/.agents/runs}"
N="${SO_RUN:-20}"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }

# 1. Hợp đồng của cầu
if [ -f "$RT" ]; then
  grep -Eq '^# Chay detached: +nohup .*run-task\.sh' "$RT" && ok "cau-co-cach-chay-nohup" || bad "cau-thieu-dong-nohup"
  grep -Eq 'echo "\$post" > "\$RUN/verify-status"' "$RT" && ok "cau-ghi-verify-status-1-dong" || bad "cau-khong-ghi-verify-status"
  grep -Eq '"\$RUN/started"' "$RT" && ok "cau-ghi-started" || bad "cau-khong-ghi-started"
  grep -Eq '"\$RUN/exit"' "$RT" && ok "cau-ghi-exit" || bad "cau-khong-ghi-exit"
else
  bad "khong-thay-cau $RT"
fi

# 2. Run thật: N run đã xong gần nhất
dem=0; hong=0
if [ -d "$RUNS" ]; then
  while IFS= read -r d; do
    d="$RUNS/$d"
    [ -f "$d/started" ] && [ -f "$d/exit" ] || continue
    dem=$((dem+1))
    s="$d/verify-status"
    if [ ! -f "$s" ] || [ "$(wc -l < "$s" | tr -d ' ')" != 1 ] || ! grep -Eqx 'PASS|FAIL' "$s"; then
      hong=$((hong+1)); echo "  hỏng: $(basename "$d")"
    fi
    [ "$dem" -ge "$N" ] && break
  done < <(ls -t "$RUNS" 2>/dev/null)
fi
if [ "$dem" -eq 0 ]; then bad "khong-co-run-da-xong-de-do"
elif [ "$hong" -eq 0 ]; then ok "run-da-xong-co-trang-thai-1-dong ($dem/$dem)"
else bad "run-thieu-trang-thai-1-dong ($hong/$dem)"; fi

[ "$fail" -eq 0 ] && echo "KET-QUA: PASS" || echo "KET-QUA: FAIL"
exit "$fail"
