#!/bin/bash
# Khởi động lại DSH an toàn: chờ app thoát, nối lại danh sách chat, rồi mở lại app.
#
# Vì sao cần: `~/.dsh/storages/workspace.json` là bộ nhớ của app. Nếu sửa file khi
# app đang chạy, lúc thoát app có thể ghi đè lại bản cũ trong RAM. Script này sửa
# SAU khi app đã thoát nên bản sửa không bị nuốt, rồi mở app đọc bản mới.
#
# Dùng: bash tools/dsh-relink-and-open.sh

set -u
cd "$(dirname "$0")/.." || exit 1

echo "1) Anh thoát hẳn DSH (Cmd+Q) rồi quay lại Terminal này."
read -r -p "   Xong thì bấm Enter..." _

# chờ tiến trình host nhả cổng 3080 (tối đa 30s)
for _ in $(seq 1 30); do
  if ! lsof -nP -iTCP:3080 -sTCP:LISTEN >/dev/null 2>&1; then break; fi
  sleep 1
done
if lsof -nP -iTCP:3080 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "   DSH vẫn còn chạy (cổng 3080). Anh thoát hẳn rồi chạy lại script này."
  exit 1
fi

echo "2) Nối lại danh sách chat theo ngày tạo..."
python3 tools/dsh-workspace-relink.py --apply || exit 1
python3 tools/dsh-workspace-relink.py | tail -4

echo "3) Mở lại DSH..."
open -a "DeepSeek Harness"
echo "   Xong. Đợi app lên rồi refresh trang https://dsh.kimminso.com/"
