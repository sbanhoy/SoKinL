#!/bin/bash
# Bộ kiểm độc lập P23 (bỏ FOSTA, về gateway) + P25 (House hiển thị thật). Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này.
#   bash tools/night/checks/check-p23-p25.sh p23 | p25
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
PART="${1:-all}"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
tests() { # file-or-dir  minPass
  local out p x; out=$(cd "$WS" && node --test $1 2>&1); p=$(echo "$out" | grep -E '^ℹ pass ' | awk '{print $3}'); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}')
  [ "${x:-1}" = 0 ] && [ "${p:-0}" -ge "$2" ] && ok "tests $1 ($p)" || bad "tests $1 (pass=$p fail=$x, cần >= $2)"
}
if [ "$PART" = p23 ] || [ "$PART" = all ]; then
  U="$WS/tools/youtube/user-loop"
  grep -q 'tools/llm/gateway.mjs\|\.\./\.\./llm/gateway.mjs' "$U/subject.mjs" && ok subject-uses-gateway || bad subject-uses-gateway
  ! grep -qE 'codex\.fosta\.app|cx/gpt-6\.1' "$U/subject.mjs" && ok subject-no-fosta || bad subject-no-fosta
  n=$(cd "$WS" && node --input-type=module -e 'import {brainEnv} from "./tools/youtube/user-loop/brain.mjs"; console.log(Object.keys(brainEnv()).length)' 2>/dev/null)
  [ "$n" = 0 ] && ok brain-no-fosta-env || bad "brain-no-fosta-env (keys=$n)"
  ! grep -q '"fosta"' "$U/run-user-shift.mjs" && ok shift-label || bad shift-label
  tests tools/youtube/user-loop/ 154
fi
if [ "$PART" = p25 ] || [ "$PART" = all ]; then
  S="$WS/sokinl-house/server"
  [ "$(grep -l 'beam:free' "$S"/*.mjs 2>/dev/null | wc -l | tr -d ' ')" = 0 ] && ok house-no-beam-free || bad house-no-beam-free
  grep -qF 'deepseek/deepseek-v4.1-flash' "$S/local-llm.mjs" && ok house-model || bad house-model
  [ "$(grep -lE "Gemma 4" "$S/agents-state.mjs" "$S/workflow.mjs" 2>/dev/null | wc -l | tr -d ' ')" = 0 ] && ok no-gemma-label || bad no-gemma-label
  ! grep -qF 'available || 2}/4' "$S/telegram.mjs" && ok no-fake-gate-count || bad no-fake-gate-count
  for f in telegram agents-state workflow local-llm planner-runners; do node --check "$S/$f.mjs" || { bad "syntax $f"; }; done; ok syntax-checked
  tests "sokinl-house/test/" 185
fi
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
