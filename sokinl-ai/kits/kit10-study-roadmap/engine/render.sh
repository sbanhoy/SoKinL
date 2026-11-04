#!/usr/bin/env bash
# render.sh — render master 9x16 cho kit10-study-roadmap bằng HyperFrames + ffmpeg.
# Output: ../out/master-9x16.mp4, ../out/poster.jpg, ../out/render.log
set -euo pipefail
cd "$(dirname "$0")"

HF="npx --yes hyperframes@0.8.75"   # pin theo quy ước workspace
OUT="../out"
LOG="$OUT/render.log"
mkdir -p "$OUT"

START=$(date +%s)
{
  echo "== kit10-study-roadmap render =="
  echo "date: $(date '+%Y-%m-%d %H:%M:%S %z')"

  echo
  echo "> $HF lint ."
  $HF lint .

  echo
  echo "> $HF render -q high -f 30 --strict -o $OUT/master-9x16.mp4 ."
  $HF render -q high -f 30 --strict -o "$OUT/master-9x16.mp4" .

  echo
  echo "> ffmpeg -ss 2.4 -i $OUT/master-9x16.mp4 -frames:v 1 -update 1 -q:v 2 $OUT/poster.jpg"
  ffmpeg -hide_banner -y -ss 2.4 -i "$OUT/master-9x16.mp4" -frames:v 1 -update 1 -q:v 2 "$OUT/poster.jpg"

  echo
  echo "> ffprobe $OUT/master-9x16.mp4"
  ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate:format=duration,size -of default=noprint_wrappers=1 "$OUT/master-9x16.mp4"
} 2>&1 | tee "$LOG"

END=$(date +%s)
echo "wall-clock: $((END - START))s" | tee -a "$LOG"
