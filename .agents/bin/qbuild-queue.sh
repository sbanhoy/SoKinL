#!/usr/bin/env bash
# Serial build queue cho Gemini worker: tự chờ slot (rc=4), retry task fail 1 lần.
# Dùng: bash .agents/bin/qbuild-queue.sh [task-id ...]
set -u
cd "$(dirname "$0")/../.." || exit 1
LOG=".agents/logs/qbuild-queue.log"
LOCK=".agents/.locks/qbuild"
mkdir -p .agents/.locks
if ! mkdir "$LOCK" 2>/dev/null; then
  echo "$(date '+%F %T') queue already running — skip" >>"$LOG"
  exit 0
fi
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
if [ $# -eq 0 ]; then
  set -- group-autoedit-draft-handoff group-autoedit-product-shorts group-3d-blender-turntable
fi
for t in "$@"; do
  task=".agents/tasks/$t.md"
  if [ ! -f "$task" ]; then
    echo "$(date '+%F %T') MISSING $t" >>"$LOG"; continue
  fi
  echo "$(date '+%F %T') START $t" >>"$LOG"
  attempt=0
  while :; do
    attempt=$((attempt + 1))
    bash .agents/bin/gem-task run "$task" >>"$LOG" 2>&1
    rc=$?
    case $rc in
      0) echo "$(date '+%F %T') END $t rc=0 attempt=$attempt" >>"$LOG"; break ;;
      4) sleep 45; continue ;;
      3) echo "$(date '+%F %T') END $t rc=3 auth-fail attempt=$attempt" >>"$LOG"; break ;;
      *) if [ "$attempt" -ge 2 ]; then
           echo "$(date '+%F %T') END $t rc=$rc attempt=$attempt FAIL" >>"$LOG"; break
         fi
         sleep 15 ;;
    esac
  done
done
echo "$(date '+%F %T') QUEUE DONE" >>"$LOG"
