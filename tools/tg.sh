#!/usr/bin/env bash
# tg.sh — kênh Telegram cho DSH: đẩy việc cho anh + nhận tin anh gửi khi ở ngoài.
# Bot dùng sẵn: DSH_KimMinSo_bot (token ở .agents/state/telegram.env, không nằm trong repo).
#
#   tg.sh notify "nội dung"     # gửi tin cho anh
#   tg.sh file <path> ["chú thích"]   # gửi file (mp3 -> sendAudio) để nghe trên điện thoại
#   tg.sh status                # tóm tắt tình hình (dùng cho bot /status)
#   tg.sh inbox [--all]         # xem tin anh gửi về (mặc định chỉ tin chưa đọc)
#   tg.sh bot                   # chạy daemon nhận tin + canh thay đổi (foreground)
#   tg.sh start|stop|health     # bật/tắt daemon nền
set -uo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
SCRIPT="$SELF/$(basename "${BASH_SOURCE[0]}")"
ROOT="$(cd "$SELF/.." && pwd -P)"
ENVF="$ROOT/.agents/state/telegram.env"
STATE="$ROOT/.agents/state"
INBOX="$ROOT/.agents/inbox/tg"
PIDF="$STATE/tg-bot.pid"
LOG="$STATE/tg-bot.log"
OFFSETF="$STATE/tg-offset"
SEENF="$STATE/tg-seen"
SNAPF="$STATE/tg-git.snapshot"
mkdir -p "$INBOX"

die() { printf 'tg: %s\n' "$*" >&2; exit 1; }
[ -f "$ENVF" ] || die "thiếu $ENVF"
set -a; . "$ENVF" >/dev/null 2>&1; set +a
TOKEN="${TELEGRAM_BOT_TOKEN:-}"
CHAT="${TELEGRAM_CHAT_ID:-}"
[ -n "$TOKEN" ] || die 'thiếu TELEGRAM_BOT_TOKEN'
[ -n "$CHAT" ] || die 'thiếu TELEGRAM_CHAT_ID'
API="https://api.telegram.org/bot$TOKEN"

send() { # $1 = chat_id, $2 = text
  local chat="$1" text="$2" resp
  [ -n "$text" ] || return 1
  [ "${#text}" -le 4000 ] || text="${text:0:3900}…"
  resp="$(curl -s -m 25 "$API/sendMessage" --data-urlencode "chat_id=$chat" \
          --data-urlencode "text=$text" -d disable_web_page_preview=true 2>/dev/null)"
  if [ "$(printf '%s' "$resp" | jq -r '.ok' 2>/dev/null)" = 'true' ]; then
    printf '%s | %s | %s\n' "$(date '+%F %T')" "$chat" "$(printf '%s' "$text" | head -1 | cut -c1-100)" \
      >> "$STATE/tg-sent.log"
    return 0
  fi
  printf '%s | %s\n' "$(date '+%F %T')" "$(printf '%s' "$resp" | cut -c1-200)" >> "$STATE/tg-error.log"
  return 1
}

