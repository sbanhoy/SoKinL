#!/usr/bin/env bash
# Tạo lại bộ nhận diện SoKinL AI (wordmark + mark + watermark) bằng ImageMagick.
# Dùng font Be Vietnam Pro 800 có sẵn trong kit farm (OFL 1.1).
set -euo pipefail
cd "$(dirname "$0")"
FONT="${FONT:-$HOME/.claude/skills/agentvid-motion-farm-market-9x16/template/assets/fonts/be-vietnam-pro-800.ttf}"
[ -f "$FONT" ] || { echo "✗ không thấy font: $FONT"; exit 1; }
command -v magick >/dev/null || { echo "✗ cần ImageMagick (magick)"; exit 1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT

magick -background none -font "$FONT" -pointsize 176 -fill '#e9f1ee' label:'SoKinL' "$T/d1.png"
magick -background none -font "$FONT" -pointsize 176 -fill '#52d6a4' label:'AI' "$T/d2.png"
magick -background none -font "$FONT" -pointsize 176 -fill '#0c1a16' label:'SoKinL' "$T/l1.png"
magick -background none -font "$FONT" -pointsize 176 -fill '#1f7a5c' label:'AI' "$T/l2.png"
magick -size 34x224 xc:none "$T/spacer.png"

magick "$T/d1.png" "$T/spacer.png" "$T/d2.png" +append +repage -background none -gravity center -extent 1200x307 assets/logo-dark-bg.png
magick "$T/l1.png" "$T/spacer.png" "$T/l2.png" +append +repage -background none -gravity center -extent 1200x307 assets/logo-light-bg.png

magick -size 449x384 gradient:'#52d6a4-#1f7a5c' \
  \( -size 449x384 xc:none -fill white -draw 'roundrectangle 8,8 441,376 88,88' \) \
  -alpha off -compose CopyOpacity -composite \
  -font "$FONT" -pointsize 250 -fill '#04110c' -gravity center -annotate +0-6 'S' assets/logo-mark.png

magick -size 192x192 xc:none -fill '#1f7a5c' -draw 'circle 96,96 96,6' \
  -font "$FONT" -pointsize 108 -fill '#52d6a4' -gravity center -annotate +0-4 'S' assets/watermark.png

echo "✓ assets: $(ls -1 assets/*.png | tr '\n' ' ')"
