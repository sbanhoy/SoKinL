#!/bin/bash
# disk-clean.sh — CHỈ LIỆT KÊ ứng viên dọn ổ (dry-run). Không xoá gì.
#
# Dùng:
#   bash tools/disk-clean/disk-clean.sh [--root <dir>] [--report <file>] [--min-age-days N]
#
# Ứng viên: FILE thường (không symlink) có mtime cũ hơn N ngày, nằm dưới
# thư mục tên tmp | .cache | render-cache ở độ sâu bất kỳ dưới root.
# Vùng cấm bị loại cả cây và không bao giờ xuất hiện trong báo cáo/stdout.
# Mặc định root = gốc workspace, N = 7,
# report = .agents/runs/disk-clean-dryrun-2611/report.txt
# Thoát 0 khi dry-run xong; root không tồn tại -> 2; cờ --apply -> 2.
set -u

usage() {
  echo "usage: bash tools/disk-clean/disk-clean.sh [--root <dir>] [--report <file>] [--min-age-days N]"
  echo "  dry-run: chỉ liệt kê ứng viên, không xoá gì."
}

ROOT=""
REPORT=""
MIN_AGE=7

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
    --apply)
      echo "chưa hỗ trợ (R3)"
      exit 2 ;;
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

if [ -z "$REPORT" ]; then
  REPORT="$ROOT/.agents/runs/disk-clean-dryrun-2611/report.txt"
fi

REPORT_DIR="$(dirname "$REPORT")"
if [ ! -d "$REPORT_DIR" ]; then
  mkdir -p "$REPORT_DIR" || { echo "lỗi: không tạo được thư mục báo cáo: $REPORT_DIR" >&2; exit 2; }
fi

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

# ---- Thu thập thư mục ứng viên (prune vùng cấm; prune luôn sau khi nhận) ----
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
    printf 'CANDIDATE\t%s\t%s\n' "$size" "$rel" >> "$REPORT"
  done < <(find "$d" -type f -mtime +"$MIN_AGE" -print0 2>/dev/null)
done <<< "$DIRS"
shopt -u nocasematch

TOTAL="$(awk -F'\t' '$1=="CANDIDATE"{s+=$2} END{printf "%d", s+0}' "$REPORT" 2>/dev/null)"
COUNT="$(awk -F'\t' '$1=="CANDIDATE"{n++} END{printf "%d", n+0}' "$REPORT" 2>/dev/null)"
printf 'TOTAL_BYTES=%s\n' "${TOTAL:-0}" >> "$REPORT"
printf 'COUNT=%s\n' "${COUNT:-0}" >> "$REPORT"

cat "$REPORT"
exit 0
