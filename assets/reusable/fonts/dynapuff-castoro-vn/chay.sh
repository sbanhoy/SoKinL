#!/bin/bash
# Dựng lại: chay.sh <DynaPuff[wdth,wght].ttf> <Castoro-Italic.ttf>  (github.com/google/fonts, ofl/dynapuff và ofl/castoro)
set -euo pipefail
cd "$(dirname "$0")"
export UV_CACHE_DIR="${UV_CACHE_DIR:-/tmp/uvc}"
PY=(uvx --with shapely --with skia-pathops --from fonttools python)
"${PY[@]}" viet_hoa_net.py "$1" DynaPuffVN-Medium.ttf dyna "DynaPuffVN" wght=500,wdth=100
"${PY[@]}" viet_hoa_net.py "$2" CastoroVN-Italic.ttf castoro "CastoroVN"
if [ $# -ge 3 ]; then "${PY[@]}" inter_xien.py "$3" InterXienVN-750.ttf; fi  # $3 = Inter[opsz,wght].ttf
