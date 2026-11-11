#!/usr/bin/env bash
# Mở một Brave RIÊNG cho agent: profile cách ly, CDP cổng 9223.
# Không đụng profile Brave anh đang dùng, không đụng cửa sổ Brave đang mở.
set -euo pipefail

APP="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
ROOT="/Users/luongthanhvanlong/VScode/Content Creater/tmp/desk"
PROFILE="$ROOT/profile"
PORT="${DESK_PORT:-9223}"

[ -x "$APP" ] || { echo "Không thấy Brave"; exit 1; }
mkdir -p "$PROFILE"

if curl -s --max-time 1 "http://127.0.0.1:$PORT/json/version" >/dev/null 2>&1; then
  echo "Đã chạy sẵn ở cổng $PORT."
  curl -s "http://127.0.0.1:$PORT/json/version"; echo
  exit 0
fi

echo "Mở Brave riêng (profile: $PROFILE, CDP: $PORT)"
nohup "$APP" \
  --user-data-dir="$PROFILE" \
  --remote-debugging-port="$PORT" \
  --no-first-run \
  --no-default-browser-check \
  --no-sandbox \
  --disable-gpu \
  --disable-features=BraveSync \
  about:blank >"$ROOT/brave.log" 2>&1 &

for _ in $(seq 1 60); do
  if curl -s --max-time 1 "http://127.0.0.1:$PORT/json/version" >/dev/null 2>&1; then
    echo "SẴN SÀNG."
    curl -s "http://127.0.0.1:$PORT/json/version"; echo
    echo
    echo "Việc của anh: trong cửa sổ Brave vừa mở, đăng nhập các tài khoản cần dùng."
    echo "Xong thì nhắn em. Kiểm tra: node tools/desk/ctl.mjs shot"
    exit 0
  fi
  sleep 0.5
done

echo "Không mở được cổng $PORT. Xem $ROOT/brave.log"
tail -20 "$ROOT/brave.log" 2>/dev/null
exit 1
