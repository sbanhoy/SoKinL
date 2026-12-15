#!/usr/bin/env bash
# ⚠ LEGACY từ 2026-11-09: bản này chỉ áp 5 kit và dùng wordmark mint cũ.
# Dùng `bash sokinl-brand/brand-sync.sh` (tự quét mọi kit, giữ colors, có backup + --check).
# Áp brand SoKinL AI vào 5 kit trong ~/.claude/skills (có backup trước khi sửa).
# usage:
#   bash apply-to-kits.sh            # backup + áp
#   bash apply-to-kits.sh --check    # chỉ kiểm tra, không ghi, không backup
set -euo pipefail
cd "$(dirname "$0")"
SKILLS="${SKILLS:-$HOME/.claude/skills}"
ROOT="$(cd .. && pwd)"
CHECK=0
[ "${1:-}" = "--check" ] && CHECK=1

if [ "$CHECK" -eq 0 ]; then
  STAMP="$(date +%Y%m%d-%H%M)"
  BACKUP="$ROOT/agentvid-kits-2026-10/backup/kits-pre-sokinl-$STAMP.tgz"
  mkdir -p "$(dirname "$BACKUP")"
  tar -czf "$BACKUP" -C "$SKILLS" \
    agentvid-motion-farm-market-9x16 \
    agentvid-motion-tech-brief-9x16 \
    agentvid-motion-comic-hype-9x16 \
    agentvid-motion-option-compare-basic-9x16 \
    explainer-ai-for-business-music
  echo "✓ backup: $BACKUP ($(du -h "$BACKUP" | cut -f1))"
fi

node apply-to-kits.mjs "$@"
