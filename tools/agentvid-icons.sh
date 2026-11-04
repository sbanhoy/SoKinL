#!/usr/bin/env bash
# agentvid-icons.sh — Iconify → asset icon nền trong suốt cho project video SoKinL AI / AgentVid
#
# Iconify (icon-sets.iconify.design) là kho tổng hợp 200k+ icon; MỖI ICON SET GIỮ LICENSE RIÊNG,
# nên script luôn ghi LICENSE-MANIFEST.txt (set + SPDX + tác giả + link) mỗi lần tải.
#
#   bash tools/agentvid-icons.sh search "study" --limit 8
#   bash tools/agentvid-icons.sh license simple-icons tabler logos
#   bash tools/agentvid-icons.sh get simple-icons:duolingo tabler:device-mobile \
#        --out option-compare-music-sources-9x16/assets/icons --color '#FFD166' --height 512 --png
#
# Cần: curl, jq. --png cần rsvg-convert (brew install librsvg) hoặc ImageMagick.
set -euo pipefail

API="${ICONIFY_API:-https://api.iconify.design}"
UA="AgentVid-icon-fetch/1.0 (+SoKinL AI workflow)"

die() { printf 'LỖI: %s\n' "$*" >&2; exit 1; }
need() { command -v "$1" >/dev/null 2>&1 || die "thiếu lệnh '$1'"; }

# Gọi API + retry (Iconify chặn tần suất bằng Cloudflare 1015 khi gọi dồn dập)
api_get() { # $1 = path + query → stdout JSON
  local url="$API$1" attempt body
  for attempt in 1 2 3; do
    body="$(curl -sS -m 25 -A "$UA" "$url" 2>/dev/null || true)"
    if printf '%s' "$body" | jq -e . >/dev/null 2>&1; then
      printf '%s' "$body"
      return 0
    fi
    sleep "$attempt"
  done
  return 1
}

usage() {
  cat <<'EOF'
agentvid-icons.sh — tải icon vector nền trong suốt từ Iconify vào project

  search  <từ khoá> [--limit N]
      Tìm icon, in ra dạng prefix:name (dán thẳng vào lệnh get).

  license <prefix> [prefix...]
      In tên set, license (SPDX), tác giả, link license — để ghi credit cho video.

  get <prefix:name> [<prefix:name> ...] [tuỳ chọn]
      Tải SVG (và PNG nếu --png) + cập nhật LICENSE-MANIFEST.txt trong thư mục đích.
        --out DIR      thư mục đích (mặc định: assets/icons)
        --color HEX    màu fill, nhớ quote: '#FFD166' (mặc định '#ffffff')
        --height N     chiều cao px (mặc định 512; video 1080p dùng 512–768 là đủ nét)
        --png          xuất thêm PNG nền trong suốt (cần rsvg-convert hoặc ImageMagick)

Ví dụ dùng thật trong kit "Which One" (So sánh ứng dụng học tập):
  bash tools/agentvid-icons.sh get simple-icons:duolingo simple-icons:khanacademy \
      --out option-compare-music-sources-9x16/assets/icons --color '#FFD166' --png
EOF
}

cmd_search() {
  need curl; need jq
  local q="" limit=16 body
  while [ $# -gt 0 ]; do
    case "$1" in
      --limit) limit="${2:?--limit cần số}"; shift 2 ;;
      -*) die "tham số lạ: $1" ;;
      *) q="$1"; shift ;;
    esac
  done
  [ -n "$q" ] || die "search cần từ khoá, ví dụ: search \"online learning\""
  body="$(api_get "/search?query=$(printf '%s' "$q" | jq -sRr @uri)&limit=$limit")" \
    || die "Iconify không trả JSON (mạng? đang bị chặn tần suất? thử lại sau 1 phút)"
  printf 'Tìm "%s" (limit %s):\n' "$q" "$limit"
  printf '%s' "$body" | jq -r '.icons[]?' | nl -w2 -s'. '
}

fetch_info() { # $1=prefix → "tên set | spdx | link license | tác giả"
  local p="$1" cache="${TMPDIR:-/tmp}/iconify-info-$1.json" body
  if [ -s "$cache" ] && jq -e '.info' "$cache" >/dev/null 2>&1; then
    jq -r '.info | [.name, .license.spdx, .license.url, .author.name] | map(. // "?") | join(" | ")' "$cache"
    return 0
  fi
  body="$(api_get "/collection?prefix=$p&info=true")" || { echo "? | ? | ? | ?"; return 0; }
  printf '%s' "$body" > "$cache"
  printf '%s' "$body" | jq -r '(.info // {}) | [.name, .license.spdx, .license.url, .author.name] | map(. // "?") | join(" | ")'
}

