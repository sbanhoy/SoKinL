#!/bin/bash
# Bộ kiểm p37-scope-claim-sid-2711: SID ổn định cho tools/scope-claim.sh + tools/chat-handoff.sh (gốc khoá mồ côi 26-27/11).
#   - Thứ tự SID: DSH_SESSION_ID → session-cc-<8 ký tự đầu CLAUDE_CODE_SESSION_ID> → giờ (cảnh báo stderr).
#   - Khoá của thư mục bắt đầu bằng dấu chấm (.agents/*) phải hiện trong status và được trả khi release --all/--mine.
#   - release --mine trả khoá của mọi danh tính của chat này; chat-handoff new dùng nó.
#   - Không đổi: format bảng status, khoá >8h là chết, mkdir nguyên tử, không trả hộ khoá người khác.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Mọi khoá là thư mục tạm (STATE_DIR). Không đụng .agents/state thật, không mạng, không LLM, không đọc file khoá.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
SC=tools/scope-claim.sh; CH=tools/chat-handoff.sh
CC1="0f1e2d3c-4b5a-4697-8899-aabbccddeeff"; CC1S="session-cc-0f1e2d3c"   # uuid giả: chat Claude Code 1
CC2="9a8b7c6d-0000-4111-8222-333344445555"; CC2S="session-cc-9a8b7c6d"   # chat Claude Code 2
TIME_RE='^session-[0-9]{8}-[0-9]{6}$'
WARN_RE='CẢNH BÁO.*DSH_SESSION_ID'

