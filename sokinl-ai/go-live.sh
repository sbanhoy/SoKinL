#!/usr/bin/env bash
# SoKinL AI — bật studio + link cố định qua Cloudflare Named Tunnel.
#   ./go-live.sh          bật (hoặc bật lại)
#   ./go-live.sh stop     tắt hết
set -uo pipefail
cd "$(dirname "$0")/.."
# Bỏ passcode 2026-11-02 (lệnh anh Long): studio mở công khai. Không sinh token mới,
# KHÔNG đặt SOKINL_REQUIRE_AUTH. Xác thực thật sau này là OTP Zalo, không phải passcode.
TOKEN_FILE="sokinl-ai/.access-token"
TOKEN="$(cat "$TOKEN_FILE" 2>/dev/null || true)"

MAIN_URL="https://studio.kimminso.com"
FLOW_URL="https://flow.kimminso.com"

stop_all() {
  pkill -f "sokinl-ai/app/server.mjs" 2>/dev/null
  pkill -f "sokinl-ai-flow/app/server.mjs" 2>/dev/null
  pkill -f "cloudflared tunnel run sokinl-ai" 2>/dev/null
  pkill -f "cloudflared --config /tmp/cf-empty.yml" 2>/dev/null
  pkill -f "caffeinate -dimsu" 2>/dev/null
  sleep 1
}
if [ "${1:-start}" = "stop" ]; then stop_all; echo "Đã tắt SoKinL AI."; exit 0; fi
stop_all

PORT=4318 node sokinl-ai-flow/app/server.mjs > /tmp/sokinl-flow.log 2>&1 &
PORT=4317 node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 &
sleep 2

NAMED=""
if cloudflared tunnel info sokinl-ai >/dev/null 2>&1 && [ -f "$HOME/.cloudflared/config.yml" ]; then
  nohup cloudflared tunnel run sokinl-ai > /tmp/tunnel-named.log 2>&1 &
  NAMED="yes"
fi

if [ -n "$NAMED" ]; then
  # link cố định: không đổi sau restart
  for _ in $(seq 1 20); do
    if curl -sS -m 3 -o /dev/null "https://flow.kimminso.com/login" 2>/dev/null; then break; fi
    sleep 1
  done
  LINES=$(cat <<TXT
SoKinL AI — public links cố định (cần Mac đang bật + internet)
Main Studio : $MAIN_URL (mở tự do, không cần mật khẩu - editor.kimminso.com chuyển hướng 301)
Flow module : $FLOW_URL
One-tap     : $MAIN_URL
              $FLOW_URL
Local       : http://127.0.0.1:4317  ·  http://127.0.0.1:4318
Tunnel      : Cloudflare Named Tunnel "sokinl-ai" (DNS: studio.kimminso.com, editor.kimminso.com, flow.kimminso.com)
Started     : $(date '+%Y-%m-%d %H:%M:%S %Z')
TXT
)
else
  # fallback: quick tunnel (URL đổi mỗi lần bật)
  printf "" > /tmp/cf-empty.yml
  cloudflared --config /tmp/cf-empty.yml tunnel --url http://127.0.0.1:4317 --no-autoupdate > /tmp/tunnel-main.log 2>&1 &
  cloudflared --config /tmp/cf-empty.yml tunnel --url http://127.0.0.1:4318 --no-autoupdate > /tmp/tunnel-flow.log 2>&1 &
  MAIN=""; FLOW=""
  for _ in $(seq 1 30); do
    [ -z "$MAIN" ] && MAIN=$(grep -oE "https://[a-z0-9-]+\.trycloudflare\.com" /tmp/tunnel-main.log 2>/dev/null | head -1)
    [ -z "$FLOW" ] && FLOW=$(grep -oE "https://[a-z0-9-]+\.trycloudflare\.com" /tmp/tunnel-flow.log 2>/dev/null | head -1)
    [ -n "$MAIN" ] && [ -n "$FLOW" ] && break
    sleep 1
  done
  LINES=$(cat <<TXT
SoKinL AI — public links tạm (quick tunnel, đổi sau restart)
Main Studio : $MAIN (mở tự do, không cần mật khẩu)
Flow module : $FLOW
One-tap     : $MAIN
              $FLOW
Local       : http://127.0.0.1:4317  ·  http://127.0.0.1:4318
Started     : $(date '+%Y-%m-%d %H:%M:%S %Z')
TXT
)
fi

caffeinate -dimsu >/dev/null 2>&1 &   # giữ Mac thức (tắt bằng ./go-live.sh stop)
printf '%s\n' "$LINES" | tee sokinl-ai/LIVE-URLS.txt
chmod 600 sokinl-ai/LIVE-URLS.txt
echo ""
echo "Tắt: ./go-live.sh stop"
