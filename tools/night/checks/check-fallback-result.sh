#!/bin/bash
# Bộ kiểm độc lập cho tools/night/fallback-result.mjs (P07 lớp 1). Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này. Chạy: bash tools/night/checks/check-fallback-result.sh
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
F() { node "$WS/tools/night/fallback-result.mjs" "$@"; }
RC() { node "$WS/tools/night/result-check.mjs" "$@"; }
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
has() { grep -Eq "\"$2\" *: *\"$3\"" "$1"; }

# 1. timeout: perl alarm -> exit 142
mkdir "$T/a"; echo 142 > "$T/a/exit"; : > "$T/a/out.txt"; : > "$T/a/err.txt"
if F "$T/a" && RC "$T/a/RESULT.json" >/dev/null && has "$T/a/RESULT.json" reason timeout \
   && has "$T/a/RESULT.json" source wrapper-fallback && has "$T/a/RESULT.json" status failed && test -f "$T/a/RESULT.md"
then ok timeout; else bad timeout; fi

# 2. max_tokens trong out.txt
mkdir "$T/b"; echo 1 > "$T/b/exit"; echo '{"type":"turn","stopReason":"max_tokens"}' > "$T/b/out.txt"; : > "$T/b/err.txt"
if F "$T/b" && has "$T/b/RESULT.json" reason max_tokens; then ok max_tokens; else bad max_tokens; fi

# 3. RESULT.json hợp lệ thì giữ nguyên, exit 0
mkdir "$T/c"; echo 0 > "$T/c/exit"; echo '{"status":"done","files":[],"qc":[]}' > "$T/c/RESULT.json"
c0=$(cksum < "$T/c/RESULT.json")
if F "$T/c" && [ "$(cksum < "$T/c/RESULT.json")" = "$c0" ]; then ok keep-valid; else bad keep-valid; fi

# 4. chưa có file exit (đang chạy) -> exit 3, không ghi gì
mkdir "$T/d"; F "$T/d" >/dev/null 2>&1; r=$?
if [ "$r" -eq 3 ] && [ ! -e "$T/d/RESULT.json" ]; then ok running; else bad "running (rc=$r)"; fi

# 5. RESULT.json sai hợp đồng -> đổi tên RESULT.invalid.json, ghi bản fallback
mkdir "$T/e"; echo 0 > "$T/e/exit"; echo '{"status":"xong"}' > "$T/e/RESULT.json"
if F "$T/e" && test -f "$T/e/RESULT.invalid.json" && has "$T/e/RESULT.json" reason invalid_result \
   && RC "$T/e/RESULT.json" >/dev/null
then ok invalid; else bad invalid; fi

# 6. crash, không được chép nội dung err/out vào RESULT (chống lộ token)
mkdir "$T/f"; echo 1 > "$T/f/exit"; echo 'Authorization: Bearer SECRET_X_123' > "$T/f/err.txt"; echo 'SECRET_Y_456' > "$T/f/out.txt"
if F "$T/f" && has "$T/f/RESULT.json" reason crash \
   && ! grep -q 'SECRET_' "$T/f/RESULT.json" "$T/f/RESULT.md"
then ok no-leak; else bad no-leak; fi

# 7. exit 0 nhưng không có RESULT -> no_result
mkdir "$T/g"; echo 0 > "$T/g/exit"
if F "$T/g" && has "$T/g/RESULT.json" reason no_result; then ok no_result; else bad no_result; fi

# 8. RESULT.md có sẵn (worker viết) thì không ghi đè
mkdir "$T/h"; echo 1 > "$T/h/exit"; echo 'BAN CUA WORKER' > "$T/h/RESULT.md"
if F "$T/h" && grep -qx 'BAN CUA WORKER' "$T/h/RESULT.md" && test -f "$T/h/RESULT.json"; then ok keep-md; else bad keep-md; fi

# 9. thiếu tham số -> exit 2
F >/dev/null 2>&1; r=$?
if [ "$r" -eq 2 ]; then ok usage; else bad "usage (rc=$r)"; fi

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS 9/9" || echo "KẾT LUẬN: FAIL"
exit $fail
