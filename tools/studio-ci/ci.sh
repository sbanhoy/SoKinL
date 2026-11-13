#!/usr/bin/env bash
# ci.sh — một lệnh chạy mọi cổng trước khi lên live.
#   bash tools/studio-ci/ci.sh [--base URL] [--home PATH] [--stage a|b|c]
#          [--skip a,b] [--only a,b] [--json tmp/ci/ci-report.json]
# Exit 0 chỉ khi không có cổng FAIL (WARN/SKIP vẫn 0). Mỗi cổng: PASS|FAIL|WARN|SKIP <tên> <thời gian> <1 dòng>.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1

BASE="http://127.0.0.1:4317"
HOME_PATH="/"
STAGE="a"
SKIP=","
ONLY=","
JSON_OUT="tmp/ci/ci-report.json"

usage() {
  sed -n '2,7p' "$0" | sed 's/^# \{0,1\}//'
}

while [ $# -gt 0 ]; do
  case "$1" in
    --base) BASE="${2:-}"; shift 2 ;;
    --home) HOME_PATH="${2:-/}"; shift 2 ;;
    --stage) STAGE="${2:-a}"; shift 2 ;;
    --skip) SKIP=",${2:-},"; shift 2 ;;
    --only) ONLY=",${2:-},"; shift 2 ;;
    --json) JSON_OUT="${2:-tmp/ci/ci-report.json}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "ci: tham số lạ: $1" >&2; exit 64 ;;
  esac
done

BASE="${BASE%/}"
HOME_PATH="/${HOME_PATH#/}"
mkdir -p tmp/ci/logs
TSV="tmp/ci/.results.$$.tsv"
: > "$TSV"
STARTED="$(node -e 'process.stdout.write(new Date().toISOString())')"
START_MS="$(node -e 'process.stdout.write(String(Date.now()))')"
OVERALL=0

now_ms() { node -e 'process.stdout.write(String(Date.now()))'; }

selected() {
  local n="$1"
  if [ "$ONLY" != "," ]; then case "$ONLY" in *",$n,"*) return 0 ;; *) return 1 ;; esac; fi
  case "$SKIP" in *",$n,"*) return 1 ;; esac
  return 0
}

record() { # name status ms detail
  printf '%s\t%s\t%s\t%s\n' "$1" "$2" "$3" "$4" >> "$TSV"
}

# gate <tên> <mô tả ngắn> <lệnh...>
gate() {
  local name="$1"; shift
  local desc="$1"; shift
  if ! selected "$name"; then
    record "$name" "SKIP" 0 "bị bỏ qua bởi --skip/--only"
    echo "SKIP $name 0ms bị bỏ qua bởi --skip/--only"
    return 0
  fi
  local log="tmp/ci/logs/$name.log"
  local t0 t1 out rc detail status ms
  t0="$(now_ms)"
  out="$("$@" 2>&1)"
  rc=$?
  t1="$(now_ms)"
  ms=$((t1 - t0))
  printf '%s\n' "$out" > "$log"
  detail="$(printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -1 | cut -c1-300)"
  [ -n "$detail" ] || detail="$desc"
  case "$rc" in
    0) status="PASS" ;;
    2) status="WARN" ;;
    3) status="SKIP" ;;
    *) status="FAIL"; OVERALL=1 ;;
  esac
  record "$name" "$status" "$ms" "$detail"
  printf '%s %s %sms %s\n' "$status" "$name" "$ms" "$detail"
  if [ "$status" = "FAIL" ]; then
    printf '%s\n' "$out" | grep -v '^[[:space:]]*$' | tail -5 | sed 's/^/    /'
  fi
}

sh_gate() { # tên mô tả lệnh-shell
  local name="$1" desc="$2" cmd="$3"
  gate "$name" "$desc" bash -c "$cmd"
}

echo "studio-ci · base=$BASE home=$HOME_PATH stage=$STAGE"

