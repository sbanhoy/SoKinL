#!/bin/bash
# Bộ kiểm p46-ecc-bat-2711: run-task.sh và night-run.sh gọi DSH kèm `--patch <ws>/tools/dsh-ecc/ecc.patch.yml`
# (2 hook ECC, smoke PASS 27/11 14:49); DSH_ECC=0 thì bỏ. DSH giả ghi argv, không gọi LLM.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
RT="$HOME/claude-bridge/run-task.sh"
grep -q 'ECC_ARGS' "$RT" && grep -q 'DSH_ECC' "$RT" && ok "run-task-co-ECC_ARGS" || bad "run-task-thieu-ECC_ARGS"
grep -q 'ECC_ARGS' tools/night/night-run.sh && grep -q 'DSH_ECC' tools/night/night-run.sh && ok "night-run-co-ECC_ARGS" || bad "night-run-thieu-ECC_ARGS"
[ -f tools/dsh-ecc/ecc.patch.yml ] && ok "co-ecc.patch.yml" || bad "thieu-ecc.patch.yml"

# night-run trong repo tạm, có ecc.patch.yml
R="$T/ws"; mkdir -p "$R/tools/night/checks" "$R/tools/dsh-ecc" "$R/map/kenh" "$R/.agents/night-queue" "$R/.agents/state" "$T/bin"
cp tools/night/night-run.sh "$R/tools/night/"; cp tools/night/checks/check-parent-goal.mjs "$R/tools/night/checks/"; cp map/kenh/lo-trinh.md "$R/map/kenh/"
cp tools/dsh-ecc/ecc.patch.yml "$R/tools/dsh-ecc/"
for f in verify-task.sh; do printf '#!/bin/bash\nexit 0\n' > "$R/tools/night/$f"; done
for f in result-check.mjs brief.mjs; do printf 'process.exit(0);\n' > "$R/tools/night/$f"; done
printf '#!/bin/bash\ncat >/dev/null; printf "%%s\\n" "$*" >> "$ARGV_LOG"; exit 0\n' > "$T/bin/dsh"; chmod +x "$T/bin/dsh"
mk(){ printf '# t\n<!-- meta\nrisk=R1\ntimeout_min=1\nmuc_tieu_cha=M-NEN\nwrite_scope=tmp/x\nqc=true\n-->\n' > "$R/.agents/night-queue/$1.md"; }
nr(){ env -u BATON_AS NIGHTRUN_DSH="$T/bin/dsh" NIGHTRUN_WAIT_LIMIT=0 ARGV_LOG="$T/argv" "$@" bash "$R/tools/night/night-run.sh" --max-minutes 10 > "$T/o" 2>&1; }
: > "$T/argv"; mk a1; nr
grep -q -- "--patch $R/tools/dsh-ecc/ecc.patch.yml" "$T/argv" && ok "night-run-truyen-patch-ecc" || bad "night-run-truyen-patch-ecc: $(cat "$T/argv")"
: > "$T/argv"; mk a2; nr DSH_ECC=0
[ -s "$T/argv" ] && ! grep -q 'ecc.patch.yml' "$T/argv" && ok "night-run-DSH_ECC=0-bo" || bad "night-run-DSH_ECC=0: $(cat "$T/argv")"

# run-task trong workspace giả (SOKINL_WS), DSH giả
W="$T/rt"; mkdir -p "$W/.agents/tasks" "$W/.agents/runs" "$W/tools/dsh-ecc" "$W/tools/night"
cp tools/dsh-ecc/ecc.patch.yml "$W/tools/dsh-ecc/"
printf '# t\n<!-- meta\nrisk=R1\nmuc_tieu_cha=M-NEN\nwrite_scope=tmp/x\nqc=true\n-->\n' > "$W/.agents/tasks/zz-ecc.md"
printf '#!/bin/bash\nexit 0\n' > "$T/bin/verify"; chmod +x "$T/bin/verify"
rt(){ env -u BATON_AS SOKINL_WS="$W" DSH_BIN="$T/bin/dsh" VERIFY_BIN="$T/bin/verify" BRIDGE_LOG="$T/bridge.log" ARGV_LOG="$T/argv" "$@" bash "$RT" zz-ecc 30 > "$T/ro" 2>&1; }
: > "$T/argv"; rt
grep -q -- "--patch $W/tools/dsh-ecc/ecc.patch.yml" "$T/argv" && ok "run-task-truyen-patch-ecc" || bad "run-task-truyen-patch-ecc: argv=$(cat "$T/argv") $(tail -2 "$T/ro" | tr '\n' '|')"
rm -rf "$W/.agents/runs/zz-ecc"; : > "$T/argv"; rt DSH_ECC=0
[ -s "$T/argv" ] && ! grep -q 'ecc.patch.yml' "$T/argv" && ok "run-task-DSH_ECC=0-bo" || bad "run-task-DSH_ECC=0: $(cat "$T/argv")"

[ "$fail" = 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit "$fail"
