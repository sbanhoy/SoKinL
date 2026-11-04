#!/usr/bin/env bash
# tools/house-pulse.sh — Ghi hoạt động từ phiên DSH vào SOKINL HOUSE activity bus
set -euo pipefail

STATE="${1:-idle}"
shift || true

TASK=""
if [ $# -gt 0 ] && [[ "$1" != --* ]]; then
  TASK="$1"
  shift || true
fi

DEPT="p1"
PHASE=""
PROGRESS=""
PROJECT=""
ARTIFACT=""
EMPLOYEE=""

while [ $# -gt 0 ]; do
  case "$1" in
    --dept)
      DEPT="${2:-}"
      shift 2 2>/dev/null || shift 1
      ;;
    --phase)
      PHASE="${2:-}"
      shift 2 2>/dev/null || shift 1
      ;;
    --progress)
      PROGRESS="${2:-}"
      shift 2 2>/dev/null || shift 1
      ;;
    --project)
      PROJECT="${2:-}"
      shift 2 2>/dev/null || shift 1
      ;;
    --artifact)
      ARTIFACT="${2:-}"
      shift 2 2>/dev/null || shift 1
      ;;
    --employee)
      EMPLOYEE="${2:-}"
      shift 2 2>/dev/null || shift 1
      ;;
    *)
      shift 1
      ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
TARGET_FILE="${HOUSE_ACTIVITY_FILE:-$WORKSPACE_ROOT/sokinl-house/data/activity.jsonl}"

python3 - "$TARGET_FILE" "$STATE" "$TASK" "$DEPT" "$PHASE" "$PROGRESS" "$PROJECT" "$ARTIFACT" "$EMPLOYEE" << 'PY'
import sys
import os
import json
import fcntl
import uuid
from datetime import datetime, timezone

target_file = sys.argv[1]
state = sys.argv[2]
task = sys.argv[3]
dept = sys.argv[4]
phase = sys.argv[5]
progress_raw = sys.argv[6].strip()
project = sys.argv[7]
artifact = sys.argv[8]
employee = sys.argv[9]

os.makedirs(os.path.dirname(os.path.abspath(target_file)), exist_ok=True)

progress_val = None
if progress_raw:
    try:
        progress_val = int(progress_raw)
    except ValueError:
        pass

event = {
    "ts": datetime.now(timezone.utc).isoformat(),
    "source": "dsh",
    "dept": dept or "p1",
    "state": state,
    "task": task,
    "event_id": uuid.uuid4().hex
}

if phase:
    event["phase"] = phase

if progress_val is not None:
    event["progress"] = progress_val

if project:
    event["project"] = project

if artifact:
    event["artifact"] = artifact

if employee:
    event["employee"] = employee

with open(target_file, "a", encoding="utf-8") as f:
    fcntl.flock(f, fcntl.LOCK_EX)
    try:
        f.write(json.dumps(event, ensure_ascii=False) + "\n")
        f.flush()
    finally:
        fcntl.flock(f, fcntl.LOCK_UN)

summary_parts = [f"pulse: {event['state']}", event['dept']]
if event.get("task"):
    summary_parts.append(f'"{event["task"]}"')
if event.get("phase"):
    summary_parts.append(f"[{event['phase']}]")
if "progress" in event:
    summary_parts.append(f"{event['progress']}%")

print(" ".join(summary_parts))
PY
