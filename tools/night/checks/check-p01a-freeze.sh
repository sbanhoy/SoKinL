#!/bin/bash
# Bộ kiểm độc lập P01a: awaitingUpload() đóng băng vòng dựng khi đang chờ duyệt hoặc anh đã bỏ.
# Tác giả: Claude (quản lý), 24/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
fail=0
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cat > "$T/t.mjs" <<EOF
import { awaitingUpload } from "$WS/tools/youtube/user-loop/queue-writer.mjs";
const base = () => ({ dayIndex: 5, kitId: "option-compare", status: "READY_FOR_20H_UPLOAD",
  selectedWinner: { status: "READY_FOR_20H_UPLOAD", videoPath: "tmp/x.mp4", decidedAt: "2026-11-20T23:43:00Z" } });
const cases = [];
const add = (name, q, date, want) => cases.push({ name, q, date, want });
add("cho-duyet-tu-hom-truoc", base(), "2026-11-24", { frozen: true, reason: "awaiting_approval", videoPath: "tmp/x.mp4" });
{ const q = base(); q.selectedWinner.decidedAt = "2026-11-24T01:00:00Z"; add("cung-ngay-van-AB", q, "2026-11-24", { frozen: false }); }
{ const q = base(); q.status = "BUILDING"; q.ownerDecision = { action: "skip", dayIndex: 5 }; add("anh-bo", q, "2026-11-24", { frozen: true, reason: "owner_skip" }); }
{ const q = base(); q.selectedWinner.decidedAt = "2026-11-24T01:00:00Z"; q.ownerDecision = { action: "skip", dayIndex: 4 }; add("bo-ngay-khac", q, "2026-11-24", { frozen: false }); }
{ const q = base(); q.status = "UPLOADED_UNLISTED"; add("da-dang", q, "2026-11-24", { frozen: false }); }
{ const q = base(); delete q.selectedWinner.videoPath; add("khong-co-video", q, "2026-11-24", { frozen: false }); }
let bad = 0;
for (const c of cases) {
  let r; try { r = awaitingUpload({ queue: c.q, date: c.date }); } catch (e) { r = { error: e.message }; }
  const ok = Object.entries(c.want).every(([k, v]) => r && r[k] === v);
  console.log((ok ? "PASS " : "FAIL ") + c.name + (ok ? "" : " -> " + JSON.stringify(r)));
  if (!ok) bad++;
}
process.exit(bad ? 1 : 0);
EOF
node "$T/t.mjs" || fail=1
for t in tools/youtube/user-loop/queue-writer.test.mjs:39 tools/youtube/user-loop/run-user-shift.test.mjs:39; do
  f="${t%%:*}"; min="${t##*:}"
  out=$(cd "$WS" && node --test "$f" 2>&1); p=$(echo "$out" | grep -E '^ℹ pass ' | awk '{print $3}'); x=$(echo "$out" | grep -E '^ℹ fail ' | awk '{print $3}')
  if [ "${x:-1}" = 0 ] && [ "${p:-0}" -ge "$min" ]; then echo "PASS tests $f ($p)"; else echo "FAIL tests $f (pass=$p fail=$x, cần >= $min)"; fail=1; fi
done
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
