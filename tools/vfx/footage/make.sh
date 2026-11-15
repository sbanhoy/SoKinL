#!/bin/bash
# make.sh -- engine Footage F1 mot lenh: prep -> Dao dien (dung cho duyet) -> render -> kiem.
#   make.sh <job_dir> plan | render [--tag vN] [--clip <id>] [--regress-f0]
# plan ghi f1/plan.draft.json (KHONG ghi plan.json); render can plan.json; STATUS moi buoc 1 dong.
set -uo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../../.." && pwd)"
PY="$WS/.venv-vfx/bin/python"
VALIDATE="$HERE/validate_plan.py"
CHECK="$HOME/claude-bridge/checks/check-f1-render.py"
CLAIM="$WS/agentvid-kits-2026-10/.claims/render"
WAIT_MAX="${F1_LOCK_WAIT:-1200}"   # giay cho khoa (20 phut)
STALE=28800                        # khoa khong ai giu qua 8 gio thi tiep quan
JOB_LOCK="" RENDER_LOCK=""
usage() { echo "usage: make.sh <job_dir> plan" >&2
  echo "       make.sh <job_dir> render [--tag vN] [--clip <id>] [--regress-f0]" >&2; exit 2; }
say() {  # $1=buoc $2=ok|fail $3=giay $4=ghi chu
  printf '%s %s %s %ss %s\n' "$1" "$2" "$(date '+%H:%M:%S')" "$3" "$4" >> "$JOB/f1/STATUS"
  printf '  [f1] %s %-4s %ss  %s\n' "$1" "$2" "$3" "$4"
}
take_lock() {  # $1=file $2=nhan -> 0 khi giu duoc khoa
  local f="$1" label="$2" t0 pid started now
  mkdir -p "$(dirname "$f")"; t0=$(date +%s)
  while :; do
    ( set -C; printf '%s %s\n' "$$" "$(date +%s)" > "$f" ) 2>/dev/null && return 0
    pid="" started=0; read -r pid started 2>/dev/null < "$f" || true
    now=$(date +%s)
    { [ -n "$pid" ] && ! kill -0 "$pid" 2>/dev/null; } && { printf '%s %s\n' "$$" "$now" > "$f"; return 0; }
    [ $(( now - ${started:-0} )) -ge "$STALE" ] && { printf '%s %s\n' "$$" "$now" > "$f"; return 0; }
    [ $(( now - t0 )) -ge "$WAIT_MAX" ] && { echo "Khoa '$label' ban qua ${WAIT_MAX}s (pid $pid)" >&2; return 1; }
    sleep 2
  done
}
release_locks() {
  local f p
  for f in "$JOB_LOCK" "$RENDER_LOCK"; do
    [ -n "$f" ] && [ -f "$f" ] || continue
    p=""; read -r p _ 2>/dev/null < "$f" || true
    [ "$p" = "$$" ] && rm -f "$f"
  done
}
trap release_locks EXIT INT TERM
claim_busy() {  # co marker render khac vua dung (< 20 phut) khong?
  local m t now; now=$(date +%s)
  for m in "$CLAIM"/*; do
    [ -e "$m" ] || continue
    [ "$m" = "$RENDER_LOCK" ] && continue
    t=$(stat -f %m "$m" 2>/dev/null) || continue
    [ -n "$t" ] && [ $(( now - t )) -lt 1200 ] && return 0
  done
  return 1
}
cmd_plan() {
  local t0 rc v assets tmp out dlog n ev
  mkdir -p "$JOB/f1/logs" "$JOB/f1/out"
  echo "=== make.sh plan $JOB -- $(date '+%F %T')" > "$JOB/f1/logs/plan.log"
  "$PY" - "$JOB/input/job.json" >> "$JOB/f1/logs/plan.log" 2>&1 <<'PY'
import json, sys
try:
    j = json.load(open(sys.argv[1], encoding="utf-8"))
except (OSError, ValueError) as e:
    sys.exit("loi input/job.json: %s" % e)
miss = [k for k in ("topic", "region", "qr_url") if not str(j.get(k) or "").strip()]
if miss:
    sys.exit("input/job.json thieu truong bat buoc: %s" % ", ".join(miss))
print("job.json OK: topic=%r region=%r qr_url=%r" % (j["topic"], j["region"], j["qr_url"]))
PY
  [ $? -eq 0 ] || { say plan fail 0 "input/job.json thieu topic/region/qr_url (logs/plan.log)"; exit 2; }
  t0=$(date +%s); "$PY" "$HERE/prep.py" "$JOB" > "$JOB/f1/logs/prep.log" 2>&1; rc=$?
  [ "$rc" -eq 0 ] && v=ok || v=fail
  say prep "$v" $(( $(date +%s) - t0 )) "$(tail -n 1 "$JOB/f1/logs/prep.log" | cut -c1-90)"
  [ "$rc" -eq 0 ] || exit 1
  assets="$WS/brand/sokinl"; [ -d "$JOB/input/assets" ] && assets="$JOB/input/assets"
  tmp="$(mktemp -d /tmp/f1-plan.XXXXXX)" || exit 1
  out="$tmp/draft.plan.json"; dlog="$tmp/draft.log"; t0=$(date +%s); rc=1; n=0
  while [ "$n" -lt 2 ] && [ "$rc" -ne 0 ]; do
    n=$((n + 1))
    echo "--- lan $n: direct.sh $(date '+%T')" >> "$JOB/f1/logs/plan.log"
    "$HERE/direct.sh" --words "$JOB/f1/prep/words-final.json" --job "$JOB/input/job.json" \
      --assets "$assets" --out "$out" >> "$JOB/f1/logs/plan.log" 2>&1
    rc=$?
    [ -f "$dlog" ] && cat "$dlog" >> "$JOB/f1/logs/plan.log" 2>/dev/null
    [ "$rc" -eq 0 ] || echo "--- lan $n that bai (exit $rc), con 1 lan thu lai" >> "$JOB/f1/logs/plan.log"
  done
  if [ "$rc" -eq 0 ] && /usr/bin/python3 "$VALIDATE" "$out" "$JOB/f1/prep/words-final.json" >> "$JOB/f1/logs/plan.log" 2>&1; then
    cp "$out" "$JOB/f1/plan.draft.json"
    ev=$(/usr/bin/python3 -c 'import json,sys;print(len(json.load(open(sys.argv[1]))["events"]))' "$out")
    say plan ok $(( $(date +%s) - t0 )) "draft $ev su kien sau $n lan; cho Claude duyet -> f1/plan.json"
  else
    [ -f "$out" ] && cp "$out" "$JOB/f1/logs/plan.draft.bad.json"
    say plan fail $(( $(date +%s) - t0 )) "direct.sh exit $rc sau $n lan (logs/plan.log)"
    exit 1
  fi
}
cmd_render() {
  local tag="" clip="" regress="" t0 rc dur size v k note
  while [ $# -gt 0 ]; do
    case "$1" in
      --tag) tag="${2:-}"; shift 2 ;;
      --tag=*) tag="${1#*=}"; shift ;;
      --clip) clip="${2:-}"; shift 2 ;;
      --regress-f0) regress="--regress-f0"; shift ;;
      *) echo "tham so la: $1" >&2; usage ;;
    esac
  done
  mkdir -p "$JOB/f1/logs" "$JOB/f1/out"
  [ -f "$JOB/f1/plan.json" ] || { say render fail 0 "cho duyet plan: thieu f1/plan.json"; exit 3; }
  if [ -z "$tag" ]; then k=1; while [ -e "$JOB/f1/out/v$k.mp4" ]; do k=$((k + 1)); done; tag="v$k"; fi
  [ -e "$JOB/f1/out/$tag.mp4" ] && { echo "tag '$tag' da co: khong ghi de, chon tag khac" >&2; exit 2; }
  take_lock "$JOB/f1/.lock" "job $JOB" && JOB_LOCK="$JOB/f1/.lock" || { say render fail 0 "job dang chay"; exit 1; }
  take_lock "$CLAIM/f1-render.lock" "render toan may" && RENDER_LOCK="$CLAIM/f1-render.lock" \
    || { say render fail 0 "render khac dang chay qua ${WAIT_MAX}s"; exit 1; }
  t0=$(date +%s)
  while claim_busy; do
    [ $(( $(date +%s) - t0 )) -ge "$WAIT_MAX" ] && { say render fail $(( $(date +%s) - t0 )) "marker render khac con moi qua ${WAIT_MAX}s"; exit 1; }
    sleep 5
  done
  echo "=== make.sh render tag=$tag -- $(date '+%F %T')" > "$JOB/f1/logs/render.log"
  t0=$(date +%s)
  /usr/bin/python3 "$VALIDATE" "$JOB/f1/plan.json" "$JOB/f1/prep/words-final.json" >> "$JOB/f1/logs/render.log" 2>&1 \
    || { say render fail $(( $(date +%s) - t0 )) "plan.json khong dat validate (logs/render.log)"; exit 1; }
  set -- "$JOB" --plan "$JOB/f1/plan.json" --tag "$tag"
  [ -n "$clip" ] && set -- "$@" --clip "$clip"
  "$PY" "$HERE/render.py" "$@" >> "$JOB/f1/logs/render.log" 2>&1; rc=$?
  [ "$rc" -eq 0 ] || { say render fail $(( $(date +%s) - t0 )) "render.py exit $rc (logs/render.log)"; exit 1; }
  dur=$(/usr/bin/python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["duration"])' "$JOB/f1/out/$tag-layout.json" 2>/dev/null || echo "?"); size=$(du -h "$JOB/f1/out/$tag.mp4" 2>/dev/null | cut -f1)
  say render ok $(( $(date +%s) - t0 )) "tag $tag, ${dur}s, ${size:-?}"
  t0=$(date +%s); rc=0
  if [ -f "$CHECK" ]; then
    "$PY" "$CHECK" "$JOB" "$WS" "$tag" $regress > "$JOB/f1/logs/check.log" 2>&1; rc=$?
    [ "$rc" -eq 0 ] && v=ok || v=fail
    note=$(grep -E '^check-f1-render:' "$JOB/f1/logs/check.log" | tail -n 1)
    say check "$v" $(( $(date +%s) - t0 )) "exit $rc: ${note:-$(tail -n 1 "$JOB/f1/logs/check.log" | cut -c1-70)}"
  else
    say check ok 0 "bo qua: khong co check-f1-render.py"
  fi
  exit "$rc"
}
[ $# -ge 2 ] || usage
JOB="$(cd "$1" 2>/dev/null && pwd)" || { echo "job_dir khong ton tai: $1" >&2; exit 2; }
CMD="$2"; shift 2
case "$CMD" in
  plan) [ $# -eq 0 ] || usage; cmd_plan ;;
  render) cmd_render "$@" ;;
  *) usage ;;
esac
