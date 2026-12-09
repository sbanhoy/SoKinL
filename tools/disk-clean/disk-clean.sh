#!/bin/bash
# disk-clean.sh — quét ứng viên dọn ổ. Mặc định dry-run; --apply chỉ chạy sau cổng 3 lần sạch.
#
# Dùng:
#   bash tools/disk-clean/disk-clean.sh [--root <dir>] [--report <file>] \
#        [--min-age-days N] [--allowlist <file>] [--apply]
#
# Ứng viên: FILE thường (không symlink) có mtime cũ hơn N ngày, nằm dưới
# thư mục tên tmp | .cache | render-cache ở độ sâu bất kỳ dưới root, và khớp allowlist.
# Vùng cấm bị loại cả cây và không bao giờ xuất hiện trong báo cáo/stdout.
#
# Mặc định: root = gốc workspace, N = 7, allowlist = <script dir>/allowlist.txt,
# report = <root>/.agents/state/disk-clean/report.txt.
# Cùng thư mục với report có history.tsv (lịch sử dry/apply) và deleted.tsv (sổ xoá).
#
# --apply chỉ chạy khi: 3 lần dry-run liên tiếp cùng khoá đều sạch, lần mới nhất <= 24 giờ,
# không có tiến trình render, lần quét mới vẫn sạch và tổng <= 5 GiB.
# Việc xoá nằm trong apply.mjs; helper tự kiểm lại từng file trước khi xoá.
#
# Mã thoát: 0 xong · 2 tham số/root sai hoặc apply bị từ chối · 3 đang bận render.
set -u

usage() {
  echo "usage: bash tools/disk-clean/disk-clean.sh [--root <dir>] [--report <file>] [--min-age-days N] [--allowlist <file>] [--apply]"
  echo "  mặc định dry-run: chỉ liệt kê ứng viên, không xoá gì."
  echo "  --allowlist <file>: file mẫu glob thay cho tools/disk-clean/allowlist.txt."
  echo "  --apply: chỉ chạy khi đủ cổng 3 lần dry-run sạch liên tiếp (lần mới nhất <= 24 giờ)."
}

ROOT=""
REPORT=""
MIN_AGE=7
ALLOWLIST_FILE=""
DO_APPLY=0

while [ $# -gt 0 ]; do
  case "$1" in
    --root)
      [ $# -ge 2 ] || { echo "lỗi: --root cần giá trị" >&2; exit 2; }
      ROOT="$2"; shift 2 ;;
    --report)
      [ $# -ge 2 ] || { echo "lỗi: --report cần giá trị" >&2; exit 2; }
      REPORT="$2"; shift 2 ;;
    --min-age-days)
      [ $# -ge 2 ] || { echo "lỗi: --min-age-days cần giá trị" >&2; exit 2; }
      MIN_AGE="$2"; shift 2 ;;
    --allowlist)
      [ $# -ge 2 ] || { echo "lỗi: --allowlist cần giá trị" >&2; exit 2; }
      ALLOWLIST_FILE="$2"; shift 2 ;;
    --apply)
      DO_APPLY=1; shift ;;
    -h|--help)
      usage; exit 0 ;;
    *)
      echo "lỗi: tham số không hợp lệ: $1" >&2
      usage >&2
      exit 2 ;;
  esac
done

case "$MIN_AGE" in
  ''|*[!0-9]*) echo "lỗi: --min-age-days phải là số nguyên >= 0" >&2; exit 2 ;;
esac

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -z "$ROOT" ]; then
  ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
fi

if [ ! -d "$ROOT" ]; then
  echo "lỗi: root không tồn tại hoặc không phải thư mục: $ROOT" >&2
  exit 2
fi
ROOT="$(cd "$ROOT" && pwd)"

if [ -z "$ALLOWLIST_FILE" ]; then
  ALLOWLIST_FILE="$SCRIPT_DIR/allowlist.txt"
fi
if [ ! -f "$ALLOWLIST_FILE" ]; then
  echo "lỗi: không thấy file allowlist: $ALLOWLIST_FILE" >&2
  exit 2
fi
ALLOWLIST_SHA="$(shasum -a 256 "$ALLOWLIST_FILE" 2>/dev/null | cut -c1-64)"
case "$ALLOWLIST_SHA" in
  ''|*[!0-9a-f]*) echo "lỗi: không tính được sha256 của allowlist: $ALLOWLIST_FILE" >&2; exit 2 ;;
esac

if [ -z "$REPORT" ]; then
  REPORT="$ROOT/.agents/state/disk-clean/report.txt"
fi

STATE_DIR="$(dirname "$REPORT")"
if [ ! -d "$STATE_DIR" ]; then
  mkdir -p "$STATE_DIR" || { echo "lỗi: không tạo được thư mục trạng thái: $STATE_DIR" >&2; exit 2; }
fi
HIST="$STATE_DIR/history.tsv"
LEDGER="$STATE_DIR/deleted.tsv"
if [ ! -f "$HIST" ]; then
  : > "$HIST" || { echo "lỗi: không ghi được $HIST" >&2; exit 2; }
fi

