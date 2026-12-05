#!/usr/bin/env bash
# Typecheck kitlg/ + Root.tsx trong một dự án remotion bất kỳ (tham số 1). Mượn từ goi-component/typecheck.sh.
# nên mượn tsc của tools/ và @types/react của sokinl-house qua một tsconfig tạm trong /tmp. Không cài gì, không sửa dự án.
# Kết quả: in "TYPECHECK kitlg PASS" (0 lỗi trong kitlg/ + Root.tsx) hoặc "FAIL n" kèm lỗi. Lỗi sẵn có của gu/ và thu2lg*/ bị bỏ qua
# (gu-kit là tầng đóng băng, không thuộc phạm vi).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../../.." && pwd)"
PROJ="$(cd "${1:?cần thư mục remotion của skill}" && pwd)"
TSC="$ROOT/tools/node_modules/typescript/bin/tsc"
TYPES="$ROOT/sokinl-house/node_modules/@types"
TMP="$(mktemp -d /tmp/kitlg-tsc.XXXX)"
cat > "$TMP/tsconfig.json" <<JSON
{
  "extends": "$PROJ/tsconfig.json",
  "compilerOptions": {
    "noEmit": true,
    "baseUrl": "$PROJ",
    "typeRoots": ["$TYPES"],
    "types": [],
    "paths": {"react": ["$TYPES/react"], "react/*": ["$TYPES/react/*"], "react-dom": ["$TYPES/react-dom"]}
  },
  "include": ["$PROJ/src/kitlg/**/*", "$PROJ/src/Root.tsx"]
}
JSON
OUT="$(node "$TSC" -p "$TMP/tsconfig.json" 2>&1 || true)"
rm -rf "$TMP"
ERR="$(printf '%s\n' "$OUT" | grep -E '^src/(kitlg/|Root\.tsx)|/src/(kitlg/|Root\.tsx)' | grep 'error TS' || true)"
N=$(printf '%s' "$ERR" | grep -c 'error TS' || true)
if [ "$N" = "0" ]; then echo "TYPECHECK kitlg PASS (0 lỗi trong kitlg/ + Root.tsx)"; else printf '%s\n' "$ERR"; echo "TYPECHECK kitlg FAIL $N"; exit 1; fi
