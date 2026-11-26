#!/bin/bash
# Bộ kiểm map-upkeep-2611: tools/itops/map-upkeep.mjs (runMapUpkeep mỗi 24h) + nối vào sre-daemon mục 6e + task-template.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Chạy trên repo git TẠM, không ghi vào repo thật, không khởi động lại sre-daemon. Spec: docs/superpowers/specs/2026-11-26-cong-ban-do-design.md
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
OLD="2026-11-01T09:00:00+07:00"

# 0. File, test đơn vị, nối vào sre-daemon
for f in tools/itops/map-upkeep.mjs tools/itops/map-upkeep.test.mjs tools/map-gate.mjs; do
  [ -f "$f" ] && ok "co-file $f" || bad "co-file $f"
done
[ -f tools/itops/map-upkeep.mjs ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
node --test tools/itops/map-upkeep.test.mjs >/dev/null 2>&1 && ok "node-test map-upkeep" || bad "node-test map-upkeep"
node --check tools/itops/sre-daemon.mjs 2>/dev/null && ok "sre-daemon-cu-phap" || bad "sre-daemon-cu-phap"
grep -qE "import .*runMapUpkeep.*from ['\"]\./map-upkeep\.mjs['\"]" tools/itops/sre-daemon.mjs && ok "sre-import" || bad "sre-import"
awk '/export async function runIdleDeepPatrol/,/^}/' tools/itops/sre-daemon.mjs | grep -q "runMapUpkeep(" && ok "sre-goi-trong-idle-patrol" || bad "sre-goi-trong-idle-patrol"
node --input-type=module -e 'await import(process.cwd()+"/tools/itops/sre-daemon.mjs")' >/dev/null 2>&1 && ok "sre-import-duoc" || bad "sre-import-duoc"

# 1. Template task có map_note + qc map-lint
grep -q "^map_note=" .agents/task-template.md && ok "template-map-note" || bad "template-map-note"
grep -qx "qc=python3 tools/map-lint.py map" .agents/task-template.md && ok "template-qc-map-lint" || bad "template-qc-map-lint"

# 2. Repo tạm có 1 ghi chú cũ
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
R="$T/repo"; mkdir -p "$R/tools/itops" "$R/tools/foo" "$R/map/cong-cu" "$R/fake"
cp tools/map-gate.mjs "$R/tools/"; cp tools/itops/map-upkeep.mjs "$R/tools/itops/"
printf '.agents/state/\nfake/\n' > "$R/.gitignore"
printf -- '---\nloai: cong-cu\ncap_nhat: 2026-11-01\nnguon: kiểm tay\nchu_so_huu: chi-huy\n---\n# Foo\n`tools/foo/a.mjs`\n' > "$R/map/cong-cu/foo.md"
echo "// v0" > "$R/tools/foo/a.mjs"
g(){ git -C "$R" "$@"; }
g init -q && g config user.email chk@local && g config user.name chk
g add -A && GIT_AUTHOR_DATE="$OLD" GIT_COMMITTER_DATE="$OLD" g commit -qm init
echo "// v1" > "$R/tools/foo/a.mjs"; g commit -qam "doi tools"
printf '#!/bin/bash\necho ran >> "%s/fake/marker"\n' "$R" > "$R/fake/gb.sh"

# 3. Lần đầu: chạy stale + graphify; lần 2 trong 24h: không làm gì; qua 24h: chạy lại
out="$(R="$R" node --input-type=module -e '
const R = process.env.R;
const { runMapUpkeep } = await import(R + "/tools/itops/map-upkeep.mjs");
const opts = { graphBuild: R + "/fake/gb.sh", graphLog: R + "/fake/none.log" };
const st = {};
const a = runMapUpkeep(st, R, opts);
const b = runMapUpkeep(st, R, opts);
const c = runMapUpkeep(st, R, { ...opts, now: Date.now() + 25 * 3600 * 1000 });
console.log(JSON.stringify({ a: a.ran, b: b.ran, c: c.ran, at: typeof st.lastMapUpkeepAt, acts: Array.isArray(a.actions) }));
' 2>&1)"
echo "$out" | grep -q '"a":true,"b":false,"c":true,"at":"string","acts":true' && ok "chu-ky-24h" || bad "chu-ky-24h ($out)"
head -1 "$R/.agents/state/map-stale.md" 2>/dev/null | grep -qx "# Bản đồ cũ: 1 ghi chú" && ok "ghi-map-stale" || bad "ghi-map-stale"
[ "$(grep -c ran "$R/fake/marker" 2>/dev/null)" = "2" ] && ok "graphify-chay-2-lan" || bad "graphify-chay-2-lan"

# 4. Không có graph-build: không throw, vẫn ghi stale
rm -f "$R/.agents/state/map-stale.md"
out="$(R="$R" node --input-type=module -e '
const R = process.env.R;
const { runMapUpkeep } = await import(R + "/tools/itops/map-upkeep.mjs");
const r = runMapUpkeep({}, R, { graphBuild: R + "/fake/khong-co.sh", graphLog: R + "/fake/none.log" });
console.log(JSON.stringify({ ran: r.ran, skip: r.actions.some(s => s.includes("bỏ qua graphify")) }));
' 2>&1)"
echo "$out" | grep -q '"ran":true,"skip":true' && [ -f "$R/.agents/state/map-stale.md" ] && ok "thieu-graphify-khong-loi" || bad "thieu-graphify-khong-loi ($out)"

# 5. Workspace hỏng (không phải git): không throw
out="$(T="$T" node --input-type=module -e '
const { runMapUpkeep } = await import(process.env.T + "/repo/tools/itops/map-upkeep.mjs");
try { const r = runMapUpkeep({}, process.env.T + "/khong-co", { graphBuild: "/nonexistent" }); console.log("ok", r.ran); }
catch (e) { console.log("THROW", e.message); }
' 2>&1)"
echo "$out" | grep -q "^ok" && ok "khong-throw-khi-hong" || bad "khong-throw-khi-hong ($out)"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
