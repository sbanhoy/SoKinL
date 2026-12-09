#!/bin/bash
# Bộ kiểm độc lập cho tools/core/render-lock.sh (P14). Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này. Chạy: bash tools/night/checks/check-render-lock.sh
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
RL() { bash "$WS/tools/core/render-lock.sh" "$@"; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
C="$T/claims/render"; A="$T/archive"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
mkdir -p "$C"

# live: pid còn sống (chính shell này)
echo "$$ $(date +%s) claude live-kit" > "$C/claude-rab-live.lock"
# dead: pid chết
sleep 0 & dp=$!; wait $dp
echo "$dp $(date +%s) claude dead-kit" > "$C/claude-rab-dead.lock"
# old-dir: thư mục kiểu cũ, không pid, cũ hơn 8h
mkdir "$C/documentary"; touch -t 202611050000 "$C/documentary"
# new-dir: thư mục không pid nhưng mới tạo (< 8h) -> giữ
mkdir "$C/fresh"

out=$(RL status --dir "$C" 2>&1); rc=$?
[ $rc -eq 0 ] && ok status-rc || bad "status-rc ($rc)"
echo "$out" | grep -q 'claude-rab-live.lock.*live'   && ok status-live   || bad status-live
echo "$out" | grep -q 'claude-rab-dead.lock.*orphan' && ok status-dead   || bad status-dead
echo "$out" | grep -q 'documentary.*orphan'          && ok status-olddir || bad status-olddir
echo "$out" | grep -q 'fresh.*live'                  && ok status-fresh  || bad status-fresh

RL reap --dir "$C" --archive "$A" >/dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && ok reap-rc || bad "reap-rc ($rc)"
[ -f "$C/claude-rab-live.lock" ] && ok keep-live || bad keep-live
[ -d "$C/fresh" ] && ok keep-fresh || bad keep-fresh
[ ! -e "$C/claude-rab-dead.lock" ] && [ ! -e "$C/documentary" ] && ok removed-orphans || bad removed-orphans
[ "$(find "$A" -name 'claude-rab-dead.lock' | wc -l | tr -d ' ')" = 1 ] && [ "$(find "$A" -type d -name documentary | wc -l | tr -d ' ')" = 1 ] \
  && ok archived || bad archived
[ -d "$C" ] && ok keeps-claims-dir || bad keeps-claims-dir

RL reap --dir "$T/khong-co" --archive "$A" >/dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && ok missing-dir || bad "missing-dir ($rc)"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS 12/12" || echo "KẾT LUẬN: FAIL"
exit $fail
