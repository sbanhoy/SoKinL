#!/usr/bin/env bash
# disk-top.sh — nhìn nhanh cái gì đang chiếm đĩa trên máy này.
#
#   bash tools/disk-top.sh              # xem (không xoá gì)
#   bash tools/disk-top.sh --snapshots  # xem các APFS local snapshot đang giữ
#
# Chỉ đọc. Không xoá, không cần sudo.
set -uo pipefail
SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/.." && pwd -P)"

printf 'Ổ đĩa:\n'
df -h /System/Volumes/Data | awk 'NR==1{print "  "$0} NR==2{print "  "$0}'

printf '\nWorkspace (%s):\n' "$ROOT"
du -sh "$ROOT" 2>/dev/null | awk '{print "  tổng: "$1}'
du -sh "$ROOT"/*/ 2>/dev/null | sort -h | tail -8 | while IFS=$'\t' read -r size path; do
  printf '  %-52s %s\n' "$(basename "$path")" "$size"
done

printf '\nThư mục nặng ngoài workspace:\n'
for d in "$HOME/.agentvid" "$HOME/.dsh" "$HOME/Library/Caches" "$HOME/Movies" "$HOME/Downloads" /Applications; do
  [ -e "$d" ] || continue
  printf '  %-52s %s\n' "$d" "$(du -sh "$d" 2>/dev/null | cut -f1)"
done

snaps=$(tmutil listlocalsnapshots / 2>/dev/null | grep -c "com.apple" || true)
printf '\nAPFS local snapshot (Time Machine cục bộ): %s bản\n' "${snaps:-0}"
tmutil listlocalsnapshots / 2>/dev/null | grep "com.apple" | tail -4 | sed 's/^/  /'

if [ "${1:-}" = "--snapshots" ]; then
  printf '\nDọn snapshot cũ (giữ 1 bản mới nhất, KHÔNG cần sudo):\n'
  tmutil listlocalsnapshots / 2>/dev/null | grep -oE '[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{6}' | head -n -1 | while read -r d; do
    printf '  tmutil deletelocalsnapshots %s\n' "$d"
  done
fi

cat <<'TXT'

Gợi ý (theo thứ tự ăn nhiều):
  1. Snapshot 4 giờ/lần (com.sokinl.apfs-snapshot) giữ mọi thay đổi của render — đổi sang 24 giờ/lần:
       bash tools/apfs-snapshot.sh schedule remove
       # rồi thêm lại với StartInterval 86400 nếu vẫn muốn có bản khôi phục
  2. Video cũ: bash tools/disk-top.sh  → xem project nào > 300 MB, archive rồi xoá renders/raw.
  3. Bản cài: /Applications 14 GB — bỏ app không dùng.
TXT
