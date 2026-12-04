#!/usr/bin/env bash
# kiem_video_moi.sh: BẢN SAO của scripts/kiem_video.sh nhưng gọi bộ dò mặt MỚI (scripts-moi/).
# Chỉ khác đúng hai dòng gọi nhan.py + do_broll.py; do_cat.py, do_chuyen_dong.py, kiem_luat.py vẫn
# dùng nguyên bản trong scripts/ (task chỉ cho chép 2 file). Ra ngoài b0d/ là 0.
# Dùng: bash kiem_video_moi.sh <video> <manifest|nhan.tsv|-> <thư mục ra> <tag> [--luat ...]
set -euo pipefail
K="$(cd "$(dirname "$0")/../../scripts" && pwd)"
M2="$(cd "$(dirname "$0")/scripts-moi" && pwd)"
WS="$(cd "$K/../../../.." && pwd)"
[ $# -ge 4 ] || { echo "dùng: kiem_video_moi.sh <video> <manifest|-> <thư mục ra> <tag> [--luat ...]"; exit 2; }
V="$1"; M="$2"; O="$3"; T="$4"; shift 4
[ -s "$V" ] || { echo "thiếu video: $V"; exit 2; }
source ~/mth-env/env.sh
if ! bash "$WS/tools/core/render-lock.sh" status | grep -q "rỗng"; then echo "khoá render đang bận"; exit 3; fi
mkdir -p "$O"
PY() { "$MTH_PY" -I "$@"; }
khai=()
if [ "$M" != "-" ]; then
  [ -s "$M" ] || { echo "thiếu nhãn khai: $M"; exit 2; }
  case "$M" in
    *.tsv) [ "$M" -ef "$O/${T}_nhan_khai.tsv" ] || cp "$M" "$O/${T}_nhan_khai.tsv" ;;
    *) PY "$M2/nhan.py" --manifest "$M" --ra "$O/${T}_nhan_khai.tsv" > /dev/null 2>&1 ;;
  esac
  khai=(--nhan "$O/${T}_nhan_khai.tsv")
fi
PY "$K/do_cat.py" --video "$V" --ra "$O/${T}_cat.tsv" > /dev/null
PY "$M2/do_broll.py" --video "$V" --cat "$O/${T}_cat.tsv" ${khai[@]+"${khai[@]}"} \
   --ra "$O/${T}_broll.tsv" --ra-nhan "$O/${T}_nhan_hinh.tsv" > /dev/null
PY "$K/do_cat.py" --video "$V" --nhan "$O/${T}_nhan_hinh.tsv" --ra "$O/${T}_cat.tsv" > /dev/null
PY "$K/do_chuyen_dong.py" --video "$V" --nhan "$O/${T}_nhan_hinh.tsv" --dau --ra "$O/${T}_cd.tsv" > /dev/null
PY "$K/kiem_luat.py" --thu-muc "$O" --tag "$T" "$@"
