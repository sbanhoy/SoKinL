#!/bin/bash
# Bộ kiểm độc lập cho tools/night/token-log.mjs (P18). Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này. Chạy: bash tools/night/checks/check-token-log.sh
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
TL() { node "$WS/tools/night/token-log.mjs" "$@"; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
S="$T/sessions"; O="$T/token-usage.csv"; CWD="/x/Content Creater"
HDR='timestamp,run_id,task,status,model,conversation_id,input_tokens,output_tokens,thinking_tokens,cache_read_tokens,total_tokens,duration_seconds,num_turns,exit_code'
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
mkdir -p "$S" "$T/runs/r1" "$T/runs/r2" "$T/runs/r3"
sess() { # file cwd createdAtMs in out cache
  printf '{"record":{"identity":{"cwd":"%s","createdAt":%s},"rows":{"tokenUsage":{"val":{"totals":{"uncachedInputTokens":%s,"outputTokens":%s,"cacheReadTokens":%s,"cacheWriteTokens":0}}}}}}' \
    "$2" "$3" "$4" "$5" "$6" > "$S/$1"
}
sess session-aaaaaaaa-1111-2222-3333-444444444444.json "$CWD"      1700000001500 100 20 3000   # khớp r1
sess session-bbbbbbbb-1111-2222-3333-444444444444.json "/khac"      1700000001200 9 9 9          # sai cwd
sess session-cccccccc-1111-2222-3333-444444444444.json "$CWD"      1700000900000 7 7 7          # sai giờ
printf '%s\n' "$HDR" > "$O"

# r1: có phiên khớp
echo 1700000000 > "$T/runs/r1/started"; echo 1700000060 > "$T/runs/r1/finished"; echo 0 > "$T/runs/r1/exit"
echo '{"status":"done","files":[],"qc":[]}' > "$T/runs/r1/RESULT.json"
# r2: không có phiên nào khớp
echo 1700500000 > "$T/runs/r2/started"; echo 1700500030 > "$T/runs/r2/finished"; echo 1 > "$T/runs/r2/exit"

TL "$T/runs/r1" --sessions "$S" --out "$O" --cwd "$CWD"; r=$?
[ $r -eq 0 ] && ok r1-rc || bad "r1-rc ($r)"
row=$(grep -E '^[^,]*,r1,' "$O")
[ -n "$row" ] && ok r1-row || bad r1-row
echo "$row" | grep -qF ',.agents/tasks/r1.md,done,' && ok r1-task-status || bad r1-task-status
echo "$row" | grep -qF ',aaaaaaaa-1111-2222-3333-444444444444,100,20,0,3000,3120,60,' && ok r1-tokens || bad "r1-tokens: $row"
echo "$row" | grep -qE ',0$' && ok r1-exit || bad r1-exit

TL "$T/runs/r2" --sessions "$S" --out "$O" --cwd "$CWD"; r=$?
[ $r -eq 0 ] && ok r2-rc || bad "r2-rc ($r)"
row2=$(grep -E '^[^,]*,r2,' "$O")
echo "$row2" | grep -qF ',.agents/tasks/r2.md,missing,' && ok r2-status || bad "r2-status: $row2"
echo "$row2" | grep -qE ',,,,,,,30,,1$' && ok r2-no-fake-tokens || bad "r2-no-fake-tokens: $row2"

c1=$(cksum < "$O"); TL "$T/runs/r1" --sessions "$S" --out "$O" --cwd "$CWD" >/dev/null 2>&1
[ "$(cksum < "$O")" = "$c1" ] && ok idempotent || bad idempotent
[ "$(head -1 "$O")" = "$HDR" ] && [ "$(wc -l < "$O" | tr -d ' ')" = 3 ] && ok header-count || bad header-count

# sổ chưa tồn tại -> tự tạo kèm header
TL "$T/runs/r1" --sessions "$S" --out "$T/moi.csv" --cwd "$CWD" >/dev/null 2>&1
[ "$(head -1 "$T/moi.csv" 2>/dev/null)" = "$HDR" ] && ok new-file || bad new-file
# chưa có exit -> exit 3, không ghi
TL "$T/runs/r3" --sessions "$S" --out "$O" --cwd "$CWD" >/dev/null 2>&1; r=$?
[ $r -eq 3 ] && ! grep -qE '^[^,]*,r3,' "$O" && ok running || bad "running ($r)"
TL >/dev/null 2>&1; r=$?
[ $r -eq 2 ] && ok usage || bad "usage ($r)"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS 13/13" || echo "KẾT LUẬN: FAIL"
exit $fail
