#!/bin/bash
# Bộ kiểm độc lập P10 (chấm điểm qua gateway + lý do thắng trung thực) và P11b (không resume kịch bản hỏng).
# Tác giả: Claude (quản lý), 25/11/2026. Worker KHÔNG được sửa file này.
#   bash tools/night/checks/check-p10-p11b.sh p10 | p11b
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
PART="${1:-all}"
U="$WS/tools/youtube/user-loop"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
if [ "$PART" = p10 ] || [ "$PART" = all ]; then
  grep -qE 'llm/gateway\.mjs' "$U/rubric-score.mjs" && ok rubric-uses-gateway || bad rubric-uses-gateway
  ! grep -qE 'chat/completions' "$U/rubric-score.mjs" && ok rubric-no-direct-fetch || bad rubric-no-direct-fetch
  grep -qE "caller: *['\"]rubric-score['\"]" "$U/rubric-score.mjs" && ok rubric-caller || bad rubric-caller
  cat > "$T/p10.mjs" <<EOF
import fs from "node:fs"; import path from "node:path";
import { pickWinner } from "$U/queue-writer.mjs";
const T = "$T"; let bad = 0;
const cand = (d) => (d === null ? { videoPath: "tmp/x.mp4", builtAt: "2026-11-25T00:00:00Z" } : { videoPath: "tmp/x.mp4", builtAt: "2026-11-25T00:00:00Z", rubricThamMyV1_1: { diem: d } });
const cases = [[null, null, "no_scores", false], [null, 60, "one_scored", true], [60, 62, "within_noise", true], [50, 70, "score", true]];
for (const [a, b, want, scored] of cases) {
  const root = fs.mkdtempSync(path.join(T, "r")); fs.mkdirSync(path.join(root, "tmp"), { recursive: true });
  const qf = path.join(root, "queue.json");
  fs.writeFileSync(qf, JSON.stringify({ dayIndex: 6, kitId: "explainer", status: "AWAITING_17H_PRO", candidates: { candidate_6h: cand(a), candidate_17h: cand(b) } }));
  let w; try { pickWinner({ queueFile: qf, root, rubric: null }); w = JSON.parse(fs.readFileSync(qf, "utf8")).selectedWinner || {}; } catch (e) { w = { error: e.message }; }
  const good = w.winReason === want && w.scored === scored;
  console.log((good ? "PASS " : "FAIL ") + "winReason " + JSON.stringify([a, b]) + " -> " + JSON.stringify({ winReason: w.winReason, scored: w.scored, error: w.error }));
  if (!good) bad++;
}
process.exit(bad ? 1 : 0);
EOF
  node "$T/p10.mjs" || fail=1
fi
if [ "$PART" = p11b ] || [ "$PART" = all ]; then
  [ -f "$U/resume-policy.mjs" ] && ok policy-file || bad policy-file
  grep -q 'resume-policy.mjs' "$U/run-user-shift.mjs" && ok shift-uses-policy || bad shift-uses-policy
  cat > "$T/p11.mjs" <<EOF
import { shouldResume } from "$U/resume-policy.mjs";
const cases = [
  [{ status: "failed", projectId: "p", reason: 'bước "resume-project": job dựng dot failed: x estimated 91 s vs target 60-90 s: remove a scene\n2 problem(s): fix script.json and run this again' }, false],
  [{ status: "failed", projectId: "p", reason: "storyboard: 3 problem(s): fix script.json and run this again" }, false],
  [{ status: "failed", projectId: "p", reason: "bước mở trình duyệt: timeout 120000ms" }, true],
  [{ status: "blocked", projectId: "p", reason: "chờ khoá render" }, true],
  [{ status: "done", projectId: "p" }, false],
  [{ status: "failed", reason: "x" }, false],
  [null, false],
];
let bad = 0;
for (const [p, want] of cases) { let r; try { r = shouldResume(p); } catch (e) { r = "ERR " + e.message; }
  console.log((r === want ? "PASS " : "FAIL ") + "shouldResume " + JSON.stringify(p)?.slice(0, 60) + " -> " + r); if (r !== want) bad++; }
process.exit(bad ? 1 : 0);
EOF
  node "$T/p11.mjs" || fail=1
fi
out=$(cd "$WS" && node --test tools/youtube/user-loop/ 2>&1); p=$(echo "$out" | grep -E '^ℹ pass ' | awk '{print $3}'); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}')
MIN=158; [ "$PART" = p10 ] && MIN=157
[ "${x:-1}" = 0 ] && [ "${p:-0}" -ge $MIN ] && ok "tests user-loop ($p)" || bad "tests user-loop (pass=$p fail=$x, cần >= $MIN)"
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
