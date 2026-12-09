#!/usr/bin/env bash
# tools/core/overlay-compare.sh — chụp ảnh "trước / sau" của lớp phủ bố cục (task c17-overlays2).
#
#   tools/core/overlay-compare.sh <kit>
#
# Chép project mẫu (sokinl-core/engines/motion/overlays/SAMPLES.json) ra 2 thư mục tạm, chép lớp phủ
# overlays/<kit>/** lên bản thứ hai (không chép roles.json), chụp cùng các mốc bằng
# `npx hyperframes snapshot`, rồi ghép HÀNG TRÊN = gốc, HÀNG DƯỚI = đã phủ vào 1 ảnh JPG.
#
#   mốc chụp: 0,5 s + giữa mỗi cảnh (tối đa 4 cảnh đầu) theo data/timeline.json
#   kết quả : /tmp/overlay-compare/<kit>.jpg  (đổi bằng OVERLAY_COMPARE_DIR)
#
# Exit 0 = có ảnh. Exit 1 = thiếu project/snapshot/ffmpeg. Exit 2 = sai cách dùng.
# Không ghi vào project mẫu, không render video, không sửa template kit.

set -euo pipefail

KIT="${1:-}"
WS="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OV="$WS/sokinl-core/engines/motion/overlays"
OUT_DIR="${OVERLAY_COMPARE_DIR:-/tmp/overlay-compare}"

if [ -z "$KIT" ]; then
  echo "dùng: tools/core/overlay-compare.sh <tech|option-compare|comic>" >&2
  exit 2
fi
if [ ! -f "$OV/SAMPLES.json" ]; then
  echo "overlay-compare: không thấy $OV/SAMPLES.json" >&2
  exit 1
fi
if [ ! -d "$OV/$KIT" ]; then
  echo "overlay-compare: không thấy lớp phủ $OV/$KIT" >&2
  exit 1
fi

SRC_REL="$(node -e 'const fs=require("fs");const m=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));process.stdout.write(m[process.argv[2]]||"")' "$OV/SAMPLES.json" "$KIT")"
if [ -z "$SRC_REL" ]; then
  echo "overlay-compare: SAMPLES.json không có kit '$KIT'" >&2
  exit 1
fi
case "$SRC_REL" in
  /*) SRC="$SRC_REL" ;;
  *) SRC="$WS/$SRC_REL" ;;
esac
if [ ! -f "$SRC/index.html" ] || [ ! -f "$SRC/data/timeline.json" ]; then
  echo "overlay-compare: project mẫu thiếu index.html hoặc data/timeline.json: $SRC" >&2
  exit 1
fi
command -v ffmpeg >/dev/null || { echo "overlay-compare: thiếu ffmpeg" >&2; exit 1; }
command -v rsync >/dev/null || { echo "overlay-compare: thiếu rsync" >&2; exit 1; }

TIMES="$(node -e '
const fs = require("fs");
const t = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const out = [0.5];
const scenes = Object.values(t.scenes || {}).slice(0, 4);
for (const s of scenes) {
  const a = Number(s.start), b = Number(s.end);
  if (Number.isFinite(a) && Number.isFinite(b) && b > a) out.push(+(a + (b - a) / 2).toFixed(3));
}
process.stdout.write([...new Set(out)].sort((x, y) => x - y).join(","));
' "$SRC/data/timeline.json")"

TMP="$(mktemp -d "${TMPDIR:-/tmp}/ov-cmp-$KIT-XXXXXX")"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

BASE="$TMP/base"
AFTER="$TMP/after"
mkdir -p "$BASE" "$AFTER" "$OUT_DIR"

COPY_SKIP=(--exclude renders/ --exclude snapshots/ --exclude out/ --exclude node_modules/ --exclude .git/)
rsync -a "${COPY_SKIP[@]}" "$SRC/" "$BASE/"
rsync -a "${COPY_SKIP[@]}" "$SRC/" "$AFTER/"
rsync -a --exclude roles.json "$OV/$KIT/" "$AFTER/"

snapshot() {
  local dir="$1" row="$2"
  ( cd "$dir" && npx --yes hyperframes@0.8.75 snapshot --at "$TIMES" --no-end >/dev/null )
  local n
  n="$(find "$dir/snapshots" -maxdepth 1 -name 'frame-*.png' | wc -l | tr -d ' ')"
  [ "$n" -ge 1 ] || { echo "overlay-compare: $row không có khung nào trong $dir/snapshots" >&2; exit 1; }
  ffmpeg -v error -y -pattern_type glob -i "$dir/snapshots/frame-*.png" \
    -vf "scale=360:-1,tile=${n}x1" -frames:v 1 "$TMP/$row.jpg"
}

echo "overlay-compare: $KIT — mốc $TIMES s (hàng trên gốc, hàng dưới đã phủ)"
snapshot "$BASE" row-base
snapshot "$AFTER" row-after
ffmpeg -v error -y -i "$TMP/row-base.jpg" -i "$TMP/row-after.jpg" \
  -filter_complex "vstack=inputs=2" -frames:v 1 "$OUT_DIR/$KIT.jpg"

echo "$OUT_DIR/$KIT.jpg"
