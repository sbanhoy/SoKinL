#!/bin/bash
# P03 — đưa file cấu hình có khoá ra khỏi git (không xoá file trên đĩa, không commit).
# Soạn: Claude (Mac), 24/11/2026. Anh Long (hoặc Claude PC theo lệnh anh) chạy.
#
#   bash tools/secrets/p03-untrack.sh --dry   # chỉ in sẽ làm gì
#   bash tools/secrets/p03-untrack.sh         # làm thật: .gitignore + git rm --cached + file mẫu
#
# Sau đó cần 1 commit (anh duyệt) để HEAD không còn file. Lịch sử cũ (commit c44ed0f) VẪN còn khoá:
# vì vậy phải xoay khoá (p03-rotate-cc-key.sh) — khoá cũ bị thu hồi thì lịch sử hết nguy hiểm.
set -euo pipefail
WS="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$WS"
DRY=0; [ "${1:-}" = "--dry" ] && DRY=1
CFG=.agents/config/dsh-headless-cc.yml
EX=.agents/config/dsh-headless-cc.example.yml
UNTRACK=("$CFG" "sokinl-ai-flow/.access-token")
MARK="# P03 (24/11/2026): cấu hình có khoá, không đưa vào git"

run() { if [ $DRY -eq 1 ]; then echo "[dry] $*"; else "$@"; fi; }

if grep -qxF "$MARK" .gitignore; then echo ".gitignore đã có khối P03"; else
  echo "thêm khối P03 vào .gitignore ($CFG, .agents/config/*.bak-*, *.bak-p03-*)"
  [ $DRY -eq 1 ] || printf '\n%s\n%s\n%s\n%s\n' "$MARK" "$CFG" ".agents/config/*.bak-*" "*.bak-p03-*" >> .gitignore
fi

for f in "${UNTRACK[@]}"; do
  if git ls-files --error-unmatch "$f" >/dev/null 2>&1; then run git rm --cached -q -- "$f"; echo "bỏ theo dõi: $f"
  else echo "không còn được theo dõi: $f"; fi
done

# File mẫu giữ cấu trúc cho máy khác, thay khoá bằng chỗ trống
if [ $DRY -eq 1 ]; then echo "[dry] tạo $EX (khoá thay bằng <CC_API_KEY>)"; else
  python3 - "$CFG" "$EX" <<'PY'
import re, sys
src, dst = sys.argv[1], sys.argv[2]
t = open(src).read()
t = re.sub(r'Authorization:\s*"Bearer[^"]*"', 'Authorization: "Bearer <CC_API_KEY>"', t)
open(dst, "w").write(t)
PY
  grep -q '<CC_API_KEY>' "$EX" && echo "đã tạo $EX"
fi

echo "--- git status các file liên quan:"
git status --porcelain -- .gitignore "$CFG" "$EX" sokinl-ai-flow/.access-token .agents/config/ | head -20
echo "Chưa commit. Bước kế: commit (anh duyệt), rồi xoay khoá."
