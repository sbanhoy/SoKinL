#!/bin/bash
# Bộ kiểm độc lập P01b: publish-gate.mjs có lệnh pending và skip --current, không đụng queue thật.
# Tác giả: Claude (quản lý), 24/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
G() { node "$WS/tools/youtube/publish-gate.mjs" "$@"; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
REAL="$WS/.agents/state/daily-publish-queue.json"
real0=$(cksum < "$REAL")
mkdir -p "$T/.agents/state" "$T/tmp"
echo fakevideo > "$T/tmp/x.mp4"
cat > "$T/.agents/state/daily-publish-queue.json" <<'EOF'
{"currentDate":"2026-11-12","dayIndex":5,"kitId":"option-compare","status":"READY_FOR_20H_UPLOAD",
 "dayTopic":{"title":"Ba dụng cụ pha cà phê"},
 "selectedWinner":{"status":"READY_FOR_20H_UPLOAD","videoPath":"tmp/x.mp4","rubricScore100":55.5,"baselineDiem":69.3,"deltaVsBaseline":-13.8}}
EOF
out=$(RUN_SHIFT_ROOT="$T" G pending 2>&1); r=$?
[ $r -eq 0 ] && echo "$out" | grep -q '"pending": *true' && echo "$out" | grep -q '"dayIndex": *5' && ok pending || bad "pending (rc=$r): $(echo "$out" | tail -1 | cut -c1-200)"

out=$(RUN_SHIFT_ROOT="$T" G skip --current --by anh --note "kiem P01b" 2>&1); r=$?
q="$T/.agents/state/daily-publish-queue.json"
[ $r -eq 0 ] && ok skip-rc || bad "skip-rc ($r): $(echo "$out" | tail -1 | cut -c1-200)"
node -e 'const q=JSON.parse(require("fs").readFileSync(process.argv[1]));const d=q.ownerDecision||{};process.exit(d.action==="skip"&&Number(d.dayIndex)===5&&d.kitId==="option-compare"&&d.by==="anh"&&d.at?0:1)' "$q" && ok owner-decision || bad owner-decision
[ "$(ls "$T/tmp" | grep -c '^queue\.bak')" -ge 1 ] && ok backup || bad backup

# đã đăng thì từ chối bỏ
node -e 'const f=process.argv[1],fs=require("fs");const q=JSON.parse(fs.readFileSync(f));q.status="UPLOADED_UNLISTED";delete q.ownerDecision;fs.writeFileSync(f,JSON.stringify(q))' "$q"
RUN_SHIFT_ROOT="$T" G skip --current --by anh >/dev/null 2>&1; r=$?
node -e 'const q=JSON.parse(require("fs").readFileSync(process.argv[1]));process.exit(q.ownerDecision?1:0)' "$q"; nod=$?
[ $r -ne 0 ] && [ $nod -eq 0 ] && ok refuse-uploaded || bad "refuse-uploaded (rc=$r)"

# không có queue -> không ném lỗi
mkdir -p "$T/empty"; out=$(RUN_SHIFT_ROOT="$T/empty" G pending 2>&1)
echo "$out" | grep -q '"pending": *false' && ! echo "$out" | grep -q 'at .*\.mjs:' && ok no-queue || bad "no-queue: $(echo "$out" | tail -1 | cut -c1-200)"

# hành vi cũ giữ nguyên
(cd "$WS" && node tools/studio-ci/checks/check-publish-gate.mjs >/dev/null 2>&1) && ok old-check || bad old-check
out=$(cd "$WS" && node --test tools/youtube/publish-gate.test.mjs 2>&1); p=$(echo "$out" | grep -E '^ℹ pass ' | awk '{print $3}'); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}')
[ "${x:-1}" = 0 ] && [ "${p:-0}" -ge 14 ] && ok "tests ($p)" || bad "tests (pass=$p fail=$x, cần >= 14)"
[ "$(cksum < "$REAL")" = "$real0" ] && ok real-queue-untouched || bad real-queue-untouched

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
