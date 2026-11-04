#!/usr/bin/env bash
# gem-daemon-install.sh — cài LaunchAgent để daemon Gemini worker luôn chạy trên Mac mini.
#
# Vì sao cần "xe chở" DSH: macOS TCC chặn tiến trình do launchd sinh ra đọc thư mục
# Documents ("Operation not permitted"), kể cả khi cấp Full Disk Access cho /bin/bash.
# Binary của DeepSeek Harness đã có quyền, nên LaunchAgent sẽ chạy binary đó ở chế độ
# node (ELECTRON_RUN_AS_NODE=1) để chở .agents/bin/gem-daemon-launcher.js → bash daemon
# → gem-task → agy. Các tiến trình con thừa hưởng quyền của xe chở.
#
# Cài:   bash .agents/bin/gem-daemon-install.sh
# Gỡ:    launchctl unload ~/Library/LaunchAgents/com.sokinl.agy-worker.plist \
#          && rm ~/Library/LaunchAgents/com.sokinl.agy-worker.plist
set -uo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/../.." && pwd -P)"
AGENTS="$ROOT/.agents"
LABEL="com.sokinl.agy-worker"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LAUNCHER="$AGENTS/bin/gem-daemon-launcher.js"
DSH_ELECTRON="/Applications/DeepSeek Harness.app/Contents/MacOS/DeepSeek Harness"

mkdir -p "$HOME/Library/LaunchAgents" "$AGENTS/logs"

if [ -x "$DSH_ELECTRON" ] && [ -f "$LAUNCHER" ]; then
  PROGRAM_ARGS="    <string>$DSH_ELECTRON</string>
    <string>$LAUNCHER</string>"
  CARRIER_ENV="    <key>ELECTRON_RUN_AS_NODE</key>
    <string>1</string>"
  printf 'Xe chở: %s (ELECTRON_RUN_AS_NODE=1) + %s\n' "$DSH_ELECTRON" "$LAUNCHER"
else
  printf 'CẢNH BÁO: thiếu DSH binary hoặc launcher — fallback /bin/bash (có thể bị TCC chặn Documents)\n' >&2
  PROGRAM_ARGS="    <string>/bin/bash</string>
    <string>$AGENTS/bin/gem-daemon</string>"
  CARRIER_ENV=""
fi

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
$PROGRAM_ARGS
  </array>
  <key>WorkingDirectory</key>
  <string>$HOME</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>15</integer>
  <key>StandardOutPath</key>
  <string>$AGENTS/logs/launchd.out.log</string>
  <key>StandardErrorPath</key>
  <string>$AGENTS/logs/launchd.err.log</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>LANG</key>
    <string>en_US.UTF-8</string>
    <key>HOME</key>
    <string>$HOME</string>
    <key>TMPDIR</key>
    <string>/tmp</string>
$CARRIER_ENV
  </dict>
</dict>
</plist>
EOF

plutil -lint "$PLIST"
launchctl unload "$PLIST" 2>/dev/null || true
launchctl load "$PLIST" 2>/dev/null || launchctl bootstrap "gui/$(id -u)" "$PLIST" 2>/dev/null || true
sleep 6

printf '\n== trạng thái ==\n'
launchctl list | grep "$LABEL" || printf '(chưa thấy trong launchctl list)\n'
PID="$(cat "$AGENTS/.locks/daemon.pid" 2>/dev/null || true)"
if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
  printf 'daemon: ✓ pid %s\n' "$PID"
else
  printf 'daemon: ✗ chưa chạy — xem log:\n'
  tail -5 "$AGENTS/logs/launchd.err.log" 2>/dev/null
  tail -5 "$AGENTS/logs/daemon.log" 2>/dev/null
fi
printf '\nOK: %s\n' "$PLIST"
printf 'Log: %s/daemon.log\n' "$AGENTS/logs"
printf 'Gỡ: launchctl unload "%s" && rm "%s"\n' "$PLIST" "$PLIST"