sh_gate syntax "node --check toàn bộ mjs/js" \
  "node tools/studio-ci/lib/syntax.mjs"
sh_gate unit "npm test + node --test app + youtube/user-loop" \
  "node tools/studio-ci/lib/unit.mjs"
sh_gate links "liên kết nội bộ trong sokinl-ai/web/*.html" \
  "node tools/studio-ci/lib/links.mjs"
sh_gate secrets "quét chuỗi giống khoá" \
  "node tools/studio-ci/lib/secrets.mjs"
sh_gate kit-gate "theme-gate --strict (nợ cũ = WARN)" \
  "node tools/studio-ci/lib/kit-gate.mjs"
sh_gate ui-contract "hợp đồng tự động hoá trên Chrome thật" \
  "node tools/studio-ci/lib/ui-contract.mjs --base '$BASE' --home '$HOME_PATH'"

# ui-next: chỉ chạy khi file check của Claude có mặt và --home là trang mới (không phải trang cũ).
NEXT_BASE="$(basename "$HOME_PATH")"
if ! selected ui-next; then
  record ui-next SKIP 0 "bị bỏ qua bởi --skip/--only"
  echo "SKIP ui-next 0ms bị bỏ qua bởi --skip/--only"
elif [ ! -f tools/studio-ci/checks/check-next.mjs ]; then
  record ui-next SKIP 0 "không có tools/studio-ci/checks/check-next.mjs"
  echo "SKIP ui-next 0ms không có checks/check-next.mjs"
elif [ "$HOME_PATH" = "/" ] || [ "$NEXT_BASE" = "studio-3d-live.html" ] || [ "$NEXT_BASE" = "index.html" ]; then
  record ui-next SKIP 0 "--home là trang cũ ($HOME_PATH), không phải trang mới"
  echo "SKIP ui-next 0ms --home là trang cũ ($HOME_PATH)"
elif [ ! -f "sokinl-ai/web/$NEXT_BASE" ]; then
  record ui-next SKIP 0 "không thấy sokinl-ai/web/$NEXT_BASE"
  echo "SKIP ui-next 0ms không thấy sokinl-ai/web/$NEXT_BASE"
else
  sh_gate ui-next "nghiệm thu độc lập trang mới (check-next.mjs)" \
    "node tools/studio-ci/checks/check-next.mjs --base '$BASE' --home '$HOME_PATH' --stage '$STAGE'"
fi

sh_gate health "/api/health + /api/queue" \
  "node tools/studio-ci/lib/health.mjs --base '$BASE'"

if ! selected server-smoke; then
  record server-smoke SKIP 0 "bị bỏ qua bởi --skip/--only"
  echo "SKIP server-smoke 0ms bị bỏ qua bởi --skip/--only"
elif [ -f tools/studio-ci/server-smoke.sh ]; then
  sh_gate server-smoke "task c13-server: smoke server" \
    "bash tools/studio-ci/server-smoke.sh --base '$BASE'"
else
  record server-smoke SKIP 0 "chưa có tools/studio-ci/server-smoke.sh"
  echo "SKIP server-smoke 0ms chưa có tools/studio-ci/server-smoke.sh"
fi

sh_gate weight "byte nạp lúc đầu (trần 700 KB)" \
  "node tools/studio-ci/lib/weight.mjs --base '$BASE' --home '$HOME_PATH'"

echo ""
END_MS="$(now_ms)"
node tools/studio-ci/lib/report.mjs --in "$TSV" --json "$JSON_OUT" --base "$BASE" --home "$HOME_PATH" --stage "$STAGE" --started "$STARTED"
RC=$?
echo "TỔNG THỜI GIAN $(node -e "process.stdout.write((($END_MS-$START_MS)/1000).toFixed(1))")s"
rm -f "$TSV"
[ "$OVERALL" = "0" ] || RC=1
exit "$RC"
