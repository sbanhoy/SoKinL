#!/bin/bash
# Dựng lại cả họ Poppins VN từ bản gốc: chay.sh <thư mục Poppins gốc>
set -euo pipefail
cd "$(dirname "$0")"
GOC="$1"
export UV_CACHE_DIR="${UV_CACHE_DIR:-/tmp/uvc}"
PY=(uvx --with shapely --with skia-pathops --with pillow --with uharfbuzz --from fonttools python)
for f in "$GOC"/Poppins-*.ttf; do
  n="$(basename "$f")"
  "${PY[@]}" viet_hoa_poppins.py "$f" "PoppinsVN-${n#Poppins-}"
done
"${PY[@]}" kiem_am.py "$GOC"
"${PY[@]}" kiem.py . "$GOC"
