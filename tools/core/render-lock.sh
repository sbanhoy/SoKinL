#!/bin/bash
# render-lock.sh — xem (status) / dọn (reap) khoá render mồ côi (P14).
# Khoá mới: tệp *.lock, dòng đầu "<pid> <epoch> <ai> <việc>" (render-ab.sh).
# Khoá cũ: thư mục/tệp rỗng không pid → chỉ dựa mtime (quá 8h = mồ côi).
# Không xoá gì: mục mồ côi chuyển sang <archiveRoot>/<YYYYMMDD-HHMMSS>/.
set -u
HERE=$(cd "$(dirname "$0")" && pwd) || exit 2
WS=$(cd "$HERE/../.." && pwd) || exit 2
DEF_DIR="$WS/agentvid-kits-2026-10/.claims/render"
DEF_ARCHIVE="$WS/_archive/claims-render"
MAX_AGE=28800

usage() {
  echo "Cách dùng:"
  echo "  bash tools/core/render-lock.sh status [--dir <claimsRenderDir>]"
  echo "  bash tools/core/render-lock.sh reap   [--dir <claimsRenderDir>] [--archive <archiveRoot>]"
  echo "Mặc định --dir=$DEF_DIR"
  echo "Mặc định --archive=$DEF_ARCHIVE"
}
die_usage() { usage >&2; exit 2; }
die_dir() { echo "LỖI: không có thư mục khoá: $DIR" >&2; exit 2; }

mtime_of() { stat -f %m "$1" 2>/dev/null || stat -c %Y "$1" 2>/dev/null || echo 0; }

pid_of() {  # in pid nếu dòng đầu bắt đầu bằng số
  [ -f "$1" ] || return 1
  first=$(sed -n '1p' "$1" 2>/dev/null)
  pid=${first%% *}
  case "$pid" in ''|*[!0-9]*) return 1 ;; esac
  printf '%s\n' "$pid"
}

classify() {  # in "<live|orphan>|<lý do>"
  if pid=$(pid_of "$1"); then
    if kill -0 "$pid" 2>/dev/null; then echo "live|pid $pid còn sống"
    else echo "orphan|pid $pid đã chết"; fi
    return 0
  fi
  now=$(date +%s); mt=$(mtime_of "$1"); age=$(( (now - mt) / 3600 ))
  [ $age -lt 0 ] && age=0
  if [ $(( now - mt )) -gt $MAX_AGE ]; then echo "orphan|không pid, cũ ${age}h"
  else echo "live|không pid, mới ${age}h"; fi
}

cmd_status() {
  [ -d "$DIR" ] || die_dir
  n=0
  for p in "$DIR"/*; do
    [ -e "$p" ] || continue
    n=$((n + 1))
    res=$(classify "$p")
    printf '%s  %s  %s\n' "$(basename "$p")" "${res%%|*}" "${res#*|}"
  done
  [ $n -eq 0 ] && echo "(thư mục khoá rỗng: $DIR)"
  return 0
}

cmd_reap() {
  [ -d "$DIR" ] || die_dir
  dest="$ARCHIVE/$(date +%Y%m%d-%H%M%S)"; moved=0
  for p in "$DIR"/*; do
    [ -e "$p" ] || continue
    res=$(classify "$p")
    [ "${res%%|*}" = orphan ] || continue
    name=$(basename "$p")
    if [ $moved -eq 0 ]; then mkdir -p "$dest" || exit 2; fi
    if [ -d "$p" ] || pid_of "$p" >/dev/null; then
      mv "$p" "$dest/$name" || exit 2
    else
      # Khoá cũ dạng tệp rỗng: lưu thành thư mục cùng tên, giữ tệp gốc là "goc".
      mkdir -p "$dest/$name" || exit 2
      mv "$p" "$dest/$name/goc" || exit 2
      printf 'Khoá kiểu cũ không pid, lưu trữ bởi tools/core/render-lock.sh lúc %s.\nBản gốc: tệp "goc".\n' \
        "$(date '+%Y-%m-%d %H:%M:%S')" > "$dest/$name/GHI-CHU.txt" || exit 2
    fi
    moved=$((moved + 1))
  done
  if [ $moved -eq 0 ]; then echo "Không có khoá mồ côi; không chuyển gì."
  else echo "Đã chuyển $moved khoá mồ côi sang $dest"; fi
  return 0
}

CMD=${1:-}; [ $# -gt 0 ] && shift
DIR=$DEF_DIR; ARCHIVE=$DEF_ARCHIVE
while [ $# -gt 0 ]; do
  case "$1" in
    --dir)     [ $# -ge 2 ] || die_usage; DIR=$2; shift 2 ;;
    --archive) [ $# -ge 2 ] || die_usage; ARCHIVE=$2; shift 2 ;;
    *) die_usage ;;
  esac
done
case "$CMD" in
  status) cmd_status ;;
  reap)   cmd_reap ;;
  *)      die_usage ;;
esac
