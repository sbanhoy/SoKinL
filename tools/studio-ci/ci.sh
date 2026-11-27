#!/usr/bin/env bash
# ci.sh — một lệnh chạy mọi cổng trước khi lên live.
#   bash tools/studio-ci/ci.sh [--base URL] [--home PATH] [--stage a|b|c]
#          [--skip a,b] [--only a,b] [--with a,b] [--json tmp/ci/ci-report.json]
#   --with: bật thêm cổng mặc định tắt (hiện chỉ route-eval: gọi LLM thật ~1 phút).
# Exit 0 chỉ khi không có cổng FAIL (WARN/SKIP vẫn 0). Mỗi cổng: PASS|FAIL|WARN|SKIP <tên> <thời gian> <1 dòng>.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1

BASE="http://127.0.0.1:4317"
HOME_PATH="/"
STAGE="c"
SKIP=","
ONLY=","
WITH=","
JSON_OUT="tmp/ci/ci-report.json"

usage() {
  sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//'
}

while [ $# -gt 0 ]; do
  case "$1" in
    --base) BASE="${2:-}"; shift 2 ;;
    --home) HOME_PATH="${2:-/}"; shift 2 ;;
    --stage) STAGE="${2:-c}"; shift 2 ;;
    --skip) SKIP=",${2:-},"; shift 2 ;;
    --only) ONLY=",${2:-},"; shift 2 ;;
    --with) WITH=",${2:-},"; shift 2 ;;
    --json) JSON_OUT="${2:-tmp/ci/ci-report.json}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "ci: tham số lạ: $1" >&2; exit 64 ;;
  esac
done

case "$STAGE" in a|b|c) ;; *) echo "ci: --stage chỉ nhận a|b|c (nhận '$STAGE')" >&2; exit 64 ;; esac

BASE="${BASE%/}"
HOME_PATH="/${HOME_PATH#/}"

# Trang chủ THẬT đang được kiểm: --home / thì lấy từ sokinl-ai/data/site.json (server cũng trả trang đó).
SITE_HOME=""
if [ -f sokinl-ai/data/site.json ]; then
  SITE_HOME="$(node -e 'try{const h=JSON.parse(require("fs").readFileSync("sokinl-ai/data/site.json","utf8")).home||"";process.stdout.write(String(h))}catch{}')"
fi
[ -n "$SITE_HOME" ] || SITE_HOME="/studio-3d-live.html"
if [ "$HOME_PATH" = "/" ]; then REAL_HOME="$SITE_HOME"; else REAL_HOME="$HOME_PATH"; fi
REAL_BASE="$(basename "$REAL_HOME")"

# Trang dùng ?v= tự đóng dấu theo nội dung file (trang cũ đóng tay là nợ cũ → SKIP).
is_new_page() {
  case "$1" in
    studio-next.html) return 0 ;;
    *) return 1 ;;
  esac
}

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

echo "studio-ci · base=$BASE home=$HOME_PATH (thật: $REAL_HOME) stage=$STAGE"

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

# ui-next: chỉ chạy khi file check của Claude có mặt và trang chủ THẬT là trang mới
# (--home / thì tra sokinl-ai/data/site.json; --home /studio-next.html thì dùng thẳng).
if ! selected ui-next; then
  record ui-next SKIP 0 "bị bỏ qua bởi --skip/--only"
  echo "SKIP ui-next 0ms bị bỏ qua bởi --skip/--only"
elif [ ! -f tools/studio-ci/checks/check-next.mjs ]; then
  record ui-next SKIP 0 "không có tools/studio-ci/checks/check-next.mjs"
  echo "SKIP ui-next 0ms không có checks/check-next.mjs"
elif ! is_new_page "$REAL_BASE"; then
  record ui-next SKIP 0 "trang chủ thật là trang cũ ($REAL_HOME), không phải trang mới"
  echo "SKIP ui-next 0ms trang chủ thật là trang cũ ($REAL_HOME)"
elif [ ! -f "sokinl-ai/web/$REAL_BASE" ]; then
  record ui-next SKIP 0 "không thấy sokinl-ai/web/$REAL_BASE"
  echo "SKIP ui-next 0ms không thấy sokinl-ai/web/$REAL_BASE"
else
  sh_gate ui-next "nghiệm thu độc lập trang mới (check-next.mjs)" \
    "node tools/studio-ci/checks/check-next.mjs --base '$BASE' --home '$HOME_PATH' --stage '$STAGE'"
fi

# asset-versions: ?v= trong HTML phải khớp sha256 nội dung file js/css (trang mới do stamp-versions đóng).
if ! selected asset-versions; then
  record asset-versions SKIP 0 "bị bỏ qua bởi --skip/--only"
  echo "SKIP asset-versions 0ms bị bỏ qua bởi --skip/--only"
elif ! is_new_page "$REAL_BASE"; then
  record asset-versions SKIP 0 "trang cũ ($REAL_HOME) đóng ?v= tay là nợ cũ, không áp cổng này"
  echo "SKIP asset-versions 0ms trang cũ ($REAL_HOME) dùng ?v= tay (nợ cũ)"
elif [ ! -f "sokinl-ai/web/$REAL_BASE" ]; then
  record asset-versions SKIP 0 "không thấy sokinl-ai/web/$REAL_BASE"
  echo "SKIP asset-versions 0ms không thấy sokinl-ai/web/$REAL_BASE"
else
  sh_gate asset-versions "?v= phải khớp sha256 nội dung js/css ($REAL_BASE)" \
    "node tools/studio-ci/stamp-versions.mjs 'sokinl-ai/web/$REAL_BASE' --check"
