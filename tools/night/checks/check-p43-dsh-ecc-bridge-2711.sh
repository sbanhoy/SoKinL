#!/bin/bash
# Bộ kiểm p43-dsh-ecc-bridge-2711 (plan P3.2 bước 2, hướng (b) của docs/research/dsh-ecc-hooks-0.2.2.md):
#   plugin Cordis cục bộ tools/dsh-ecc/ecc-bridge.mjs nối seam `tools/pre-execute` của DSH với 2 hook ECC
#   (pre:bash:dispatcher profile minimal → chặn bỏ qua git hook; pre:config-protection → chặn sửa config lint có sẵn).
#   - map.mjs --thu: quyết định allow/deny đúng với script ECC thật (~/ECC), fail-open khi ECC hỏng.
#   - ecc.patch.yml được DSH nạp (--dump-config, không mở phiên LLM).
#   - CHƯA bật cho run thật: run-task/night-run/cordis.patch.yml của profile không đổi.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
D=tools/dsh-ecc; DSH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"
NV="--no-$(printf verify)"

for f in ecc-bridge.mjs map.mjs map.test.mjs ecc.patch.yml smoke.sh; do [ -f "$D/$f" ] && ok "co-$f" || bad "thieu-$f"; done
[ -f "$D/map.mjs" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
for f in ecc-bridge.mjs map.mjs; do node --check "$D/$f" 2>/dev/null && ok "cu-phap-$f" || bad "cu-phap-$f"; done
bash -n "$D/smoke.sh" 2>/dev/null && ok "cu-phap-smoke" || bad "cu-phap-smoke"

thu(){ # thu <exec-json> [env...] → in kind|hook ; JSON đầy đủ ở $T/j
  local ex="$1"; shift
  env "$@" node "$D/map.mjs" --thu "$ex" > "$T/j" 2> "$T/je"
  node -e 'try{const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.stdout.write(`${j.kind}|${j.hook??""}|${j.reason??""}|${j.loi??""}`)}catch{process.stdout.write("JSON-HONG")}' -- "$T/j"; }
mkdir -p "$T/proj/src"; echo '{}' > "$T/proj/.eslintrc.json"; echo 'x' > "$T/proj/src/a.js"

r="$(thu "{\"name\":\"bash\",\"arguments\":{\"command\":\"git commit $NV -m x\"}}")"
case "$r" in deny\|pre:bash:dispatcher\|*) echo "$r" | grep -qi 'no-verify' && ok "chan-bo-qua-git-hook" || bad "chan-bo-qua-git-hook (ly do thieu): $r" ;; *) bad "chan-bo-qua-git-hook: $r" ;; esac
for c in "git commit -m x" "echo ok" "npm run dev" "git push origin feat/x"; do
  r="$(thu "{\"name\":\"bash\",\"arguments\":{\"command\":\"$c\"}}")"
  case "$r" in allow\|*) ok "cho-qua: $c" ;; *) bad "cho-qua: $c → $r" ;; esac
done
r="$(thu "{\"name\":\"write\",\"arguments\":{\"file_path\":\"$T/proj/.eslintrc.json\",\"content\":\"{}\"}}")"
case "$r" in deny\|pre:config-protection\|*) ok "chan-sua-config-lint" ;; *) bad "chan-sua-config-lint: $r" ;; esac
r="$(thu "{\"name\":\"edit\",\"arguments\":{\"file_path\":\"$T/proj/.eslintrc.json\",\"old_string\":\"{}\",\"new_string\":\"{ }\"}}")"
case "$r" in deny\|pre:config-protection\|*) ok "chan-edit-config-lint" ;; *) bad "chan-edit-config-lint: $r" ;; esac
r="$(thu "{\"name\":\"write\",\"arguments\":{\"file_path\":\"$T/proj/src/a.js\",\"content\":\"y\"}}")"
case "$r" in allow\|*) ok "cho-sua-code" ;; *) bad "cho-sua-code: $r" ;; esac
r="$(thu '{"name":"read","arguments":{"file_path":"/etc/hosts"}}')"
case "$r" in "allow||"*) ok "tool-khac-khong-goi-hook" ;; *) bad "tool-khac-khong-goi-hook: $r" ;; esac
# fail-open: ECC hỏng/thiếu thì cho qua nhưng ghi lỗi, không làm chết run đêm
r="$(thu "{\"name\":\"bash\",\"arguments\":{\"command\":\"git commit $NV -m x\"}}" ECC_ROOT="$T/khong-co-ecc")"
case "$r" in allow\|*) echo "$r" | awk -F'|' '{exit ($4=="")}' && ok "fail-open-co-loi" || bad "fail-open thieu loi: $r" ;; *) bad "fail-open: $r" ;; esac
# test của worker
node --test "$D/map.test.mjs" > "$T/t" 2>&1 && ok "map.test" || bad "map.test $(tail -3 "$T/t" | tr '\n' '|')"

# DSH nạp patch (không mở phiên LLM)
if [ -x "$DSH" ]; then
  "$DSH" --profile headless --dump-config --patch "$D/ecc.patch.yml" > "$T/dump" 2> "$T/dumpe"; drc=$?
  [ $drc = 0 ] && grep -q 'ecc-bridge' "$T/dump" && ok "dsh-nap-patch" || bad "dsh-nap-patch rc=$drc $(head -c 200 "$T/dumpe")"
else bad "khong-thay-dsh"; fi

# Chưa bật cho run thật
P="$HOME/.dsh/profiles/headless/cordis.patch.yml"
! grep -q 'ecc-bridge' "$P" 2>/dev/null && ok "profile-chua-bat" || bad "profile-da-bi-sua"
! grep -q 'dsh-ecc' tools/night/night-run.sh && ok "night-run-chua-bat" || bad "night-run-da-bi-sua"
! grep -q 'dsh-ecc' "$HOME/claude-bridge/run-task.sh" 2>/dev/null && ok "run-task-chua-bat" || bad "run-task-da-bi-sua"
! grep -nE '(sk-[A-Za-z0-9]{12,}|Bearer [A-Za-z0-9._-]{12,}|Authorization)' "$D"/* >/dev/null 2>&1 && ok "khong-khoa" || bad "co-chuoi-khoa"

[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