send_file() { # $1 = path, $2 = caption — gửi âm thanh/tài liệu để nghe trên điện thoại
  local path="$1" caption="${2:-}" resp method
  [ -f "$path" ] || { echo "tg: không thấy file $path" >&2; return 1; }
  case "${path##*.}" in
    mp3|m4a|aac|ogg|oga|opus|wav|flac) method=sendAudio; field=audio ;;
    *) method=sendDocument; field=document ;;
  esac
  # Bot API chặn file > 50 MB (lỗi 413). Tự tạo bản nhẹ 720p thay vì báo lỗi cho anh.
  local sendpath="$path" bytes
  bytes="$(stat -f%z "$path" 2>/dev/null || echo 0)"
  if [ "${bytes:-0}" -gt 47185920 ] && command -v ffmpeg >/dev/null 2>&1; then
    case "${path##*.}" in
      mp4|mov|m4v|mkv|webm)
        local light="${TMPDIR:-/tmp}/tg-light-$(basename "${path%.*}").mp4"
        if ffmpeg -v error -y -i "$path" -vf "scale=-2:'min(1280,ih)'" \
             -c:v libx264 -preset veryfast -crf 26 -pix_fmt yuv420p \
             -c:a aac -b:a 128k -movflags +faststart "$light" 2>/dev/null && [ -s "$light" ]; then
          sendpath="$light"
          caption="${caption}${caption:+ · }bản nhẹ 720p (gốc $(( bytes / 1048576 )) MB)"
          echo "tg: file $(( bytes / 1048576 ))MB > 50MB → gửi bản nhẹ $(du -h "$light" | cut -f1)" >&2
        fi ;;
    esac
  fi
  resp="$(curl -s -m 180 "$API/$method" -F "chat_id=$CHAT" -F "caption=$caption" -F "$field=@$sendpath" 2>/dev/null)"
  if [ "$(printf '%s' "$resp" | jq -r '.ok' 2>/dev/null)" = 'true' ]; then
    printf '%s | %s | file %s\n' "$(date '+%F %T')" "$CHAT" "$(basename "$path")" >> "$STATE/tg-sent.log"
    return 0
  fi
  printf '%s | %s\n' "$(date '+%F %T')" "$(printf '%s' "$resp" | cut -c1-200)" >> "$STATE/tg-error.log"
  return 1
}

status_text() {
  local open dirty last pid
  open="$(cd "$ROOT" && bash tools/handoff.sh list 2>/dev/null \
    | sed -n 's/^\([0-9]\{8\}-[0-9]\{4\}-[^ ]*\) *\([a-z0-9_-]*\) *\([^ ]* [^ ]*\) *\([^ ]*\).*/  • \1 · \2 · \3/p' | head -4)"
  dirty="$(cd "$ROOT" && git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
  last="$(cd "$ROOT" && git log --oneline -1 2>/dev/null | cut -c1-60)"
  pid="$(cat "$PIDF" 2>/dev/null || echo '-')"
  printf '🖥 DSH relay\n'
  printf '• Handoff mở:\n%s\n' "${open:-  (không có)}"
  printf '• Git: %s file đang đổi · %s\n' "${dirty:-?}" "${last:-?}"
  printf '• Daemon: %s · Inbox chưa đọc: %s\n' \
    "$( kill -0 "${pid:-0}" 2>/dev/null && echo 'chạy' || echo 'tắt' )" \
    "$(unread_count)"
}

unread_count() {
  local n=0 f
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    if [ ! -f "$SEENF" ] || [ "$f" -nt "$SEENF" ]; then n=$((n+1)); fi
  done < <(find "$INBOX" -maxdepth 1 -type f -name '*.md')
  printf '%s' "$n"
}

case "${1:-}" in
notify)
  shift
  msg="${*:-}"
  [ -n "$msg" ] || die 'cách dùng: tg.sh notify "nội dung"'
  if send "$CHAT" "$msg"; then echo 'đã gửi Telegram'; else die 'gửi thất bại (mạng/token?)'; fi
  ;;
file)
  shift
  f="${1:-}"; shift || true
  [ -n "$f" ] || die 'cách dùng: tg.sh file <đường-dẫn> ["chú thích"]'
  if send_file "$f" "${*:-}"; then echo "đã gửi file $(basename "$f")"; else die 'gửi file thất bại'; fi
  ;;
status)
  status_text
  ;;
inbox)
  all=0; [ "${2:-}" = '--all' ] && all=1
  n=0
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    if [ "$all" = 0 ] && [ -f "$SEENF" ] && [ ! "$f" -nt "$SEENF" ]; then continue; fi
    echo "== $f"; sed -n '1,40p' "$f"; echo
    n=$((n+1))
  done < <(find "$INBOX" -maxdepth 1 -type f -name '*.md' | sort)
  [ "$n" -gt 0 ] && touch "$SEENF" || echo '(không có tin mới)'
  ;;
