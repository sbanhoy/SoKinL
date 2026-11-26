#!/bin/bash
# Bộ kiểm map-gate-2611: tools/map-gate.mjs (check | graph-due | stale) + cổng bản đồ trong chat-handoff.sh.
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# Sửa 26/11 20:5x (quản lý): file chưa commit chỉ tính khi mtime >= since (mục 6, 7, 7b).
# Chạy trên repo git TẠM (mktemp), không ghi gì vào repo thật. Spec: docs/superpowers/specs/2026-11-26-cong-ban-do-design.md
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
OLD="2026-11-01T09:00:00+07:00"

# 0. File + test đơn vị của worker
for f in tools/map-gate.mjs tools/map-gate.test.mjs tools/chat-handoff.sh; do
  [ -f "$f" ] && ok "co-file $f" || bad "co-file $f"
done
[ -f tools/map-gate.mjs ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
bash -n tools/chat-handoff.sh && ok "bash-n chat-handoff" || bad "bash-n chat-handoff"
node --test tools/map-gate.test.mjs >/dev/null 2>&1 && ok "node-test map-gate" || bad "node-test map-gate"

# 1. Repo tạm: map + tools chép vào, commit CŨ (ngoài cửa sổ 8h) để cây sạch
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
R="$T/repo"; mkdir -p "$R/tools/foo" "$R/map/cong-cu" "$R/fake"
cp tools/map-gate.mjs tools/chat-handoff.sh "$R/tools/"
printf '.agents/state/\nfake/\n' > "$R/.gitignore"
cat > "$R/map/cong-cu/foo.md" <<'EOF'
---
loai: cong-cu
cap_nhat: 2026-11-01
nguon: kiểm tay
chu_so_huu: chi-huy
---
# Foo
Lệnh: `tools/foo/` và `$WS/tools/foo/a.mjs`. Không tồn tại: `tools/khong-co.mjs`, `.agents/state/x.json`.
EOF
echo "// v0" > "$R/tools/foo/a.mjs"
g(){ git -C "$R" "$@"; }
g init -q && g config user.email chk@local && g config user.name chk
g add -A && GIT_AUTHOR_DATE="$OLD" GIT_COMMITTER_DATE="$OLD" g commit -qm init
MG(){ node "$R/tools/map-gate.mjs" "$@" --root "$R"; }

MG check >/dev/null 2>&1; [ $? -eq 0 ] && ok "check-cay-sach-exit0" || bad "check-cay-sach-exit0"

# 2. Đổi tools/ (commit mới) mà không đổi map → exit 1, có gợi ý ghi chú
echo "// v1" > "$R/tools/foo/a.mjs"; g commit -qam "doi tools"
out="$(MG check 2>&1)"; rc=$?
[ $rc -eq 1 ] && ok "check-thieu-map-exit1" || bad "check-thieu-map-exit1 (rc=$rc)"
echo "$out" | grep -q "tools/foo/a.mjs" && ok "check-liet-ke-file" || bad "check-liet-ke-file"
js="$(MG check --json 2>/dev/null)"
node -e 'const j=JSON.parse(process.argv[1]);process.exit(j.ok===false&&j.system.includes("tools/foo/a.mjs")&&j.suggest.includes("map/cong-cu/foo.md")?0:1)' "$js" \
  && ok "check-json-goi-y" || bad "check-json-goi-y"

# 3. chat-handoff: CHẶN khi thiếu map, không tạo file handoff
H(){ ( cd "$R" && STATE_DIR="$R/.agents/state" MAP_GATE_NO_GRAPH="${NOG:-1}" GRAPH_BUILD="${GB:-$R/fake/none.sh}" GRAPH_LOG="${GL:-$R/fake/none.log}" DSH_SESSION_ID="$1" bash tools/chat-handoff.sh new "kiem" "${@:2}" ); }
err="$(H chk1 2>&1)"; rc=$?
[ $rc -eq 1 ] && ok "handoff-chan-exit1" || bad "handoff-chan-exit1 (rc=$rc)"
echo "$err" | grep -q "CHẶN" && ok "handoff-chan-thong-bao" || bad "handoff-chan-thong-bao"
[ ! -f "$R/.agents/state/HANDOFF-chk1.md" ] && ok "handoff-chan-khong-tao-file" || bad "handoff-chan-khong-tao-file"

# 4. --map-ok có lý do → qua, ghi dòng vào handoff; thứ tự cờ tự do
H chk2 --map-ok "ly do kiem" >/dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q "cổng bản đồ: bỏ qua có lý do — ly do kiem" "$R/.agents/state/HANDOFF-chk2.md" 2>/dev/null \
  && ok "handoff-map-ok" || bad "handoff-map-ok (rc=$rc)"
H chk3 --map-ok "y" --force "x" >/dev/null 2>&1 && [ -f "$R/.agents/state/HANDOFF-chk3.md" ] \
  && ok "handoff-co-thu-tu-tu-do" || bad "handoff-co-thu-tu-tu-do"

# 5. Sửa map (cap_nhat giữ cũ) → check exit 0, handoff qua không cần cờ
echo "Thêm dòng." >> "$R/map/cong-cu/foo.md"; g commit -qam "doi map"
MG check >/dev/null 2>&1 && ok "check-co-map-exit0" || bad "check-co-map-exit0"
H chk4 >/dev/null 2>&1 && ! grep -q "cổng bản đồ" "$R/.agents/state/HANDOFF-chk4.md" 2>/dev/null \
  && ok "handoff-co-map-qua" || bad "handoff-co-map-qua"

# 6. File chưa commit, tên tiếng Việt có khoảng trắng → tính là đổi hệ thống
# S = mốc sau mọi commit đã có, để chỉ xét file chưa commit (tính theo mtime >= since)
sleep 1; S="$(date -u +%Y-%m-%dT%H:%M:%SZ)"; sleep 1
mkdir -p "$R/tools/tiếng việt"; echo x > "$R/tools/tiếng việt/b.mjs"
js="$(MG check --json --since "$S" 2>/dev/null)"
node -e 'const j=JSON.parse(process.argv[1]);process.exit(j.system.includes("tools/tiếng việt/b.mjs")?0:1)' "$js" \
  && ok "check-unicode-chua-commit" || bad "check-unicode-chua-commit"
rm -rf "$R/tools/tiếng việt"

# 7. Loại trừ: test, fixtures, tools/night/checks, work/ không tính
mkdir -p "$R/tools/x/fixtures" "$R/tools/night/checks" "$R/work"
echo 1 > "$R/tools/x/a.test.mjs"; echo 1 > "$R/tools/x/fixtures/f.json"; echo 1 > "$R/tools/night/checks/c.sh"; echo 1 > "$R/work/w.md"
MG check --since "$S" >/dev/null 2>&1 && ok "check-loai-tru" || bad "check-loai-tru"
rm -rf "$R/tools/x" "$R/tools/night" "$R/work"

# 7b. File chưa commit nhưng sửa TRƯỚC cửa sổ (đồ dở cũ của chat khác) → không tính; file mới sửa → tính
echo old > "$R/tools/do-cu.mjs"; touch -t 202601010000 "$R/tools/do-cu.mjs"
MG check --since "$S" >/dev/null 2>&1 && ok "check-bo-qua-do-cu" || bad "check-bo-qua-do-cu"
echo new > "$R/tools/moi.mjs"
MG check --since "$S" >/dev/null 2>&1; [ $? -eq 1 ] && ok "check-tinh-file-moi" || bad "check-tinh-file-moi"
rm -f "$R/tools/do-cu.mjs" "$R/tools/moi.mjs"

# 8. stale: ghi chú cap_nhat 2026-11-01, tools/foo/a.mjs đổi sau đó → cũ; đường dẫn ảo/state bị bỏ
js="$(MG stale --json 2>/dev/null)"
node -e '
const a=JSON.parse(process.argv[1]);
const hit=a.some(x=>x.note==="map/cong-cu/foo.md"&&x.path.startsWith("tools/foo"));
const junk=a.some(x=>/khong-co|\.agents\/state/.test(x.path));
process.exit(hit&&!junk?0:1)' "$js" && ok "stale-json" || bad "stale-json"
MG stale --out "$R/.agents/state/map-stale.md" >/dev/null 2>&1; rc=$?
[ $rc -eq 0 ] && head -1 "$R/.agents/state/map-stale.md" | grep -qx "# Bản đồ cũ: 1 ghi chú" \
  && ok "stale-out-dong-dau" || bad "stale-out-dong-dau (rc=$rc)"

# 9. Registry đọc map-stale.md
H chk5 >/dev/null 2>&1
grep -q "Bản đồ cũ: 1 ghi chú" "$R/.agents/state/HANDOFF-LATEST.md" && ok "registry-ban-do-cu" || bad "registry-ban-do-cu"
printf '# Bản đồ cũ: 0 ghi chú\n' > "$R/.agents/state/map-stale.md"; H chk6 >/dev/null 2>&1
! grep -q "Bản đồ cũ" "$R/.agents/state/HANDOFF-LATEST.md" && ok "registry-0-khong-in" || bad "registry-0-khong-in"

# 10. graphify: log thiếu → due → chạy; log mới → không chạy; script lỗi → không chặn
printf '#!/bin/bash\necho ran > "%s/fake/marker"\n' "$R" > "$R/fake/gb.sh"
MG graph-due --log "$R/fake/none.log" >/dev/null 2>&1 && ok "graph-due-thieu-log" || bad "graph-due-thieu-log"
NOG=0 GB="$R/fake/gb.sh" GL="$R/fake/none.log" H chk7 >/dev/null 2>&1
[ -f "$R/fake/marker" ] && ok "handoff-graph-chay" || bad "handoff-graph-chay"
rm -f "$R/fake/marker"; sleep 2; touch "$R/fake/build.log"
MG graph-due --log "$R/fake/build.log" >/dev/null 2>&1; [ $? -eq 1 ] && ok "graph-due-moi-exit1" || bad "graph-due-moi-exit1"
NOG=0 GB="$R/fake/gb.sh" GL="$R/fake/build.log" H chk8 >/dev/null 2>&1
[ ! -f "$R/fake/marker" ] && ok "handoff-graph-khong-chay-khi-moi" || bad "handoff-graph-khong-chay-khi-moi"
printf '#!/bin/bash\nexit 1\n' > "$R/fake/gb-loi.sh"
NOG=0 GB="$R/fake/gb-loi.sh" GL="$R/fake/none.log" H chk9 >/dev/null 2>&1 && [ -f "$R/.agents/state/HANDOFF-chk9.md" ] \
  && ok "handoff-graph-loi-khong-chan" || bad "handoff-graph-loi-khong-chan"

# 11. Ngoài git → exit 2
mkdir -p "$T/rong"; node "$R/tools/map-gate.mjs" check --root "$T/rong" >/dev/null 2>&1; [ $? -eq 2 ] && ok "khong-phai-git-exit2" || bad "khong-phai-git-exit2"

# 12. Repo thật: chỉ ĐỌC — stale --json hợp lệ, < 30 s; chat-handoff list/latest còn chạy
s=$(date +%s); js="$(node tools/map-gate.mjs stale --json 2>/dev/null)"; d=$(( $(date +%s) - s ))
node -e 'JSON.parse(process.argv[1])' "$js" 2>/dev/null && [ $d -lt 30 ] && ok "stale-repo-that (${d}s)" || bad "stale-repo-that (${d}s)"
bash tools/chat-handoff.sh latest | grep -q "HANDOFF-" && ok "handoff-latest-con-chay" || bad "handoff-latest-con-chay"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
