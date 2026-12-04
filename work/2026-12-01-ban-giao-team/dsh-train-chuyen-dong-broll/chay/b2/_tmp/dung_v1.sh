#!/usr/bin/env bash
# dung.sh: dựng b2/preview_540.mp4 (12 s, 540x960, 30 fps) từ A-roll bare v6 giây 58-70 + 5 chèn B-roll cắt cứng.
# Tiếng giữ nguyên của A-roll (một dòng audio liền), hình cắt cứng không nhoè. Mỗi lần một lệnh ffmpeg.
# Mốc giây bản xem nhanh: aroll 0-4,60 | s27 4,60-6,20 (2 chèn ví) | s28 6,20-7,73 (tiền mặt) | s29 7,73-10,47 (2 chèn thẻ) | aroll 10,47-12.
set -euo pipefail
cd "$(dirname "$0")"
A="../../../../../work/2026-11-30-mth-luot3-kin/video/visual_render_1080p.v6.bare.mp4"
C="clips"

ffmpeg -y -v error -nostdin \
  -ss 58.0 -t 12 -i "$A" \
  -i "$C/vd1_vi_35072497.mp4" \
  -i "$C/pexels_6266251_tien_mat.mp4" \
  -i "$C/vd3_the_6956640.mp4" \
  -filter_complex "
[0:v]split=2[a1][a2];
[1:v]split=3[b1][b2][b3];
[a1]trim=0:4.60,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v1];
[b1]trim=6.60:7.40,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v2];
[b2]trim=7.40:8.20,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v3];
[2:v]trim=1.80:3.33,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v4];
[3:v]trim=3.40:4.67,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v5];
[b3]trim=10.00:11.47,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v6];
[a2]trim=10.47:12,setpts=PTS-STARTPTS,fps=30,scale=540:960:flags=lanczos,setsar=1[v7];
[v1][v2][v3][v4][v5][v6][v7]concat=n=7:v=1:a=0[vout];
[0:a]atrim=0:12,asetpts=PTS-STARTPTS[aout]
" -map "[vout]" -map "[aout]" -r 30 -t 12 \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 \
  -movflags +faststart preview_540.mp4

echo "ok preview_540.mp4"
