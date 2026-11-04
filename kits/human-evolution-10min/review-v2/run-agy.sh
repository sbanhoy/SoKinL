#!/bin/zsh
# Chạy agy (Gemini xem video) cho các id được truyền vào, tuần tự, lưu review-v2/agy/<id>.txt
PROJ="/Users/luongthanhvanlong/Documents/VScode/Content Creater/human-evolution-10min"
SEECUT="/Users/luongthanhvanlong/Documents/VScode/Content Creater/studio-groups/autoedit/seecut/skill/seecut"
AGYREAD="$SEECUT/scripts/agy_read.sh"
export PATH="/Applications/Gemini.app/Contents/Helpers:$PATH"
cd "$PROJ" || exit 1
for id in "$@"; do
  OUT="review-v2/agy/$id.txt"
  if [ -s "$OUT" ] && grep -q '"' "$OUT" 2>/dev/null; then
    echo "$(date +%H:%M:%S) SKIP $id (đã có kết quả)"; continue
  fi
  case "$id" in
    transcript) IN="out/captions.srt" ;;
    visual)     IN="out/contact-sheet.jpg" ;;
    *)          IN="review-v2/clips/clip-$id.mp4" ;;
  esac
  Q=$(cat "review-v2/prompts/$id.txt")
  echo "$(date +%H:%M:%S) START $id ($IN)"
  zsh "$AGYREAD" "$PROJ/$IN" "$Q" 480 > "$OUT" 2>&1
  rc=$?
  echo "$(date +%H:%M:%S) END $id rc=$rc bytes=$(wc -c < "$OUT" | tr -d ' ')"
done
echo "$(date +%H:%M:%S) DONE-ALL $*"
