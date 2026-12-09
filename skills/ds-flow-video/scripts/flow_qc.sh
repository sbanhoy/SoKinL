#!/usr/bin/env bash
# QC one Flow clip or a final cut.
set -euo pipefail
VIDEO="${1:?video path}"
OUT="${2:-$(dirname "$VIDEO")/qc}"
mkdir -p "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,codec_type -of default=noprint_wrappers=1 "$VIDEO" | tee "$OUT/ffprobe.txt"
ffmpeg -y -v error -i "$VIDEO" -vf "fps=1/1.5,scale=270:-1,tile=4x4" -frames:v 1 "$OUT/contact.jpg"
~/.claude/skills/ds-tao-video/scripts/qc-video.sh "$VIDEO" "$OUT" | tee "$OUT/qc-report.txt"
