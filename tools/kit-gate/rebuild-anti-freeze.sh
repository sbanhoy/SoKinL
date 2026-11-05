#!/usr/bin/env bash
# rebuild-anti-freeze.sh — render lại 1 kit đã có project trong out/<id>/sample-project,
# dùng cho các bản cũ tạch freezedetect. Không sửa nội dung, chỉ render + đóng gói lại.
# Dùng: bash tools/kit-gate/rebuild-anti-freeze.sh <kit-id> [seconds]
# Chạy nền: nohup bash tools/kit-gate/rebuild-anti-freeze.sh kids-story 82 >> /tmp/rebuild-kids.log 2>&1 &
set -uo pipefail

ID="${1:?kit id}"
SEC="${2:-}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PROJ="$ROOT/out/$ID/sample-project"
LOG_TAG="[rebuild $ID]"

export npm_config_cache="${npm_config_cache:-/tmp/npmcache2}"
[ -d "$PROJ" ] || { echo "$LOG_TAG thiếu project $PROJ"; exit 2; }

echo "$LOG_TAG start $(date '+%F %T')"
( cd "$PROJ" && node scripts/render-and-verify.mjs --low-memory --out=renders/master-af.mp4 ) || {
  echo "$LOG_TAG RENDER FAIL"; exit 3;
}
SRC="$PROJ/renders/master-af.mp4"
[ -f "$SRC" ] || { echo "$LOG_TAG không thấy $SRC"; exit 3; }

mkdir -p "$ROOT/out/$ID/history"
if [ -f "$ROOT/out/$ID/master-9x16.mp4" ]; then
  cp -f "$ROOT/out/$ID/master-9x16.mp4" "$ROOT/out/$ID/history/$(date '+%Y%m%d-%H%M%S')-master.mp4"
fi
cp -f "$SRC" "$ROOT/out/$ID/master-9x16.mp4" 2>/dev/null || cp -f "$SRC" "$ROOT/out/$ID/$ID.v1-mau.mp4"
TARGET="$ROOT/out/$ID/master-9x16.mp4"
[ -f "$TARGET" ] || TARGET="$ROOT/out/$ID/$ID.v1-mau.mp4"

echo "$LOG_TAG qc..."
if [ -n "$SEC" ]; then
  node "$ROOT/tools/kit-gate/qc-kit.mjs" "$TARGET" --kit "$ID" --expect-sec "$SEC" --out "$ROOT/out/$ID/qc.json"
else
  node "$ROOT/tools/kit-gate/qc-kit.mjs" "$TARGET" --kit "$ID" --out "$ROOT/out/$ID/qc.json"
fi
echo "$LOG_TAG done $(date '+%F %T') rc=$?"
