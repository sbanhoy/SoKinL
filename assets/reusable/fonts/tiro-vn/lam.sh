#!/usr/bin/env bash
# TiroVN-Italic = Tiro Bangla Italic (OFL, google/fonts ofl/tirobangla), cắt phần Latin rồi thêm dấu Việt. Dùng cho «Buyers» 097.
# Chạy: P=<venv có fontTools, pathops>/bin/python bash lam.sh <TiroBangla-Italic.ttf>
set -euo pipefail
cd "$(dirname "$0")"; P="${P:-python3}"; T="$(mktemp -d)"
"$P" -m fontTools.subset "$1" --unicodes="U+0020-024F,U+0300-036F,U+1E00-1EFF,U+2010-2026,U+20AB,U+00D7" --layout-features='*' --glyph-names --no-hinting --name-IDs='*' --output-file="$T/la-tinh.ttf"
"$P" ../dynapuff-castoro-vn/viet_hoa_net.py "$T/la-tinh.ttf" TiroVN-Italic.ttf castoro "TiroVN"
