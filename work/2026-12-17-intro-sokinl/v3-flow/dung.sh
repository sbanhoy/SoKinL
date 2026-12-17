#!/usr/bin/env bash
# Dựng intro SoKinL v3 (Flow + đuôi chữ mã + tiếng mã). Cách dùng: bash dung.sh <3|1.5> <out.mp4>
# Công thức do chỉ huy chốt 17/12; DSH chỉ chạy, không đổi số.
set -euo pipefail
cd "$(dirname "$0")"
BAN="$1"; OUT="$2"
case "$BAN" in
  3)   SS=0.45; NOI=3.25; TOC=1.4;  DUOI=1.0 ;;   # Flow 0,45→3,25 s nhanh 1,4× = 2,0 s; đuôi 1,0 s
  1.5) SS=0.60; NOI=3.25; TOC=2.65; DUOI=0.5 ;;   # Flow 0,60→3,25 s nhanh 2,65× = 1,0 s; đuôi 0,5 s
  *) echo "ban phai la 3 hoac 1.5" >&2; exit 1 ;;
esac
T=$(mktemp -d /tmp/intro-v3-XXXX)
# 1. đoạn Flow: xoá dấu sao Gemini, nắn nền về kem #FAF6EE, 1080×1920, tăng tốc, 30 fps
ffmpeg -v error -y -ss "$SS" -to "$NOI" -i hero.mp4 -an -vf \
 "delogo=x=578:y=1136:w=58:h=60,lutrgb=r='min(255,val*250/245)':g='min(255,val*246/243)':b='min(255,val*238/233)',scale=1080:1920:flags=lanczos,setpts=(PTS-STARTPTS)/$TOC,fps=30" \
 -c:v libx264 -crf 14 -pix_fmt yuv420p "$T/flow.mp4"
# 2. đuôi chữ từ mã
node render-duoi.mjs "$PWD/duoi.html" "$T/duoi" "$DUOI" 0.1   # +0,1 s bù phần hoà, đủ 3,0/1,5 s
ffmpeg -v error -y -framerate 30 -i "$T/duoi/f%04d.png" -c:v libx264 -crf 14 -pix_fmt yuv420p "$T/duoi.mp4"
# 3. nối: hoà 3 khung (0,1 s) ở chỗ S trùng nhau
LF=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$T/flow.mp4")
OFF=$(python3 -c "print(round($LF-0.1,3))")
ffmpeg -v error -y -i "$T/flow.mp4" -i "$T/duoi.mp4" -filter_complex \
 "[0]settb=1/30[a];[1]settb=1/30[b];[a][b]xfade=transition=fade:duration=0.1:offset=$OFF,format=yuv420p[v]" \
 -map "[v]" -c:v libx264 -crf 16 -pix_fmt yuv420p "$T/hinh.mp4"
# 4. tiếng
python3 tieng.py "$BAN" "$T/tieng.wav"
ffmpeg -v error -y -i "$T/hinh.mp4" -i "$T/tieng.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
rm -rf "$T"
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate:format=duration -of compact "$OUT"