# 0. Đủ file, cú pháp
for f in "$SC" "$CH"; do [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"; done
[ -f "$SC" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
bash -n "$SC" && ok "cu-phap-scope-claim" || bad "cu-phap-scope-claim"
bash -n "$CH" && ok "cu-phap-chat-handoff" || bad "cu-phap-chat-handoff"

# sc <STATE> <DSH|-> <CC|-> lệnh... → stdout $T/o, stderr $T/e, trả rc. Môi trường sạch: không thừa hưởng SID của người chạy.
sc(){ local st="$1" d="$2" c="$3"; shift 3
  local -a e=(env -u DSH_SESSION_ID -u CLAUDE_CODE_SESSION_ID -u SCOPE_STALE_HOURS STATE_DIR="$st")
  [ "$d" != - ] && e+=(DSH_SESSION_ID="$d")
  [ "$c" != - ] && e+=(CLAUDE_CODE_SESSION_ID="$c")
  "${e[@]}" bash "$SC" "$@" > "$T/o" 2> "$T/e"; }
owner(){ sed -n 's/^session=//p' "$1/scopes/$2/owner" 2>/dev/null; }
mklock(){ # mklock <STATE> <slug> <session> <tuổi-giờ> <scope> <việc>
  mkdir -p "$1/scopes/$2"
  printf 'session=%s\nsince=%s\nscope=%s\ntask=%s\n' "$3" "$(( $(date +%s) - $4 * 3600 - 120 ))" "$5" "$6" > "$1/scopes/$2/owner"; }

# 1. DSH_SESSION_ID thắng CLAUDE_CODE_SESSION_ID
S="$T/s1"; sc "$S" mgr-1 "$CC1" claim work/a "viec a"; rc=$?
[ $rc -eq 0 ] && [ "$(owner "$S" work__a)" = "mgr-1" ] && ok "uu-tien-DSH_SESSION_ID" || bad "uu-tien-DSH_SESSION_ID rc=$rc owner=$(owner "$S" work__a)"

# 2. Thiếu DSH_SESSION_ID: dùng session-cc-<8>, không cảnh báo
S="$T/s2"; sc "$S" - "$CC1" claim work/b "viec b"; rc=$?
[ $rc -eq 0 ] && [ "$(owner "$S" work__b)" = "$CC1S" ] && ok "sid-tu-CLAUDE_CODE_SESSION_ID" || bad "sid-tu-CC rc=$rc owner=$(owner "$S" work__b)"
grep -qE "$WARN_RE" "$T/e" && bad "cc-hop-le-van-canh-bao" || ok "cc-hop-le-khong-canh-bao"
grep -q "giữ: work/b (bởi $CC1S)" "$T/o" && ok "claim-in-dong-giu" || bad "claim-in-dong-giu: $(head -1 "$T/o")"

# 3. Gốc khoá mồ côi: lần gọi sau (khác giây) của CÙNG chat vẫn nhận ra khoá của mình
sleep 1.2
sc "$S" - "$CC1" check work/b; rc=$?
[ $rc -eq 0 ] && grep -q 'của chat này' "$T/o" && ok "check-lan-sau-cua-minh" || bad "check-lan-sau rc=$rc $(head -1 "$T/o")"
sc "$S" - "$CC1" claim work/b "viec b"; rc=$?
[ $rc -eq 0 ] && grep -q 'đã giữ' "$T/o" && ok "claim-lai-cung-chat" || bad "claim-lai-cung-chat rc=$rc $(head -1 "$T/o")"
sc "$S" - "$CC2" check work/b; rc=$?
[ $rc -eq 1 ] && grep -q 'BỊ GIỮ' "$T/o" && ok "chat-khac-thay-bi-giu" || bad "chat-khac-thay-bi-giu rc=$rc"
sc "$S" - "$CC2" release work/b; rc=$?
[ $rc -eq 1 ] && [ -d "$S/scopes/work__b" ] && ok "khong-tra-ho-chat-khac" || bad "khong-tra-ho rc=$rc"
sc "$S" - "$CC1" release work/b; rc=$?
[ $rc -eq 0 ] && [ ! -d "$S/scopes/work__b" ] && ok "lan-sau-tra-duoc-khoa-het-mo-coi" || bad "lan-sau-tra-duoc-khoa rc=$rc $(head -1 "$T/o")"

# 4. Không có cả hai: SID theo giờ + CẢNH BÁO ra stderr (stdout giữ nguyên dạng)
S="$T/s4"; sc "$S" - - claim work/c "viec c"; rc=$?
o4="$(owner "$S" work__c)"
[ $rc -eq 0 ] && [[ "$o4" =~ $TIME_RE ]] && ok "fallback-gio" || bad "fallback-gio rc=$rc owner=$o4"
grep -qE "$WARN_RE" "$T/e" && ok "fallback-gio-canh-bao-stderr" || bad "fallback-gio-thieu-canh-bao"
grep -q 'CẢNH BÁO' "$T/o" && bad "canh-bao-lot-ra-stdout" || ok "canh-bao-khong-lot-stdout"
sc "$S" - - status; rc=$?
[ $rc -eq 0 ] && ! grep -qE "$WARN_RE" "$T/e" && ok "status-khong-canh-bao" || bad "status-khong-canh-bao rc=$rc"

# 5. CLAUDE_CODE_SESSION_ID xấu (ký tự lạ / quá ngắn) → không dùng, về giờ + cảnh báo
for bc in "../../evil-xx" "ab" "0f1e/d3c-aaaa" "        "; do
  S="$T/s5"; rm -rf "$S"; sc "$S" - "$bc" claim work/d "viec d"; rc=$?
  o5="$(owner "$S" work__d)"
  [ $rc -eq 0 ] && [[ "$o5" =~ $TIME_RE ]] && grep -qE "$WARN_RE" "$T/e" && ok "cc-xau-ve-gio('$bc')" || bad "cc-xau('$bc') rc=$rc owner=$o5"
done
[ -z "$(ls "$T" | grep -i evil)" ] && ok "cc-xau-khong-tao-file-ngoai" || bad "cc-xau-tao-file-ngoai"

# 6. status: format cũ giữ nguyên; khoá thư mục dấu chấm phải hiện
S="$T/s6"
mklock "$S" work__x sess-A 3 work/x "viec x"
mklock "$S" .agents__tasks sess-B 9 .agents/tasks "viec y"
mklock "$S" .agents__runs__p1 sess-C 1 .agents/runs/p1 "viec z"
sc "$S" - "$CC1" status; rc=$?
hdr="$(printf '%-24s %-28s %6s  %s' SCOPE CHAT TUỔI VIỆC)"
{ printf '%-24s %-28s %5sh%s  %s\n' ".agents/tasks" "sess-B" 9 " (chết)" "viec y"
  printf '%-24s %-28s %5sh%s  %s\n' ".agents/runs/p1" "sess-C" 1 "" "viec z"
  printf '%-24s %-28s %5sh%s  %s\n' "work/x" "sess-A" 3 "" "viec x"; } | sort > "$T/st-want"
tail -n +2 "$T/o" | sort > "$T/st-got"
[ $rc -eq 0 ] && [ "$(head -1 "$T/o")" = "$hdr" ] && ok "status-dong-tieu-de" || bad "status-dong-tieu-de: '$(head -1 "$T/o")'"
cmp -s "$T/st-want" "$T/st-got" && ok "status-dung-format-va-co-khoa-dau-cham" || { bad "status-dong"; diff "$T/st-want" "$T/st-got" | head -6; }
S="$T/s6b"; mkdir -p "$S/scopes"; sc "$S" - "$CC1" status
[ "$(tail -n +2 "$T/o")" = "(không có scope nào bị giữ)" ] && ok "status-trong" || bad "status-trong: $(tail -n +2 "$T/o")"

# 7. release --all trả cả khoá dấu chấm của mình, không đụng người khác
S="$T/s7"
sc "$S" - "$CC1" claim .agents/tasks "t"; sc "$S" - "$CC1" claim work/y "y"; sc "$S" other-1 - claim work/z "z"
sleep 1.2
sc "$S" - "$CC1" release --all; rc=$?
[ $rc -eq 0 ] && [ ! -d "$S/scopes/.agents__tasks" ] && [ ! -d "$S/scopes/work__y" ] && [ -d "$S/scopes/work__z" ] && grep -q 'đã trả 2 khoá' "$T/o" \
  && ok "release-all-gom-khoa-dau-cham" || bad "release-all rc=$rc $(head -1 "$T/o") con: $(ls -A "$S/scopes" | tr '\n' ' ')"

# 8. release --mine: mọi danh tính của chat (DSH_SESSION_ID + session-cc-<8>), không đụng chat khác
fx8(){ S="$T/s8"; rm -rf "$S"
  sc "$S" mgr-2 - claim a/one "1"; sc "$S" - "$CC1" claim .agents/two "2"
  sc "$S" khac-9 - claim a/three "3"; sc "$S" - "$CC2" claim a/four "4"; }
fx8; sc "$S" mgr-2 "$CC1" release --mine; rc=$?
[ $rc -eq 0 ] && [ ! -d "$S/scopes/a__one" ] && [ ! -d "$S/scopes/.agents__two" ] && [ -d "$S/scopes/a__three" ] && [ -d "$S/scopes/a__four" ] \
  && grep -q 'đã trả 2 khoá' "$T/o" && ok "release-mine-moi-danh-tinh" || bad "release-mine rc=$rc $(head -1 "$T/o") con: $(ls -A "$S/scopes" | tr '\n' ' ')"
fx8; sc "$S" mgr-2 "$CC1" release --all; rc=$?
[ $rc -eq 0 ] && [ ! -d "$S/scopes/a__one" ] && [ -d "$S/scopes/.agents__two" ] && ok "release-all-chi-sid-chinh" || bad "release-all-chi-sid-chinh rc=$rc"
fx8; sc "$S" - "$CC1" release --mine; rc=$?
[ $rc -eq 0 ] && [ -d "$S/scopes/a__one" ] && [ ! -d "$S/scopes/.agents__two" ] && ok "release-mine-chi-cc" || bad "release-mine-chi-cc rc=$rc"
fx8; sc "$S" - - release --mine; rc=$?
[ $rc -eq 0 ] && [ "$(ls -A "$S/scopes" | wc -l | tr -d ' ')" = 4 ] && ok "release-mine-khong-danh-tinh-khong-xoa-gi" || bad "release-mine-trong rc=$rc"
env -u DSH_SESSION_ID -u CLAUDE_CODE_SESSION_ID bash "$SC" 2>&1 | grep -q -- 'release --mine' && ok "usage-co-release-mine" || bad "usage-thieu-release-mine"

# 9. Hành vi cũ: khoá >8h là chết (tiếp quản), <8h bị giữ, check khoá chết = 0
S="$T/s9"; mklock "$S" work__old sess-D 9 work/old "cu"; mklock "$S" work__new sess-E 7 work/new "moi"
sc "$S" - "$CC1" check work/old; rc=$?
[ $rc -eq 0 ] && grep -q 'khoá chết' "$T/o" && ok "check-khoa-chet" || bad "check-khoa-chet rc=$rc"
sc "$S" - "$CC1" claim work/old "tiep"; rc=$?
[ $rc -eq 0 ] && grep -q 'tiếp quản' "$T/o" && [ "$(owner "$S" work__old)" = "$CC1S" ] && ok "tiep-quan-khoa-8h" || bad "tiep-quan rc=$rc owner=$(owner "$S" work__old)"
sc "$S" - "$CC1" claim work/new "x"; rc=$?
[ $rc -eq 1 ] && grep -q 'BỊ GIỮ' "$T/o" && [ "$(owner "$S" work__new)" = "sess-E" ] && ok "khoa-7h-bi-giu" || bad "khoa-7h rc=$rc"
mklock "$S" .agents__old sess-F 10 .agents/old "cu2"
sc "$S" - "$CC1" claim .agents/old "tiep2"; rc=$?
[ $rc -eq 0 ] && [ "$(owner "$S" .agents__old)" = "$CC1S" ] && ok "tiep-quan-khoa-dau-cham" || bad "tiep-quan-dau-cham rc=$rc"

# 10. mkdir nguyên tử: 6 chat cùng claim → đúng 1 thắng
S="$T/s10"; mkdir -p "$S"
for i in 1 2 3 4 5 6; do ( env -u DSH_SESSION_ID -u SCOPE_STALE_HOURS STATE_DIR="$S" CLAUDE_CODE_SESSION_ID="0000000$i-aaaa" bash "$SC" claim work/race "r" > /dev/null 2>&1; echo $? > "$T/rc$i" ) & done; wait
wins=$(cat "$T"/rc[1-6] | grep -c '^0$')
[ "$wins" -eq 1 ] && [[ "$(owner "$S" work__race)" =~ ^session-cc-0000000[1-6]$ ]] && ok "gianh-doi-1-thang" || bad "gianh-doi wins=$wins"

# 11. chat-handoff: tên file theo SID ổn định; new trả khoá của mọi danh tính (gồm khoá dấu chấm)
H="$T/h"; mkdir -p "$H"
hand(){ local d="$1" c="$2"
  local -a e=(env -u DSH_SESSION_ID -u CLAUDE_CODE_SESSION_ID -u SCOPE_STALE_HOURS STATE_DIR="$H" MAP_GATE_NO_GRAPH=1 BATON_MJS="$T/khong-co-baton.mjs")
  [ "$d" != - ] && e+=(DSH_SESSION_ID="$d")
  [ "$c" != - ] && e+=(CLAUDE_CODE_SESSION_ID="$c")
  "${e[@]}" bash "$CH" new "bo kiem p34" --force "bo kiem p34" --map-ok "bo kiem p34" > "$T/ho" 2> "$T/he"; }
sc "$H" - "$CC1" claim .agents/tasks "t"; sc "$H" - "$CC1" claim work/q "q"; sc "$H" khac-7 - claim work/r "r"
hand - "$CC1"; rc=$?
[ $rc -eq 0 ] && [ -f "$H/HANDOFF-$CC1S.md" ] && ok "handoff-ten-theo-cc" || { bad "handoff-ten-theo-cc rc=$rc"; ls "$H" | head; tail -3 "$T/he"; }
grep -qE "$WARN_RE" "$T/he" && bad "handoff-cc-van-canh-bao" || ok "handoff-cc-khong-canh-bao"
grep -q "$CC1S" "$H/HANDOFF-LATEST.md" 2>/dev/null && ok "handoff-registry-co-sid" || bad "handoff-registry-thieu-sid"
[ ! -d "$H/scopes/.agents__tasks" ] && [ ! -d "$H/scopes/work__q" ] && [ -d "$H/scopes/work__r" ] \
  && ok "handoff-tra-khoa-cua-minh-ca-dau-cham" || bad "handoff-tra-khoa con: $(ls -A "$H/scopes" | tr '\n' ' ')"
sc "$H" mgr-3 - claim work/m1 "m1"; sc "$H" - "$CC1" claim .agents/m2 "m2"
hand mgr-3 "$CC1"; rc=$?
[ $rc -eq 0 ] && [ -f "$H/HANDOFF-mgr-3.md" ] && [ ! -d "$H/scopes/work__m1" ] && [ ! -d "$H/scopes/.agents__m2" ] && [ -d "$H/scopes/work__r" ] \
  && ok "handoff-dsh-tra-ca-khoa-cc" || bad "handoff-dsh rc=$rc con: $(ls -A "$H/scopes" | tr '\n' ' ')"
before=$(ls "$H" | grep -cE '^HANDOFF-session-[0-9]{8}-[0-9]{6}\.md$')
hand - -; rc=$?
after=$(ls "$H" | grep -cE '^HANDOFF-session-[0-9]{8}-[0-9]{6}\.md$')
[ $rc -eq 0 ] && [ "$after" -eq $((before + 1)) ] && grep -qE "$WARN_RE" "$T/he" && ok "handoff-fallback-gio-canh-bao" || bad "handoff-fallback-gio rc=$rc before=$before after=$after"
hand - "../../evil-yy"; rc=$?
[ $rc -eq 0 ] && [ -z "$(ls "$T" | grep -i evil)" ] && [ -z "$(ls "$H" | grep -i evil)" ] && ok "handoff-cc-xau-an-toan" || bad "handoff-cc-xau rc=$rc"

# 12. Bản đồ
M1=map/quy-trinh/bao-cao-va-ban-giao.md; M2=map/quy-trinh/giao-viec-dsh.md
grep -q 'CLAUDE_CODE_SESSION_ID' "$M1" && grep -q -- '--mine' "$M1" && ok "map-ban-giao" || bad "map-ban-giao-thieu (CLAUDE_CODE_SESSION_ID, --mine)"
grep -q 'session-cc-' "$M2" && grep -q -- '--mine' "$M2" && ok "map-giao-viec" || bad "map-giao-viec-thieu (session-cc-, --mine)"
grep -q 'chỉ trả khoá mang đúng `DSH_SESSION_ID` đang đặt' "$M1" && bad "map-con-cau-cu-sai" || ok "map-bo-cau-cu"

echo "KẾT LUẬN: $([ $fail -eq 0 ] && echo PASS || echo FAIL)"
exit $fail
