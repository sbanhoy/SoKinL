#!/usr/bin/env bash
# root-lint — báo ĐỎ khi gốc repo có mục lạ (không nằm trong tools/root-allow.txt).
# Luật: map/luat/goc-repo.md. Chạy tay, trong pre-commit (tools/githooks/pre-commit) và trong bộ kiểm.
#   bash tools/root-lint.sh          # exit 1 nếu có mục lạ
#   bash tools/root-lint.sh --list   # in danh sách được phép
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ALLOW="$ROOT/tools/root-allow.txt"
[ -f "$ALLOW" ] || { echo "root-lint: thiếu $ALLOW" >&2; exit 2; }
allowed="$(grep -vE '^\s*(#|$)' "$ALLOW")"
[ "${1:-}" = "--list" ] && { printf '%s\n' "$allowed"; exit 0; }
la=()
while IFS= read -r n; do
  [ "$n" = ".git" ] && continue
  printf '%s\n' "$allowed" | grep -qxF -- "$n" || la+=("$n")
done < <(ls -A1 "$ROOT")
if [ "${#la[@]}" -gt 0 ]; then
  echo "root-lint ĐỎ: ${#la[@]} mục lạ ở gốc repo:"
  printf '  - %s\n' "${la[@]}"
  echo "Sửa: chuyển vào work/<ngày>-<việc>/ (hàng đang dựng), tmp/ (nháp), _archive/ (đồ cũ);"
  echo "hoặc nếu thật cần ở gốc: thêm tên vào tools/root-allow.txt kèm lý do (map/luat/goc-repo.md)."
  exit 1
fi
echo "root-lint XANH: gốc repo chỉ có mục được phép ($(printf '%s\n' "$allowed" | wc -l | tr -d ' ') tên)."
