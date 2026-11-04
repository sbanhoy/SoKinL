#!/usr/bin/env bash
# build.sh — tech-brief 15s 9:16 về HKUDS/VideoAgent. Voice: say Linh (vi_VN).
# Nhạc: music-lib/moods/tech-hype.mp3. B-roll: video-lib/broll/motion (cắt theo beat).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
ROOT="$(cd .. && pwd)"
FONT="/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT2="/System/Library/Fonts/Supplemental/Arial.ttf"
MUSIC="$ROOT/music-lib/moods/tech-hype.mp3"
BROLL="$ROOT/video-lib/broll/motion"
mkdir -p out vo shots txt

# 1) voice ---------------------------------------------------------------
say -v Linh -r 185 -o vo/l1.aiff "VideoAgent. Một câu lệnh, ra cả video."
say -v Linh -r 185 -o vo/l2.aiff "Nó hiểu nội dung, tự chọn công cụ, cắt đúng nhịp nhạc."
say -v Linh -r 185 -o vo/l3.aiff "Mã mở, miễn phí. Nhưng cần GPU, và bốn API key."
for i in 1 2 3; do
  ffmpeg -nostdin -v error -y -i "vo/l$i.aiff" -ac 1 -ar 48000 "vo/l$i.wav"
done

# 2) beat + timeline + card chữ ----------------------------------------
python3 "$ROOT/tools/beat-sync/beatcut.py" "$MUSIC" --limit 20 --min-cut 1.6 \
  --json vo/beat.json --quiet
python3 scripts/timeline.py
python3 scripts/design.py vo/cards.json

# 3) render shots (overlay card PNG vì ffmpeg này không có drawtext) -----
TOTAL=$(python3 -c "import json;print(json.load(open('vo/timeline.json'))['total'])")
: > shots/list.txt
while read -r start len clip idx card; do
  card_png="txt/card-$(printf '%02d' "$card").png"
  [ -f "$card_png" ] || card_png="txt/c$(printf '%02d' "$card").png"
  case "$idx" in 7) card_png="txt/end.png";; esac
  PCT=$(python3 -c "print(int(1080*(($start+$len)/$TOTAL)))")
  ffmpeg -nostdin -v error -y -ss 1.4 -stream_loop -1 -i "$BROLL/$clip" \
    -loop 1 -framerate 30 -i "$card_png" \
    -i txt/scrim.png -filter_complex \
    "[1:v]format=rgba,fade=t=in:st=0:d=0.30:alpha=1[card];\
     [0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,\
eq=contrast=1.06:brightness=0.035:gamma=1.06:saturation=0.95,colorbalance=gs=0.05:bs=0.03,vignette=PI/5[bg];\
     [bg][2:v]overlay=0:0[bs];[bs][card]overlay=0:0:format=auto[bc];[bc]drawbox=x=0:y=1552:w=$PCT:h=6:color=0x52D6A4@0.95:t=fill[v]" \
    -map "[v]" -an -t "$len" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p \
    "shots/s$(printf '%02d' "$idx").mp4"
  echo "file '$PWD/shots/s$(printf '%02d' "$idx").mp4'" >> shots/list.txt
done < vo/shots.txt

ffmpeg -nostdin -v error -y -f concat -safe 0 -i shots/list.txt -c copy shots/silent.mp4

# 4) mux voice + music (duck) + loudnorm ---------------------------------
DUR=$(python3 -c "import json;print(json.load(open('vo/timeline.json'))['total'])")
ffmpeg -nostdin -v error -y -i shots/silent.mp4 -i vo/voice.wav -i "$MUSIC" \
  -filter_complex "[2:a]atrim=0:${DUR},volume=0.13,afade=t=out:st=$(python3 -c "print(max(0,$DUR-0.8))"):d=0.8[m];\
[1:a]aresample=48000[v];[v][m]amix=inputs=2:duration=first:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -t "$DUR" -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p \
  -r 30 -c:a aac -ar 48000 -b:a 192k -movflags +faststart out/master-9x16.mp4

ffmpeg -nostdin -v error -y -ss 6.2 -i out/master-9x16.mp4 -frames:v 1 -q:v 3 out/poster.jpg
echo "OK out/master-9x16.mp4"