fi

# ui-progress: thẻ tiến trình (nhãn thân thiện, ETA, hủy) chỉ có ở trang mới.
if ! selected ui-progress; then
  record ui-progress SKIP 0 "bị bỏ qua bởi --skip/--only"
  echo "SKIP ui-progress 0ms bị bỏ qua bởi --skip/--only"
elif ! is_new_page "$REAL_BASE"; then
  record ui-progress SKIP 0 "trang cũ ($REAL_HOME) không có thẻ tiến trình mới"
  echo "SKIP ui-progress 0ms trang cũ ($REAL_HOME) không có thẻ tiến trình mới"
elif [ ! -f tools/studio-ci/checks/check-progress.mjs ]; then
  record ui-progress SKIP 0 "không có tools/studio-ci/checks/check-progress.mjs"
  echo "SKIP ui-progress 0ms không có checks/check-progress.mjs"
else
  sh_gate ui-progress "thẻ tiến trình: nhãn/ETA/hủy trên Chrome thật (check-progress.mjs)" \
    "node tools/studio-ci/checks/check-progress.mjs --base '$BASE' --home '$HOME_PATH'"
fi

# route-eval: gọi LLM thật 24 lần (~1 phút) nên MẶC ĐỊNH TẮT; chỉ chạy khi --only route-eval
# hoặc --with route-eval. exit 2 (không gọi được LLM) = WARN "không chấm được", không phải pass.
route_eval_requested() {
  case "$WITH" in *",route-eval,"*) return 0 ;; esac
  case "$ONLY" in *",route-eval,"*) return 0 ;; esac
  return 1
}
if ! selected route-eval; then
  record route-eval SKIP 0 "bị bỏ qua bởi --skip/--only"
  echo "SKIP route-eval 0ms bị bỏ qua bởi --skip/--only"
elif ! route_eval_requested; then
  record route-eval SKIP 0 "mặc định tắt (gọi LLM thật): bật bằng --only route-eval hoặc --with route-eval"
  echo "SKIP route-eval 0ms mặc định tắt: bật bằng --only route-eval hoặc --with route-eval"
else
  RE_LOG="tmp/ci/logs/route-eval.log"
  RE_T0="$(now_ms)"
  RE_OUT="$(node tools/studio-ci/evals/route-eval.mjs --min 20 --json tmp/ci/route-eval.json 2>&1)"
  RE_RC=$?
  RE_MS=$(( $(now_ms) - RE_T0 ))
  printf '%s\n' "$RE_OUT" > "$RE_LOG"
  RE_DETAIL="$(printf '%s\n' "$RE_OUT" | grep -v '^[[:space:]]*$' | tail -1 | cut -c1-300)"
  case "$RE_RC" in
    0) RE_STATUS="PASS" ;;
    2) RE_STATUS="WARN"; RE_DETAIL="không chấm được: $RE_DETAIL" ;;
    *) RE_STATUS="FAIL"; OVERALL=1 ;;
  esac
  record route-eval "$RE_STATUS" "$RE_MS" "$RE_DETAIL"
  printf '%s route-eval %sms %s\n' "$RE_STATUS" "$RE_MS" "$RE_DETAIL"
  if [ "$RE_STATUS" = "FAIL" ]; then
    printf '%s\n' "$RE_OUT" | grep -v '^[[:space:]]*$' | tail -5 | sed 's/^/    /'
  fi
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

# Đợt 1 (14/11/2026, Claude): cổng LLM chung, chặn trùng, chọn kiểu, Vận hành, duyệt trước render,
# trang chủ phải "tải xong" khi có video gần đây hết hạn (ca tự động 06h 14/11 hỏng vì lỗi này).
sh_gate llm-direct "mọi lời gọi LLM qua tools/llm/gateway.mjs (chỉ DS 4.1 Flash)" \
  "node tools/studio-ci/checks/check-llm-direct.mjs --stage c"
sh_gate llm-gateway "cổng LLM trên máy chủ giả (0 token)" \
  "node tools/studio-ci/checks/check-gateway.mjs"
# Plan sokinl-tu-chay mục 3 (27/11/2026): cổng Fable + luật "gọi API Anthropic chỉ trong fable-gate.mjs".
sh_gate fable-gate "cổng Fable: 4 mã việc, trần ngân sách (client giả, 0 token)" \
  "node tools/studio-ci/checks/check-fable-gate.mjs"
sh_gate anthropic-boundary "API Anthropic chỉ trong fable-gate.mjs; tên claude-fable chỉ ở allowlist" \
  "node tools/night/checks/check-anthropic-ranh-gioi-2711.mjs"
sh_gate route-lab "chọn kiểu: không chọn kit thử nghiệm, hạn giờ lấy từ route-llm" \
  "node tools/studio-ci/checks/check-route-lab.mjs"
sh_gate dedupe "chặn gửi trùng + sổ chọn kiểu" \
  "node tools/studio-ci/checks/check-dedupe.mjs"
sh_gate content-review "duyệt nội dung trước render (giả lập, 0 token)" \
  "node tools/studio-ci/checks/check-content-review.mjs"
sh_gate ops "trang Vận hành: chỉ đọc, chỉ 127.0.0.1 + Tailscale" \
  "node tools/studio-ci/checks/check-ops.mjs"
sh_gate recent-idle "trang chủ tải xong khi có video gần đây hết hạn (ca tự động)" \
  "node tools/studio-ci/checks/check-recent-idle.mjs --base '$BASE'"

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
