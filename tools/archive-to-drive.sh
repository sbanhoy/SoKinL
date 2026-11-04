#!/usr/bin/env bash
# archive-to-drive.sh — đẩy phần NẶNG của project cũ lên Google Drive rồi xoá bản local.
#
#   bash tools/archive-to-drive.sh                 # chỉ in kế hoạch (không đụng gì)
#   bash tools/archive-to-drive.sh --apply         # làm thật: tar → Drive → kiểm → xoá
#   bash tools/archive-to-drive.sh --days 60 --min-mb 200
#
# Nguyên tắc: GIỮ data/ (kịch bản, storyboard, timeline), out/master-*.mp4 (bản giao), poster.
# Chỉ archive + xoá phần tái tạo được: renders/ (bản trung gian), snapshots/, assets/raw/ (ảnh gốc).
# Drive: dùng thư mục Google Drive for desktop đang mount (không cần OAuth CLI).
set -uo pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/.." && pwd -P)"
DAYS=30
MIN_MB=200
APPLY=0
while [ $# -gt 0 ]; do
  case "$1" in
    --apply) APPLY=1 ;;
    --days) DAYS="$2"; shift ;;
    --min-mb) MIN_MB="$2"; shift ;;
    *) echo "tham số lạ: $1" >&2; exit 2 ;;
  esac
  shift
done

DRIVE="$(ls -d "$HOME"/Library/CloudStorage/GoogleDrive-*/ 2>/dev/null | head -1)"
if [ -z "$DRIVE" ]; then
  echo "✗ Không thấy Google Drive for desktop được mount (~/Library/CloudStorage/GoogleDrive-*)."
  echo "  Cách khác: gdrive account add   (rồi dùng gdrive upload) — hoặc gắn ổ ngoài."
  exit 1
fi
DEST="${DRIVE}My Drive/SoKinL-archive"
mkdir -p "$DEST" 2>/dev/null || { echo "✗ không ghi được $DEST"; exit 1; }

echo "Drive : $DEST"
echo "Điều kiện: project cũ hơn ${DAYS} ngày, phần nặng ≥ ${MIN_MB} MB"
echo

total=0
n=0
for dir in "$ROOT"/*/; do
  name="$(basename "$dir")"
  case "$name" in sokinl-ai|tools|.agents|node_modules) continue ;; esac
  [ -f "$dir/data/theme.json" ] || [ -f "$dir/index.html" ] || continue
  # tuổi: mtime của data/ (nội dung), không phải mtime thư mục
  ref="$dir/data"
  [ -d "$ref" ] || ref="$dir"
  age_days=$(( ( $(date +%s) - $(stat -f %m "$ref") ) / 86400 ))
  [ "$age_days" -ge "$DAYS" ] || continue
  heavy=0
  for sub in renders snapshots assets/raw; do
    [ -d "$dir/$sub" ] && heavy=$(( heavy + $(du -sm "$dir/$sub" 2>/dev/null | cut -f1) ))
  done
  [ "$heavy" -ge "$MIN_MB" ] || continue
  n=$((n+1)); total=$((total+heavy))
  printf '  %-46s %4s MB · %s ngày · %s\n' "$name" "$heavy" "$age_days" "$([ $APPLY = 1 ] && echo sẽ archive || echo kế hoạch)"
  if [ "$APPLY" = 1 ]; then
    tar_path="$DEST/${name}-$(date +%Y%m%d).tgz"
    ( cd "$dir" && tar -czf "$tar_path" renders snapshots assets/raw 2>/dev/null )
    if [ -s "$tar_path" ] && tar -tzf "$tar_path" >/dev/null 2>&1; then
      sz=$(du -h "$tar_path" | cut -f1)
      echo "    → $sz · kiểm OK · xoá bản local"
      rm -rf "$dir/renders" "$dir/snapshots" "$dir/assets/raw"
    else
      echo "    ✗ tar lỗi — GIỮ NGUYÊN bản local"
    fi
  fi
done

if [ "$n" = 0 ]; then
  echo "Không có project nào đủ điều kiện."
else
  echo
  printf '%s project · %s MB %s\n' "$n" "$total" "$([ $APPLY = 1 ] && echo 'đã đẩy lên Drive' || echo 'có thể giải phóng')"
fi

if [ "$APPLY" = 0 ] && [ "$n" -gt 0 ]; then
  echo
  echo "Chạy thật: bash tools/archive-to-drive.sh --apply"
fi
