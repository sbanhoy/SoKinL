#!/bin/bash
# Bộ kiểm độc lập P06: tools/night/gate-lock.mjs khoá hash các bộ kiểm. Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
GL() { node "$WS/tools/night/gate-lock.mjs" "$@"; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
R="$T/ws"; L="$T/lock.json"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
mkdir -p "$R/tools/night/checks/fixtures" "$R/tools/studio-ci/checks" "$R/tools/kit-gate/sub" "$R/tools/kit-gate/node_modules/x" "$R/tools/other"
echo a > "$R/tools/night/checks/a.sh"; echo t > "$R/tools/night/checks/fixtures/t.json"
echo b > "$R/tools/studio-ci/checks/b.mjs"; echo c > "$R/tools/kit-gate/sub/c.mjs"
echo nm > "$R/tools/kit-gate/node_modules/x/i.js"; echo o > "$R/tools/other/o.mjs"

GL snapshot --root "$R" --out "$L"; r=$?
[ $r -eq 0 ] && [ -s "$L" ] && ok snapshot || bad "snapshot ($r)"
node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1]));const f=j.files||j;const k=Object.keys(f);process.exit(k.length===4&&k.includes("tools/night/checks/a.sh")&&k.includes("tools/night/checks/fixtures/t.json")&&!k.some(x=>x.includes("node_modules")||x.includes("tools/other"))?0:1)' "$L" \
  && ok scope-4-files || bad scope-4-files
GL verify --root "$R" --lock "$L" >/dev/null 2>&1; r=$?
[ $r -eq 0 ] && ok verify-clean || bad "verify-clean ($r)"

echo a2 > "$R/tools/night/checks/a.sh"
out=$(GL verify --root "$R" --lock "$L" 2>&1); r=$?
[ $r -eq 1 ] && echo "$out" | grep -q 'tools/night/checks/a.sh' && ok detect-changed || bad "detect-changed ($r)"
echo a > "$R/tools/night/checks/a.sh"

echo n > "$R/tools/studio-ci/checks/new.mjs"
out=$(GL verify --root "$R" --lock "$L" 2>&1); r=$?
[ $r -eq 1 ] && echo "$out" | grep -q 'new.mjs' && ok detect-added || bad "detect-added ($r)"
rm "$R/tools/studio-ci/checks/new.mjs"

mv "$R/tools/kit-gate/sub/c.mjs" "$T/c.bak"
out=$(GL verify --root "$R" --lock "$L" 2>&1); r=$?
[ $r -eq 1 ] && echo "$out" | grep -q 'c.mjs' && ok detect-missing || bad "detect-missing ($r)"
mv "$T/c.bak" "$R/tools/kit-gate/sub/c.mjs"

echo o2 > "$R/tools/other/o.mjs"
GL verify --root "$R" --lock "$L" >/dev/null 2>&1; r=$?
[ $r -eq 0 ] && ok ignore-outside || bad "ignore-outside ($r)"

GL verify --root "$R" --lock "$T/khong-co.json" >/dev/null 2>&1; r=$?
[ $r -eq 2 ] && ok missing-lock || bad "missing-lock ($r)"
GL >/dev/null 2>&1; r=$?
[ $r -eq 2 ] && ok usage || bad "usage ($r)"
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS 9/9" || echo "KẾT LUẬN: FAIL"
exit $fail
