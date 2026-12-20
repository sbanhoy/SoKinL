#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
# GIẤY PHÉP: engine tinycharts là PolyForm Noncommercial 1.0.0, chỉ dùng phi thương mại.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
# Dựng sheet từ chart.js (flow-machine Việt hoá), chèn bố cục dọc, bấm "Play all" của trang và quay tới hết truyện.
SECS="${SECS:-22}"; PLAY_AT="${PLAY_AT:-1}"
echo "1/4 dựng sheet từ chart.js + bố cục dọc"
node "$ENG/tinycharts/tinycharts/build/build.mjs" chart.js -o build/page.html
python3 "$ENG/bin/vi-page.py" build/page.html vi.json layout-vi.html build/scene.html
cp "$FONT_VN"/InstrumentSerifVN-*.ttf build/
echo "[{\"t\": $PLAY_AT, \"js\": \"document.querySelector('#actions button.run').click()\"}]" > build/schedule.json
echo "2/4 quay ${SECS}s 540x960 @2x = 1080x1920 30 fps"
node "$ENG/bin/film.mjs" build/scene.html build/raw.mp4 --secs "$SECS" --size 540x960 --scale 2 --fps 30 --schedule build/schedule.json
echo "3/4 nền âm tổng hợp: tiếng băng chuyền + nhịp gõ nhẹ"
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=${SECS}:c=pink:a=0.05" \
  -f lavfi -i "aevalsrc='0.35*sin(2*PI*196*t)*(0.5+0.5*sin(2*PI*0.5*t))+0.2*sin(2*PI*294*t)':d=${SECS}" \
  -f lavfi -i "aevalsrc='0.5*sin(2*PI*660*t)*exp(-30*mod(t,1))':d=${SECS}" \
  -filter_complex "[0]lowpass=f=1200[room];[1]lowpass=f=700,volume=0.35[pad];[2]volume=0.12[tick];[room][pad][tick]amix=inputs=3:normalize=0:duration=first,afade=t=in:d=1,afade=t=out:st=$((SECS-2)):d=2,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-2:LRA=9,aresample=48000[a]" \
  -map "[a]" -c:a pcm_s16le build/bed.wav
echo "4/4 ghép out/master-9x16.mp4"
ffmpeg -v error -y -i build/raw.mp4 -i build/bed.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/master-9x16.mp4
echo "XONG out/master-9x16.mp4"
