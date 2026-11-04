#!/usr/bin/env bash
# feedback-digest.sh — DSH tự vào xem hộp góp ý, chỉ lấy mục CHƯA xử lý.
#
#   bash tools/feedback-digest.sh            # in các góp ý mới (chưa đánh dấu)
#   bash tools/feedback-digest.sh --mark     # in rồi đánh dấu đã đọc (ghi cursor)
#   bash tools/feedback-digest.sh --all      # in toàn bộ, không lọc
#
# Nguồn: ~/.studio/feedback/inbox.jsonl (studio feedback ghi vào đây).
# Cursor: .agents/state/feedback-seen (ts của mục cuối đã xử lý).
set -uo pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/.." && pwd -P)"
INBOX="${STUDIO_HOME:-$HOME/.studio}/feedback/inbox.jsonl"
CURSOR="$ROOT/.agents/state/feedback-seen"
MODE="${1:-}"

[ -f "$INBOX" ] || { echo "chưa có góp ý nào ($INBOX trống)"; exit 0; }
command -v jq >/dev/null 2>&1 || { echo "thiếu jq"; exit 2; }

if [ "$MODE" = '--all' ]; then
  jq -r '(.text | gsub("\n"; " "))' "$INBOX" | tail -30
  exit 0
fi

LAST="$(cat "$CURSOR" 2>/dev/null || echo '')"
NEW="$(jq -r --arg last "$LAST" 'select(.ts > $last) | .ts + "\t" + (.text | gsub("\n"; " "))' "$INBOX")"

if [ -z "$NEW" ]; then
  echo "không có góp ý mới (đã xử lý tới: ${LAST:-chưa có})"
  exit 0
fi

printf '%s\n' "$NEW" | awk -F'\t' '{printf "%d. [%s] %s\n", NR, $1, $2}'
printf '\nTổng: %s góp ý mới\n' "$(printf '%s\n' "$NEW" | wc -l | tr -d ' ')"

if [ "$MODE" = '--mark' ]; then
  mkdir -p "$(dirname "$CURSOR")"
  printf '%s\n' "$NEW" | tail -1 | cut -f1 > "$CURSOR"
  echo "đã đánh dấu tới: $(cat "$CURSOR")"
fi
