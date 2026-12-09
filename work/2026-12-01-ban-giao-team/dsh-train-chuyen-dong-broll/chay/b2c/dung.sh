#!/usr/bin/env bash
# dung.sh: dựng b2c/preview_540.mp4 (12,0 s, 540x960, 30 fps) từ A-roll bare v6 giây 58,0-70,0
# + 4 chèn B-roll cắt cứng ĐÚNG clip và in/out trong chon-opus.json (Opus chọn; DSH không đổi).
# Mốc giây bản xem nhanh: aroll 0-4,60 | s27 4,60-6,20 ví trống | s28 6,20-7,73 tiền rời tay
# | s29a 7,73-9,10 ấn thẻ vào ví | s29b 9,10-10,47 đặt thẻ xuống | aroll 10,47-12,00.
# Tiếng giữ nguyên của A-roll. Một lệnh ffmpeg mỗi lúc, không render 1080p.
set -euo pipefail
cd "$(dirname "$0")"
WS="$(cd ../../../../.. && pwd)"
A="$WS/work/2026-11-30-mth-luot3-kin/video/visual_render_1080p.v6.bare.mp4"
C="$WS/work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2b/clips"

ffmpeg -y -v error -nostdin \
  -ss 58.0  -t 12    -i "$A" \
  -ss 14.4  -t 1.60  -i "$C/pexels_11099870_vi_rong_2.mp4" \
  -ss 3.6   -t 1.53  -i "$C/pexels_6693623_tien_roi_tay.mp4" \
  -ss 12.5  -t 1.37  -i "$C/pexels_11272053_cat_the_vao_vi.mp4" \
  -ss 9.2   -t 1.37  -i "$C/pexels_6651455_cat_the.mp4" \
  -filter_complex "
[0:v]split=2[a1][a2];
[a1]trim=0:4.60,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v1];
[1:v]trim=0:1.60,setpts=PTS-STARTPTS,fps=30,crop=ih*9/16:ih,scale=540:960:flags=lanczos,setsar=1[v2];
[2:v]trim=0:1.53,setpts=PTS-STARTPTS,fps=30,crop=ih*9/16:ih,scale=540:960:flags=lanczos,setsar=1[v3];
[3:v]trim=0:1.37,setpts=PTS-STARTPTS,fps=30,crop=ih*9/16:ih,scale=540:960:flags=lanczos,setsar=1[v4];
[4:v]trim=0:1.37,setpts=PTS-STARTPTS,fps=30,crop=ih*9/16:ih,scale=540:960:flags=lanczos,setsar=1[v5];
[a2]trim=10.47:12,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v6];
[v1][v2][v3][v4][v5][v6]concat=n=6:v=1:a=0[vout];
[0:a]atrim=0:12,asetpts=PTS-STARTPTS[aout]
" -map "[vout]" -map "[aout]" -r 30 -t 12 \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 \
  -movflags +faststart preview_540.mp4

echo "ok preview_540.mp4"
