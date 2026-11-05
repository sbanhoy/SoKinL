#!/usr/bin/env bash
# eyes.sh — soi frame của video bằng model vision.
#
# Dùng:
#   bash tools/eyes.sh <video> <t1,t2,...> [--provider gemini|ds] [--prompt "..."] [--w 900]
#
#   gemini : proxy Antigravity local, gemini-2.5-flash (0đ, mặc định)
#   ds     : deepseek/deepseek-v4-flash-vision-exp qua command-code (tính credit)
#
# Ví dụ:
#   bash tools/eyes.sh out/x.mp4 0.5,8,17 "Đọc chữ trên hình và chỉ lỗi bố cục"
set -euo pipefail

VIDEO="${1:?cần đường dẫn video}"
TIMES="${2:?cần danh sách mốc giây, vd 1,8.5,17}"
shift 2
PROVIDER="gemini"
PROMPT="Mô tả chính xác từng ảnh: chữ nào hiện (đọc đúng), vị trí, bố cục, lỗi thị giác. Tiếng Việt, ngắn."
W=900
while [ $# -gt 0 ]; do
  case "$1" in
    --provider) PROVIDER="$2"; shift 2 ;;
    --prompt)   PROMPT="$2";   shift 2 ;;
    --w)        W="$2";        shift 2 ;;
    *) echo "tham số lạ: $1" >&2; exit 2 ;;
  esac
done

[ -f "$VIDEO" ] || { echo "không thấy video: $VIDEO" >&2; exit 2; }
TMP=$(mktemp -d /tmp/eyes.XXXXXX)
trap 'rm -rf "$TMP"' EXIT

i=0
IMGS=()
IFS=',' read -ra TSS <<< "$TIMES"
for t in "${TSS[@]}"; do
  out="$TMP/f${i}-${t}s.jpg"
  ffmpeg -v error -y -ss "$t" -i "$VIDEO" -frames:v 1 -vf "scale=${W}:-2" -q:v 4 "$out"
  IMGS+=("$out")
  i=$((i+1))
done
echo "frame: ${#IMGS[@]} → $TMP"

case "$PROVIDER" in
  gemini)
    VISION_MODEL="${VISION_MODEL:-gemini-2.5-flash}" \
    VISION_MAX="${VISION_MAX:-2600}" \
      python3 tools/vision-ask.py "$PROMPT" "${IMGS[@]}"
    ;;
  ds)
    LIST=$(printf '%s\n' "${IMGS[@]}" | sed 's/^/- /')
    command-code -p -m deepseek/deepseek-v4-flash-vision-exp --no-session -t \
      "Đọc từng file ảnh dưới đây bằng tool đọc file, rồi trả lời. Yêu cầu: $PROMPT
$LIST" 2>/dev/null
    ;;
  *)
    echo "provider không hợp lệ: $PROVIDER (gemini|ds)" >&2; exit 2 ;;
esac
