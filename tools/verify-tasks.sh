#!/usr/bin/env bash
# tools/verify-tasks.sh — chạy qc= độc lập cho task file, in 1 dòng/task
# Dùng: bash tools/verify-tasks.sh group-blueprint-schematic-export ...
set -uo pipefail
cd "$(dirname "$0")/.." || exit 2
[ $# -eq 0 ] && { echo "usage: bash tools/verify-tasks.sh <task-name>..."; exit 2; }
fail=0
for t in "$@"; do
  f=".agents/tasks/${t%.md}.md"
  [ -f "$f" ] || { echo "FAIL $t (không thấy $f)"; fail=1; continue; }
  qcs=()
  while IFS= read -r line; do qcs+=("$line"); done < <(grep -E '^qc=' "$f" | sed 's/^qc=//')
  if [ ${#qcs[@]} -eq 0 ]; then echo "SKIP $t (không có qc=)"; continue; fi
  tf=0; n=0
  for c in "${qcs[@]}"; do
    n=$((n+1))
    bash -c "$c" >/dev/null 2>&1 || { tf=$((tf+1)); echo "  FAIL-QC $t :: $c"; }
  done
  if [ "$tf" -eq 0 ]; then echo "PASS $t ($n/$n qc)"; else echo "FAIL $t ($tf/$n qc fail)"; fail=1; fi
done
exit $fail
