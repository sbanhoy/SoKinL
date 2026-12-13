#!/bin/bash
# Cài DeepSeek Connect chạy 24/7: server + agent trực.
#   bash tools/dsh-connect/launchd/install.sh [public-url]
# Gỡ:
#   launchctl bootout gui/$(id -u)/com.sokinl.dsh-connect
#   launchctl bootout gui/$(id -u)/com.sokinl.dsh-connect-duty
#   rm ~/Library/LaunchAgents/com.sokinl.dsh-connect*.plist
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../../.." && pwd)"
PUBLIC_URL="${1:-http://127.0.0.1:8788}"
AGENTS="$HOME/Library/LaunchAgents"
mkdir -p "$AGENTS" "$WS/tools/dsh-connect/data"

for name in dsh-connect dsh-connect-duty; do
  sed "s#__WS__#$WS#g; s#__PUBLIC_URL__#$PUBLIC_URL#g" \
    "$HERE/com.sokinl.$name.plist.template" > "$AGENTS/com.sokinl.$name.plist"
  launchctl bootout "gui/$(id -u)/com.sokinl.$name" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$AGENTS/com.sokinl.$name.plist"
  echo "đã nạp com.sokinl.$name"
done

echo "server: $PUBLIC_URL · dữ liệu: $WS/tools/dsh-connect/data"
echo "kiểm: launchctl print gui/$(id -u)/com.sokinl.dsh-connect | head -20"
