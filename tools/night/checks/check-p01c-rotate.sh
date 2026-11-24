#!/bin/bash
# Bộ kiểm độc lập P01c: ca 00h xoay ngày khi anh bỏ hoặc chờ duyệt quá hạn; ca 20h ghi since + báo lỗi metrics.
# Tác giả: Claude (quản lý), 24/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
F="$WS/tools/youtube/run-shift.mjs"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
node --check "$F" && ok syntax || bad syntax
for pat in "approvalMaxDays" "owner-skip" "approval-expired" "awaitingApprovalSince" "Metrics LỖI" "metricsOk" "approve --current"; do
  grep -qF "$pat" "$F" && ok "has:$pat" || bad "has:$pat"
done
grep -q 'Chờ anh duyệt' "$F" && ok keeps-old-log || bad keeps-old-log
out=$(cd "$WS" && node --test tools/youtube/run-shift.test.mjs 2>&1); p=$(echo "$out" | grep -E '^ℹ pass ' | awk '{print $3}'); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}')
[ "${x:-1}" = 0 ] && [ "${p:-0}" -ge 20 ] && ok "tests ($p)" || bad "tests (pass=$p fail=$x, cần >= 20)"
out=$(cd "$WS" && node --test tools/youtube/shift-run.test.mjs 2>&1); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}')
[ "${x:-1}" = 0 ] && ok shift-run-tests || bad "shift-run-tests (fail=$x)"
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
