#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
# Dựng sim teardown (mặc định v8-film), sinh SFX từ score.py (mẫu CC0), quay 1080x1920, phủ tiêu đề title.html.
SIM="${SIM:-v8-film}"; SCORE="${SCORE:-sims/v8-shared/score.py}"
export TEARDOWN_OUT="$PROJ/build" CHROMIUM="$CHROME_BIN"
cd "$ENG/teardown"
echo "1/4 build $SIM"; node sims/build.mjs "$SIM"
echo "2/4 SFX $SCORE"; python3 run_sfx.py "$SCORE"
WAV=$(ls -t "$TEARDOWN_OUT"/*.wav | head -1)
echo "3/4 quay 1080x1920 (khoảng 6 phút) nhạc $(basename "$WAV")"
node sims/capture.mjs "$SIM" --size 1080x1920 --dpr 1 --fps 30 --music "$WAV" --music-start 0 --lufs -14 --crf 18 --out "$PROJ/build/raw.mp4"
cd "$PROJ"
echo "4/4 phủ tiêu đề"
kit_shot title.html build/title.png
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 build/raw.mp4)
ffmpeg -v error -y -i build/raw.mp4 -loop 1 -t "$DUR" -i build/title.png -filter_complex "[1:v]format=rgba,fade=t=in:st=0.3:d=0.6:alpha=1[t];[0:v][t]overlay=0:0:shortest=1,format=yuv420p,setsar=1[v]" -map "[v]" -map 0:a -c:v libx264 -crf 19 -preset medium -c:a aac -b:a 192k -movflags +faststart out/master-9x16.mp4
echo "XONG out/master-9x16.mp4"
