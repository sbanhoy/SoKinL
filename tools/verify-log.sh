#!/usr/bin/env bash
# verify-log.sh — ghi log cho mọi con số báo cáo (luật §14.1 + DSH PHAN HOI Mục 5).
#
#   bash tools/verify-log.sh run <việc> -- <lệnh...>   # chạy lệnh, tee log, in đường dẫn + exit
#   bash tools/verify-log.sh index                     # dựng docs/verify/INDEX.md từ log
#   bash tools/verify-log.sh check <file.md>           # mỗi dòng có [V] phải trỏ tới log hoặc INDEX
#
# Log nằm .agents/state/verify/<ngày>-<slug>.log (gitignore), index nằm docs/verify/INDEX.md (commit được).
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGDIR="${VERIFY_LOG_DIR:-$ROOT/.agents/state/verify}"
INDEX="$ROOT/docs/verify/INDEX.md"
mkdir -p "$LOGDIR" "$(dirname "$INDEX")"

slug() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | sed -E -e 's/đ/d/g' -e 's/[^a-z0-9]+/-/g' -e 's/^-//' -e 's/-$//' | cut -c1-60; }

cmd_run() {
  local title="" out=""
  while [ $# -gt 0 ] && [ "$1" != "--" ]; do title="${title:+$title }$1"; shift; done
  [ "${1:-}" = "--" ] && shift
  if [ -z "$title" ] || [ $# -eq 0 ]; then
    echo "usage: verify-log.sh run <việc> -- <lệnh...>" >&2; return 2
  fi
  local day file rc
  day="$(date '+%Y-%m-%d')"
  file="$LOGDIR/${day}-$(slug "$title").log"
  {
    echo "# $title"
    echo "# chạy: $(date '+%Y-%m-%d %H:%M:%S %z')"
    echo "# lệnh: $*"
    echo
  } >> "$file"
  ( set -o pipefail; "$@" 2>&1 | tee -a "$file" )
  rc=${PIPESTATUS[0]}
  {
    echo
    echo "exit=$rc"
    echo "----"
  } >> "$file"
  echo "log=${file#"$ROOT"/}"
  echo "exit=$rc"
  return "$rc"
}

cmd_index() {
  local tmp="$INDEX.tmp"
  {
    echo "# INDEX — log verify"
    echo
    echo "Sinh tự động bằng \`bash tools/verify-log.sh index\`. Log gốc nằm \`.agents/state/verify/\` (gitignore)."
    echo
    echo "| ngày | việc | exit | log |"
    echo "|---|---|---|---|"
    local f base last
    ls -t "$LOGDIR"/*.log 2>/dev/null | while IFS= read -r f; do
      base="$(basename "$f")"
      last="$(grep -E '^exit=[0-9]+$' "$f" | tail -1 | cut -d= -f2)"
      printf '| %s | %s | %s | `%s` |\n' "${base:0:10}" "$(head -1 "$f" | sed 's/^# //')" "${last:-?}" "${f#"$ROOT"/}"
    done
  } > "$tmp"
  mv "$tmp" "$INDEX"
  echo "index=${INDEX#"$ROOT"/}"
}

cmd_check() {
  local f="${1:-}"
  [ -f "$f" ] || { echo "usage: verify-log.sh check <file.md>" >&2; return 2; }
  local bad
  bad="$(grep -n '\[V\]' "$f" | grep -v 'verify/' | grep -v 'INDEX')"
  if [ -n "$bad" ]; then
    echo "FAIL: dòng có [V] nhưng không trỏ log/INDEX:" >&2
    printf '%s\n' "$bad" >&2
    return 1
  fi
  echo "PASS: mọi [V] đều trỏ log"
  return 0
}

case "${1:-}" in
  run) shift; cmd_run "$@" ;;
  index) cmd_index ;;
  check) shift; cmd_check "$@" ;;
  *) echo "usage: verify-log.sh run <việc> -- <lệnh> | index | check <file.md>" ;;
esac
