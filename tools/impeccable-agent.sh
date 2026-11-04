#!/usr/bin/env bash
# Cầu impeccable cho agent (DSH, Gemini, command-code, subagent).
# Ba nhịp bắt buộc trước khi giao UI: context → floor → (sửa) → check.
#
#   bash tools/impeccable-agent.sh context sokinl-ai      # nạp PRODUCT.md/DESIGN.md của dự án
#   bash tools/impeccable-agent.sh floor                 # in sàn chất lượng + 8 điều cấm
#   bash tools/impeccable-agent.sh check sokinl-ai/web   # quét source, exit 2 nếu có finding
#   bash tools/impeccable-agent.sh check http://127.0.0.1:4317/   # quét trang render
#   bash tools/impeccable-agent.sh doctor sokinl-ai      # soi drift context file
set -euo pipefail

IMP="${IMPECCABLE_BIN:-$HOME/.agents/skills/impeccable/scripts/impeccable}"
[ -x "$IMP" ] || { echo "✗ không thấy impeccable: $IMP (chạy bash tools/impeccable-install.sh)" >&2; exit 1; }

cmd="${1:-}"; shift || true

case "$cmd" in
  context)
    dir="${1:-.}"; [ -d "$dir" ] || { echo "✗ không có thư mục: $dir" >&2; exit 1; }
    ( cd "$dir" && "$IMP" context )
    ;;
  floor)
    f="$HOME/.agents/skills/impeccable/reference/craft-floor.md"
    echo "→ sàn chất lượng: $f"
    echo "→ 8 điều cấm tuyệt đối (đọc trước khi sửa UI):"
    sed -n '/^## /,$p' "$f" 2>/dev/null | grep -E "^### |^- \*\*" | head -40
    ;;
  check)
    [ "$#" -ge 1 ] || { echo "usage: check <path|url> [more...]" >&2; exit 2; }
    tmp="$(mktemp -t impcheck)"; trap 'rm -f "$tmp"' EXIT
    set +e
    "$IMP" detect --json "$@" > "$tmp" 2>/dev/null
    rc=$?
    set -e
    python3 - "$tmp" "$rc" <<'PY'
import json,sys,collections
p,rc=sys.argv[1],int(sys.argv[2])
try:
    d=json.load(open(p))
except Exception:
    print("✗ detector không trả JSON (exit %d) — xem log tay" % rc); sys.exit(1 if rc else 0)
c=collections.Counter(x.get("antipattern","?") for x in d)
print(f"findings: {len(d)}")
for k,v in c.most_common():
    print(f"  {v:3} {k}")
hard=[x for x in d if x.get("antipattern") in ("low-contrast","undersized-ui-text","tiny-text")]
for x in hard[:12]:
    print("  !", x.get("snippet","")[:90], "|", (x.get("selector") or x.get("file","")), sep=" ")
print("KẾT LUẬN:", "FAIL (có lỗi a11y/cỡ chữ)" if hard else "PASS (không có lỗi a11y/cỡ chữ)")
PY
    ;;
  doctor)
    dir="${1:-.}"; ( cd "$dir" && "$IMP" doctor ) || true
    ;;
  *)
    sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
    ;;
esac
