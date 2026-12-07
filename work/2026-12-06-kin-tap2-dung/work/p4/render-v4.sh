#!/bin/bash
# Kin2 v4-denthan-do (07/12, Opus): hình Remotion mới (preset «Đen than – xám bạc – đỏ» phần mặt người + ẩn «0 triệu»)
# + TIẾNG LẤY NGUYÊN TỪ v3-nhac (giọng −14 + nhạc −32, không đổi) → cắt 3,50 s đầu hình như render.sh → kiểm số.
set -euo pipefail
ROOT="/Users/luongthanhvanlong/VScode/Content Creater"; J="$ROOT/work/2026-12-06-kin-tap2-dung"; P="$J/work/p4"
LOCKD="$ROOT/agentvid-kits-2026-10/.claims/render"; CAT=3.50; OUT="$P/kin2.v4-denthan-do.mp4"
echo "$(date +%T) chờ khoá render"
while bash "$ROOT/tools/core/render-lock.sh" status 2>/dev/null | grep -q "còn sống"; do sleep 30; done
echo "$$" > "$LOCKD/kin2-v4.lock"; echo "kin2 v4-denthan-do (Opus)" >> "$LOCKD/kin2-v4.lock"
trap 'rm -f "$LOCKD/kin2-v4.lock"' EXIT
echo "$(date +%T) render hình"
cd "$J/remotion" && npx remotion render src/index.ts Kin2 "$P/kin2.v4-denthan-do.hinh.mp4" --concurrency=4 --log=error
echo "$(date +%T) ghép tiếng v3"
ffmpeg -loglevel error -y -ss $CAT -i "$P/kin2.v4-denthan-do.hinh.mp4" -i "$P/kin2.v3-nhac.mp4" -map 0:v -map 1:a \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart -shortest "$OUT"
ffmpeg -loglevel error -y -i "$OUT" -vf scale=720:-2 -c:v libx264 -crf 26 -preset fast -c:a aac -b:a 128k -movflags +faststart "$P/kin2.v4-denthan-do.xem720.mp4"
echo "$(date +%T) kiểm"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
L=$(ffmpeg -hide_banner -i "$OUT" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep -o "I: *-\?[0-9.]*" | tail -1)
python3 -c "d=float('$D');print('dài',round(d,2),'s',('ĐẠT' if abs(d-204.77)<0.3 else 'SAI'))"
echo "tiếng $L LUFS (đích −14)"
echo "$(date +%T) XONG $OUT"
