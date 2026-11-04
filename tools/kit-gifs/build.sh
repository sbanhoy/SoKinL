#!/usr/bin/env bash
# Sinh GIF động cho thẻ kit ở studio từ chính video mẫu của kit.
# Spec: sokinl-ai/docs/specs/2026-11-02-kit-gif-preview-design.md
# Dùng: bash tools/kit-gifs/build.sh [id ...]   (không tham số = tất cả)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUTDIR="$ROOT/sokinl-ai/web/thumbs"
MAX_KB=950
DUR=4
# Giữ nguyên khung 9:16 của video gốc, KHÔNG cắt trên/dưới (đổi 2026-11-03).

# id | video nguồn | giây bắt đầu cửa sổ 4s | cap KB (bỏ trống = 950; cảnh nhiều chuyển động cần cap cao hơn)
MAP="farm|releases/2026-10-23/master/01-farm-market-chanh-mat-ong.mp4|8|1150
tech|releases/2026-10-23/master/02-tech-brief-wifi7.mp4|12
comic|releases/2026-10-23/master/03-comic-hype-5-kit-len-studio.mp4|7
option-compare|releases/2026-10-23/master/04-option-compare-editors.mp4|10
explainer|releases/2026-10-23/master/05-explainer-ai-inbox.mp4|12
product-promo|releases/2026-10-23/master/06-product-promo-nha-vuon.mp4|4
big-canvas|sokinl-ai/kits/kit10-study-roadmap/out/master-9x16.mp4|8
life-problem|out/life-problem/life-problem-metro-dab17194-011126.v9-tg.mp4|8
property|out/map-video/property-vanquan/property-vanquan.mp4|8|1500
kinetic-type|concepts/kit10e-kinetic/proof-kinetic-10s.mp4|2
saas-demo|out/saas-demo/master-9x16.mp4|3
app-teardown|out/app-teardown/master-9x16.mp4|4
footage-bum|out/footage-bum/master.mp4|10|1400"

# thang chất lượng: width fps colors bayer_scale
LADDER=("400 12 128 3" "400 10 96 4" "360 10 96 4" "320 8 64 4" "300 6 48 4" "280 5 40 4")

only=("$@")
want() { [ ${#only[@]} -eq 0 ] && return 0; for x in "${only[@]}"; do [ "$x" = "$1" ] && return 0; done; return 1; }

mkdir -p "$OUTDIR"
fail=0

while IFS='|' read -r id src start cap; do
  [ -z "$id" ] && continue
  want "$id" || continue
  in="$ROOT/$src"
  if [ ! -f "$in" ]; then echo "MISS $id — không thấy $src"; fail=1; continue; fi

  cap="${cap:-$MAX_KB}"
  out="$OUTDIR/$id.gif"
  ok=0
  for cfg in "${LADDER[@]}"; do
    set -- $cfg; W=$1; F=$2; C=$3; B=$4; H=$(( W * 16 / 9 )); H=$(( H - H % 2 ))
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
done <<< "$MAP"

echo "---"
du -ch "$OUTDIR"/*.gif | tail -1
exit "$fail"
