#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

LOCK_DIR="$DIR/../../agentvid-kits-2026-10/.claims/render"
mkdir -p "$LOCK_DIR"
trap 'rm -rf "$LOCK_DIR"' EXIT

mkdir -p output variants

echo "=== Hypit Beatlock Render Pipeline ==="
VARIANTS=("a" "b" "c")

for var in "${VARIANTS[@]}"; do
  echo "--- Building Variant hook-${var} ---"
  START_TIME=$(python3 -c "import time; print(time.time())")
  BUILD_LOG="/tmp/hypit-build-${var}-$(date +%s).log"

  ./node_modules/.bin/hypit build "hook-${var}.svrun" --project . --runtime hypit.runtime.json --follow 2>&1 | tee "$BUILD_LOG"

  BUILD_ID=$(grep -E 'bld_[0-9A-Za-z_]+' "$BUILD_LOG" | head -n 1 | grep -oE 'bld_[0-9A-Za-z_]+' || true)
  if [ -z "$BUILD_ID" ]; then
    if [ -d ".hypit/results" ]; then
      BUILD_ID=$(find .hypit/results -type d -name "bld_*" -maxdepth 2 | sort -r | head -n 1 | xargs basename)
    fi
  fi

  echo "Identified Build ID: $BUILD_ID"
  rm -f "variants/hook-${var}-raw.mp4" "variants/hook-${var}.mp4"

  ./node_modules/.bin/hypit get "$BUILD_ID" --output final.video --project . --to "variants/hook-${var}-raw.mp4"

  echo "Encoding to final MP4: variants/hook-${var}.mp4"
  ffmpeg -v error -y -i "variants/hook-${var}-raw.mp4" \
    -c:v libx264 -b:v 6.5M -minrate 6.5M -maxrate 6.5M -bufsize 6.5M -nal-hrd cbr \
    -preset fast -pix_fmt yuv420p \
    -af "loudnorm=I=-14.0:TP=-1.6:LRA=7:linear=true" \
    -c:a aac -b:a 192k "variants/hook-${var}.mp4"

  END_TIME=$(python3 -c "import time; print(time.time())")
  DURATION=$(python3 -c "print(round($END_TIME - $START_TIME, 2))")
  echo "Variant hook-${var} finished in ${DURATION}s"
  echo "$DURATION" > "output/duration_${var}.txt"
done

echo "=== All 3 variants built successfully! ==="
