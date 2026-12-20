#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
# Trang stimulants-dat của anima (khớp thần kinh isometric, hạt dopamine mô phỏng) Việt hoá, bố cục dọc.
# Kịch bản: 0 s không thuốc, COCAINE_AT bật cocaine, AMPH_AT bật amphetamine (bấm đúng nút chọn của trang).
SECS="${SECS:-24}"; COCAINE_AT="${COCAINE_AT:-8}"; AMPH_AT="${AMPH_AT:-16}"
echo "1/4 Việt hoá trang + bố cục dọc"
python3 "$ENG/bin/vi-page.py" "$ENG/anima/examples/stimulants-dat/stimulants-dat-light.html" vi.json layout-vi.html build/scene.html
cp "$FONT_VN"/InstrumentSerifVN-*.ttf build/
cat > build/schedule.json <<J
[{"t": $COCAINE_AT, "js": "document.querySelector('input[name=drug][value=cocaine]').click()"},
 {"t": $AMPH_AT, "js": "document.querySelector('input[name=drug][value=amphetamine]').click()"}]
J
echo "2/4 quay ${SECS}s 540x960 @2x = 1080x1920 30 fps"
node "$ENG/bin/film.mjs" build/scene.html build/raw.mp4 --secs "$SECS" --size 540x960 --scale 2 --fps 30 --schedule build/schedule.json
echo "3/4 nền âm tổng hợp: pad trầm đổi cung theo từng chất"
CA=$((COCAINE_AT*1000)); AA=$((AMPH_AT*1000))
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=${SECS}:c=pink:a=0.04" \
  -f lavfi -i "aevalsrc='0.3*sin(2*PI*(110+(gte(t,${COCAINE_AT})-gte(t,${AMPH_AT}))*6.5+gte(t,${AMPH_AT})*12.6)*t)+0.18*sin(2*PI*165*t)*(0.6+0.4*sin(2*PI*0.25*t))':d=${SECS}" \
  -f lavfi -i "aevalsrc='0.6*sin(2*PI*1046*t)*exp(-5*t)+0.3*sin(2*PI*1568*t)*exp(-6*t)':d=1.5" \
  -filter_complex "[0]lowpass=f=700[room];[1]lowpass=f=900,volume=0.5[pad];[2]asplit=2[c1][c2];[c1]adelay=${CA}|${CA}[s1];[c2]adelay=${AA}|${AA}[s2];[room][pad][s1][s2]amix=inputs=4:normalize=0:duration=first,afade=t=in:d=1,afade=t=out:st=$((SECS-2)):d=2,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-2:LRA=9,aresample=48000[a]" \
  -map "[a]" -c:a pcm_s16le build/bed.wav
echo "4/4 ghép out/master-9x16.mp4"
ffmpeg -v error -y -i build/raw.mp4 -i build/bed.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/master-9x16.mp4
echo "XONG out/master-9x16.mp4"
