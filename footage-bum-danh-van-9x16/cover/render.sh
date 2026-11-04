#!/usr/bin/env bash
# Ảnh bìa "Con tập đánh vần" — 2 biến thể, render tất định từ nguồn gốc.
#   bash cover/render.sh title   # v2: slide tiêu đề + avatar tròn (BẢN GIAO)
#   bash cover/render.sh photo   # v1: nền footage + dải màu + phương trình
# Luôn cập nhật bản "mới nhất" (không hậu tố) và giữ bản mốc .vN-<nhãn>.
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(cd .. && pwd)"
MODE="${1:-title}"

# 1) Font: Be Vietnam Pro lấy từ kit (không tải mạng)
sed 's|url(\([a-z0-9]*\.woff2\))|url(file://'"$(cd "$ROOT/../video-kit-vn/assets/fonts" && pwd | sed 's/ /%20/g')"'/\1)|g' \
  "$ROOT/../video-kit-vn/assets/fonts/fonts.css" > fonts.css

# 2) Nguồn ảnh: frame t=27s của footage GỐC (không burn phụ đề)
ffmpeg -hide_banner -loglevel error -y -ss 27 -i "$ROOT/../footage-in/source.mp4" \
  -frames:v 1 -vf "scale=1080:1920:flags=lanczos" -q:v 2 photo2.jpg
python3 - <<'PY'
from PIL import Image
Image.open("photo2.jpg").crop((340,130,980,770)).resize((480,480), Image.LANCZOS).save("avatar.jpg", quality=92)
PY

if [ "$MODE" = "title" ]; then
  HTML=title.html; OUT=title.png; TAG=v2-tieu-de
else
  HTML=cover.html; OUT=final.png; TAG=v1-anh-that
fi

# 3) Kết xuất 1080x1920
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1080,1920 --virtual-time-budget=4000 \
  --screenshot="$OUT" "file://$(pwd | sed 's/ /%20/g')/$HTML" 2>/dev/null

# 4) Giao: bản mốc + bản mới nhất + jpg + số đo
cp "$OUT" "$ROOT/out/cover-danh-van.$TAG.png"
cp "$OUT" "$ROOT/out/cover-danh-van.png"
ffmpeg -hide_banner -loglevel error -y -i "$OUT" -q:v 2 "$ROOT/out/cover-danh-van.$TAG.jpg"
ffmpeg -hide_banner -loglevel error -y -i "$OUT" -q:v 2 "$ROOT/out/cover-danh-van.jpg"
ffmpeg -hide_banner -loglevel error -i "$OUT" -vf signalstats,metadata=print:file=- -f null - 2>/dev/null \
  | grep -E "YAVG|YMAX|YMIN"
echo "→ out/cover-danh-van.png ($TAG)"
