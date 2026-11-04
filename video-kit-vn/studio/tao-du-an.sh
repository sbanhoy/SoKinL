#!/usr/bin/env bash
# tao-du-an.sh — tạo khung thư mục quay để đưa vào studio
# dùng: bash studio/tao-du-an.sh du-an-01
set -euo pipefail
NAME="${1:-du-an-01}"
mkdir -p "$NAME"/{raw,voice,broll}
cp "$(dirname "$0")/script-mau.txt" "$NAME/script.txt" 2>/dev/null || true
cat > "$NAME/README.txt" <<'TXT'
Đặt file theo thứ tự vào raw/ : A001.mp4 (hook), A002.mp4 (thân), A003.mp4 (CTA)
Thu tiếng riêng  -> voice/voice.wav (48kHz mono, đỉnh -12dBFS)
B-roll           -> broll/ (3-5s/clip)
Sửa lời đọc      -> script.txt (mỗi câu 1 dòng, <=14 từ)
Chạy: python3 studio/run.py --src NAME/raw --style bang-kem --out out/NAME --offline
TXT
echo "Đã tạo: $NAME/ (raw, voice, broll, script.txt)"
