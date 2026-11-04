#!/usr/bin/env bash
# Bật lại bản demo vay-demo.kimminso.com (served từ máy này qua Cloudflare tunnel riêng).
#   ./serve-demo.sh          bật
#   ./serve-demo.sh stop     tắt
# Tunnel: vay-demo (b5dc07e7-866e-4536-9dc7-ff216501b1a0). Creds: /tmp/cfhome/.cloudflared
# Mất creds (reboot) thì tạo lại: HOME=/tmp/cfhome cloudflared tunnel create vay-demo
set -uo pipefail
cd "$(dirname "$0")"
CFG=/tmp/cfhome/.cloudflared/config.yml

stop_all() {
  pkill -f "http.server 4391" 2>/dev/null
  pkill -f "cloudflared tunnel --config $CFG run vay-demo" 2>/dev/null
  sleep 1
}
if [ "${1:-start}" = "stop" ]; then stop_all; echo "Đã tắt demo."; exit 0; fi

[ -f "$CFG" ] || { echo "Thiếu $CFG, xem ghi chú trong script."; exit 1; }
stop_all
nohup python3 -m http.server 4391 --bind 127.0.0.1 > /tmp/vay-serve.log 2>&1 &
sleep 1
HOME=/tmp/cfhome nohup cloudflared tunnel --config "$CFG" run vay-demo > /tmp/vay-demo-tunnel.log 2>&1 &
sleep 8
code=$(curl -s -o /dev/null -w "%{http_code}" -m 20 https://vay-demo.kimminso.com/)
echo "https://vay-demo.kimminso.com/ → $code"
