#!/usr/bin/env bash
# scope-claim.sh — khoá phạm vi thư mục theo chat, chống 2 chat cùng ghi một chỗ.
#
#   bash tools/scope-claim.sh claim <thư-mục> ["việc đang làm"]
#   bash tools/scope-claim.sh release <thư-mục>
#   bash tools/scope-claim.sh release --all        # trả hết khoá của chat này
#   bash tools/scope-claim.sh check <thư-mục>      # 0 = trống/của mình, 1 = chat khác đang giữ
#   bash tools/scope-claim.sh status               # bảng các scope đang bị giữ
#
# Khoá là thư mục tạo bằng mkdir nên nguyên tử: hai chat chạy song song, chỉ một thắng.
# Khoá quá SCOPE_STALE_HOURS (mặc định 8) coi là chết, chat khác được tiếp quản và có cảnh báo.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STATE="${STATE_DIR:-$ROOT/.agents/state}/scopes"
SID="${DSH_SESSION_ID:-session-$(date '+%Y%m%d-%H%M%S')}"
STALE_HOURS="${SCOPE_STALE_HOURS:-8}"
mkdir -p "$STATE"

slug_of() {
  printf '%s' "$1" | sed -e 's|^\./||' -e 's|/$||' -e 's|/|__|g' -e 's|[^A-Za-z0-9._-]|_|g'
}

owner_of() { sed -n 's/^session=//p' "$1/owner" 2>/dev/null; }

age_hours() {
  local since now
  since="$(sed -n 's/^since=//p' "$1/owner" 2>/dev/null)"
  [ -n "$since" ] || { echo "?"; return; }
  now="$(date '+%s')"
  echo $(( (now - since) / 3600 ))
}

cmd_claim() {
  local scope="${1:?thiếu thư mục}" task="${2:-}" dir name own
  dir="$STATE/$(slug_of "$scope")"; name="${dir##*/}"
  if mkdir "$dir" 2>/dev/null; then
    printf 'session=%s\nsince=%s\nscope=%s\ntask=%s\n' "$SID" "$(date '+%s')" "$scope" "$task" > "$dir/owner"
    echo "giữ: $scope (bởi $SID)"
    return 0
  fi
  own="$(owner_of "$dir")"
  if [ "$own" = "$SID" ]; then
    echo "đã giữ: $scope (của chat này)"
    return 0
  fi
  local age; age="$(age_hours "$dir")"
  if [ "$age" != "?" ] && [ "$age" -ge "$STALE_HOURS" ]; then
    echo "khoá cũ ${age}h của $own, tiếp quản $scope"
    rm -rf "$dir"
    mkdir "$dir" 2>/dev/null || { echo "LỖI: không tạo lại được khoá $scope"; return 3; }
    printf 'session=%s\nsince=%s\nscope=%s\ntask=%s\n' "$SID" "$(date '+%s')" "$scope" "$task" > "$dir/owner"
    return 0
  fi
  echo "BỊ GIỮ: $scope đang thuộc $own (${age}h), việc: $(sed -n 's/^task=//p' "$dir/owner" 2>/dev/null)"
  return 1
}

cmd_release() {
  local scope="${1:-}" dir own
  if [ "$scope" = "--all" ]; then
    local n=0
    for dir in "$STATE"/*/; do
      [ -d "$dir" ] || continue
      [ "$(owner_of "$dir")" = "$SID" ] || continue
      rm -rf "$dir"; n=$((n + 1))
    done
    echo "đã trả $n khoá của $SID"
    return 0
  fi
  [ -n "$scope" ] || { echo "thiếu thư mục"; return 2; }
  dir="$STATE/$(slug_of "$scope")"
  [ -d "$dir" ] || { echo "chưa có khoá: $scope"; return 0; }
  own="$(owner_of "$dir")"
  [ "$own" = "$SID" ] || { echo "KHÔNG trả được: $scope thuộc $own"; return 1; }
  rm -rf "$dir"; echo "trả: $scope"
}

cmd_check() {
  local scope="${1:?thiếu thư mục}" dir own age
  dir="$STATE/$(slug_of "$scope")"
  [ -d "$dir" ] || { echo "trống: $scope"; return 0; }
  own="$(owner_of "$dir")"
  [ "$own" = "$SID" ] && { echo "của chat này: $scope"; return 0; }
  age="$(age_hours "$dir")"
  if [ "$age" != "?" ] && [ "$age" -ge "$STALE_HOURS" ]; then
    echo "khoá chết (${age}h): $scope của $own"; return 0
  fi
  echo "BỊ GIỮ: $scope bởi $own (${age}h)"; return 1
}

cmd_status() {
  local dir n=0
  printf '%-24s %-28s %6s  %s\n' SCOPE CHAT TUỔI VIỆC
  for dir in "$STATE"/*/; do
    [ -d "$dir" ] || continue
    n=$((n + 1))
    local sc own age task flag=""
    sc="$(sed -n 's/^scope=//p' "$dir/owner" 2>/dev/null)"
    own="$(owner_of "$dir")"
    age="$(age_hours "$dir")"
    task="$(sed -n 's/^task=//p' "$dir/owner" 2>/dev/null)"
    [ "$age" != "?" ] && [ "$age" -ge "$STALE_HOURS" ] && flag=" (chết)"
    printf '%-24s %-28s %5sh%s  %s\n' "${sc:-${dir##*/}}" "${own:0:26}" "$age" "$flag" "$task"
  done
  [ "$n" -eq 0 ] && echo "(không có scope nào bị giữ)"
  return 0
}

case "${1:-}" in
  claim)   shift; cmd_claim "$@" ;;
  release) shift; cmd_release "$@" ;;
  check)   shift; cmd_check "$@" ;;
  status)  cmd_status ;;
  *) echo "usage: scope-claim.sh claim <dir> [task] | release <dir> | release --all | check <dir> | status" ;;
esac
