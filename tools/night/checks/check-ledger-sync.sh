#!/bin/bash
# Bộ kiểm độc lập cho tools/night/ledger-sync.mjs (P13). Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này. Chạy: bash tools/night/checks/check-ledger-sync.sh
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
L() { node "$WS/tools/night/ledger-sync.mjs" "$@"; }
R="$T/runs"; O="$T/ledger.csv"
HDR='id,started,finished,sec,exit,result_status,qc_pass,qc_total,note'
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
d() { date -r "$1" '+%F %T'; }

mkdir -p "$R/a" "$R/b" "$R/c" "$R/d"
# a: xong, QC 2/2
echo 1700000000 > "$R/a/started"; echo 1700000100 > "$R/a/finished"; echo 0 > "$R/a/exit"
echo '{"status":"done","files":[],"qc":[]}' > "$R/a/RESULT.json"
echo '{"task":"a","total":2,"failed":0,"checks":[]}' > "$R/a/QC.json"
# b: hỏng, exit 1, QC 1/3
echo 1700001000 > "$R/b/started"; echo 1700001060 > "$R/b/finished"; echo 1 > "$R/b/exit"
echo '{"status":"failed","files":[],"qc":[]}' > "$R/b/RESULT.json"
echo '{"task":"b","total":3,"failed":2,"checks":[]}' > "$R/b/QC.json"
# c: đang chạy (có started, chưa có exit)
echo 1700002000 > "$R/c/started"
# d: không started, chỉ có RESULT.md
echo 'status=done' > "$R/d/RESULT.md"
# sổ cũ: dòng zz-old không còn thư mục run, ghi chú có dấu phẩy -> phải giữ nguyên
printf '%s\n%s\n%s\n' "$HDR" 'zz-old,2026-11-01 00:00:00,,,,done,1,1,"ghi chú, có phẩy"' 'a,,,,,missing,,,"ghi chú cũ của a"' > "$O"

if L --runs "$R" --out "$O"; then ok run; else bad run; fi
[ "$(head -1 "$O")" = "$HDR" ] && ok header || bad header
grep -qF "a,$(d 1700000000),$(d 1700000100),100,0,done,2,2," "$O" && ok row-a || bad row-a
grep -qF "b,$(d 1700001000),$(d 1700001060),60,1,failed,1,3," "$O" && ok row-b || bad row-b
grep -E '^c,' "$O" | grep -qF ',running,' && ok row-c || bad row-c
grep -E '^d,' "$O" | grep -qF ',missing,' && ok row-d || bad row-d
grep -qxF 'zz-old,2026-11-01 00:00:00,,,,done,1,1,"ghi chú, có phẩy"' "$O" && ok keep-old || bad keep-old
grep -E '^a,' "$O" | grep -qF '"ghi chú cũ của a"' && ok keep-note || bad keep-note
[ "$(grep -c '^a,' "$O")" = 1 ] && ok no-dup || bad no-dup
[ "$(tail -n +2 "$O" | wc -l | tr -d ' ')" = 5 ] && ok count || bad "count ($(tail -n +2 "$O" | wc -l | tr -d ' '))"
c1=$(cksum < "$O"); L --runs "$R" --out "$O" >/dev/null 2>&1
[ "$(cksum < "$O")" = "$c1" ] && ok idempotent || bad idempotent
L --runs "$T/khong-co" --out "$T/x.csv" >/dev/null 2>&1; r=$?
[ "$r" -eq 2 ] && ok missing-runs || bad "missing-runs (rc=$r)"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS 12/12" || echo "KẾT LUẬN: FAIL"
exit $fail
