#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

for f in out/clips/01-street.mp4 out/clips/02-coffee-4s.mp4 out/clips/03-balcony.mp4 \
         out/text/title1.png out/text/title2.png out/audio/mix.wav; do
  [[ -f "$f" ]] || { echo "missing $f" >&2; exit 1; }
done

ffmpeg -y -v error \
 -i out/clips/01-street.mp4 -i out/clips/02-coffee-4s.mp4 -i out/clips/03-balcony.mp4 \
 -loop 1 -framerate 30 -t 16 -i out/text/title1.png \
 -loop 1 -framerate 30 -t 16 -i out/text/title2.png \
 -i out/audio/mix.wav \
 -filter_complex "\
[0:v]scale=1080:1920:flags=lanczos,fps=30,setsar=1,trim=0:8,setpts=PTS-STARTPTS[v0];\
[1:v]scale=1080:1920:flags=lanczos,fps=30,setsar=1,trim=0:4,setpts=PTS-STARTPTS[v1];\
[2:v]scale=1080:1920:flags=lanczos,fps=30,setsar=1,trim=0:4,setpts=PTS-STARTPTS[v2];\
[v0][v1][v2]concat=n=3:v=1:a=0[vc];\
[vc]eq=contrast=1.03:saturation=1.03:brightness=-0.01[vg];\
[3:v]format=rgba,fade=t=in:st=0.6:d=0.4:alpha=1,fade=t=out:st=3.2:d=0.4:alpha=1[t1];\
[4:v]format=rgba,fade=t=in:st=12.4:d=0.4:alpha=1,fade=t=out:st=15.3:d=0.4:alpha=1[t2];\
[vg][t1]overlay=0:0:format=auto[vt1];\
[vt1][t2]overlay=0:0:format=auto,fade=t=in:st=0:d=0.6,fade=t=out:st=15.4:d=0.6,format=yuv420p[v]" \
 -map "[v]" -map 5:a -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 \
 -af "loudnorm=I=-14:TP=-1.0:LRA=9,alimiter=level_in=1:level_out=1:limit=0.75:attack=5:release=50,volume=-1.5dB" \
 -c:a aac -b:a 192k -ar 48000 -t 16 -movflags +faststart out/saigon-6am.mp4

~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/saigon-6am.mp4 out/qc
ffmpeg -y -v error -ss 13.2 -i out/saigon-6am.mp4 -frames:v 1 -q:v 2 out/poster.jpg
ffmpeg -y -v error -ss 2.2 -i out/saigon-6am.mp4 -frames:v 1 -q:v 2 out/poster-street.jpg
ffmpeg -y -v error -i out/saigon-6am.mp4 -vf "fps=1/1.0,scale=270:-1,tile=4x4" -frames:v 1 out/contact.jpg
echo "done: out/saigon-6am.mp4"
