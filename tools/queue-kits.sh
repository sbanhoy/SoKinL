#!/bin/bash
# queue-kits.sh — chạy lần lượt các task kit khi có slot trống (không giành slot của task khác)
# Dùng: nohup bash tools/queue-kits.sh task15 task13 >> .agents/logs/queue-13-15.log 2>&1 &
set -u
cd "$(dirname "$0")/.." || exit 1
mkdir -p .agents/logs
LOG=.agents/logs/queue-$(date +%Y%m%d-%H%M%S).log

for t in "$@"; do
  task=".agents/tasks/${t}.md"
  [ -f "$task" ] || { echo "[queue] thiếu spec: $task" | tee -a "$LOG"; continue; }
  for i in $(seq 1 180); do
    out=$(bash .agents/bin/gem-task run "$task" 2>&1)
    if grep -qE "hết slot|đang bận|scope .* đang bận" <<<"$out"; then
      echo "[queue] $(date +%H:%M) $t — chờ slot (lần $i)" | tee -a "$LOG" >/dev/null
      sleep 90
      continue
    fi
    echo "[queue] $(date +%H:%M) $t — xong/thử lại" | tee -a "$LOG"
    echo "$out" | tail -6 >> "$LOG"
    break
  done
done
echo "[queue] $(date +%H:%M) HOÀN TẤT hàng đợi: $*" | tee -a "$LOG"
