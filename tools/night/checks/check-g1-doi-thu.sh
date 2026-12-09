#!/bin/bash
# Bộ kiểm cho task g1-doi-thu-2611. Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Chạy: bash tools/night/checks/check-g1-doi-thu.sh [file-báo-cáo]
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
F="${1:-$WS/work/2026-11-30-g1/BAO-CAO.md}"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }

if [ ! -f "$F" ]; then bad "file báo cáo tồn tại ($F)"; echo "RESULT: FAIL"; exit 1; fi
ok "file báo cáo tồn tại"

n=$(wc -l < "$F" | tr -d ' ')
[ "$n" -le 150 ] && ok "≤150 dòng ($n)" || bad "quá 150 dòng ($n)"

# kênh: dòng có URL kênh youtube (@handle, /channel/, /c/, /user/), đếm URL kênh khác nhau
ch=$(grep -Eo 'https://(www\.)?youtube\.com/(@[A-Za-z0-9_.-]+|channel/[A-Za-z0-9_-]+|c/[A-Za-z0-9_.-]+|user/[A-Za-z0-9_.-]+)' "$F" | tr 'A-Z' 'a-z' | sort -u | wc -l | tr -d ' ')
[ "$ch" -ge 15 ] && ok "≥15 kênh ($ch URL kênh)" || bad "chỉ $ch URL kênh, cần ≥15"

# dòng có số liệu (số + sub/view/lượt/ngày yyyy-mm-dd/%) phải có https:// hoặc "chưa kiểm"
miss=$(grep -nE '([0-9][0-9.,]*[KkMm]? *(sub|view|lượt|người đăng ký|subscribers))|[0-9]{4}-[0-9]{2}-[0-9]{2}|[0-9]+ *%' "$F" \
  | grep -v 'https://' | grep -vi 'chưa kiểm' | grep -vE '^[0-9]+:(#|<!--)' || true)
if [ -z "$miss" ]; then ok "dòng có số liệu đều có URL hoặc 'chưa kiểm'"; else bad "dòng số liệu thiếu URL:"; echo "$miss" | head -10; fi

c=$(grep -cE '^#{1,6} *5 đề tập 1' "$F")
[ "$c" -eq 1 ] && ok "đúng 1 mục '5 đề tập 1'" || bad "mục '5 đề tập 1' có $c (cần đúng 1)"
if [ "$c" -eq 1 ]; then
  d=$(awk '/^#{1,6} *5 đề tập 1/{f=1;next} /^#{1,6} /{f=0} f' "$F" | grep -cE '^ *([1-5][.)]|[-*] *\*?\*?[1-5][.)]?)')
  [ "$d" -eq 5 ] && ok "mục đề có 5 mục đánh số 1-5" || bad "mục đề có $d dòng đánh số (cần 5)"
fi

grep -qE '^#{1,6} *Lệch spec' "$F" && ok "có mục 'Lệch spec'" || bad "thiếu mục 'Lệch spec'"

[ $fail -eq 0 ] && { echo "RESULT: PASS"; exit 0; } || { echo "RESULT: FAIL"; exit 1; }
