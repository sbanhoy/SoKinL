#!/bin/bash
# Bộ kiểm p38-night-run-gate-2711: night-run.sh phải kiểm trước như run-task.sh (lỗ handoff 27/11).
#   - Task thiếu/sai muc_tieu_cha → .blocked/ (lý do nhắc muc_tieu_cha), không gọi DSH.
#   - Gậy còn hạn ở tay người khác (không phải tick, night-run, $BATON_AS) → dừng cả hàng đợi, không chuyển file.
#   - NIGHTRUN_ENFORCE=0 → chỉ CẢNH BÁO, vẫn chạy. Dry-run in đúng kết luận, không chuyển file.
#   - Giữ nguyên: R3 → .blocked/, .agents/STOP dừng, task hợp lệ → .done/.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Chạy trong repo tạm: chép night-run.sh + check-parent-goal.mjs + lo-trinh.md thật, verify/result-check giả,
# DSH giả qua NIGHTRUN_DSH. Không gọi LLM, không mạng, không đụng .agents/ thật.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
NR=tools/night/night-run.sh

# 0. File thật: cú pháp + móc test
[ -f "$NR" ] || { echo "FAIL thieu-$NR"; echo "KẾT LUẬN: FAIL"; exit 1; }
bash -n "$NR" && ok "cu-phap" || bad "cu-phap"
grep -q 'NIGHTRUN_DSH' "$NR" && ok "moc-NIGHTRUN_DSH" || bad "moc-NIGHTRUN_DSH"
grep -q 'NIGHTRUN_WAIT_LIMIT' "$NR" && ok "moc-NIGHTRUN_WAIT_LIMIT" || bad "moc-NIGHTRUN_WAIT_LIMIT"
grep -q 'NIGHTRUN_ENFORCE' "$NR" && ok "moc-NIGHTRUN_ENFORCE" || bad "moc-NIGHTRUN_ENFORCE"
grep -q 'check-parent-goal.mjs' "$NR" && ok "dung-lai-check-parent-goal" || bad "dung-lai-check-parent-goal"
grep -q '/Applications/DeepSeek Harness.app' "$NR" && ok "giu-duong-dsh-mac-dinh" || bad "giu-duong-dsh-mac-dinh"
# Chốt an toàn: chưa có móc DSH giả thì KHÔNG chạy phần hành vi (sẽ gọi DSH thật).
grep -q 'NIGHTRUN_DSH' "$NR" || { echo "(bỏ phần hành vi: chưa có NIGHTRUN_DSH)"; echo "KẾT LUẬN: FAIL"; exit 1; }

# Repo tạm
R="$T/ws"
mkdir -p "$R/tools/night/checks" "$R/map/kenh" "$R/.agents/night-queue" "$R/.agents/state" "$T/bin"
cp "$NR" "$R/tools/night/night-run.sh"
cp tools/night/checks/check-parent-goal.mjs "$R/tools/night/checks/"
cp map/kenh/lo-trinh.md "$R/map/kenh/"
printf '#!/bin/bash\nexit 0\n' > "$R/tools/night/verify-task.sh"
printf 'process.exit(0);\n' > "$R/tools/night/result-check.mjs"
printf 'process.exit(0);\n' > "$R/tools/night/brief.mjs"
CALLS="$T/calls"; : > "$CALLS"
cat > "$T/bin/dsh" <<'EOF'
#!/bin/bash
p="$(cat)"; printf '%s\n' "$p" | grep -oE '\.running/[a-z0-9-]+\.md' | head -1 | sed 's#^\.running/##' >> "$FAKE_CALLS"; exit 0
EOF
chmod +x "$T/bin/dsh"
Q="$R/.agents/night-queue"
BATON="$R/.agents/state/baton.json"

mk(){ # mk <tên> <risk> <muc_tieu_cha|-> : task tối thiểu
  { echo "# Task $1"; echo "<!-- meta"; echo "risk=$2"; echo "timeout_min=1"
    [ "$3" != - ] && echo "muc_tieu_cha=$3"
    echo "write_scope=tmp/x"; echo "qc=true"; echo "-->"; echo "viec gia"; } > "$Q/$1.md"; }
