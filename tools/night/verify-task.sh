#!/bin/bash
# tools/night/verify-task.sh <task.md|id> — chạy lại ĐỘC LẬP mọi dòng qc= trong meta của task.
# In PASS/FAIL từng lệnh, ghi .agents/runs/<id>/QC.json, exit != 0 nếu có FAIL.
# Trần 15 phút/lệnh bằng perl alarm (macOS không có timeout).
set -u

SELF_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$SELF_DIR/../.." && pwd)"
export PATH="/opt/homebrew/bin:$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
export LANG="en_US.UTF-8" LC_ALL="en_US.UTF-8"

usage() {
  echo "usage: verify-task.sh <task.md|id> [--only N]" >&2
  exit 2
}

[ $# -ge 1 ] || usage
ARG="$1"; shift || true
ONLY=""
while [ $# -gt 0 ]; do
  case "$1" in
    --only) ONLY="${2:-}"; shift 2 || usage ;;
    *) usage ;;
  esac
done

case "$ARG" in
  *.md) TASK="$ARG" ;;
  *)    TASK="$ROOT/.agents/tasks/$ARG.md" ;;
esac
[ -f "$TASK" ] || { echo "verify-task: không có task $TASK" >&2; exit 2; }
TASK="$(cd "$(dirname "$TASK")" && pwd)/$(basename "$TASK")"
ID="$(basename "$TASK" .md)"
RUN="$ROOT/.agents/runs/$ID"
mkdir -p "$RUN" || exit 2
cd "$ROOT" || exit 2

json_escape() {
  printf '%s' "$1" | tr '\n\r\t' '   ' | sed 's/\\/\\\\/g; s/"/\\"/g' | cut -c1-500
}

n=0; fail=0; json="["
while IFS= read -r line; do
  cmd="${line#qc=}"
  [ -n "$cmd" ] || continue
  n=$((n+1))
  if [ -n "$ONLY" ] && [ "$ONLY" != "$n" ]; then
    continue
  fi
  t0=$(date +%s)
  out="$(perl -e 'alarm 900; exec @ARGV' bash -c "$cmd" < /dev/null 2>&1)"
  rc=$?
  dur=$(( $(date +%s) - t0 ))
  if [ "$rc" -eq 0 ]; then st=PASS; else st=FAIL; fail=$((fail+1)); fi
  printf '%s [%d] %ss  %s\n' "$st" "$n" "$dur" "$cmd"
  if [ "$rc" -ne 0 ]; then
    printf '%s\n' "$out" | tail -25 | cut -c1-300 | sed 's/^/      | /'
  fi
  esc_cmd="$(json_escape "$cmd")"
  esc_ev="$(json_escape "$(printf '%s' "$out" | tail -3)")"
  json="$json{\"n\":$n,\"status\":\"$st\",\"rc\":$rc,\"sec\":$dur,\"cmd\":\"$esc_cmd\",\"evidence\":\"$esc_ev\"},"
done < <(sed -n '/<!-- meta/,/-->/p' "$TASK" | grep '^qc=')

if [ "$n" -eq 0 ]; then
  echo "verify-task: task $ID không có dòng qc= nào" >&2
  exit 2
fi
json="${json%,}]"
printf '{"task":"%s","at":"%s","total":%d,"failed":%d,"checks":%s}\n' \
  "$ID" "$(date '+%F %T')" "$n" "$fail" "$json" > "$RUN/QC.json"
echo "QC $ID: $((n-fail))/$n PASS"
[ "$fail" -eq 0 ]
