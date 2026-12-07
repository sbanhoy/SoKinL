#!/bin/bash
# Kin2 v7-hieuung (07/12, chat Pro): v5 + K1–K4 (giàn ChuyenDan/Bu20, phụ đề cụm, lớp tối dưới cằm) + LaiKep Chart Grow hallmark (cab457b).
# v6 sửa lần 2 (anh 07/12): nền sáng bộ 43 (trắng sương/navy/xanh non), hallmark A-roll→B-roll, cảnh 30 FS toàn màn hình nguồn Flow.
# + TIẾNG LẤY NGUYÊN TỪ v3-nhac (giọng −14 + nhạc −32, không đổi) → cắt 3,50 s đầu hình như render.sh → kiểm số.
set -euo pipefail
ROOT="/Users/luongthanhvanlong/VScode/Content Creater"; J="$ROOT/work/2026-12-06-kin-tap2-dung"; P="$J/work/p4"
LOCKD="$ROOT/agentvid-kits-2026-10/.claims/render"; CAT=3.50; OUT="$P/kin2.v7-hieuung.mp4"
echo "$(date +%T) chờ khoá render"
# anh Long 07/12: «mượn khoá render chứ không dừng vòng» → không chờ vong-mnc.lock, ghi khoá riêng kin2-v6 để bên khác thấy
echo "$(date +%T) mượn khoá (vong-mnc vẫn chạy)"
echo "$$" > "$LOCKD/kin2-v7.lock"; echo "kin2 v7-hieuung (Opus)" >> "$LOCKD/kin2-v7.lock"
trap 'rm -f "$LOCKD/kin2-v7.lock"' EXIT
echo "$(date +%T) render hình"
cd "$J/remotion" && npx remotion render src/index.ts Kin2 "$P/kin2.v7-hieuung.hinh.mp4" --concurrency=3 --log=error
echo "$(date +%T) ghép tiếng v3"
ffmpeg -loglevel error -y -ss $CAT -i "$P/kin2.v7-hieuung.hinh.mp4" -i "$P/kin2.v3-nhac.mp4" -map 0:v -map 1:a \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart -shortest "$OUT"
ffmpeg -loglevel error -y -i "$OUT" -vf scale=720:-2 -c:v libx264 -crf 26 -preset fast -c:a aac -b:a 128k -movflags +faststart "$P/kin2.v7-hieuung.xem720.mp4"
echo "$(date +%T) kiểm"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")
L=$(ffmpeg -hide_banner -i "$OUT" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep -o "I: *-\?[0-9.]*" | tail -1)
python3 -c "d=float('$D');print('dài',round(d,2),'s',('ĐẠT' if abs(d-204.77)<0.3 else 'SAI'))"
echo "tiếng $L LUFS (đích −14)"
echo "$(date +%T) XONG $OUT"
echo "$(date +%T) check-mth-fst"
PY=$HOME/mth-env/venv/bin/python3; [ -x "$PY" ] || PY=python3
"$PY" "$ROOT/skills/minimal-talking-head/checks/check-mth-fst.py" --video "$OUT" --plan "$J/remotion/src/kin2/plan.json" \
  --fst "$J/remotion/src/kin2/fsmap.json" --src "$J/remotion/public/kin2/preprocessed_9x16.mp4" --offset $CAT \
  --k2-ok '30:điện thoại có số + nhãn, trọn nghĩa;32:giấy hạn mức có tiêu đề;41:danh sách có tiêu đề' --out "$J/qc/fst-v7.json" | tail -25
echo "LƯU Ý: K3/K4 của check-mth-fst đo theo kiểu chữ sáng trên nền tối; v6 nền sáng → K3/K4 phải soi mắt"
