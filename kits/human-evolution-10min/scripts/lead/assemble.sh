#!/usr/bin/env bash
# Lead assembly: concat video segments + mux master audio -> out/master-16x9.mp4
# Usage: bash scripts/lead/assemble.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
PROJ="$(pwd)"
OUT="$PROJ/out"
mkdir -p "$OUT"
VIDEO="$OUT/master-video.mp4"
AUDIO="$PROJ/assets/audio/mix/master.wav"

if [ ! -f "$VIDEO" ]; then
  echo "!! thiếu $VIDEO — chạy scripts/render/render-all.mjs + verify-render.mjs trước"
  exit 1
fi
if [ ! -f "$AUDIO" ]; then
  echo "!! thiếu $AUDIO — audio-dev chưa mix xong"
  exit 1
fi

echo "== mux =="
# AUDIO_TRIM: master.wav đo I=-16.02 LUFS / TP=-1.40 dBTP -> hạ 0.25 dB để true peak qua gate
# "≤ -1.5 dBTP" (loudness vẫn -16 ±1). Override: AUDIO_TRIM=-0.3dB bash scripts/lead/assemble.sh
AUDIO_TRIM="${AUDIO_TRIM:--0.25dB}"
ffmpeg -v error -y -i "$VIDEO" -i "$AUDIO" \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -af "volume=$AUDIO_TRIM" \
  -movflags +faststart -shortest "$OUT/master-16x9.mp4"

echo "== probe =="
ffprobe -v error -show_entries format=duration,size:stream=index,codec_type,codec_name,width,height,r_frame_rate,pix_fmt \
  -of json "$OUT/master-16x9.mp4" > "$OUT/master-probe.json"
cat "$OUT/master-probe.json"
echo "OK -> $OUT/master-16x9.mp4"