bot)
  offset="$(cat "$OFFSETF" 2>/dev/null || echo 0)"
  last_watch=0
  echo "[$(date '+%F %T')] tg bot start (offset=$offset)"
  while :; do
    resp="$(curl -s -m 40 "$API/getUpdates?offset=$offset&timeout=20&allowed_updates=%5B%22message%22%5D" 2>/dev/null)"
    updates="$(printf '%s' "$resp" | jq -c '.result[]?' 2>/dev/null)"
    while IFS= read -r u; do
      [ -n "$u" ] || continue
      uid="$(printf '%s' "$u" | jq -r '.update_id // empty')"
      text="$(printf '%s' "$u" | jq -r '.message.text // empty')"
      chat="$(printf '%s' "$u" | jq -r '.message.chat.id // empty')"
      name="$(printf '%s' "$u" | jq -r '.message.from.first_name // "anh"')"
      [ -n "$uid" ] || continue
      offset=$((uid + 1)); printf '%s\n' "$offset" > "$OFFSETF"
      [ -n "$text" ] || continue
      if [ "$chat" != "$CHAT" ]; then
        send "$chat" 'Bot này chỉ nhận lệnh từ chủ máy.'
        continue
      fi
      ts="$(date +%Y%m%d-%H%M%S)"
      printf '# TG %s · %s\n%s\n' "$ts" "$name" "$text" > "$INBOX/$ts-$uid.md"
      case "$text" in
        /status|status|/stt|trạng\ thái|tinh\ hinh) send "$CHAT" "$(status_text)" ;;
        *) send "$CHAT" '✅ Đã nhận. Em sẽ đọc khi mở chat DSH. Gõ /status để xem tình hình.' ;;
      esac
    done <<< "$updates"
    # canh thay đổi mỗi ~2 phút (chỉ khi có handoff mở — lúc Gemini đang làm)
    now=$SECONDS
    if [ $((now - last_watch)) -ge 120 ]; then
      last_watch=$now
      cur="$(cd "$ROOT" && git status --porcelain 2>/dev/null | shasum -a 1 | cut -d' ' -f1)"
      prev="$(cat "$SNAPF" 2>/dev/null || echo '')"
      open_ho="$(find "$ROOT/.agents/handoff" -maxdepth 1 -type f -name 'HO-*.md' ! -name '*-result.md' 2>/dev/null | head -1)"
      new_res="$(find "$ROOT/.agents/handoff" -maxdepth 1 -type f -name 'HO-*-result.md' -newer "$SNAPF" 2>/dev/null | head -3)"
      if [ -n "$new_res" ]; then
        res_list=""
        while IFS= read -r r; do [ -n "$r" ] && res_list="$res_list $(basename "$r")"; done <<< "$new_res"
        send "$CHAT" "📥 Gemini trả bài:$res_list
Em verify khi mở chat DSH."
      elif [ -n "$open_ho" ] && [ "$cur" != "$prev" ] && [ -n "$prev" ]; then
        n="$(cd "$ROOT" && git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
        send "$CHAT" "✏️ Workspace đổi trong lúc handoff mở ($n file) — em ghi nhận để đối chiếu scope."
      fi
      printf '%s' "$cur" > "$SNAPF"
    fi
    sleep 1
  done
  ;;
start)
  if [ -f "$PIDF" ] && kill -0 "$(cat "$PIDF" 2>/dev/null || echo 0)" 2>/dev/null; then
    echo "đang chạy (pid $(cat "$PIDF"))"; exit 0
  fi
  nohup bash "$SCRIPT" bot >> "$LOG" 2>&1 < /dev/null &
  echo $! > "$PIDF"
  disown 2>/dev/null || true
  sleep 2
  if kill -0 "$(cat "$PIDF")" 2>/dev/null; then echo "đã bật (pid $(cat "$PIDF")) · log: .agents/state/tg-bot.log"
  else die 'bot không khởi động được (xem log)'; fi
  ;;
stop)
  pid="$(cat "$PIDF" 2>/dev/null || echo '')"
  [ -n "$pid" ] && kill "$pid" 2>/dev/null
  rm -f "$PIDF"; echo 'đã tắt daemon'
  ;;
health)
  echo "bot: $(curl -s -m 15 "$API/getMe" | jq -r '.result.username')"
  pid="$(cat "$PIDF" 2>/dev/null || echo '-')"
  echo "daemon: $(kill -0 "$pid" 2>/dev/null && echo "chạy pid $pid" || echo tắt)"
  echo "inbox chưa đọc: $(unread_count)"
  ;;
*)
  sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
