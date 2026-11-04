#!/usr/bin/env bash
# cc-chat — start/stop/status + public (Cloudflare quick tunnel cho truy cập ngoài wifi).
set -u
cd "$(dirname "$0")"
PORT="${CC_PORT:-3099}"
HOST="${CC_HOST:-0.0.0.0}"   # 0.0.0.0 = mở ra LAN (đổi CC_HOST=127.0.0.1 nếu chỉ muốn máy này)
LOG=/tmp/cc-chat.out.log
PIDF=/tmp/cc-chat.pid
URL="http://$HOST:$PORT"
LANIP="$(ipconfig getifaddr en1 2>/dev/null || ipconfig getifaddr en0 2>/dev/null || echo '')"
LANURL="${LANIP:+http://$LANIP:$PORT}"
TUNLOG=/tmp/cc-chat-tunnel.log
TPIDF=/tmp/cc-chat-tunnel.pid
URLF=LIVE-URL.txt
TOKEN_FILE=../.agents/state/cc-chat.token

up() { curl -sf -m 1 "$URL/api/health" >/dev/null 2>&1; }
pids() { lsof -nP -tiTCP:"$PORT" -sTCP:LISTEN 2>/dev/null; }
puburl() { [ -f "$URLF" ] && tr -d '\n' < "$URLF" || true; }
pubup() { u=$(puburl); [ -n "$u" ] && curl -sf -m 3 "$u/api/health" >/dev/null 2>&1; }

case "${1:-start}" in
  start)
    if up; then echo "đã chạy sẵn: $URL (pid $(pids | tr '\n' ' '))"; exit 0; fi
    PORT="$PORT" HOST="$HOST" nohup node server.mjs > "$LOG" 2>&1 &
    echo $! > "$PIDF"
    for _ in $(seq 1 40); do
      if up; then echo "OK: $URL (pid $(cat "$PIDF"), log $LOG)"; [ -n "$LANURL" ] && echo "LAN: $LANURL"; exit 0; fi
      sleep 0.2
    done
    echo "FAIL — xem $LOG"; tail -20 "$LOG"; exit 1
    ;;
  stop)
    p=$(pids); [ -f "$PIDF" ] && p="$p $(cat "$PIDF")"
    if [ -n "$(echo $p | tr -d ' ')" ]; then
      kill $p 2>/dev/null; sleep 0.6; kill -9 $(pids) 2>/dev/null
      rm -f "$PIDF"; echo "đã dừng"
    else echo "không chạy"; fi
    ;;
  status)
    if up; then echo "chạy: $URL"; else echo "không chạy"; exit 1; fi
    if [ -n "$(puburl)" ]; then pubup && echo "public: $(puburl) (OK)" || echo "public: $(puburl) (chết)"; fi
    ;;
  public)
    if pubup; then echo "đã public: $(puburl)"; exit 0; fi
    [ -f "$TPIDF" ] && kill "$(cat "$TPIDF")" 2>/dev/null
    pkill -f "cloudflared --config /tmp/cf-empty.yml tunnel --url http://127.0.0.1:$PORT" 2>/dev/null
    printf "" > /tmp/cf-empty.yml
    nohup cloudflared --config /tmp/cf-empty.yml tunnel --url "http://127.0.0.1:$PORT" --no-autoupdate > "$TUNLOG" 2>&1 &
    echo $! > "$TPIDF"
    u=""
    for _ in $(seq 1 40); do
      u=$(grep -oE "https://[a-z0-9-]+\.trycloudflare\.com" "$TUNLOG" 2>/dev/null | head -1)
      [ -n "$u" ] && break; sleep 1
    done
    if [ -z "$u" ]; then echo "FAIL tunnel — xem $TUNLOG"; tail -10 "$TUNLOG"; exit 1; fi
    printf '%s' "$u" > "$URLF"
    echo "PUBLIC: $u"
    [ -s "$TOKEN_FILE" ] && echo "Link vào: $u/?t=$(cat "$TOKEN_FILE")"
    ;;
  nopublic)
    [ -f "$TPIDF" ] && kill "$(cat "$TPIDF")" 2>/dev/null; rm -f "$TPIDF" "$URLF"
    pkill -f "cloudflared --config /tmp/cf-empty.yml tunnel --url http://127.0.0.1:$PORT" 2>/dev/null
    echo "đã tắt tunnel"
    ;;
  *) echo "dùng: $0 {start|stop|status|public|nopublic}"; exit 2;;
esac
