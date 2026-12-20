#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
# Quay cảnh mô phỏng (film mode ?film=1 của machine-skill) rồi trộn tiếng máy tổng hợp bám nhịp ga.
# THROTTLE_AT: giây bắt đầu tăng ga; BREAK_AT: giây gãy cánh (khớp timeline cảnh turbofan mẫu).
THROTTLE_AT="${THROTTLE_AT:-7.4}"; BREAK_AT="${BREAK_AT:-22.4}"
echo "1/3 quay scene.html 1080x1920 (khoảng 6 phút)"
PW_CHANNEL=chrome node "$ENG/machine-skill/scripts/record.mjs" scene.html build/raw.mp4 --root "$PROJ" --w 1080 --h 1920 --fps 30
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 build/raw.mp4); DUR=${DUR%.*}; BREAK_MS=$(awk "BEGIN{print int($BREAK_AT*1000)}")
echo "2/3 tiếng máy tổng hợp ${DUR}s"
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=$DUR:c=brown:a=0.5" -f lavfi -i "sine=f=110:d=$DUR" -f lavfi -i "anoisesrc=d=0.6:c=white:a=0.9" -filter_complex "[0]lowpass=f=500,volume='0.25+0.75*min(max((t-$THROTTLE_AT)/2.6,0),1)*(1-0.7*min(max((t-$BREAK_AT)/3,0),1))':eval=frame[r];[1]volume='0.08+0.12*min(max((t-$THROTTLE_AT)/2.6,0),1)':eval=frame[s];[2]lowpass=f=1200,afade=t=out:st=0:d=0.6,adelay=$BREAK_MS|$BREAK_MS[h];[r][s][h]amix=inputs=3:normalize=0:duration=first,afade=t=in:d=1,afade=t=out:st=$((DUR-2)):d=2,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-2:LRA=9,aresample=48000[a]" -map "[a]" -c:a pcm_s16le build/bed.wav
echo "3/3 ghép out/master-9x16.mp4"
ffmpeg -v error -y -i build/raw.mp4 -i build/bed.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/master-9x16.mp4
echo "XONG out/master-9x16.mp4"
