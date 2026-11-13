#!/usr/bin/env bash
# rollback.sh — lùi trang chủ studio một lệnh.
#   bash tools/studio-ci/rollback.sh [--to <file.tgz>] [--dry-run]
# Mặc định: khôi phục sokinl-ai/data/site.json từ site.prev.json (không có thì ghi trang cũ
# /studio-3d-live.html), rồi kiểm health + ui-contract. --to: liệt kê bản sao lưu + in lệnh giải nén
# cần chạy tay (KHÔNG tự ghi đè mã).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1

TO=""
DRY=0
while [ $# -gt 0 ]; do
  case "$1" in
    --to) TO="${2:-}"; shift 2 ;;
    --dry-run) DRY=1; shift ;;
    -h|--help) sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "rollback: tham số lạ: $1" >&2; exit 64 ;;
  esac
done

BASE="http://127.0.0.1:4317"

if [ -n "$TO" ]; then
  if [ ! -f "$TO" ]; then echo "rollback: không thấy $TO" >&2; exit 1; fi
  echo "Bản sao lưu: $TO"
  echo "Nội dung (tóm tắt):"
  tar -tzf "$TO" | head -40 | sed 's/^/  /'
  echo "  ... ($(tar -tzf "$TO" | wc -l | tr -d ' ') mục)"
  echo ""
  echo "KHÔNG tự ghi đè mã. Chạy tay nếu chắc chắn:"
  echo "  mkdir -p sokinl-ai/backup/restore-$(date +%Y%m%d-%H%M%S)"
  echo "  tar -xzf \"$TO\" -C sokinl-ai"
  echo "  bash tools/studio-ci/ci.sh --base $BASE --home / --only health,ui-contract"
  [ "$DRY" = "1" ] && echo "(dry-run: không thực hiện gì)"
  exit 0
fi

PREV="sokinl-ai/data/site.prev.json"
CUR="sokinl-ai/data/site.json"
if [ -f "$PREV" ]; then
  echo "Khôi phục $CUR từ $PREV"
  TARGET="$(node -e 'process.stdout.write(String(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).home||"/studio-3d-live.html"))' "$PREV")"
else
  echo "Không có $PREV — ghi trang cũ mặc định."
  TARGET="/studio-3d-live.html"
fi
echo "  home sẽ lùi về: $TARGET"

if [ "$DRY" = "1" ]; then
  echo "(dry-run: không ghi file, không kiểm)"
  exit 0
fi

if [ -f "$PREV" ]; then
  cp "$PREV" "$CUR"
else
  node -e 'require("fs").writeFileSync(process.argv[1], JSON.stringify({home:"/studio-3d-live.html",releasedAt:new Date().toISOString(),note:"rollback mặc định" },null,2)+"\n")' "$CUR"
fi
echo "Đã ghi $CUR"

echo ""
echo "Kiểm sau lùi: health + ui-contract"
if bash tools/studio-ci/ci.sh --base "$BASE" --home / --only health,ui-contract; then
  echo "ROLLBACK OK: $TARGET"
  exit 0
fi
echo "CẢNH BÁO: kiểm sau rollback FAIL — cần người xem ngay (xem tmp/ci/logs/)."
exit 1
