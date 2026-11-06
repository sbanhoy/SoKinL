#!/usr/bin/env bash
# Sinh GIF động cho thẻ kit ở studio từ chính video mẫu của kit.
# Spec: sokinl-ai/docs/specs/2026-11-02-kit-gif-preview-design.md
# Danh sách nguồn: tools/kit-gifs/sources.tsv (id · file · giây bắt đầu · cap KB)
# Dùng: bash tools/kit-gifs/build.sh [id ...]   (không tham số = tất cả)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUTDIR="$ROOT/sokinl-ai/web/thumbs"
SRC="$ROOT/tools/kit-gifs/sources.tsv"
DUR=4

# thang chất lượng cho khung dọc: width fps colors bayer_scale
LADDER_V=("400 12 128 3" "400 10 96 4" "360 10 96 4" "320 8 64 4" "300 6 48 4" "280 5 40 4" "240 5 32 4" "200 4 32 4")
# khung ngang rộng hơn nên hạ width để giữ dung lượng
LADDER_H=("640 12 128 3" "560 10 96 4" "480 10 96 4" "440 8 64 4" "400 6 48 4" "360 5 32 4" "320 4 32 4")
# vuông
LADDER_S=("480 12 128 3" "440 10 96 4" "400 10 96 4" "360 8 64 4" "320 6 48 4")

only=("$@")
want() { [ ${#only[@]} -eq 0 ] && return 0; for x in "${only[@]}"; do [ "$x" = "$1" ] && return 0; done; return 1; }

mkdir -p "$OUTDIR"
fail=0

while IFS=$'\t' read -r id src start cap; do
  [ -z "${id:-}" ] && continue
  case "$id" in \#*) continue ;; esac
  want "$id" || continue
  in="$ROOT/$src"
  if [ ! -f "$in" ]; then echo "MISS $id — không thấy $src"; fail=1; continue; fi

  read -r W0 H0 <<<"$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$in" | tr ',' ' ')"
  W0=${W0:-1080}; H0=${H0:-1920}
  if [ "$W0" -gt "$H0" ]; then LADDER=("${LADDER_H[@]}"); elif [ "$W0" -eq "$H0" ]; then LADDER=("${LADDER_S[@]}"); else LADDER=("${LADDER_V[@]}"); fi

  cap="${cap:-950}"
  out="$OUTDIR/$id.gif"
  ok=0
  for cfg in "${LADDER[@]}"; do
    set -- $cfg; W=$1; F=$2; C=$3; B=$4
    H=$(( W * H0 / W0 )); H=$(( H - H % 2 ))
    ffmpeg -hide_banner -loglevel error -ss "$start" -t "$DUR" -i "$in" -filter_complex \
      "[0:v]fps=$F,scale=$W:-2:flags=lanczos,crop=$W:$H:0:0,split[a][b];[a]palettegen=max_colors=$C:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=$B:diff_mode=rectangle" \
      -loop 0 -y "$out" </dev/null || { echo "ERR $id ffmpeg fail ($cfg)"; fail=1; break; }
    kb=$(( $(stat -f%z "$out") / 1024 ))
    if [ "$kb" -le "$cap" ]; then
      echo "OK $id ${kb}KB (${W}x${H} ${F}fps ${C}m)"
      ok=1; break
    fi
  done
  if [ "$ok" -eq 0 ] && [ -f "$out" ]; then echo "OVER $id $(( $(stat -f%z "$out") / 1024 ))KB > ${cap}KB"; fail=1; fi
done < "$SRC"

echo "---"
du -ch "$OUTDIR"/*.gif | tail -1
exit "$fail"
