#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
# Dựng trang mô phỏng DES từ spec.js (factory-skill), gắn lớp chữ Việt hud-vi.js, quay film mode 1080x1920
# rồi trộn tiếng xưởng tổng hợp. Mốc âm khớp kịch bản trong hud-vi.js: 9.6 s và 15.4 s là lúc thêm máy.
SECS="${SECS:-25}"
echo "1/4 dựng trang từ spec.js"
node "$ENG/factory-skill/scripts/build.mjs" spec.js build/page.html
python3 - "$PROJ" <<'PY'
import sys, pathlib
p = pathlib.Path(sys.argv[1])
html = (p / 'build/page.html').read_text()
hud = (p / 'hud-vi.js').read_text().replace('</script', '<\\/script')
(p / 'build/scene.html').write_text(html.replace('</body>', '<script>\n' + hud + '\n</script>\n</body>', 1).replace('<html lang="en">', '<html lang="vi">', 1))
(p / 'build/schedule.json').write_text('[{"t": 0, "js": "VN.install()"}]')
PY
cp "$FONT_VN"/InstrumentSerifVN-*.ttf build/
echo "2/4 quay ${SECS}s 1080x1920 30 fps (khoảng 5 phút)"
PW_CHANNEL=chrome node "$ENG/factory-skill/scripts/record.mjs" build/scene.html build/raw.mp4 --secs "$SECS" --size 1080x1920 --fps 30 --schedule build/schedule.json --query "ui=0&build=3.2" --crf 18
echo "3/4 tiếng xưởng tổng hợp"
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=${SECS}:c=brown:a=0.4" -f lavfi -i "sine=f=98:d=${SECS}" -f lavfi -i "aevalsrc='0.6*sin(2*PI*1320*t)*exp(-9*mod(t,0.45))*lt(mod(t,0.45),0.2)':d=${SECS}" \
  -f lavfi -i "aevalsrc='0.9*sin(2*PI*880*t)*exp(-4*t)+0.5*sin(2*PI*1320*t)*exp(-5*t)':d=1.2" \
  -filter_complex "[0]lowpass=f=420[r];[1]volume=0.07,tremolo=f=6:d=0.3[h];[2]highpass=f=900,volume=0.05[k];[3]asplit=2[d1][d2];[d1]adelay=9600|9600[a1];[d2]adelay=15400|15400[a2];[r][h][k][a1][a2]amix=inputs=5:normalize=0:duration=first,afade=t=in:d=1,afade=t=out:st=$((SECS-2)):d=2,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-2:LRA=9,aresample=48000[a]" \
  -map "[a]" -c:a pcm_s16le build/bed.wav
echo "4/4 ghép out/master-9x16.mp4"
ffmpeg -v error -y -i build/raw.mp4 -i build/bed.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart out/master-9x16.mp4
echo "XONG out/master-9x16.mp4"
