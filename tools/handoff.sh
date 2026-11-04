#!/usr/bin/env bash
# handoff.sh — cầu bàn giao DSH (điều phối) ↔ agent GUI (Gemini app / Argon).
# Luật: .agents/HANDOFF-PROTOCOL.md · Làn: .agents/LANES.md
#
#   handoff.sh new <lane> <slug> "<mục tiêu>"
#   handoff.sh list [lane]
#   handoff.sh take <id>        # in + copy 1 dòng lệnh dán vào chat Gemini
#   handoff.sh result <id>      # tạo khung file kết quả cho agent
#   handoff.sh verify <id> [-- <lệnh verify>]
#   handoff.sh done <id> [--force]
#   handoff.sh status
set -uo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/.." && pwd -P)"
HD="$ROOT/.agents/handoff"
DONE="$HD/done"
VER="$HD/.verified"
TPL="$ROOT/.agents/templates/HANDOFF-template.md"
RES_TPL="$ROOT/.agents/templates/HANDOFF-result-template.md"
LEDGER="$ROOT/.agents/state/quota-ledger.csv"
mkdir -p "$HD" "$DONE" "$VER"

die() { printf 'handoff: %s\n' "$*" >&2; exit 1; }
tg_notify() { [ -x "$ROOT/tools/tg.sh" ] && tg_out="$(bash "$ROOT/tools/tg.sh" notify "$1" 2>&1)" || true; }
usage() { sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 1; }
[ $# -ge 1 ] || usage
CMD="$1"; shift

sanitize() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9._-]+/-/g; s/^-+|-+$//g'; }

find_ho() {
  local id="$1" p
  p="$(find "$HD" -maxdepth 1 -type f -name "HO-*${id}*.md" ! -name '*-result.md' | sort | head -1)"
  [ -n "$p" ] || die "không thấy handoff khớp '$id' (xem: handoff.sh list)"
  printf '%s\n' "$p"
}

lane_of() { grep -m1 -oE '^- \*\*Làn:\*\* `[^`]+`' "$1" | grep -oE '`[^`]+`' | tr -d '`'; }

scopes_of() { sed -n 's/.*\*\*Được ghi:\*\* `\([^`]*\)`.*/\1/p' "$1"; }

