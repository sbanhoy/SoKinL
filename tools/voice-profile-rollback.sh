#!/usr/bin/env bash
# voice-profile-rollback.sh — trả 8 kit AgentVid về đúng bản TRƯỚC khi gắn voice profile (2026-11-01).
#
#   bash tools/voice-profile-rollback.sh            # xem sẽ đổi gì (không ghi)
#   bash tools/voice-profile-rollback.sh --apply    # ghi đè thật
#
# Nguồn: .agents/backup/kits-voice-profile-20261101/ (giữ nguyên cây thư mục của ~/.claude/skills).
# Sau khi rollback: kit trở lại hard-code giọng trong theme.json (farm-market -> Ngọc Huyền, ...),
# file .alternative: sửa tay 1 dòng voice-map.json nếu chỉ muốn đổi giọng chứ không bỏ cơ chế.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
BACKUP="$ROOT/.agents/backup/kits-voice-profile-20261101"
DEST="$HOME/.claude/skills"
APPLY=0
[ "${1:-}" = "--apply" ] && APPLY=1

[ -d "$BACKUP" ] || { echo "không thấy $BACKUP"; exit 1; }

n=0; changed=0
while IFS= read -r src; do
  rel="${src#$BACKUP/}"
  dst="$DEST/$rel"
  [ -f "$dst" ] || { echo "  (mất file đích) $rel"; continue; }
  if cmp -s "$src" "$dst"; then
    n=$((n+1)); continue
  fi
  changed=$((changed+1))
  if [ "$APPLY" = 1 ]; then
    cp -p "$src" "$dst"
    echo "  ↺ khôi phục $rel"
  else
    echo "  (sẽ khôi phục) $rel"
  fi
  n=$((n+1))
done < <(find "$BACKUP" -type f | sort)

echo
if [ "$changed" = 0 ]; then
  echo "Không có gì lệch: $n file đã khớp bản trước patch."
elif [ "$APPLY" = 1 ]; then
  echo "ĐÃ rollback $changed/$n file. Kiểm tra lại:"
  echo "  node ~/.claude/skills/agentvid-motion-farm-market-9x16/scripts/new-project.mjs --list-voices | head -3"
  echo "  (farm-market scaffold giờ trả lại giọng Ngọc Huyền — đúng như trước 2026-11-01)"
else
  echo "$changed/$n file lệch bản trước patch — chạy lại với --apply để khôi phục."
fi
