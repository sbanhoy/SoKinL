#!/usr/bin/env bash
# migrate-workspace-phaseA.sh — copy workspace ra ~/VScode (iCloud Documents không cho rename)
set -uo pipefail
SRC="/Users/luongthanhvanlong/Documents/VScode/Content Creater"
DST="/Users/luongthanhvanlong/VScode/Content Creater"
LOG=/tmp/migrate-workspace.log
: > "$LOG"
exec >> "$LOG" 2>&1

echo "[$(date '+%H:%M:%S')] PHASE A start"
# dọn symlink rác do lần ln -s lỗi trước
[ -L "$SRC/Content Creater" ] && rm -f "$SRC/Content Creater" && echo "đã xoá symlink rác"

mkdir -p "$DST"
echo "[$(date '+%H:%M:%S')] ditto 28G ..."
ditto "$SRC" "$DST"
RC=$?
echo "[$(date '+%H:%M:%S')] ditto rc=$RC"

# so sánh số file + dung lượng
S_N=$(find "$SRC" -type f 2>/dev/null | wc -l | tr -d ' ')
D_N=$(find "$DST" -type f 2>/dev/null | wc -l | tr -d ' ')
S_S=$(du -sk "$SRC" 2>/dev/null | cut -f1)
D_S=$(du -sk "$DST" 2>/dev/null | cut -f1)
echo "file: src=$S_N dst=$D_N | KB: src=$S_S dst=$D_S"

if [ "$RC" -ne 0 ] || [ "$S_N" != "$D_N" ]; then
  echo "LỖI: copy không khớp — DỪNG, không xoá gì"
  touch /tmp/migrate-FAILED
  exit 1
fi

# cập nhật launchd plists sang path mới
for f in "$HOME"/Library/LaunchAgents/com.sokinl.{house,agy-worker,dsh-web,icloud-keepalive}.plist; do
  [ -f "$f" ] || continue
  sed -i '' 's|/Users/luongthanhvanlong/Documents/VScode/Content Creater|/Users/luongthanhvanlong/VScode/Content Creater|g' "$f"
  plutil -lint "$f" >/dev/null && echo "plist OK: $(basename "$f")"
done

# khởi động lại house + agy-worker (không đụng dsh-web đang phục vụ chat)
UID_NUM="$(id -u)"
for job in house agy-worker icloud-keepalive; do
  launchctl bootout "gui/$UID_NUM/com.sokinl.$job" 2>/dev/null
  launchctl bootstrap "gui/$UID_NUM" "$HOME/Library/LaunchAgents/com.sokinl.$job.plist" 2>/dev/null \
    && echo "bootstrap $job OK" || echo "bootstrap $job lỗi"
done

echo "[$(date '+%H:%M:%S')] PHASE A done → $(du -sh "$DST" | cut -f1)"
touch /tmp/migrate-A-OK
