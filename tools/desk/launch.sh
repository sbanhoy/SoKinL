#!/bin/bash
# Mở Brave RIÊNG cho agent, có sandbox bảo mật đầy đủ (chạy từ Terminal, không qua sandbox của DSH).
# Anh double-click file "Mo-Brave-Agent.command" thay vì chạy trực tiếp file này.
set -u

APP="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
ROOT="/Users/luongthanhvanlong/VScode/Content Creater/tmp/desk"
PROFILE="$ROOT/profile"
PORT="${DESK_PORT:-9223}"

[ -x "$APP" ] || { echo "Không thấy Brave ở $APP"; exit 1; }
mkdir -p "$PROFILE"

if curl -s --max-time 1 "http://127.0.0.1:$PORT/json/version" >/dev/null 2>&1; then
  echo "Brave agent đã chạy sẵn ở cổng $PORT. Không mở thêm."
  exit 0
fi

echo "Đang mở Brave riêng cho agent"
echo "  profile : $PROFILE"
echo "  CDP     : cổng $PORT"
echo

nohup "$APP" \
  --user-data-dir="$PROFILE" \
  --remote-debugging-port="$PORT" \
  --no-first-run \
  --no-default-browser-check \
  about:blank >"$ROOT/brave.log" 2>&1 &
disown

sleep 2
for _ in $(seq 1 40); do
  if curl -s --max-time 1 "http://127.0.0.1:$PORT/json/version" >/dev/null 2>&1; then
    echo "SẴN SÀNG. Cửa sổ Brave riêng đã mở."
    echo
    echo "VIỆC CỦA ANH: đăng nhập các tài khoản cần dùng trong cửa sổ đó."
    echo "Xong thì nhắn em: 'login xong rồi'. Em kiểm tra bằng:"
    echo "  node tools/desk/ctl.mjs tabs"
    echo
    echo "Đóng cửa sổ Terminal này KHÔNG tắt Brave."
    exit 0
  fi
  sleep 0.5
done

echo "Không mở được cổng $PORT. Xem log: $ROOT/brave.log"
tail -20 "$ROOT/brave.log" 2>/dev/null
exit 1
