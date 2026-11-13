#!/usr/bin/env bash
# Smoke test cho sokinl-ai/app/server.mjs — chạy instance TẠM cổng 4399, KHÔNG đụng cổng 4317.
# Mỗi lần chạy: khởi động server với SOKINL_SMOKE=1, kiểm 7 nhóm (a–g), in bảng PASS/FAIL.
# Exit 0 = tất cả PASS; 1 = có FAIL; 2 = không dựng được instance thử.
set -u

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PORT="${SOKINL_SMOKE_PORT:-4399}"
HOST="127.0.0.1"
BASE="http://$HOST:$PORT"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/sokinl-smoke.XXXXXX")"
LOG="$TMP/server.log"
PID=""
FAILED=0
declare -a NAMES=() RESULTS=() DETAILS=()

cleanup() {
  if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
    kill "$PID" 2>/dev/null || true
    for _ in 1 2 3 4 5 6 7 8 9 10; do
      kill -0 "$PID" 2>/dev/null || break
      sleep 0.2
    done
    kill -9 "$PID" 2>/dev/null || true
    wait "$PID" 2>/dev/null || true
  fi
  rm -rf "$TMP"
}
trap cleanup EXIT INT TERM

pass() { NAMES+=("$1"); RESULTS+=("PASS"); DETAILS+=("$2"); }
fail() { NAMES+=("$1"); RESULTS+=("FAIL"); DETAILS+=("$2"); FAILED=1; }
check() { if [ "$1" = "1" ]; then pass "$2" "$3"; else fail "$2" "$3"; fi; }

header() { grep -i "^$2:" "$1" 2>/dev/null | head -1 | tr -d '\r' | cut -d' ' -f2- ; }
body_has() { grep -qF -- "$2" "$1" 2>/dev/null; }

json_field() { # file, js-expression using `d`
  node -e 'const fs=require("fs");const d=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));const v=eval(process.argv[2]);process.stdout.write(v===undefined||v===null?"":String(v));' "$1" "$2" 2>/dev/null
}

decompress() { # encoding, in-file, out-file
  node -e '
    const z=require("zlib"),fs=require("fs");
    const [enc,inp,out]=process.argv.slice(1);
    const raw=fs.readFileSync(inp);
    fs.writeFileSync(out, enc==="br"?z.brotliDecompressSync(raw):enc==="gzip"?z.gunzipSync(raw):raw);
  ' "$1" "$2" "$3"
}

# Cổng thử phải trống — không giết tiến trình lạ.
if curl -sS -m 1 -o /dev/null "$BASE/api/health" 2>/dev/null; then
  echo "FAIL: cổng $PORT đang có tiến trình khác, không chạy smoke." >&2
  exit 2
fi

cd "$ROOT" || exit 2
SOKINL_SMOKE=1 PORT="$PORT" HOST="$HOST" SOKINL_HOME_PAGE=/studio-3d-live.html \
  node sokinl-ai/app/server.mjs >"$LOG" 2>&1 &
PID=$!

READY=0
for _ in $(seq 1 100); do
  if ! kill -0 "$PID" 2>/dev/null; then break; fi
  if curl -sS -m 1 -o /dev/null "$BASE/api/health" 2>/dev/null; then READY=1; break; fi
  sleep 0.2
done
if [ "$READY" != "1" ]; then
  echo "FAIL: instance thử không lên (xem log bên dưới)" >&2
  tail -40 "$LOG" >&2
  exit 2
fi

# ---------------------------------------------------------------- (a) nén trang chủ
CODE=$(curl -sS -o "$TMP/home.plain" -w '%{http_code}' -H 'Accept-Encoding: identity' "$BASE/")
CODE_ENC=$(curl -sS -D "$TMP/home.h" -o "$TMP/home.br" -w '%{http_code}' -H 'Accept-Encoding: br, gzip' "$BASE/")
ENC=$(header "$TMP/home.h" "Content-Encoding")
decompress "${ENC:-identity}" "$TMP/home.br" "$TMP/home.out"
if [ "$CODE" = "200" ] && [ "$CODE_ENC" = "200" ] && [ -n "$ENC" ] && cmp -s "$TMP/home.plain" "$TMP/home.out"; then
  pass "a. nén trang chủ /" "200, Content-Encoding=$ENC, giải nén trùng byte ($(wc -c <"$TMP/home.plain" | tr -d ' ') B)"
else
  fail "a. nén trang chủ /" "code=$CODE/$CODE_ENC enc=${ENC:-none} cmp=$(cmp -s "$TMP/home.plain" "$TMP/home.out" && echo same || echo diff)"
fi

# ---------------------------------------------------------------- (b) 404 có giao diện
CODE=$(curl -sS -D "$TMP/404.h" -o "$TMP/404.body" -w '%{http_code}' -H 'Accept: text/html' "$BASE/khong-co.html")
CT=$(header "$TMP/404.h" "Content-Type")
if [ "$CODE" = "404" ] && echo "$CT" | grep -q "text/html" && body_has "$TMP/404.body" "Về trang chủ"; then
  pass "b1. 404 trang điều hướng" "404 text/html + có 'Về trang chủ'"
else
  fail "b1. 404 trang điều hướng" "code=$CODE ct=$CT"
fi
CODE=$(curl -sS -D "$TMP/404js.h" -o "$TMP/404js.body" -w '%{http_code}' -H 'Accept: */*' "$BASE/khong-co.js")
CT=$(header "$TMP/404js.h" "Content-Type")
if [ "$CODE" = "404" ] && echo "$CT" | grep -q "text/plain" && ! body_has "$TMP/404js.body" "Về trang chủ"; then
  pass "b2. 404 asset thường" "404 text/plain, không trả trang HTML"
else
  fail "b2. 404 asset thường" "code=$CODE ct=$CT"