# ---- Allowlist: mẫu glob bash, so với "/<đường-tương-đối>" ----
ALLOW_PATS=()
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    ''|'#'*) continue ;;
  esac
  ALLOW_PATS[${#ALLOW_PATS[@]}]="$line"
done < "$ALLOWLIST_FILE"

matches_allowlist() {
  local hay="/$1" i=0 n=${#ALLOW_PATS[@]} pat=""
  while [ "$i" -lt "$n" ]; do
    pat="${ALLOW_PATS[$i]}"
    case "$hay" in $pat) return 0 ;; esac
    i=$((i+1))
  done
  return 1
}

# ---- Danh sách cấm: bỏ cả cây, không in ra bất cứ đâu ----
is_forbidden_rel() {
  case "$1" in
    skills/minimal-talking-head/*|sokinl-ai/*|.git/*|.agents/state/*) return 0 ;;
  esac
  case "/$1/" in
    */history/*|*/rm-bridge/*|*/rm-snapshot/*|*/data/company/*|*/labs/vay-*/*|*/work/*/input/*) return 0 ;;
  esac
  return 1
}

# ---- Root bị cấm với --apply ----
is_forbidden_root() {
  local home_real=""
  case "$1" in
    /|/System|/System/*|/Library|/Library/*|/Applications|/Applications/*|/Volumes|/Volumes/*|/private/var/vm|/private/var/vm/*) return 0 ;;
  esac
  if [ -n "${HOME:-}" ]; then
    home_real="$(cd "$HOME" 2>/dev/null && pwd)"
  fi
  if [ -n "$home_real" ]; then
    [ "$1" = "$home_real" ] && return 0
    [ "$1" = "$home_real/Library" ] && return 0
    case "$1/" in "$home_real"/Library/*) return 0 ;; esac
  fi
  return 1
}

TOTAL=0
COUNT=0
OUTSIDE_COUNT=0
OUTSIDE_BYTES=0
PREV="-"
CLEAN=0

# ---- Quét: ghi đè report, tính TOTAL/COUNT/OUTSIDE_*/PREV/CLEAN ----
run_scan() {
  local DIRS="" d f rel base size thr delta

  DIRS=""
  while IFS= read -r -d '' d; do
    DIRS="$DIRS$d"$'\n'
  done < <(find "$ROOT" \
    \( -type d \( \
         -path "$ROOT/skills/minimal-talking-head" -o \
         -path "$ROOT/sokinl-ai" -o \
         -path "$ROOT/.agents/state" -o \
         -name .git -o \
         -name history -o \
         -path "$ROOT/rm-bridge" -o \
         -path "$ROOT/rm-snapshot" -o \
         -path "$ROOT/data/company" -o \
         -path "$ROOT/labs/vay-*" -o \
         -path "$ROOT/work/*/input" \
       \) -prune \) -o \
    \( -type d \( -name tmp -o -name .cache -o -name render-cache \) -prune -print0 \))

  : > "$REPORT" || { echo "lỗi: không ghi được báo cáo: $REPORT" >&2; exit 2; }

  shopt -s nocasematch
  while IFS= read -r d; do
    [ -n "$d" ] || continue
    while IFS= read -r -d '' f; do
      [ "$f" = "$REPORT" ] && continue
      rel="${f#"$ROOT"/}"
      is_forbidden_rel "$rel" && continue
      base="${rel##*/}"
      case "$base" in
        *master*) continue ;;
      esac
      size="$(stat -f '%z' "$f" 2>/dev/null)" || continue
      case "$size" in ''|*[!0-9]*) continue ;; esac
      if matches_allowlist "$rel"; then
        printf 'CANDIDATE\t%s\t%s\n' "$size" "$rel" >> "$REPORT"
      else
        printf 'OUTSIDE\t%s\t%s\n' "$size" "$rel" >> "$REPORT"
      fi
    done < <(find "$d" -type f -mtime +"$MIN_AGE" -print0 2>/dev/null)
  done <<< "$DIRS"
  shopt -u nocasematch

  TOTAL="$(awk -F'\t' '$1=="CANDIDATE"{s+=$2} END{printf "%d", s+0}' "$REPORT" 2>/dev/null)"
  COUNT="$(awk -F'\t' '$1=="CANDIDATE"{n++} END{printf "%d", n+0}' "$REPORT" 2>/dev/null)"
  OUTSIDE_COUNT="$(awk -F'\t' '$1=="OUTSIDE"{n++} END{printf "%d", n+0}' "$REPORT" 2>/dev/null)"
  OUTSIDE_BYTES="$(awk -F'\t' '$1=="OUTSIDE"{s+=$2} END{printf "%d", s+0}' "$REPORT" 2>/dev/null)"
  case "$TOTAL" in ''|*[!0-9]*) TOTAL=0 ;; esac
  case "$COUNT" in ''|*[!0-9]*) COUNT=0 ;; esac
  case "$OUTSIDE_COUNT" in ''|*[!0-9]*) OUTSIDE_COUNT=0 ;; esac
  case "$OUTSIDE_BYTES" in ''|*[!0-9]*) OUTSIDE_BYTES=0 ;; esac

  PREV="$(awk -F'\t' -v r="$ROOT" -v m="$MIN_AGE" -v a="$ALLOWLIST_SHA" \
    'NF==9 && $2=="dry" && $3==r && $4==m && $5==a {p=$7} END{if (p=="") print "-"; else print p}' "$HIST" 2>/dev/null)"
  case "$PREV" in ''|*[!0-9]*) PREV="-" ;; esac

  CLEAN=0
  if [ "$OUTSIDE_COUNT" -eq 0 ]; then
    if [ "$PREV" = "-" ]; then
      CLEAN=1
    else
      thr=$((PREV / 5))
      if [ "$thr" -lt 104857600 ]; then thr=104857600; fi
      delta=$((TOTAL - PREV))
      if [ "$delta" -le "$thr" ]; then CLEAN=1; fi
    fi
  fi

  printf 'TOTAL_BYTES=%s\n' "$TOTAL" >> "$REPORT"
  printf 'COUNT=%s\n' "$COUNT" >> "$REPORT"
  printf 'OUTSIDE_COUNT=%s\n' "$OUTSIDE_COUNT" >> "$REPORT"
  printf 'OUTSIDE_BYTES=%s\n' "$OUTSIDE_BYTES" >> "$REPORT"
  printf 'PREV_TOTAL_BYTES=%s\n' "$PREV" >> "$REPORT"
  printf 'CLEAN=%s\n' "$CLEAN" >> "$REPORT"
}

