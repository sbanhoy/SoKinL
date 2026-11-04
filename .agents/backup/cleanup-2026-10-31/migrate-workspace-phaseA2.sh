#!/usr/bin/env bash
# migrate-workspace-phaseA2.sh — copy workspace ra ~/VScode + retry file kẹt iCloud + đổi plist
set -uo pipefail
SRC="/Users/luongthanhvanlong/Documents/VScode/Content Creater"
DST="/Users/luongthanhvanlong/VScode/Content Creater"
LOG=/tmp/migrate-workspace2.log
: > "$LOG"; exec >> "$LOG" 2>&1
ts() { date '+%H:%M:%S'; }

echo "[$(ts)] start"
mkdir -p "$DST"

# 1) copy (ditto; file dataless sẽ báo lỗi — xử lý ở bước 2)
echo "[$(ts)] ditto pass 1"
ditto "$SRC" "$DST" 2>/dev/null
echo "[$(ts)] ditto xong, dst=$(du -sh "$DST" 2>/dev/null | cut -f1)"

# 2) retry: với mọi file thiếu/khác kích thước ở đích → brctl download + cp
for round in 1 2 3 4 5; do
  MISS=0
  while IFS= read -r -d '' f; do
    rel="${f#$SRC/}"
    d="$DST/$rel"
    ssz=$(stat -f '%z' "$f" 2>/dev/null || echo x)
    dsz=$(stat -f '%z' "$d" 2>/dev/null || echo -)
    if [ "$ssz" != "$dsz" ]; then
      brctl download "$f" >/dev/null 2>&1
      mkdir -p "$(dirname "$d")"
      cp -p "$f" "$d" >/dev/null 2>&1 || MISS=$((MISS+1))
    fi
  done < <(find "$SRC" -type f -print0 2>/dev/null)
  echo "[$(ts)] round $round: còn lỗi=$MISS"
  [ "$MISS" -eq 0 ] && break
  sleep 20
done

# 3) verify
S_N=$(find "$SRC" -type f 2>/dev/null | wc -l | tr -d ' ')
D_N=$(find "$DST" -type f 2>/dev/null | wc -l | tr -d ' ')
echo "[$(ts)] file src=$S_N dst=$D_N"
if [ "$S_N" != "$D_N" ]; then
  echo "[$(ts)] LỆCH FILE — dừng, không xoá nguồn"; touch /tmp/migrate2-FAILED; exit 1
fi

# 4) plist → path mới
for f in "$HOME"/Library/LaunchAgents/com.sokinl.{house,agy-worker,dsh-web,icloud-keepalive}.plist; do
  [ -f "$f" ] || continue
  sed -i '' 's|/Users/luongthanhvanlong/Documents/VScode/Content Creater|/Users/luongthanhvanlong/VScode/Content Creater|g' "$f"
  plutil -lint "$f" >/dev/null && echo "[$(ts)] plist OK $(basename "$f")"
done

# 5) restart house + agy-worker + icloud-keepalive (KHÔNG đụng dsh-web)
U="$(id -u)"
for job in house agy-worker icloud-keepalive; do
  launchctl bootout "gui/$U/com.sokinl.$job" 2>/dev/null
  launchctl bootstrap "gui/$U" "$HOME/Library/LaunchAgents/com.sokinl.$job.plist" 2>/dev/null \
    && echo "[$(ts)] restart $job OK" || echo "[$(ts)] restart $job LỖI"
done

echo "[$(ts)] PHASE A2 done → $(du -sh "$DST" | cut -f1)"
touch /tmp/migrate2-OK
