#!/usr/bin/env bash
# Ghép frames + VO + nhạc + SFX → out/master-9x16.mp4 (-14 LUFS, TP ≤ -1.5)
set -euo pipefail
cd "$(dirname "$0")/.."
FPS=30
MUSIC="../music-lib/moods/tech-hype.mp3"
SFXDIR="../video-lib/audio/assets/sfx"
DUR=36.28

# SFX: page-flip mỗi lần chuyển cảnh, pop ở 2 stamp, chalk ở hook
STARTS=(2.88 5.64 7.36 10.40 15.44 19.20 26.64 32.12)
FILTER="[1:a]atrim=0:${DUR},volume=0.13,afade=t=in:st=0:d=1.2,afade=t=out:st=34.6:d=1.7[m];"
LABELS="[m]"; MIXN=1; i=3
for s in "${STARTS[@]}"; do
  ms=$(python3 -c "print(int($s*1000))")
  FILTER+="[${i}:a]volume=0.30,adelay=${ms}|${ms}[s${i}];"
  LABELS+="[s${i}]"; MIXN=$((MIXN+1)); i=$((i+1))
done
POP1=$(python3 -c "print(int(9.05*1000))"); POP2=$(python3 -c "print(int(33.15*1000))")
CHALK=$(python3 -c "print(int(1.65*1000))")
FILTER+="[${i}:a]volume=0.42,adelay=${POP1}|${POP1}[p1];"; LABELS+="[p1]"; MIXN=$((MIXN+1)); i=$((i+1))
FILTER+="[${i}:a]volume=0.42,adelay=${POP2}|${POP2}[p2];"; LABELS+="[p2]"; MIXN=$((MIXN+1)); i=$((i+1))
FILTER+="[${i}:a]volume=0.16,adelay=${CHALK}|${CHALK}[ch];"; LABELS+="[ch]"; MIXN=$((MIXN+1))
FILTER+="${LABELS}amix=inputs=${MIXN}:normalize=0:dropout_transition=0[mix];"
FILTER+="[1:a][mix]amix=inputs=2:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.94[aout]"

ffmpeg -y -framerate $FPS -i out/frames/f%05d.jpg -i out/vo.wav -i "$MUSIC" \
  -i "$SFXDIR/page-flip.mp3" -i "$SFXDIR/page-flip.mp3" -i "$SFXDIR/page-flip.mp3" \
  -i "$SFXDIR/page-flip.mp3" -i "$SFXDIR/page-flip.mp3" -i "$SFXDIR/page-flip.mp3" \
  -i "$SFXDIR/page-flip.mp3" -i "$SFXDIR/page-flip.mp3" \
  -i "$SFXDIR/pop-flashcard.mp3" -i "$SFXDIR/pop-flashcard.mp3" -i "$SFXDIR/chalk-writing.mp3" \
  -filter_complex "$FILTER" \
  -map 0:v -map "[aout]" -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -preset slow -crf 18 -r $FPS \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart \
  out/master-9x16.mp4 2>&1 | tail -3

ffprobe -v error -show_entries format=duration:stream=codec_name,width,height,r_frame_rate -of default=nw=1 out/master-9x16.mp4