cmd_license() {
  need curl; need jq
  [ $# -gt 0 ] || die "license cần ít nhất 1 prefix, ví dụ: license tabler mdi"
  local p
  for p in "$@"; do
    printf '%-16s %s\n' "$p" "$(fetch_info "$p")"
  done
  printf '\nĐịnh dạng: prefix | tên set | license SPDX | link license | tác giả\n'
  printf 'Ghi credit ở mô tả video hoặc credit cuối clip khi dùng set không phải CC0.\n'
}

svg_to_png() { # $1=svg $2=png → 0 nếu OK
  if command -v rsvg-convert >/dev/null 2>&1; then
    rsvg-convert --keep-image-data -o "$2" "$1" >/dev/null 2>&1 && return 0
  fi
  if command -v magick >/dev/null 2>&1 && [ -n "${MAGICK_SVG_OK:-}" ]; then
    magick -background none "$1" "png32:$2" >/dev/null 2>&1 && return 0
  fi
  return 1
}

cmd_get() {
  need curl; need jq
  local out="assets/icons" color="#ffffff" height=512 png=0
  local names=()
  while [ $# -gt 0 ]; do
    case "$1" in
      --out) out="${2:?--out cần thư mục}"; shift 2 ;;
      --color) color="${2:?--color cần mã màu}"; shift 2 ;;
      --height) height="${2:?--height cần số}"; shift 2 ;;
      --png) png=1; shift ;;
      -*) die "tham số lạ: $1" ;;
      *) names+=("$1"); shift ;;
    esac
  done
  [ ${#names[@]} -gt 0 ] || die "get cần ít nhất 1 icon dạng prefix:name (tìm bằng lệnh search)"
  if [ "$png" = "1" ] && ! command -v rsvg-convert >/dev/null 2>&1; then
    printf 'CẢNH BÁO: chưa có rsvg-convert → PNG có thể lỗi. Cài: brew install librsvg\n' >&2
  fi

  mkdir -p "$out"
  local manifest="$out/LICENSE-MANIFEST.txt"
  if [ ! -f "$manifest" ]; then
    {
      printf '# License manifest — icon tải từ Iconify (icon-sets.iconify.design)\n'
      printf '# Tạo lúc: %s\n' "$(date '+%Y-%m-%d %H:%M')"
      printf '# file | icon | tên set (license SPDX) | tác giả | link license\n'
    } > "$manifest"
  fi

  local enc_color="${color//#/%23}"
  local ok=0 fail=0 item prefix icon file svg pngfile info setname spdx lurl author resp
  for item in "${names[@]}"; do
    case "$item" in
      *:*) ;;
      *) printf 'BỎ QUA "%s": phải dạng prefix:name (ví dụ tabler:device-mobile)\n' "$item" >&2; fail=$((fail+1)); continue ;;
    esac
    prefix="${item%%:*}"; icon="${item#*:}"
    file="$prefix-$icon"; svg="$out/$file.svg"
    resp="$(curl -sS -m 25 -A "$UA" -o "$svg" -w '%{http_code}' \
      "$API/$prefix/$icon.svg?height=$height&color=$enc_color" 2>/dev/null || true)"
    if [ "$resp" != "200" ] || ! head -c 200 "$svg" 2>/dev/null | grep -q '<svg'; then
      printf 'LỖI %s: HTTP %s (sai tên icon? chạy: search "%s")\n' "$item" "${resp:-?}" "$icon" >&2
      rm -f "$svg"; fail=$((fail+1)); continue
    fi
    info="$(fetch_info "$prefix")"
    setname="${info%% | *}"; info="${info#* | }"
    spdx="${info%% | *}"; info="${info#* | }"
    lurl="${info%% | *}"; author="${info#* | }"
    printf -- '- %s.svg | %s | %s (%s) | %s | %s\n' "$file" "$item" "$setname" "$spdx" "$author" "$lurl" >> "$manifest"
    ok=$((ok+1))
    printf 'OK  %-44s → %s' "$item" "$svg"
    if [ "$png" = "1" ]; then
      pngfile="$out/$file.png"
      if svg_to_png "$svg" "$pngfile"; then
        printf ' + %s' "$pngfile"
      else
        printf ' (PNG LỖI — giữ SVG; cài librsvg: brew install librsvg)'
        fail=$((fail+1))
      fi
    fi
    printf '\n'
  done
  printf '\nXong: %s icon OK, %s lỗi. Manifest license: %s\n' "$ok" "$fail" "$manifest"
  [ "$fail" -eq 0 ] || exit 1
}

main() {
  [ $# -gt 0 ] || { usage; exit 1; }
  local cmd="$1"; shift
  case "$cmd" in
    search) cmd_search "$@" ;;
    license) cmd_license "$@" ;;
    get) cmd_get "$@" ;;
    -h|--help|help) usage ;;
    *) die "lệnh lạ '$cmd' (dùng: search | license | get | --help)" ;;
  esac
}

main "$@"
