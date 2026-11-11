#!/usr/bin/env bash
# tools/youtube/install-user-loop-launchd.sh — cài lịch 2 ca "người dùng thật" (06:00, 17:00).
#
# Khác install-shift-launchd.sh: 2 ca này lái Chrome thật vào Studio để dựng video mới
# (thay việc Gemini từng làm). Mặc định chỉ GHI plist, chưa nạp — nạp bằng --arm sau khi
# đã nghiệm thu tay (xem docs/superpowers/plans/2026-11-10-ca-6h-17h-user-loop.md Task 10).
#
#   bash tools/youtube/install-user-loop-launchd.sh --print   # in plist, không ghi
#   bash tools/youtube/install-user-loop-launchd.sh           # ghi plist, chưa nạp
#   bash tools/youtube/install-user-loop-launchd.sh --arm      # ghi + nạp (bật lịch)
#
# Mỗi ca có 1 job chính + 1 job chạy lại (06h: 06:30/07:30 · 17h: 17:30/18:30). Job chạy lại
# tự bỏ qua nếu hôm đó đã có video (guard already-done) và tự tiếp tục project đang dở nếu render
# lần trước đứt giữa chừng, nên chạy lại không đẻ project rác.
#   bash tools/youtube/install-user-loop-launchd.sh --remove   # gỡ sạch
set -uo pipefail

WS="/Users/luongthanhvanlong/VScode/Content Creater"
NODE="/opt/homebrew/bin/node"
LA="$HOME/Library/LaunchAgents"
LOGD="$WS/tmp/logs"
U="$(id -u)"
RUNNER="$WS/tools/youtube/user-loop/run-user-shift.mjs"
MODE="${1:-}"

mkdir -p "$LA" "$LOGD"

retry_spec() {
  case "$1" in
    06h) echo "6:30 7:30" ;;
    17h) echo "17:30 18:30" ;;
  esac
}

cal_plist() { # <dict|array> giờ:phút...
  local kind="$1"; shift
  local hm h m
  if [ "$kind" = "dict" ]; then
    hm="$1"; h="${hm%%:*}"; m="${hm##*:}"
    printf '  <key>StartCalendarInterval</key>\n  <dict><key>Hour</key><integer>%s</integer><key>Minute</key><integer>%s</integer></dict>\n' "$((10#$h))" "$((10#$m))"
  else
    printf '  <key>StartCalendarInterval</key>\n  <array>\n'
    for hm in "$@"; do
      h="${hm%%:*}"; m="${hm##*:}"
      printf '    <dict><key>Hour</key><integer>%s</integer><key>Minute</key><integer>%s</integer></dict>\n' "$((10#$h))" "$((10#$m))"
    done
    printf '  </array>\n'
  fi
}

install_job() { # label shift calendar logstem
  local label="$1" shift_name="$2" cal="$3" logstem="$4"
  local file="$LA/$label.plist"
  {
    echo '<?xml version="1.0" encoding="UTF-8"?>'
    echo '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">'
    echo '<plist version="1.0">'
    echo '<dict>'
    echo "  <key>Label</key><string>$label</string>"
    echo '  <key>ProgramArguments</key>'
    echo '  <array>'
    echo "    <string>$NODE</string>"
    echo "    <string>$RUNNER</string>"
    echo "    <string>--shift</string>"
    echo "    <string>$shift_name</string>"
    echo '  </array>'
    echo "  <key>WorkingDirectory</key><string>$WS</string>"
    echo '  <key>EnvironmentVariables</key>'
    echo '  <dict>'
    echo '    <key>TZ</key><string>Asia/Ho_Chi_Minh</string>'
    echo '    <key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>'
    echo '  </dict>'
    printf '%s' "$cal"
    echo "  <key>StandardOutPath</key><string>$LOGD/$logstem.log</string>"
    echo "  <key>StandardErrorPath</key><string>$LOGD/$logstem.err.log</string>"
    echo '  <key>RunAtLoad</key><false/>'
    echo '  <key>ProcessType</key><string>Interactive</string>'
    echo '</dict>'
    echo '</plist>'
  } > "$file"
  chmod 644 "$file"

  if [ "$MODE" = "--print" ]; then
    echo "───── $label"; cat "$file"; return 0
  fi
  echo "✓ ghi $file"
  if [ "$MODE" = "--arm" ]; then
    launchctl bootout "gui/$U/$label" >/dev/null 2>&1 || true
    if launchctl bootstrap "gui/$U" "$file" 2>/dev/null; then
      echo "  ✓ đã nạp (bật lịch)"
    else
      echo "  ✗ nạp lỗi — xem: launchctl print gui/$U/$label"
    fi
  fi
}

remove_all() {
  local label f
  for label in $(launchctl list | awk '/com\.sokinl\.user-shift-/{print $3}'); do
    launchctl bootout "gui/$U/$label" >/dev/null 2>&1 && echo "− gỡ $label"
  done
  for f in "$LA"/com.sokinl.user-shift-*.plist; do
    [ -e "$f" ] || continue
    rm -f "$f" && echo "− xoá plist $(basename "$f")"
  done
}

if [ "$MODE" = "--remove" ]; then
  remove_all
  exit 0
fi

if [ ! -f "$RUNNER" ]; then
  echo "✗ chưa có $RUNNER — thi công Task 4 trước." >&2
  exit 1
fi

install_job "com.sokinl.user-shift-06h" "06h" "$(cal_plist dict 6:00)" "user-shift-06h"
install_job "com.sokinl.user-shift-06h-retry" "06h" "$(cal_plist array 6:30 7:30)" "user-shift-06h-retry"
install_job "com.sokinl.user-shift-17h" "17h" "$(cal_plist dict 17:00)" "user-shift-17h"
install_job "com.sokinl.user-shift-17h-retry" "17h" "$(cal_plist array 17:30 18:30)" "user-shift-17h-retry"

if [ "$MODE" != "--print" ]; then
  echo
  if [ "$MODE" = "--arm" ]; then
    echo "Lịch đang nạp:"
    launchctl list | awk '/com\.sokinl\.user-shift-/{printf "  %s\t%s\t%s\n",$1,$2,$3}'
  else
    echo "Plists đã ghi nhưng CHƯA nạp. Nghiệm thu tay xong mới: bash tools/youtube/install-user-loop-launchd.sh --arm"
  fi
fi
