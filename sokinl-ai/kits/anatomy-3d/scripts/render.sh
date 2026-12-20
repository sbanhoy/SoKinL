#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
# Trang raptor-engine của anatomy (SVG isometric + vệt lửa WebGL) Việt hoá, bố cục dọc, quay tour tự chạy:
# bung 11 cụm, điểm tên từng cụm, lắp lại rồi đánh lửa. Đồng hồ giả (bin/film.mjs) nên khung nào cũng đủ.
# Mốc âm (giây): TICK_FROM..TICK_TO mỗi 1,5 s một tiếng tách (đổi cụm), FIRE_AT đánh lửa, MAIN_AT lửa chính, STOP_AT tắt.
SECS="${SECS:-30}"; TICK_FROM="${TICK_FROM:-2.3}"; TICK_TO="${TICK_TO:-18.8}"; FIRE_AT="${FIRE_AT:-20.2}"
MAIN_AT=$(awk "BEGIN{print $FIRE_AT+1.25}"); STOP_AT=$(awk "BEGIN{print $FIRE_AT+5.45}")
echo "1/4 Việt hoá trang + bố cục dọc"
python3 scripts/build.py "$ENG/anatomy" "$PROJ"
cp "$FONT_VN"/InstrumentSerifVN-*.ttf build/
echo "2/4 quay ${SECS}s 540x960 @2x = 1080x1920 30 fps (khoảng 4 phút)"
node "$ENG/bin/film.mjs" build/scene.html build/raw.mp4 --secs "$SECS" --size 540x960 --scale 2 --fps 30
echo "3/4 tiếng tổng hợp: tách cụm, xả hơi, gầm lửa"
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=${SECS}:c=pink:a=0.05" \
  -f lavfi -i "aevalsrc='0.5*sin(2*PI*1800*t)*exp(-40*mod(t-${TICK_FROM},1.5))*between(t,${TICK_FROM},${TICK_TO})*lt(mod(t-${TICK_FROM},1.5),0.12)':d=${SECS}" \
  -f lavfi -i "anoisesrc=d=${SECS}:c=white:a=0.6" -f lavfi -i "anoisesrc=d=${SECS}:c=brown:a=0.9" \
  -filter_complex "[0]lowpass=f=900[room];[1]volume=0.4[tick];[2]highpass=f=2500,volume='0.5*between(t,${FIRE_AT},${MAIN_AT})*min((t-${FIRE_AT})/0.2,1)':eval=frame[hiss];[3]lowpass=f=260,volume='1.4*min(max((t-${MAIN_AT})/0.35,0),1)*(1-min(max((t-${STOP_AT})/1.8,0),1))':eval=frame[roar];[room][tick][hiss][roar]amix=inputs=4:normalize=0:duration=first,afade=t=in:d=0.6,afade=t=out:st=$((SECS-2)):d=2,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-2:LRA=11,aresample=48000[a]" \
  -map "[a]" -c:a pcm_s16le build/bed.wav
echo "4/4 ghép out/master-9x16.mp4"
ffmpeg -v error -y -i build/raw.mp4 -i build/bed.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/master-9x16.mp4
echo "XONG out/master-9x16.mp4"
