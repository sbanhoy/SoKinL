#!/usr/bin/env bash
# tools/youtube/shift-run.sh — vỏ bọc cho launchd: chạy đúng 1 ca của run-shift.mjs,
# ghi log, ghi 1 dòng vào .agents/state/shift-runs.log, gửi Telegram 1 dòng.
#
#   shift-run.sh <06h|17h|20h|00h> [always|onchange]
#
#   always   : gửi Telegram mọi lần (ca chính)
#   onchange : chỉ gửi khi có việc thật xảy ra hoặc lỗi (ca chạy lại)
#
# Bọc ngoài vì: launchd không có đầu người đọc log. Script này lo phần báo tin,
# còn run-shift.mjs giữ nguyên logic (khoá chống trùng + guard xoay 1 lần/ngày).
set -uo pipefail

WS="${SHIFT_WS:-/Users/luongthanhvanlong/VScode/Content Creater}"
NODE="/opt/homebrew/bin/node"
SHIFT="${1:?thiếu ca (06h|17h|20h|00h)}"
MODE="${2:-always}"
STATE="$WS/.agents/state/shift-runs.log"

cd "$WS" || { echo "FATAL: không vào được $WS"; exit 1; }
mkdir -p "$WS/tmp/logs" "$(dirname "$STATE")"

STAMP="$(date '+%Y-%m-%d %H:%M:%S')"
echo "===== $STAMP · ca $SHIFT · mode $MODE ====="

OUT="$("$NODE" tools/youtube/run-shift.mjs --shift "$SHIFT" --json 2>&1)"
RC=$?
printf '%s\n' "$OUT"

# Dòng tổng kết là JSON một dòng, luôn bắt đầu bằng {"shift":
JSON="$(printf '%s\n' "$OUT" | grep -E '^\{"shift":' | tail -1)"

if [ -z "$JSON" ]; then
  MSG="[ca $SHIFT] LỖI: không có JSON tổng kết (exit $RC). Xem tmp/logs/shift-$SHIFT.log"
  echo "$MSG"
  printf '%s | %s | no-json | rc=%s\n' "$STAMP" "$SHIFT" "$RC" >> "$STATE"
  bash tools/tg.sh notify "$MSG" >/dev/null 2>&1 || true
  exit "$([ "$RC" -eq 0 ] && echo 1 || echo "$RC")"
fi

get() { printf '%s' "$JSON" | jq -r --arg k "$1" 'if has($k) and (.[$k] != null) then (.[$k]|tostring) else "" end' 2>/dev/null; }

OK="$(get ok)"
ACTION="$(get action)"
SKIPPED="$(get skipped)"
REASON="$(get reason)"
YID="$(get youtubeId)"
KIT="$(get kitId)"
DAY="$(get dayIndex)"
ERR="$(get error)"
VID="$(get videoPath)"
TITLE="$(get title)"
SCORE="$(get score)"
BASELINE="$(get baseline)"
WAITING="$(get waitingDays)"
MAXDAYS="$(get approvalMaxDays)"
APPROVE_CMD="$(get approveCmd)"
METRICS_OK="$(get metricsOk)"
SKIPPED_PREV="$(get skippedPrevious)"

if [ "$SKIPPED" = "locked" ]; then
  MSG="[ca $SHIFT] bỏ qua: tiến trình khác đang giữ khoá"
elif [ "$OK" = "false" ]; then
  MSG="[ca $SHIFT] LỖI: ${ERR:-không rõ} — xem tmp/logs/shift-$SHIFT.log"
elif [ "$ACTION" = "awaiting-approval" ]; then
  # Phiếu duyệt nhiều dòng: đọc trên Telegram là quyết được, không phải mở máy.
  MSG="[ca $SHIFT] CHỜ ANH DUYỆT · Ngày ${DAY:-?} · kit ${KIT:-?} · đã chờ ${WAITING:-0}/${MAXDAYS:-0} ngày"
  [ -n "$TITLE" ] && MSG="$MSG
Tiêu đề: $TITLE"
  MSG="$MSG
Điểm ${SCORE:-?} / mốc ${BASELINE:-?}"
  [ "$METRICS_OK" = "false" ] && MSG="$MSG
⚠ API YouTube lỗi — kiểm token trước khi duyệt"
  MSG="$MSG
Duyệt: nhắn Claude \"duyệt Ngày ${DAY:-?}\" (máy chạy: ${APPROVE_CMD:-node tools/youtube/publish-gate.mjs approve --current})
Bỏ: node tools/youtube/publish-gate.mjs skip --current"
elif [ "$ACTION" = "rotate" ] && { [ "$REASON" = "owner-skip" ] || [ "$REASON" = "approval-expired" ]; }; then
  # Ca 00h bỏ ngày bị kẹt ở cổng duyệt. JSON không trả dayIndex cũ nên nêu kit cũ.
  if [ "$REASON" = "owner-skip" ]; then
    LYDO="anh đã bỏ"
  else
    LYDO="chờ duyệt quá hạn ${MAXDAYS:-?} ngày"
  fi
  MSG="[ca $SHIFT] bỏ Ngày cũ (kit ${SKIPPED_PREV:-?}, $LYDO · $REASON) → sang Ngày ${DAY:-?} · kit ${KIT:-?}"
  [ -n "$WAITING" ] && MSG="$MSG · đã chờ ${WAITING}/${MAXDAYS:-?} ngày"
else
  MSG="[ca $SHIFT] ${ACTION:-xong}"
  [ -n "$KIT" ] && MSG="$MSG · kit $KIT"
  [ -n "$DAY" ] && MSG="$MSG · ngày $DAY"
  [ -n "$YID" ] && MSG="$MSG · youtube $YID"
  [ -n "$REASON" ] && MSG="$MSG · $REASON"
  [ -n "$VID" ] && MSG="$MSG · $VID"
fi

# Ghi sổ máy đọc: 1 dòng/phần tử, không cần LLM parse log dài
printf '%s | %s | ok=%s | action=%s | skipped=%s | yt=%s | kit=%s | rc=%s\n' \
  "$STAMP" "$SHIFT" "${OK:-?}" "${ACTION:-}" "${SKIPPED:-}" "${YID:-}" "${KIT:-}" "$RC" >> "$STATE"

# Quyết định có báo Telegram hay không
SEND=1
if [ "$MODE" = "onchange" ]; then
  SEND=0
  case "$ACTION" in
    ""|keep|skip|skip-upload|idle|awaiting-approval|xong) SEND=0 ;;
    *) SEND=1 ;;
  esac
  [ "$SKIPPED" = "locked" ] && SEND=0
  [ "$OK" = "false" ] && SEND=1
fi

if [ "$SEND" -eq 1 ] && [ "${SHIFT_RUN_NO_TG:-0}" = "1" ]; then
  echo "TG: bỏ qua (SHIFT_RUN_NO_TG=1) — $MSG"
elif [ "$SEND" -eq 1 ]; then
  if bash tools/tg.sh notify "$MSG" >/dev/null 2>&1; then
    echo "TG: đã gửi — $MSG"
  else
    echo "TG: gửi hỏng — $MSG"
  fi
fi

exit "$RC"
