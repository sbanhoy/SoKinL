#!/usr/bin/env bash
# verify-gd0-1027.sh — DSH tự verify GĐ 0 (2026-10-27) sau khi worker báo xong.
# Chạy: bash tools/verify-gd0-1027.sh
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
WS="$(pwd)"
PASS=0; FAIL=0; WARN=0
ok(){ PASS=$((PASS+1)); echo "PASS  $*"; }
no(){ FAIL=$((FAIL+1)); echo "FAIL  $*"; }
warn(){ WARN=$((WARN+1)); echo "WARN  $*"; }
code(){ curl -s -o /dev/null -w '%{http_code}' --max-time "${2:-10}" "$1" 2>/dev/null; }
code_auth(){ curl -s -b "$JAR" -o /dev/null -w '%{http_code}' --max-time "${2:-10}" "$1" 2>/dev/null; }

echo '== A. editor.kimminso.com (loop 302) =='
[ "$(code http://127.0.0.1:4317/login 8)" = "200" ] && ok 'editor local HEAD /login = 200' || no 'editor local HEAD /login != 200'
[ "$(code https://editor.kimminso.com/login 12)" = "200" ] && ok 'editor public HEAD /login = 200' || no 'editor public HEAD /login != 200'
read -r c r < <(curl -s -L --max-redirs 5 -o /dev/null -w '%{http_code} %{num_redirects}' --max-time 12 https://editor.kimminso.com/ 2>/dev/null)
[ "$c" = "200" ] && [ "${r:-9}" -le 1 ] && ok "editor public root final=200 (redirects=$r)" || no "editor public root final=$c redirects=$r"

echo '== B. flow.kimminso.com (loop 302) =='
[ "$(code http://127.0.0.1:4318/login 8)" = "200" ] && ok 'flow local HEAD /login = 200' || no 'flow local HEAD /login != 200'
[ "$(code https://flow.kimminso.com/login 12)" = "200" ] && ok 'flow public HEAD /login = 200' || no 'flow public HEAD /login != 200'

echo '== C. house.kimminso.com UI (CSP + HudV3) =='
PASSWORD="$(cat .agents/state/web-password 2>/dev/null)"
CSP=$(curl -s -D- -o /dev/null --max-time 8 http://127.0.0.1:7787/login | tr -d '\r' | grep -i '^content-security-policy:' | head -1)
echo "$CSP" | grep -q "script-src" && ok 'house CSP has script-src' || no 'house CSP missing script-src'
echo "$CSP" | grep -q "nonce-" && ok 'house CSP has nonce' || no 'house CSP missing nonce'
JAR=/tmp/dsh-verify-house.jar
LOGIN=$(curl -s -c "$JAR" --max-time 8 -X POST http://127.0.0.1:7787/api/login -H 'Content-Type: application/json' \
  --data-binary "$(python3 -c 'import json,sys;print(json.dumps({"password":sys.argv[1]}))' "$PASSWORD")")
echo "$LOGIN" | grep -q '"success":true' && ok 'house login POST ok' || no "house login failed: $(echo "$LOGIN" | head -c 80)"
V3=$(code_auth http://127.0.0.1:7787/v3.html 8)
[ "$V3" = "200" ] && ok 'house /v3.html authed = 200' || no "house /v3.html = $V3"
BUNDLE=$(ls -t sokinl-house/dist/assets/v3-*.js 2>/dev/null | head -1)
BC=$(basename "${BUNDLE:-missing}")
[ "$(code_auth "http://127.0.0.1:7787/assets/$BC" 8)" = "200" ] && ok "house v3 bundle serves ($BC)" || no "house v3 bundle missing ($BC)"
grep -q 'toTaskText' sokinl-house/src/scene-v3/HudV3.jsx 2>/dev/null && ok 'HudV3 toTaskText present' || no 'HudV3 toTaskText missing'
[ "$(code https://house.kimminso.com/login 12)" = "200" ] && ok 'house public /login = 200' || no 'house public /login != 200'
launchctl print "gui/$(id -u)/com.sokinl.house" 2>/dev/null | grep -q 'state = running' && ok 'com.sokinl.house running' || no 'com.sokinl.house not running'

echo '== D. chat house đã tắt gemma4 =='
BEFORE=$(ls sokinl-house/data/tasks/*.json 2>/dev/null | wc -l | tr -d ' ')
RESP=$(curl -s -b "$JAR" --max-time 25 -X POST http://127.0.0.1:7787/api/chat -H 'Content-Type: application/json' --data-binary '{"text":"xin chào kiểm tra chat"}')
PROV=$(printf '%s' "$RESP" | python3 -c 'import json,sys
try: d=json.load(sys.stdin); print(d.get("provider","?"))
except Exception: print("parse-error")' 2>/dev/null)
PLAN=$(printf '%s' "$RESP" | python3 -c 'import json,sys
try: d=json.load(sys.stdin); print("null" if d.get("plan") is None else "plan!")
except Exception: print("parse-error")' 2>/dev/null)
case "$PROV" in dsh|off) ok "house chat provider=$PROV" ;; *) no "house chat provider=$PROV" ;; esac
[ "$PLAN" = "null" ] && ok 'house chat plan=null (không auto-draft)' || no "house chat plan=$PLAN"
if [ "$PROV" = "dsh" ]; then REPLY=$(printf '%s' "$RESP" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("reply",""))' 2>/dev/null); [ -n "$REPLY" ] && ! printf '%s' "$REPLY" | grep -q 'đã tắt' && ok 'house chat reply từ DSH thật' || no 'house chat reply không phải DSH'; fi
AFTER=$(ls sokinl-house/data/tasks/*.json 2>/dev/null | wc -l | tr -d ' ')
[ "$BEFORE" = "$AFTER" ] && ok "task files không tăng ($BEFORE -> $AFTER)" || no "task files tăng: $BEFORE -> $AFTER"

echo '== E. board cleanup + sync status =='
[ -d sokinl-house/data/tasks/archive-20261027 ] && ok 'archive-20261027 tồn tại' || no 'archive-20261027 thiếu'
NARCH=$(ls sokinl-house/data/tasks/archive-20261027 2>/dev/null | wc -l | tr -d ' ')
[ "${NARCH:-0}" -ge 13 ] && ok "archive có $NARCH file (>=13)" || no "archive chỉ $NARCH file"
NRUN=$(grep -l '"status": "running"' sokinl-house/data/tasks/*.json 2>/dev/null | wc -l | tr -d ' ')
[ "$NRUN" = "0" ] && ok 'không còn task status=running (stale)' || no "$NRUN task vẫn status=running"
if [ -f sokinl-house/scripts/cleanup-board-1027.mjs ]; then
  ( cd sokinl-house && node scripts/cleanup-board-1027.mjs --verify >/tmp/cleanup-verify.out 2>&1 ) && ok 'cleanup --verify exit 0' || no "cleanup --verify fail: $(tail -2 /tmp/cleanup-verify.out | tr '\n' ' ')"
else warn 'cleanup script chưa có'; fi

echo '== F. Telegram bridge =='
TGS=$(curl -s -b "$JAR" --max-time 8 http://127.0.0.1:7787/api/telegram/status)
echo "$TGS" | head -c 400 > /tmp/tg-status.json
echo "$TGS" | grep -q '"polling":true' && ok 'telegram polling true' || no "telegram polling: $(head -c 120 /tmp/tg-status.json)"
echo '== G. line DSH web (nếu đã dựng) =='
if [ -f .agents/state/dsh-web-url ]; then
  launchctl print "gui/$(id -u)/com.sokinl.dsh-web" 2>/dev/null | grep -q 'state = running' && ok 'com.sokinl.dsh-web running' || no 'com.sokinl.dsh-web not running'
  LC=$(code http://127.0.0.1:3080/ 8); [ "$LC" = "401" ] || [ "$LC" = "303" ] && ok "dsh-web local = $LC" || no "dsh-web local = $LC"
  PC=$(code https://dsh.kimminso.com/ 12); [ "$PC" = "401" ] || [ "$PC" = "303" ] && ok "dsh-web public = $PC" || no "dsh-web public = $PC"
else warn 'chưa có .agents/state/dsh-web-url (task dsh-web-line chưa xong)'; fi

echo
echo "RESULT: $PASS pass · $FAIL fail · $WARN warn"
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
