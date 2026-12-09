#!/usr/bin/env bash
# Cài một gói kit AgentVid (.zip) vào ~/.claude/skills + smoke test.
# usage: bash install-kit.sh <path/to/kit.zip> [ten-thu-muc-tuy-chon]
set -euo pipefail

ZIP="${1:-}"
NAME="${2:-}"
if [ -z "$ZIP" ] || [ ! -f "$ZIP" ]; then
  echo "usage: bash install-kit.sh <kit.zip> [skill-name]" >&2
  echo "ví dụ: bash install-kit.sh ~/Downloads/agentvid-motion-xxx.zip" >&2
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
unzip -q "$ZIP" -d "$TMP"

ROOT="$(find "$TMP" -mindepth 1 -maxdepth 1 -type d | head -1)"
if [ -z "$ROOT" ]; then
  echo "✗ zip không có thư mục gốc" >&2
  exit 1
fi

BASE="${NAME:-$(basename "$ROOT")}"
DEST="$HOME/.claude/skills/$BASE"
if [ -e "$DEST" ]; then
  echo "✗ đã tồn tại: $DEST — xoá thư mục cũ hoặc đặt tên khác (arg 2)" >&2
  exit 1
fi

cp -R "$ROOT" "$DEST"
echo "✓ installed: $DEST"

if [ -f "$DEST/SKILL.md" ]; then
  echo "--- SKILL.md (frontmatter) ---"
  sed -n '1,7p' "$DEST/SKILL.md"
else
  echo "⚠ không thấy SKILL.md — kiểm tra lại zip"
fi

if command -v node >/dev/null 2>&1 && [ -f "$DEST/scripts/new-project.mjs" ]; then
  echo "--- voices (motion kit) ---"
  node "$DEST/scripts/new-project.mjs" --list-voices 2>&1 | head -6 || true
fi

if [ -f "$DEST/scripts/generate-voiceover.mjs" ]; then
  echo "→ kit motion: dùng references/pipeline-motion.md"
fi
if [ -f "$DEST/scripts/sync-narration.py" ] && [ ! -f "$DEST/scripts/generate-voiceover.mjs" ]; then
  echo "→ kit explainer: dùng references/pipeline-explainer.md"
fi

echo "→ Tiếp theo: đọc SKILL.md + references/pipeline.md của kit; viết brief/facts; new-project; gate A/B/C."
