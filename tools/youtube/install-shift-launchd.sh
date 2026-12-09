#!/usr/bin/env bash
# tools/youtube/install-shift-launchd.sh — cài lịch chạy tự động cho 2 ca CỦA MÁY:
# 20h (đăng public + kéo metrics) và 00h (xoay queue), kèm ca chạy lại.
#
# Ca 06h và 17h không do script này cài: từ 11/11/2026 máy tự dựng 2 ca đó bằng Chrome thật
# qua `tools/youtube/user-loop/`, lịch riêng do `tools/youtube/install-user-loop-launchd.sh` cài.
# Cờ --with-render-shifts dưới đây là đường ffmpeg dự phòng (cắt lại video mẫu, không phải video
# của ngày) — chỉ dùng khi user-loop hỏng và anh Long cho phép, đăng lên là sai nội dung.
#
# Mọi job gọi tools/youtube/shift-run.sh (vỏ bọc: ghi log + gửi Telegram + ghi sổ
# .agents/state/shift-runs.log), không gọi thẳng node, để Mac chạy không người vẫn có tin.
#
#   bash tools/youtube/install-shift-launchd.sh           # cài / cập nhật tất cả
#   bash tools/youtube/install-shift-launchd.sh --print    # chỉ in plist ra màn hình
#   bash tools/youtube/install-shift-launchd.sh --remove   # gỡ hết job của lịch này
set -uo pipefail

WS="/Users/luongthanhvanlong/VScode/Content Creater"
BASH_BIN="/bin/bash"
LA="$HOME/Library/LaunchAgents"
LOGD="$WS/tmp/logs"
U="$(id -u)"
RUNNER="$WS/tools/youtube/shift-run.sh"
MODE="${1:-}"

mkdir -p "$LA" "$LOGD"
chmod +x "$RUNNER" 2>/dev/null || true

# ca chính: "shift giờ" — mặc định chỉ 2 ca của máy
MAINS=("20h 20" "00h 0")

# ca chạy lại: mỗi lần cách 30–60 phút, cùng logic, khoá trong run-shift chặn chạy đè
retry_spec() {
  case "$1" in
    06h) echo "6:30 7:30" ;;
    17h) echo "17:30 18:30" ;;
    20h) echo "20:30 21:30 22:30" ;;
    00h) echo "0:30 1:30" ;;
  esac
}

# cal_plist <dict|array> giờ:phút... -> in khối StartCalendarInterval
cal_plist() {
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

# install_job <label> <shift> <always|onchange> <khối calendar> <tên logstem>
install_job() {
  local label="$1" shift_name="$2" notify="$3" cal="$4" logstem="$5"
  local file="$LA/$label.plist"

  {
    echo '<?xml version="1.0" encoding="UTF-8"?>'
    echo '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">'
    echo '<plist version="1.0">'
    echo '<dict>'
    echo "  <key>Label</key><string>$label</string>"
    echo '  <key>ProgramArguments</key>'
    echo '  <array>'
    echo "    <string>$BASH_BIN</string>"
    echo "    <string>$RUNNER</string>"
    echo "    <string>$shift_name</string>"
    echo "    <string>$notify</string>"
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
    echo '  <key>ProcessType</key><string>Background</string>'
    echo '</dict>'
    echo '</plist>'
  } > "$file"
  chmod 644 "$file"

  if [ "$MODE" = "--print" ]; then
    echo "───── $label"; cat "$file"; return 0
  fi
  launchctl bootout "gui/$U/$label" >/dev/null 2>&1 || true
  if launchctl bootstrap "gui/$U" "$file" 2>/dev/null; then
    echo "✓ $label"
  else
    echo "✗ $label (bootstrap lỗi — xem: launchctl print gui/$U/$label)"
  fi
}

remove_all() {
  local label f
  for label in $(launchctl list | awk '/com\.sokinl\.shift-/{print $3}'); do
    launchctl bootout "gui/$U/$label" >/dev/null 2>&1 && echo "− gỡ job đang nạp $label"
  done
  for f in "$LA"/com.sokinl.shift-*.plist; do
    [ -e "$f" ] || continue
    rm -f "$f" && echo "− xoá plist $(basename "$f")"
  done
}

if [ "$MODE" = "--remove" ]; then
  remove_all
  exit 0
fi

if [ "$MODE" = "--with-render-shifts" ]; then
  MAINS=("06h 6" "17h 17" "20h 20" "00h 0")
  echo "! Cài thêm 06h/17h bằng đường ffmpeg — chỉ dùng khi user-loop hỏng (production dùng install-user-loop-launchd.sh)."
fi

for pair in "${MAINS[@]}"; do
  s="$(echo "$pair" | awk '{print $1}')"
  h="$(echo "$pair" | awk '{print $2}')"
  install_job "com.sokinl.shift-$s" "$s" "always" "$(cal_plist dict "$h:00")" "shift-$s"
  rs="$(retry_spec "$s")"
  if [ -n "$rs" ]; then
    install_job "com.sokinl.shift-$s-retry" "$s" "onchange" "$(cal_plist array $rs)" "shift-$s-retry"
  fi
done

if [ "$MODE" != "--print" ]; then
  echo
  echo "Lịch đang nạp (PID trống = đang chờ tới giờ):"
  launchctl list | awk 'BEGIN{printf "  %-6s %-5s %s\n","PID","EXIT","LABEL"} /com\.sokinl\.shift-/{printf "  %-6s %-5s %s\n",$1,$2,$3}'
fi
