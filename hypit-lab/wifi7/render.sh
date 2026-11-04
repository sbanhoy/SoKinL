#!/bin/bash
set -e

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

LOCK_DIR="$DIR/../../agentvid-kits-2026-10/.claims/render"
mkdir -p "$LOCK_DIR"
trap 'rm -rf "$LOCK_DIR"' EXIT

echo "=== Starting Hypit Build 86s Video at $(date) ==="
START_TIME=$(date +%s.%N)

BUILD_LOG="/tmp/hypit-wifi7-build-$(date +%s).log"
./node_modules/.bin/hypit build author.svrun --project . --runtime hypit.runtime.json --follow | tee "$BUILD_LOG"

BUILD_END_TIME=$(date +%s.%N)
BUILD_DURATION=$(echo "$BUILD_END_TIME - $START_TIME" | bc)
echo "=== Build finished in ${BUILD_DURATION}s ==="

BUILD_ID=$(grep -E 'bld_[0-9A-Za-z_]+' "$BUILD_LOG" | head -n 1 | grep -oE 'bld_[0-9A-Za-z_]+')
if [ -z "$BUILD_ID" ]; then
  if [ -d ".hypit/results" ]; then
    BUILD_ID=$(find .hypit/results -type d -name "bld_*" -maxdepth 2 | sort -r | head -n 1 | xargs basename)
  fi
fi

echo "Identified Build ID: $BUILD_ID"
mkdir -p output
rm -f output/hypit-raw.mp4 output/final-86s.mp4

./node_modules/.bin/hypit get "$BUILD_ID" --output final.video --project . --to output/hypit-raw.mp4

echo "=== Re-encoding to High Bitrate (target >= 6 Mbps, AAC audio) -> output/final-86s.mp4 ==="
ffmpeg -y -i output/hypit-raw.mp4 -c:v libx264 -b:v 6.5M -minrate 6.5M -maxrate 6.5M -bufsize 6.5M -nal-hrd cbr -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k output/final-86s.mp4

TOTAL_END_TIME=$(date +%s.%N)
TOTAL_DURATION=$(echo "$TOTAL_END_TIME - $START_TIME" | bc)

echo "=== Total time to MP4: ${TOTAL_DURATION}s ==="
echo "$BUILD_ID" > output/latest_build_id.txt
echo "$BUILD_DURATION" > output/build_duration.txt
echo "$TOTAL_DURATION" > output/total_duration.txt

ls -lh output/final-86s.mp4
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,bit_rate -show_entries format=duration,bit_rate -of json output/final-86s.mp4