scope_match() { # $1 = path, còn lại = danh sách scope
  local p="$1" s base
  shift
  for s in "$@"; do
    base="${s%%/\*\*}"; base="${base%/}"
    case "$p" in "$base"|"$base"/*) return 0 ;; esac
  done
  return 1
}

is_verified() { [ -f "$VER/$1" ]; }

case "$CMD" in
new)
  [ $# -ge 2 ] || die 'cách dùng: handoff.sh new <lane> <slug> "<mục tiêu>"'
  lane="$(sanitize "$1")"; slug="$(sanitize "$2")"; shift 2
  goal="${*:-<chưa ghi mục tiêu>}"
  [ -f "$TPL" ] || die "thiếu template: $TPL"
  # baton: 1 làn chỉ 1 handoff mở (đóng bằng done mới mở handoff mới)
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    [ "$(lane_of "$f")" = "$lane" ] || continue
    die "làn '$lane' đang có handoff mở: $(basename "$f") — đóng nó trước (handoff.sh done)"
  done < <(find "$HD" -maxdepth 1 -type f -name 'HO-*.md' ! -name '*-result.md' | sort)
  id="$(date +%Y%m%d-%H%M)-$lane-$slug"
  file="$HD/HO-$id.md"
  [ -e "$file" ] || [ -e "$HD/HO-$id-result.md" ] && die "đã tồn tại handoff $id"
  hash="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo 'chưa có git')"
  content="$(cat "$TPL")"
  content="${content//<id>/$id}"
  content="${content//<lane>/$lane}"
  content="${content//<mục tiêu 1 dòng>/$goal}"
  content="${content//<hash>/$hash}"
  printf '%s\n' "$content" > "$file"
  printf 'ĐÃ TẠO  %s\n' "${file#$ROOT/}"
  printf 'Tiếp:   điền mục 3–5, rồi: bash tools/handoff.sh take %s\n' "$id"
  ;;
list|status)
  lane_filter="${1:-}"
  printf '%-58s %-10s %-9s %s\n' 'ID' 'LANE' 'TRẠNG THÁI' 'RESULT'
  found=0
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    id="$(basename "$f" .md)"; id="${id#HO-}"
    lane="$(lane_of "$f")"
    [ -n "$lane_filter" ] && [ "$lane" != "$lane_filter" ] && continue
    if is_verified "$id"; then st='verified'; elif [ -f "$HD/HO-$id-result.md" ]; then st='có result'; else st='MỞ'; fi
    [ -f "$HD/HO-$id-result.md" ] && r='có' || r='-'
    printf '%-58s %-10s %-9s %s\n' "$id" "$lane" "$st" "$r"
    found=1
  done < <(find "$HD" -maxdepth 1 -type f -name 'HO-*.md' ! -name '*-result.md' | sort)
  [ "$found" = 1 ] || echo '(chưa có handoff nào)'
  ;;
take)
  [ $# -ge 1 ] || die 'cách dùng: handoff.sh take <id> [inline|file]'
  f="$(find_ho "$1")"; id="$(basename "$f" .md)"; id="${id#HO-}"
  mode="${2:-auto}"
  st_file="$HD/HO-$id-result.md"
  is_verified "$id" && die "handoff $id đã verify — không đưa lại"
  [ -f "$st_file" ] && die "handoff $id đã có result — verify rồi đóng (handoff.sh verify $id)"
  prompt="Đọc file .agents/handoff/$(basename "$f"), làm đúng mục 3–5, rồi ghi kết quả vào .agents/handoff/$(basename "$st_file"). Chỉ ghi trong scope mục 2; thiếu môi trường thì ghi vào result, đừng tự cài."
  body="$(cat "$f")"
  [ "$mode" = auto ] && { if [ "${#body}" -le 3200 ]; then mode=inline; else mode=file; fi; }
  if [ "$mode" = inline ]; then
    printf 'CHẾ ĐỘ DÁN CHỮ (điện thoại / không gắn được thư mục)\n\n%s\n' "$body"
    if command -v pbcopy >/dev/null 2>&1; then printf '%s' "$body" | pbcopy && printf '\n(đã copy nội dung handoff vào clipboard)\n'; fi
    tg_notify "📤 Việc cho Gemini app — HO-$id (dán chữ, không cần gắn thư mục)

Dán nguyên khối dưới vào chat:

=== HANDOFF ===
$body
=== HẾT ===

App trả kết quả trong chat → anh forward lại Telegram, em ghi file + verify."
  else
    printf '%s\n' "$prompt"
    if command -v pbcopy >/dev/null 2>&1; then printf '%s' "$prompt" | pbcopy && printf '\n(đã copy vào clipboard)\n'; fi
    printf '\nHandoff: %s\n' "${f#$ROOT/}"
    tg_notify "📤 Việc cho Gemini app — HO-$id (cần gắn thư mục)

Mở task mới trong app → nút + gắn thư mục 'Content Creater' → dán:
$prompt

Xong: ghi .agents/handoff/HO-$id-result.md"
  fi
  ;;
result)
  [ $# -ge 1 ] || die 'cách dùng: handoff.sh result <id>'
  f="$(find_ho "$1")"; id="$(basename "$f" .md)"; id="${id#HO-}"
  out="$HD/HO-$id-result.md"
  [ -e "$out" ] && { printf 'đã có: %s\n' "${out#$ROOT/}"; exit 0; }
  [ -f "$RES_TPL" ] || die "thiếu template: $RES_TPL"
  sed "s/<id>/$id/g" "$RES_TPL" > "$out"
  printf 'ĐÃ TẠO  %s\n' "${out#$ROOT/}"
  ;;
verify)
  [ $# -ge 1 ] || die 'cách dùng: handoff.sh verify <id> [-- <lệnh verify>]'
  f="$(find_ho "$1")"; shift
  id="$(basename "$f" .md)"; id="${id#HO-}"
  scopes=()
  while IFS= read -r s; do [ -n "$s" ] && scopes+=("$s"); done < <(scopes_of "$f")
  # lệnh verify sau dấu --
  vcmd=''
  if [ $# -gt 0 ]; then
    [ "$1" = '--' ] && shift
    vcmd="$*"
  fi
  # file đã đổi ngoài scope (bỏ .agents/ vì đó là bus của DSH)
  outside=''
  while IFS= read -r p; do
    [ -n "$p" ] || continue
    case "$p" in .agents/*) continue ;; esac
    if [ "${#scopes[@]}" -eq 0 ]; then outside="$outside $p"; continue; fi
    scope_match "$p" "${scopes[@]}" || outside="$outside $p"
  done < <(git -C "$ROOT" status --porcelain 2>/dev/null | sed -E 's/^...//; s/^.* -> //' | tr -d '"')
  rc=0
  if [ -n "$vcmd" ]; then
    printf 'CHẠY   %s\n' "$vcmd"
    ( cd "$ROOT" && eval "$vcmd" )
    rc=$?
    printf 'EXIT   %s\n' "$rc"
  fi
  if [ -n "$outside" ]; then
    printf 'CẢNH BÁO thay đổi ngoài scope:%s\n' "$outside"
  else
    printf 'SCOPE  ok (không có file ngoài scope)\n'
  fi
  [ -f "$HD/HO-$id-result.md" ] || printf 'NOTE   chưa có HO-%s-result.md\n' "$id"
  result="$( [ "$rc" = 0 ] && [ -z "$outside" ] && echo PASS || echo FAIL )"
  {
    printf 'id=%s\ntime=%s\nresult=%s\nverify_exit=%s\nverify_cmd=%s\noutside=%s\n' \
      "$id" "$(date '+%Y-%m-%d %H:%M:%S %z')" "$result" "$rc" "${vcmd:-none}" "${outside:-none}"
  } > "$VER/$id"
  # ledger: 1 dòng/lần verify (để đếm 1-shot vs fail)
  if [ -s "$LEDGER" ] || [ -d "$(dirname "$LEDGER")" ]; then
    [ -s "$LEDGER" ] || printf 'date,lane,task,result,notes\n' > "$LEDGER"
    printf '%s,%s,%s,%s,%s\n' "$(date +%Y-%m-%d)" "$(lane_of "$f")" "$id" "$result" "${vcmd:-none}" >> "$LEDGER"
  fi
  printf 'KẾT LUẬN  %s (stamp: .agents/handoff/.verified/%s)\n' "$result" "$id"
  if [ "$result" = PASS ]; then
    tg_notify "✅ Verify HO-$id: PASS${vcmd:+ · ${vcmd:0:120}}"
  else
    tg_notify "❌ Verify HO-$id: FAIL${vcmd:+ · ${vcmd:0:120}}${outside:+ · ngoài scope:$outside}"
  fi
  [ "$result" = PASS ] || exit 1
  ;;
done)
  [ $# -ge 1 ] || die 'cách dùng: handoff.sh done <id> [--force]'
  f="$(find_ho "$1")"; shift
  id="$(basename "$f" .md)"; id="${id#HO-}"
  force=0; [ "${1:-}" = '--force' ] && force=1
  stamp="$VER/$id"
  if [ "$force" = 0 ]; then
    is_verified "$id" || die "chưa verify — chạy 'handoff.sh verify $id' trước (hoặc --force nếu huỷ)"
    grep -q '^result=PASS$' "$stamp" || die "verify đang FAIL — sửa/hoàn nguyên rồi verify lại (hoặc --force nếu huỷ)"
  fi
  mv "$f" "$DONE/" 2>/dev/null || true
  [ -f "$HD/HO-$id-result.md" ] && mv "$HD/HO-$id-result.md" "$DONE/" 2>/dev/null || true
  [ -f "$VER/$id" ] && mv "$VER/$id" "$DONE/HO-$id.verified" 2>/dev/null || true
  printf 'ĐÓNG  %s → .agents/handoff/done/\n' "$id"
  ;;
*)
  usage
  ;;
esac