fi

# ---------------------------------------------------------------- (c) POST /api/route
curl -sS -o "$TMP/kits.json" "$BASE/api/kits"
CODE=$(curl -sS -o "$TMP/route.json" -w '%{http_code}' -H 'Content-Type: application/json' \
  --data '{"prompt":"Giải thích Wi-Fi 7 khác Wi-Fi 6 ở đâu"}' "$BASE/api/route")
KIT=$(json_field "$TMP/route.json" 'd.kit')
OK=$(json_field "$TMP/route.json" 'd.ok')
KIT_LISTED=$(node -e 'const fs=require("fs");const kits=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));process.stdout.write(kits.some(k=>k.id===process.argv[2])?"1":"0")' "$TMP/kits.json" "$KIT")
if [ "$CODE" = "200" ] && [ "$OK" = "true" ] && [ -n "$KIT" ] && [ "$KIT_LISTED" = "1" ]; then
  pass "c1. POST /api/route" "ok=$OK kit=$KIT (có trong /api/kits)"
else
  fail "c1. POST /api/route" "code=$CODE ok=$OK kit=$KIT listed=$KIT_LISTED"
fi
CODE=$(curl -sS -o "$TMP/route-empty.json" -w '%{http_code}' -H 'Content-Type: application/json' --data '{"prompt":"   "}' "$BASE/api/route")
check "$([ "$CODE" = "400" ] && echo 1 || echo 0)" "c2. /api/route prompt rỗng" "HTTP $CODE (mong đợi 400)"

# ---------------------------------------------------------------- (d) GET /api/eta
CODE=$(curl -sS -o "$TMP/eta.json" -w '%{http_code}' "$BASE/api/eta?kit=tech")
P50=$(json_field "$TMP/eta.json" 'd.p50Sec')
P90=$(json_field "$TMP/eta.json" 'd.p90Sec')
N=$(json_field "$TMP/eta.json" 'd.n')
SRC=$(json_field "$TMP/eta.json" 'd.source')
if [ "$CODE" = "200" ] && [ -n "$P50" ] && [ "$P50" -gt 0 ] 2>/dev/null && [ "$P90" -gt 0 ] 2>/dev/null; then
  pass "d. GET /api/eta?kit=tech" "p50=${P50}s p90=${P90}s n=$N source=$SRC"
else
  fail "d. GET /api/eta?kit=tech" "code=$CODE p50=${P50:-none} p90=${P90:-none} body=$(head -c 200 "$TMP/eta.json")"
fi

# ---------------------------------------------------------------- (e) đủ mẫu kit
CODE=$(curl -sS -o "$TMP/samples.json" -w '%{http_code}' "$BASE/api/kit-samples")
COUNT=$(json_field "$TMP/samples.json" 'Object.keys(d).length')
HAS_PROFILE=$(json_field "$TMP/samples.json" 'd["profile-intro"]?"1":"0"')
HAS_UNBOX=$(json_field "$TMP/samples.json" 'd["unboxing"]?"1":"0"')
RATIO_PROFILE=$(json_field "$TMP/samples.json" 'd["profile-intro"]?.ratio')
if [ "$CODE" = "200" ] && [ "$COUNT" -ge 41 ] 2>/dev/null && [ "$HAS_PROFILE" = "1" ] && [ "$HAS_UNBOX" = "1" ]; then
  pass "e. /api/kit-samples" "$COUNT kit, có profile-intro (ratio=$RATIO_PROFILE) + unboxing"
else
  fail "e. /api/kit-samples" "code=$CODE count=${COUNT:-0} profile=$HAS_PROFILE unboxing=$HAS_UNBOX"
fi

# ---------------------------------------------------------------- (f) SOKINL_HOME_PAGE
curl -sS -o "$TMP/home-env.html" -H 'Accept-Encoding: identity' "$BASE/"
if cmp -s "$TMP/home-env.html" sokinl-ai/web/studio-3d-live.html; then
  pass "f. SOKINL_HOME_PAGE" "/ trả đúng studio-3d-live.html (byte-identical)"
else
  fail "f. SOKINL_HOME_PAGE" "/ không trùng studio-3d-live.html"
fi

# ---------------------------------------------------------------- (g) Range mp4 mẫu
SAMPLE_URL=$(json_field "$TMP/samples.json" '(d["profile-intro"]&&d["profile-intro"].masters&&d["profile-intro"].masters[0]&&d["profile-intro"].masters[0].mp4)||"/media/samples/profile-intro.mp4"')
CODE=$(curl -sS -D "$TMP/range.h" -o "$TMP/range.bin" -w '%{http_code}' -r 0-1023 "$BASE$SAMPLE_URL")
ENC=$(header "$TMP/range.h" "Content-Encoding")
CL=$(header "$TMP/range.h" "Content-Length")
if [ "$CODE" = "206" ] && [ -z "$ENC" ] && [ "$CL" = "1024" ]; then
  pass "g. Range mp4 mẫu" "206, không Content-Encoding, $SAMPLE_URL (1024 B)"
else
  fail "g. Range mp4 mẫu" "code=$CODE enc=${ENC:-none} cl=${CL:-none} url=$SAMPLE_URL"
fi

# ---------------------------------------------------------------- bảng kết quả
echo
echo "== SOKINL SERVER SMOKE (cổng $PORT) =="
for i in "${!NAMES[@]}"; do
  printf '%-5s %-28s %s\n' "${RESULTS[$i]}" "${NAMES[$i]}" "${DETAILS[$i]}"
done
echo "--------------------------------------"
if [ "$FAILED" = "0" ]; then
  echo "PASS: toàn bộ smoke."
  exit 0
fi
echo "FAIL: có mục lỗi. Log server:"
tail -30 "$LOG"
exit 1
