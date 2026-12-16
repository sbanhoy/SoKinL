#!/bin/bash
# Khởi động lại DSH web host đúng cách (dùng cho phiên đang chạy chính mình).
#
# Thứ tự bắt buộc:
#   1. thoát app (nếu còn sống) để app không ghi đè bộ nhớ trong RAM lên workspace.json
#   2. nối lại danh sách chat (workspace-relink) đọc từ file thật trên đĩa
#   3. mở lại app với ĐÚNG tham số web host cũ (--port 3080 --public-url ...)
#
# Dùng: bash tools/dsh-restart-web.sh [giây-chờ-trước-khi-thoát]
# Log:  .agents/state/dsh-restart-last.log

set -u
cd "$(dirname "$0")/.." || exit 1

DELAY="${1:-60}"
APP_DIR="/Applications/DeepSeek Harness.app"
APP_BIN="$APP_DIR/Contents/MacOS/DeepSeek Harness"
CLI_JS="$APP_DIR/Contents/Resources/app.asar/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js"
PATCH_FILE="$PWD/.agents/config/dsh-web-default-model.yml"
PORT=3080
LOG=".agents/state/dsh-restart-last.log"

mkdir -p .agents/state
: > "$LOG"
exec >>"$LOG" 2>&1

log() { echo "[$(date '+%H:%M:%S')] $*"; }

log "chờ ${DELAY}s để câu trả lời trong chat kịp gửi"
sleep "$DELAY"

PID="$(lsof -tnP -iTCP:$PORT -sTCP:LISTEN 2>/dev/null | head -1)"
if [ -n "${PID:-}" ]; then
  log "thoát app pid $PID (SIGTERM)"
  kill -TERM "$PID" 2>/dev/null
else
  log "không thấy app đang nghe cổng $PORT"
fi

for _ in $(seq 1 30); do
  lsof -tnP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1 || break
  sleep 1
done
if lsof -tnP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  PID="$(lsof -tnP -iTCP:$PORT -sTCP:LISTEN | head -1)"
  log "vẫn còn pid $PID, dùng SIGKILL"
  kill -9 "$PID" 2>/dev/null
  sleep 3
fi
if lsof -tnP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  log "LỖI: cổng $PORT vẫn bị chiếm, dừng lại để anh xử lý tay"
  exit 1
fi
log "app đã thoát"

log "nối lại danh sách chat theo ngày tạo"
python3 tools/dsh-workspace-relink.py --apply
python3 tools/dsh-workspace-relink.py | tail -3

log "mở lại web host"
nohup "$APP_BIN" --expose-internals "$CLI_JS" web \
  --patch "$PATCH_FILE" \
  --port "$PORT" --no-open \
  --public-url https://dsh.sokinl.io.vn/ \
  --trusted-host dsh.sokinl.io.vn \
  --trusted-host dsh.kimminso.com \
  >/tmp/dsh-web-host.log 2>&1 </dev/null &
disown

for _ in $(seq 1 40); do
  if lsof -tnP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; then
    log "OK: web host đã lên lại ở cổng $PORT"
    lsof -nP -iTCP:$PORT -sTCP:LISTEN | tail -1
    exit 0
  fi
  sleep 1
done

log "LỖI: app không mở lại được. Anh chạy tay:"
log "  open -a \"DeepSeek Harness\""
log "  hoặc: bash tools/dsh-restart-web.sh 0"
exit 1
