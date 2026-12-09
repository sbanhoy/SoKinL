#!/bin/bash
# Bộ kiểm p44-truc-ca-so-moi-nhat-2711: ảnh chụp của task trực ca lấy 5 run có `finished` MỚI NHẤT,
# không phải 5 dòng cuối file (run-ledger.csv thật không xếp theo thời gian: dòng 27/11 nằm giữa, dòng 01/11 ở cuối).
# Mới nhất đứng trước. Dòng `finished` rỗng/hỏng xếp sau cùng. Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
export TZ=Asia/Ho_Chi_Minh
R="$T/ws"; mkdir -p "$R/.agents/tasks" "$R/.agents/state" "$R/map/kenh"; cp map/kenh/lo-trinh.md "$R/map/kenh/"
cat > "$R/.agents/state/run-ledger.csv" <<'EOF'
id,started,finished,sec,exit,result_status,qc_pass,qc_total,note
moi-3,2026-11-27 12:00:00,2026-11-27 12:30:00,1,0,done,1,1,
moi-1,2026-11-27 14:00:00,2026-11-27 14:30:00,1,0,done,1,1,
cu-a,2026-11-01 10:00:00,2026-11-01 10:30:00,1,0,done,1,1,
moi-5,2026-11-26 09:00:00,2026-11-26 09:30:00,1,0,failed,0,1,
moi-2,2026-11-27 13:00:00,2026-11-27 13:30:00,1,0,done,1,1,
hong,2026-11-27 15:00:00,,1,0,missing,,,
moi-4,2026-11-27 11:00:00,2026-11-27 11:30:00,1,0,done,1,1,
cu-b,2026-10-20 10:00:00,2026-10-20 10:30:00,1,0,done,1,1,
cu-c,2026-10-21 10:00:00,2026-10-21 10:30:00,1,0,done,1,1,
EOF
node tools/brain/truc-ca.mjs tao --shadow --root "$R" --now 2026-11-27T16:00:00+07:00 > "$T/o" 2>&1
F="$R/.agents/tasks/truc-ca-20261127-1600.md"
[ -f "$F" ] || { bad "tao-ca $(head -c 200 "$T/o")"; echo "KẾT LUẬN: FAIL"; exit 1; }
sec="$(sed -n '/5 run gần nhất/,/^## /p' "$F")"
got="$(echo "$sec" | grep -oE '^  - [a-z0-9-]+' | sed 's/^  - //' | tr '\n' ' ')"
[ "$got" = "moi-1 moi-2 moi-3 moi-4 moi-5 " ] && ok "5-run-moi-nhat-dung-thu-tu" || bad "5-run-moi-nhat: '$got'"
for x in cu-a cu-b cu-c hong; do echo "$sec" | grep -q -- "- $x " && bad "lot-$x" || ok "khong-$x"; done
bash tools/night/checks/check-p42-truc-ca-ngan-sach-2711.sh > "$T/p42" 2>&1 && ok "p42-van-xanh" || bad "p42-do $(grep FAIL "$T/p42" | head -2 | tr '\n' '|')"
[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
