#!/bin/bash
# Nhận nguyên địa chỉ trang lỗi localhost:8901 sau khi cấp quyền Drive, tách code rồi đổi lấy token.
#   bash tools/secrets/gdrive-code.sh     # dán URL, Enter. Không in code ra màn hình.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
read -r -s -p "Dán nguyên địa chỉ trang lỗi (http://localhost:8901/?code=...) rồi Enter: " U; echo
U="$(printf '%s' "$U" | tr -d '[:space:]')"
CODE="$(printf '%s' "$U" | sed -nE 's/.*[?&]code=([^&]+).*/\1/p')"
[ -n "$CODE" ] || { echo "Không thấy code= trong địa chỉ — dừng."; exit 1; }
CODE="$(python3 -c 'import sys,urllib.parse;print(urllib.parse.unquote(sys.argv[1]))' "$CODE")"
node tools/gdrive/auth.mjs --code "$CODE"
