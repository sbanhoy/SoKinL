#!/bin/bash
# Pro dựng 19/12/2026 (anh Long cho phép sửa sokinl-ai lượt này). Chạy trong thư mục dự án.
ROOT="${SOKINL_WORKSPACE:-$(git rev-parse --show-toplevel 2>/dev/null)}"
source "$ROOT/sokinl-ai/kits/_shared/engines/bin/kit-env.sh"
# spec.json -> SeeCode (MIT) xuất mp4 phần sơ đồ -> đặt vào khung dọc 1080x1920 + tiêu đề lớn + đẩy máy rất chậm + nền âm tổng hợp.
DUR="${DURATION:-16}"; SC="$ENG/seecode/scripts/seecode.mjs"
echo "1/4 kiểm + vẽ spec.json"
node "$SC" validate spec.json
cp spec.json build/spec.json; (cd build && node "$SC" render spec.json >/dev/null)
echo "2/4 xuất mp4 sơ đồ ${DUR}s (scale 3)"
(cd build && node "$SC" export spec.html --formats mp4 --crop diagram --scale 3 --fps 30 --duration "$DUR" >/dev/null)
echo "3/4 tiêu đề + khung dọc"
node scripts/title.mjs; kit_shot build/title.html build/title.png
# Cắt sát vùng có nội dung (SeeCode để lề rộng), chừa lề 60 px.
read -r CW CH CX CY <<<"$(python3 -I scripts/bbox.py build/spec.mp4 60)"
echo "   vùng sơ đồ ${CW}x${CH}+${CX}+${CY}"
ffmpeg -v error -y -i build/spec.mp4 -loop 1 -t "$DUR" -i build/title.png -filter_complex "color=c=0xf6f4f0:s=1080x1920:r=30:d=$DUR[bg];[1:v]format=rgba,fade=t=in:st=0:d=0.6:alpha=1[t];[0:v]crop=$CW:$CH:$CX:$CY,scale=1000:1180:force_original_aspect_ratio=decrease:flags=lanczos,pad=1000:1180:(ow-iw)/2:(oh-ih)/2:color=0xf6f4f0,scale=2000:-2:flags=lanczos,zoompan=z='1+0.035*it/$DUR':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1000x1180:fps=30[d];[bg][d]overlay=40:640:shortest=1[b];[b][t]overlay=0:0:shortest=1,format=yuv420p,setsar=1[v]" -map "[v]" -t "$DUR" -c:v libx264 -crf 18 -preset medium build/video.mp4
echo "4/4 nền âm + ghép"
ffmpeg -v error -y -f lavfi -i "sine=f=130.81:d=$DUR" -f lavfi -i "sine=f=196:d=$DUR" -f lavfi -i "sine=f=329.63:d=$DUR" -f lavfi -i "anoisesrc=d=$DUR:c=pink:a=0.02" -filter_complex "[0][1][2][3]amix=inputs=4:normalize=0,volume=0.25,tremolo=f=0.25:d=0.3,lowpass=f=1800,afade=t=in:d=1.5,afade=t=out:st=$((DUR-2)):d=2,aformat=channel_layouts=stereo,loudnorm=I=-14:TP=-2:LRA=7,aresample=48000[a]" -map "[a]" -c:a pcm_s16le build/pad.wav
ffmpeg -v error -y -i build/video.mp4 -i build/pad.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/master-9x16.mp4
echo "XONG out/master-9x16.mp4"
