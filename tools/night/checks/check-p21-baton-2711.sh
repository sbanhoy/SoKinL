#!/bin/bash
# Bộ kiểm p21-baton-2711 (P2.1 plan sokinl-tu-chay): gậy chỉ huy tools/brain/baton.mjs take|renew|release|status,
# tự nhả sau 30 phút im, chống giành đôi, đọc được bởi run-task v2; chat-handoff.sh nhả gậy mà baton lỗi không làm hỏng bàn giao.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Mọi gậy là file tạm (--file / STATE_DIR). Không gọi mạng, không gọi LLM, không đọc file khoá.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
BJ=tools/brain/baton.mjs; F="$T/g/baton.json"; mkdir -p "$T/g"

# 0. Đủ file
for f in "$BJ" tools/brain/baton.test.mjs; do [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"; done
[ -f "$BJ" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
b(){ node "$BJ" "$@" --file "$F"; }
js(){ node -e 'const j=JSON.parse(require("fs").readFileSync(0,"utf8"));const f=new Function("j","return ("+process.argv[1]+")");process.exit(f(j)?0:1)' "$1"; }
until_is(){ node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.exit(Date.parse(j.until)===Date.parse(process.argv[2])&&j.holder===process.argv[3]?0:1)' "$F" "$1" "$2"; }

# 1. Chưa có file: trống
b status --now 2026-12-01T10:00:00Z > "$T/o1" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q 'trống' "$T/o1" && ok "status-chua-co-file" || bad "status-chua-co-file rc=$rc"
b status --json --now 2026-12-01T10:00:00Z 2>/dev/null | js 'j.holder===null && j.live===false' && ok "status-json-trong" || bad "status-json-trong"

# 2. take / giành / renew / tự nhả sau 30 phút (đồng hồ bơm bằng --now)
b take --as chi-huy --now 2026-12-01T10:00:00Z > "$T/o2" 2>&1; rc=$?
[ $rc -eq 0 ] && until_is 2026-12-01T10:30:00Z chi-huy && ok "take-30-phut" || bad "take-30-phut rc=$rc"
cp "$F" "$T/truoc.json"
b take --as truc-ca --now 2026-12-01T10:10:00Z > "$T/o3" 2>&1; rc=$?
[ $rc -eq 1 ] && grep -q 'chi-huy' "$T/o3" && cmp -s "$F" "$T/truoc.json" && ok "take-bi-giu-exit1-khong-doi-file" || bad "take-bi-giu rc=$rc"
b renew --as chi-huy --now 2026-12-01T10:20:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && until_is 2026-12-01T10:50:00Z chi-huy && ok "renew-gia-han" || bad "renew-gia-han rc=$rc"
b renew --as truc-ca --now 2026-12-01T10:25:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 1 ] && until_is 2026-12-01T10:50:00Z chi-huy && ok "renew-nguoi-khac-exit1" || bad "renew-nguoi-khac rc=$rc"
b status --json --now 2026-12-01T10:49:00Z 2>/dev/null | js 'j.holder==="chi-huy" && j.live===true' && ok "status-con-han" || bad "status-con-han"
b status --json --now 2026-12-01T10:51:00Z 2>/dev/null | js 'j.holder===null && j.live===false' && ok "tu-nha-sau-30-phut-im" || bad "tu-nha-sau-30-phut-im"
b take --as truc-ca --now 2026-12-01T10:51:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && until_is 2026-12-01T11:21:00Z truc-ca && ok "take-sau-khi-tu-nha" || bad "take-sau-khi-tu-nha rc=$rc"
b renew --as chi-huy --now 2026-12-01T10:52:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 1 ] && ok "renew-sau-khi-mat-gay-exit1" || bad "renew-sau-khi-mat-gay rc=$rc"
b take --as truc-ca --now 2026-12-01T11:00:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && until_is 2026-12-01T11:30:00Z truc-ca && ok "take-lai-cung-nguoi-gia-han" || bad "take-lai-cung-nguoi rc=$rc"

# 3. release: không nhả hộ người khác (exit 0, file giữ nguyên); chủ nhả thì trống
cp "$F" "$T/truoc2.json"
b release --as chi-huy --now 2026-12-01T11:01:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && cmp -s "$F" "$T/truoc2.json" && ok "release-khong-nha-ho" || bad "release-khong-nha-ho rc=$rc"
b release --as truc-ca --now 2026-12-01T11:02:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.exit(j.holder===null&&j.until===null?0:1)' "$F" \
  && ok "release-chu-nha" || bad "release-chu-nha rc=$rc"
b release --as truc-ca --now 2026-12-01T11:03:00Z > /dev/null 2>&1 && ok "release-lap-lai-exit0" || bad "release-lap-lai"

# 4. BATON_NOW, --ttl-min (≤ 30), tham số sai
BATON_NOW=2026-12-02T08:00:00Z node "$BJ" take --as chi-huy --ttl-min 10 --file "$F" > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && until_is 2026-12-02T08:10:00Z chi-huy && ok "BATON_NOW+ttl10" || bad "BATON_NOW+ttl10 rc=$rc"
b take --as chi-huy --ttl-min 45 --now 2026-12-02T08:01:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && ok "ttl-qua-30-exit2" || bad "ttl-qua-30 rc=$rc"
b take --as 'Chi Huy!' --now 2026-12-02T08:01:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && ok "ten-sai-exit2" || bad "ten-sai rc=$rc"
b lam-bay --as chi-huy > /dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && ok "lenh-la-exit2" || bad "lenh-la rc=$rc"
b take --now 2026-12-02T08:01:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 2 ] && ok "thieu-as-exit2" || bad "thieu-as rc=$rc"

