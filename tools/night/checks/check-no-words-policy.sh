#!/bin/bash
# Bộ kiểm độc lập cho P11: align-voiceover không còn chết cứng khi máy nghe 0 chữ. Tác giả: Claude (quản lý), 24/11/2026.
# Worker KHÔNG được sửa file này. Chạy: bash tools/night/checks/check-no-words-policy.sh
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
LIB="$WS/sokinl-core/pipeline/scripts/lib/no-words-policy.mjs"
ALIGN="$WS/sokinl-core/pipeline/scripts/align-voiceover.mjs"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT

[ -f "$LIB" ] && ok lib-exists || bad lib-exists
node --check "$ALIGN" && ok align-syntax || bad align-syntax
grep -q 'no-words-policy.mjs' "$ALIGN" && ok align-imports || bad align-imports

# Hàm thuần: noWordsAction(durationSec, silenceRanges) -> "estimate" | "fail"
cat > "$T/t.mjs" <<EOF
import { noWordsAction } from "$LIB";
const cases = [
  [[4, []], "estimate"],                       // có tiếng suốt 4s
  [[4, [[0, 4]]], "fail"],                     // im hoàn toàn
  [[4, [[0, 3.9]]], "fail"],                   // chỉ 0.1s có tiếng (< 0.5s)
  [[10, [[0, 9.2]]], "fail"],                  // 0.8s có tiếng < max(0.5s, 10% = 1.0s)
  [[10, [[0, 8.5]]], "estimate"],              // 1.5s có tiếng >= 1.0
  [[0, []], "fail"],                           // file rỗng
  [[3, [[0, 1], [2, 3]]], "estimate"],         // 1s có tiếng >= 0.5
];
let bad = 0;
for (const [[d, s], want] of cases) {
  const got = noWordsAction(d, s);
  if (got !== want) { console.log("sai:", d, JSON.stringify(s), "muốn", want, "ra", got); bad++; }
}
process.exit(bad ? 1 : 0);
EOF
node "$T/t.mjs" && ok policy-cases || bad policy-cases

# Vẫn phải còn đường báo lỗi cho audio im lặng (không được nuốt lỗi)
grep -q 'heard no words' "$ALIGN" && ok keeps-fail-path || bad keeps-fail-path
# Khi ước lượng phải đánh dấu để khâu sau biết
grep -qE 'estimated' "$ALIGN" && ok marks-estimated || bad marks-estimated

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS 6/6" || echo "KẾT LUẬN: FAIL"
exit $fail