append_history() {
  printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' \
    "$(date +%s)" "$1" "$ROOT" "$MIN_AGE" "$ALLOWLIST_SHA" "$COUNT" "$TOTAL" "$OUTSIDE_COUNT" "$CLEAN" >> "$HIST"
}

if [ "$DO_APPLY" -eq 0 ]; then
  run_scan
  append_history dry
  cat "$REPORT"
  exit 0
fi

# ---- --apply: từ chối theo đúng thứ tự root → cổng 3 lần sạch → đang render → quét mới ----
if is_forbidden_root "$ROOT"; then
  echo "REFUSED: root thuộc vùng cấm (/, hệ thống, HOME hoặc Library trong HOME): $ROOT"
  exit 2
fi

NOW="$(date +%s)"
GATE="$(awk -F'\t' -v r="$ROOT" -v m="$MIN_AGE" -v a="$ALLOWLIST_SHA" -v now="$NOW" '
  NF==9 && $2=="dry" && $3==r && $4==m && $5==a { n++; ep[n]=$1; cl[n]=$9 }
  END {
    if (n < 3) { printf "REFUSED: cần 3 lần dry sạch liên tiếp cùng khoá, lịch sử mới có %d\n", n; exit }
    if (cl[n] != "1" || cl[n-1] != "1" || cl[n-2] != "1") { print "REFUSED: 3 lần dry gần nhất chưa sạch"; exit }
    age = now - ep[n]
    if (age < 0) age = 0
    if (age > 86400) { printf "REFUSED: lần dry sạch mới nhất cách đây %d giây (> 86400)\n", age; exit }
    print "OK"
  }' "$HIST" 2>/dev/null)"
  if [ -z "$GATE" ]; then
    GATE="REFUSED: không đọc được lịch sử dry-run ($HIST)"
  fi
case "$GATE" in
  OK) : ;;
  *) printf '%s\n' "$GATE"; exit 2 ;;
esac

BUSY_PATTERN="${DISK_CLEAN_BUSY_PATTERN:-ffmpeg|remotion|hyperframes|chrome-headless}"
BUSY_PIDS="$(pgrep -f "$BUSY_PATTERN" 2>/dev/null || true)"
if [ -n "$BUSY_PIDS" ]; then
  printf 'BUSY: %s\n' "$(printf '%s' "$BUSY_PIDS" | tr '\n' ' ')"
  exit 3
fi

run_scan

if [ "$OUTSIDE_COUNT" -ne 0 ]; then
  printf 'REFUSED: còn %s file ngoài allowlist (%s byte)\n' "$OUTSIDE_COUNT" "$OUTSIDE_BYTES"
  exit 2
fi
if [ "$CLEAN" -ne 1 ]; then
  printf 'REFUSED: tổng tăng quá ngưỡng so với lần dry gần nhất (total=%s prev=%s)\n' "$TOTAL" "$PREV"
  exit 2
fi
if [ "$TOTAL" -gt 5368709120 ]; then
  printf 'REFUSED: tổng %s byte vượt trần 5368709120 byte (5 GiB)\n' "$TOTAL"
  exit 2
fi

node "$SCRIPT_DIR/apply.mjs" --root "$ROOT" --report "$REPORT" --ledger "$LEDGER" \
  --min-age-days "$MIN_AGE" --allowlist "$ALLOWLIST_FILE"
RC=$?
if [ "$RC" -ne 0 ]; then
  echo "lỗi: helper apply.mjs trả mã $RC; không ghi lịch sử apply" >&2
  exit 1
fi

append_history apply
cat "$REPORT"
exit 0