# 5. File hỏng: không chết, coi như trống, giữ bản hỏng để tra
echo '{hong' > "$F"
b status --now 2026-12-02T09:00:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && ok "status-file-hong-exit0" || bad "status-file-hong rc=$rc"
b take --as chi-huy --now 2026-12-02T09:00:00Z > /dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && until_is 2026-12-02T09:30:00Z chi-huy && ls "$T/g"/baton.json.hong-* > /dev/null 2>&1 \
  && ok "take-file-hong-giu-ban-hong" || bad "take-file-hong rc=$rc"

# 6. Giành đôi: 8 tiến trình cùng take gậy trống → đúng 1 thắng
rm -f "$T/g"/baton.json*
for i in 1 2 3 4 5 6 7 8; do ( node "$BJ" take --as "w$i" --file "$F" > /dev/null 2>&1; echo $? > "$T/rc$i" ) & done; wait
wins=$(cat "$T"/rc? | grep -c '^0$'); others=$(cat "$T"/rc? | grep -vc '^0$')
holder=$(node -e 'try{process.stdout.write(String(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).holder))}catch{}' "$F")
[ "$wins" -eq 1 ] && [ "$others" -eq 7 ] && [[ "$holder" =~ ^w[1-8]$ ]] && ok "gianh-doi-1-thang" || bad "gianh-doi wins=$wins holder=$holder"

# 7. Tương thích bộ đọc của run-task v2 (~/claude-bridge/run-task.sh dòng kiểm gậy)
rd(){ node -e 'try{const b=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const live=b.until&&Date.parse(b.until)>Date.now();process.stdout.write(live?String(b.holder||""):"")}catch(e){}' "$F"; }
rm -f "$T/g"/baton.json*; node "$BJ" take --as chi-huy --file "$F" > /dev/null 2>&1
[ "$(rd)" = "chi-huy" ] && ok "run-task-doc-duoc-holder" || bad "run-task-doc-holder='$(rd)'"
node "$BJ" release --as chi-huy --file "$F" > /dev/null 2>&1
[ -z "$(rd)" ] && ok "run-task-thay-trong-sau-release" || bad "run-task-sau-release='$(rd)'"
BATON_FILE="$F" node "$BJ" take --as tick > /dev/null 2>&1
[ "$(rd)" = "tick" ] && ok "BATON_FILE" || bad "BATON_FILE"

