#!/usr/bin/env bash
# Test hàm thuần của gen-anh.sh. Không gọi mạng.
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE/.."          # tools/anh-fosta
source ./gen-anh.sh
fail=0
check() { # $1 tên, $2 nhận được, $3 mong đợi
  if [ "$2" = "$3" ]; then return 0; fi
  echo "FAIL $1: mong '$3' nhận '$2'"; fail=1
}

check "base mac dinh"        "${FOSTA_BASE:-}" "https://codex.fosta.app/v1"
check "model co dinh"        "$MODEL" "gpt-image-2"

check "map_size square"     "$(map_size square)"     "1024x1024"
check "map_size portrait"   "$(map_size portrait)"   "1024x1536"
check "map_size landscape"  "$(map_size landscape)"  "1536x1024"
check "map_size raw"        "$(map_size 1024x1536)"  "1024x1536"
map_size 999x999 >/dev/null 2>&1; check "map_size rac" "$?" "1"

check "slugify viet"        "$(slugify "Cô gái Hà Nội, áo dài trắng!")" "co-gai-ha-noi-ao-dai-trang"
check "slugify rong"        "$(slugify "   ")"       "anh"
check "slugify dai 40+1nl"  "$(printf 'a%.0s' $(seq 1 80) | slugify | wc -c | tr -d ' ')" "41"

check "reset co"            "$(parse_reset_seconds '{"error":{"message":"... (reset after 12s)"}}')" "12"
check "reset khong"         "$(parse_reset_seconds '{"error":{"message":"overloaded"}}')" "30"

d="$(mktemp -d)"
check "unique lan 1"        "$(unique_dir "$d" "meo")" "$d/meo"
mkdir -p "$d/meo"
check "unique lan 2"        "$(unique_dir "$d" "meo")" "$d/meo-2"
mkdir -p "$d/meo-2"
check "unique lan 3"        "$(unique_dir "$d" "meo")" "$d/meo-3"
rm -rf "$d"

FOSTA_KEY="" FOSTA_ENV_FILE=/nonexistent-baocao load_key >/dev/null 2>&1
check "thieu key -> 2"      "$?" "2"

./gen-anh.sh -p "" >/dev/null 2>&1;        check "prompt rong -> 1"  "$?" "1"
./gen-anh.sh -p "x" -q ultra >/dev/null 2>&1; check "quality sai -> 1" "$?" "1"
./gen-anh.sh -p "x" -s 999x999 >/dev/null 2>&1; check "size sai -> 1"  "$?" "1"

if [ "$fail" = 0 ]; then echo "PASS unit"; else echo "FAILED unit"; exit 1; fi