iso(){ node -e 'console.log(new Date(Date.now()+Number(process.argv[1])*60e3).toISOString())' -- "$1"; }
gay(){ printf '{"holder":"%s","until":"%s","since":"%s"}\n' "$1" "$(iso "$2")" "$(iso -1)" > "$BATON"; }
run(){ # run [env...] -- [args...] → stdout+stderr $T/o, rc $T/rc
  local -a e=(env -u BATON_AS -u NIGHTRUN_ENFORCE NIGHTRUN_DSH="$T/bin/dsh" NIGHTRUN_WAIT_LIMIT=0 FAKE_CALLS="$CALLS")
  while [ $# -gt 0 ] && [ "$1" != -- ]; do e+=("$1"); shift; done; [ "${1:-}" = -- ] && shift
  "${e[@]}" bash "$R/tools/night/night-run.sh" --queue .agents/night-queue --max-minutes 30 "$@" > "$T/o" 2>&1; echo $? > "$T/rc"; }
called(){ grep -qx "$1.md" "$CALLS"; }
reset(){ rm -rf "$Q"/.done "$Q"/.failed "$Q"/.blocked "$Q"/.running "$Q"/*.md "$BATON" "$R/.agents/STOP"; : > "$CALLS"; }

# 1. Không gậy: hợp lệ chạy; thiếu/sai muc_tieu_cha bị chặn; R3 vẫn bị chặn
reset; mk a-ok R1 M-NEN; mk b-thieu R1 -; mk c-sai R1 M-KHONG-CO-2711; mk d-r3 R3 M-NEN
run --
[ -f "$Q/.done/a-ok.md" ] && called a-ok && ok "hop-le-chay" || bad "hop-le-chay ($(tail -3 "$T/o" | tr '\n' '|'))"
for t in b-thieu c-sai; do
  if [ -f "$Q/.blocked/$t.md" ] && ! called "$t" && grep -q 'muc_tieu_cha' "$Q/.blocked/$t.blocked.json" 2>/dev/null \
     && node -e 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))' "$Q/.blocked/$t.blocked.json" 2>/dev/null; then
    ok "chan-$t"; else bad "chan-$t (blocked=$(ls "$Q/.blocked" 2>/dev/null | tr '\n' ' '))"; fi
done
[ -f "$Q/.blocked/d-r3.md" ] && ! called d-r3 && ok "r3-van-chan" || bad "r3-van-chan"
grep -q 'muc_tieu_cha' "$T/o" && ok "in-ly-do-muc_tieu_cha" || bad "in-ly-do-muc_tieu_cha"

# 2. Gậy còn hạn ở người khác: dừng cả hàng đợi, không chuyển file, exit 0
reset; mk e-ok R1 M-NEN; gay chat-x 20
run --
if [ "$(cat "$T/rc")" = 0 ] && [ -f "$Q/e-ok.md" ] && ! called e-ok && grep -q 'gậy' "$T/o" && grep -q 'chat-x' "$T/o"; then
  ok "gay-nguoi-khac-dung"; else bad "gay-nguoi-khac-dung rc=$(cat "$T/rc") ($(tail -3 "$T/o" | tr '\n' '|'))"; fi
[ ! -d "$Q/.blocked" ] || [ -z "$(ls -A "$Q/.blocked")" ] && ok "gay-khong-chuyen-blocked" || bad "gay-khong-chuyen-blocked"

# 3. Gậy ở tick / night-run / đúng BATON_AS: chạy
for h in tick night-run; do
  reset; mk e-ok R1 M-NEN; gay "$h" 20; run --
  [ -f "$Q/.done/e-ok.md" ] && called e-ok && ok "gay-$h-chay" || bad "gay-$h-chay"
done
reset; mk e-ok R1 M-NEN; gay chat-y 20; run BATON_AS=chat-y --
[ -f "$Q/.done/e-ok.md" ] && called e-ok && ok "gay-BATON_AS-chay" || bad "gay-BATON_AS-chay"

# 4. Gậy hết hạn: coi như trống
reset; mk e-ok R1 M-NEN; gay chat-x -5; run --
[ -f "$Q/.done/e-ok.md" ] && called e-ok && ok "gay-het-han-chay" || bad "gay-het-han-chay"

# 5. NIGHTRUN_ENFORCE=0: chỉ cảnh báo
reset; mk f-thieu R1 -; gay chat-x 20; run NIGHTRUN_ENFORCE=0 --
[ -f "$Q/.done/f-thieu.md" ] && called f-thieu && grep -q 'CẢNH BÁO' "$T/o" && ok "enforce-0-canh-bao" || bad "enforce-0-canh-bao ($(tail -3 "$T/o" | tr '\n' '|'))"

# 6. Dry-run: in kết luận, không chuyển file, không gọi DSH
reset; mk g-thieu R1 -; mk h-ok R1 M-NEN; run -- --dry-run
gl="$(grep 'g-thieu' "$T/o")"; hl="$(grep 'h-ok' "$T/o")"
if [ -f "$Q/g-thieu.md" ] && [ -f "$Q/h-ok.md" ] && [ ! -s "$CALLS" ] && echo "$gl" | grep -q 'CHẶN' && echo "$gl" | grep -q 'muc_tieu_cha' && echo "$hl" | grep -q 'SẼ CHẠY'; then
  ok "dry-run-ket-luan"; else bad "dry-run-ket-luan ($(tr '\n' '|' < "$T/o" | cut -c1-300))"; fi
reset; mk h-ok R1 M-NEN; gay chat-x 20; run -- --dry-run
[ -f "$Q/h-ok.md" ] && [ ! -s "$CALLS" ] && grep -q 'gậy' "$T/o" && grep -q 'chat-x' "$T/o" && ok "dry-run-gay" || bad "dry-run-gay"

# 7. STOP vẫn dừng
reset; mk e-ok R1 M-NEN; : > "$R/.agents/STOP"; run --
[ -f "$Q/e-ok.md" ] && ! called e-ok && ok "stop-van-dung" || bad "stop-van-dung"

[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
