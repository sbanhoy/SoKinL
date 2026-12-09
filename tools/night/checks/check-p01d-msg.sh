#!/bin/bash
# Bộ kiểm độc lập P01d: tin Telegram ca 20h/00h thành phiếu duyệt nhiều dòng. Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
F="$WS/tools/youtube/shift-run.sh"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
bash -n "$F" && ok syntax || bad syntax
for pat in "CHỜ ANH DUYỆT" "skip --current" "API YouTube lỗi" "waitingDays" "approvalMaxDays" "approveCmd" "metricsOk"; do
  grep -qF "$pat" "$F" && ok "has:$pat" || bad "has:$pat"
done
grep -qE "owner-skip|approval-expired" "$F" && ok has-rotate-reasons || bad has-rotate-reasons
# Dòng sổ máy đọc giữ nguyên định dạng
grep -qF "printf '%s | %s | ok=%s | action=%s | skipped=%s | yt=%s | kit=%s | rc=%s\n'" "$F" && ok log-format-kept || bad log-format-kept
out=$(cd "$WS" && node --test tools/youtube/shift-run.test.mjs 2>&1); p=$(echo "$out" | grep -E '^ℹ pass ' | awk '{print $3}'); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}')
[ "${x:-1}" = 0 ] && [ "${p:-0}" -ge 9 ] && ok "tests ($p)" || bad "tests (pass=$p fail=$x, cần >= 9)"
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
