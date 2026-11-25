#!/bin/bash
# Bộ kiểm độc lập P08 phần tài liệu: PROTOCOL.md, result.schema.json v2, MODEL-ROUTING.md khớp AGENTS.md v3.
# Tác giả: Claude (quản lý), 25/11/2026. Worker KHÔNG được sửa file này.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"
P="$WS/.agents/PROTOCOL.md"; S="$WS/.agents/result.schema.json"; M="$WS/.agents/MODEL-ROUTING.md"
fail=0
ok()  { echo "PASS $1"; }
bad() { echo "FAIL $1"; fail=1; }
grep -qF 'run-task.sh' "$P" && ok protocol-run-task || bad protocol-run-task
grep -qE 'Claude PC.*điều phối|điều phối.*Claude PC' "$P" && ok protocol-roles || bad protocol-roles
! grep -qE 'qua SSH' "$P" && ok protocol-no-ssh || bad protocol-no-ssh
grep -qE 'normal.*R1|R1.*normal' "$P" && grep -qE 'high.*R3|R3.*high' "$P" && ok protocol-risk-map || bad protocol-risk-map
grep -qF 'WORKER.md' "$P" && grep -qE 'headless' "$P" && ok protocol-headless-priority || bad protocol-headless-priority
grep -qF 'result.schema.json' "$P" && ok protocol-schema-ref || bad protocol-schema-ref
grep -qE '§16|minimal-talking-head' "$P" && ok protocol-0b || bad protocol-0b
python3 - "$S" <<'PY' && ok schema-v2 || bad schema-v2
import json, sys
d = json.load(open(sys.argv[1]))
p = d.get("properties", {})
assert sorted(d.get("required", [])) == ["files", "qc", "status"], d.get("required")
assert p["status"].get("enum") == ["done", "failed", "blocked"], p["status"]
assert p["files"]["type"] == "array"
q = p["qc"]["items"]; assert sorted(q.get("required", [])) == ["cmd", "status"], q
assert "lech_spec" in p and p["lech_spec"]["type"] == "array"
assert "files_written" not in p
PY
line=$(grep -E '^\| `free` \|' "$M" | head -1)
echo "$line" | grep -qF 'deepseek-v4.1-flash' && ! echo "$line" | grep -qF 'beam:free' && ok model-routing-free || bad "model-routing-free: $line"
n=$(cd "$WS" && git diff --numstat -- .agents/PROTOCOL.md | awk '{print $1+$2}'); [ "${n:-0}" -le 40 ] && ok "protocol-diff-small ($n)" || bad "protocol-diff-small ($n)"
[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