# 8. chat-handoff.sh: nhả gậy của chính chat; không nhả hộ; baton lỗi/treo không làm hỏng bàn giao
bash -n tools/chat-handoff.sh && ok "chat-handoff-cu-phap" || bad "chat-handoff-cu-phap"
S="$T/state"; mkdir -p "$S"
hand(){ # hand <session> [-u BIẾN | BIẾN=giá-trị ...] → chạy bàn giao trong STATE giả, trả rc
  local sid="$1"; shift
  env "$@" STATE_DIR="$S" DSH_SESSION_ID="$sid" MAP_GATE_NO_GRAPH=1 \
    bash tools/chat-handoff.sh new "bo kiem p21" --force "bo kiem p21" --map-ok "bo kiem p21" > "$T/h-$sid" 2>&1
}
gay(){ node -e 'try{const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const live=j.until&&Date.parse(j.until)>Date.now();process.stdout.write(live?String(j.holder):"")}catch{process.stdout.write("LOI")}' "$S/baton.json"; }
node "$BJ" take --as chi-huy --file "$S/baton.json" > /dev/null 2>&1
hand fx-p21-a BATON_AS=chi-huy; rc=$?
[ $rc -eq 0 ] && [ -f "$S/HANDOFF-fx-p21-a.md" ] && [ -z "$(gay)" ] && ok "handoff-nha-gay-cua-minh" || { bad "handoff-nha-gay rc=$rc gay=$(gay)"; tail -3 "$T/h-fx-p21-a"; }
node "$BJ" take --as chi-huy --file "$S/baton.json" > /dev/null 2>&1
hand fx-p21-b -u BATON_AS; rc=$?
[ $rc -eq 0 ] && [ -z "$(gay)" ] && ok "handoff-mac-dinh-chi-huy" || bad "handoff-mac-dinh rc=$rc gay=$(gay)"
node "$BJ" take --as truc-ca --file "$S/baton.json" > /dev/null 2>&1
hand fx-p21-c BATON_AS=chi-huy; rc=$?
[ $rc -eq 0 ] && [ "$(gay)" = "truc-ca" ] && ok "handoff-khong-nha-ho" || bad "handoff-khong-nha-ho rc=$rc gay=$(gay)"
printf '#!/usr/bin/env node\nconsole.error("loi gia");process.exit(7);\n' > "$T/loi.mjs"
hand fx-p21-d BATON_AS=chi-huy BATON_MJS="$T/loi.mjs"; rc=$?
[ $rc -eq 0 ] && [ -f "$S/HANDOFF-fx-p21-d.md" ] && grep -q 'fx-p21-d' "$S/HANDOFF-LATEST.md" && ok "handoff-baton-loi-van-ban-giao" || bad "handoff-baton-loi rc=$rc"
printf 'setTimeout(() => {}, 60000);\n' > "$T/treo.mjs"
s0=$SECONDS; hand fx-p21-e BATON_AS=chi-huy BATON_MJS="$T/treo.mjs"; rc=$?; dt=$((SECONDS - s0))
[ $rc -eq 0 ] && [ -f "$S/HANDOFF-fx-p21-e.md" ] && [ $dt -le 30 ] && ok "handoff-baton-treo-cat-${dt}s" || bad "handoff-baton-treo rc=$rc ${dt}s"
echo '{hong' > "$S/baton.json"
hand fx-p21-f BATON_AS=chi-huy; rc=$?
[ $rc -eq 0 ] && [ -f "$S/HANDOFF-fx-p21-f.md" ] && ok "handoff-gay-hong-van-ban-giao" || bad "handoff-gay-hong rc=$rc"
hand fx-p21-g BATON_AS=chi-huy BATON_MJS="$T/khong-co.mjs"; rc=$?
[ $rc -eq 0 ] && [ -f "$S/HANDOFF-fx-p21-g.md" ] && ok "handoff-thieu-baton-mjs" || bad "handoff-thieu-baton-mjs rc=$rc"

# 9. Bản đồ + test của worker
M=map/quy-trinh/bao-cao-va-ban-giao.md
grep -q 'baton.mjs' "$M" && grep -q 'baton.json' "$M" && ok "map-note" || bad "map-note-thieu"
node --test tools/brain/baton.test.mjs > "$T/t1" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/t1"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
