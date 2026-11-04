#!/usr/bin/env bash
# Chụp ảnh trang chủ 3D để Lead kiểm tra bố cục sau khi sửa (2 khổ: desktop + mobile).
set -u
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT="${1:-/tmp/home-1029}"
mkdir -p "$OUT"
shot() { # name, WxH
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --virtual-time-budget=5000 --window-size="$2" \
    --screenshot="$OUT/$1.png" "http://127.0.0.1:4317/" >/dev/null 2>&1
  [ -s "$OUT/$1.png" ] && echo "OK $OUT/$1.png" || echo "FAIL $OUT/$1.png"
}
shot desktop 1440,1100
shot mobile 390,844
