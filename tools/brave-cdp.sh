#!/usr/bin/env bash
# Mở Brave với CDP (Chrome DevTools Protocol) để agent bấm/gõ trong ĐÚNG profile thật của anh.
# Không có --enable-automation nên navigator.webdriver = false.
#
# Dùng:
#   bash tools/brave-cdp.sh              # mở (báo nếu Brave đang chạy)
#   bash tools/brave-cdp.sh --restart    # tự tắt Brave rồi mở lại
#   bash tools/brave-cdp.sh --check      # chỉ kiểm tra cổng
#
# Tắt an toàn: pkill -f "Brave Browser"  (hoặc Quit bình thường)
set -euo pipefail

PORT="${BRAVE_CDP_PORT:-9222}"
APP="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
PROFILE="${BRAVE_PROFILE:-$HOME/Library/Application Support/BraveSoftware/Brave-Browser}"

if [ ! -x "$APP" ]; then echo "Không thấy Brave ở $APP"; exit 1; fi

if [ "${1:-}" = "--check" ]; then
  if curl -s --max-time 2 "http://127.0.0.1:$PORT/json/version" >/dev/null 2>&1; then
    echo "CDP sống ở cổng $PORT"
    exit 0
  fi
  echo "CDP chưa mở ở cổng $PORT"
  exit 1
fi

if pgrep -x "Brave Browser" >/dev/null; then
  if [ "${1:-}" = "--restart" ]; then
    echo "Đang tắt Brave..."
    pkill -f "Brave Browser" || true
    for _ in $(seq 1 30); do pgrep -x "Brave Browser" >/dev/null || break; sleep 0.4; done
  else
    echo "Brave đang chạy, không attach được vào instance đang chạy."
    echo "Tắt Brave rồi chạy lại, hoặc: bash tools/brave-cdp.sh --restart"
    exit 1
  fi
fi

echo "Mở Brave với CDP cổng $PORT, profile thật: $PROFILE"
nohup "$APP" --remote-debugging-port="$PORT" --user-data-dir="$PROFILE" --no-first-run >/dev/null 2>&1 &

for _ in $(seq 1 60); do
  if curl -s --max-time 1 "http://127.0.0.1:$PORT/json/version" >/dev/null 2>&1; then
    echo "SẴN SÀNG. Brave đang chạy với CDP ở cổng $PORT."
    curl -s "http://127.0.0.1:$PORT/json/version"
    echo
    echo "Kiểm tra bằng: node tools/brave-attach.mjs"
    exit 0
  fi
  sleep 0.5
done

echo "Không mở được cổng $PORT sau 30s. Xem Brave có hiện hộp thoại nào không."
exit 1
