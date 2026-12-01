#!/usr/bin/env bash
# kiem_video.sh: chạy cả bộ đo + chấm luật cho MỘT video (dùng làm qc= trong phiếu DSH).
# Dùng: bash kiem_video.sh <video.mp4> <scene_manifest.json | nhan_khai.tsv | -> <thư mục ra> <tag> [--luat CD1,CD4,...]
# Ghi <thư mục ra>/<tag>_{nhan_khai,cat,broll,nhan_hinh,cd}.tsv; in PASS/FAIL; exit 1 nếu có luật trượt,
# exit 3 nếu khoá render toàn máy đang bận, exit 2 nếu thiếu đầu vào.
set -euo pipefail
K="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$K/../../../.." && pwd)"
[ $# -ge 4 ] || { echo "dùng: kiem_video.sh <video> <manifest|-> <thư mục ra> <tag> [--luat ...]"; exit 2; }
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
    *.tsv) cp "$M" "$O/${T}_nhan_khai.tsv" ;;   # nhãn khai tự viết: t0<TAB>t1<TAB>nhan (aroll|broll|fs|trans)
    *) PY "$K/nhan.py" --manifest "$M" --ra "$O/${T}_nhan_khai.tsv" > /dev/null 2>&1 ;;
  esac
  khai=(--nhan "$O/${T}_nhan_khai.tsv")
fi
PY "$K/do_cat.py" --video "$V" --ra "$O/${T}_cat.tsv" > /dev/null
PY "$K/do_broll.py" --video "$V" --cat "$O/${T}_cat.tsv" ${khai[@]+"${khai[@]}"} \
   --ra "$O/${T}_broll.tsv" --ra-nhan "$O/${T}_nhan_hinh.tsv" > /dev/null
PY "$K/do_cat.py" --video "$V" --nhan "$O/${T}_nhan_hinh.tsv" --ra "$O/${T}_cat.tsv" > /dev/null
PY "$K/do_chuyen_dong.py" --video "$V" --nhan "$O/${T}_nhan_hinh.tsv" --dau --ra "$O/${T}_cd.tsv" > /dev/null
PY "$K/kiem_luat.py" --thu-muc "$O" --tag "$T" "$@"
