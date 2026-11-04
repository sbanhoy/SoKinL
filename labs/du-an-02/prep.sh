#!/usr/bin/env bash
# prep.sh — chuẩn hoá 3 clip mới (du-an-01/Quay-v2) thành 1 raw.mkv 1080x1920@30 cho pipeline footage-bum.
# Thứ tự kể: 01 hook (cam trước) -> 02 demo (quay màn hình, 1.6x) -> 03 proof (cam sau, cắt 1s đầu) -> 04 CTA (A003 cũ, cắt 1s đầu).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
SRC="$ROOT/du-an-01/Quay-v2"
SRC_OLD="$ROOT/du-an-01/Quay"
WORK="$ROOT/du-an-02/work"
mkdir -p "$WORK"

VF_CAM="scale=1080:1920:force_original_aspect_ratio=increase:force_divisible_by=2,crop=1080:1920,fps=30,setsar=1"

echo "[1/3] hook (cam trước)"
ffmpeg -v error -y -i "$SRC/cam-truoc-v2.mp4" -vf "$VF_CAM" -an -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p "$WORK/01-hook.mp4"

echo "[2/4] demo (camera move chậm, dựng sẵn bằng du-an-04/screen_camera.py)"
cp -f "$ROOT/du-an-04/demo-cam.mp4" "$WORK/02-demo.mp4"

echo "[3/3] proof (cam sau, bỏ 1s đầu)"
ffmpeg -v error -y -ss 1.0 -i "$SRC/cam-sau-v2.mp4" -vf "$VF_CAM" -an -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p "$WORK/03-proof.mp4"

echo "[4/4] CTA (A003 cũ: \"trang studio.kimminso.com... vô xài thoải mái\")"
ffmpeg -v error -y -ss 1.0 -i "$SRC_OLD/A003.mp4" -vf "$VF_CAM" -an -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p "$WORK/04-cta.mp4"

echo "[concat] -> work/raw.mkv"
cat > "$WORK/concat_list.txt" <<EOF
file '$WORK/01-hook.mp4'
file '$WORK/02-demo.mp4'
file '$WORK/03-proof.mp4'
file '$WORK/04-cta.mp4'
EOF
ffmpeg -v error -y -f concat -safe 0 -i "$WORK/concat_list.txt" -c copy "$WORK/raw_video.mkv"

echo "[audio] ghép audio gốc (hook + proof), dựng track liền mạch cho raw.mkv"
# 02-demo không có tiếng -> chèn im lặng đúng độ dài, rồi nối với audio 01 và 03.
D2=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WORK/02-demo.mp4")
ffmpeg -v error -y -f lavfi -i "anullsrc=r=48000:cl=stereo" -t "$D2" -c:a aac -b:a 192k "$WORK/silence.m4a"
ffmpeg -v error -y -i "$SRC/cam-truoc-v2.mp4" -vn -ar 48000 -ac 2 -c:a aac -b:a 192k "$WORK/a1.m4a"
ffmpeg -v error -y -ss 1.0 -i "$SRC/cam-sau-v2.mp4" -vn -ar 48000 -ac 2 -c:a aac -b:a 192k "$WORK/a3.m4a"
ffmpeg -v error -y -ss 1.0 -i "$SRC_OLD/A003.mp4" -vn -ar 48000 -ac 2 -c:a aac -b:a 192k "$WORK/a4.m4a"
printf "file '%s'\nfile '%s'\nfile '%s'\nfile '%s'\n" "$WORK/a1.m4a" "$WORK/silence.m4a" "$WORK/a3.m4a" "$WORK/a4.m4a" > "$WORK/aconcat.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$WORK/aconcat.txt" -c:a aac -b:a 192k "$WORK/audio.m4a"

ffmpeg -v error -y -i "$WORK/raw_video.mkv" -i "$WORK/audio.m4a" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -shortest "$WORK/raw.mkv"

echo "--- KẾT QUẢ ---"
ffprobe -v error -show_entries format=duration -show_entries stream=codec_type,width,height,r_frame_rate -of default=nw=1 "$WORK/raw.mkv"
