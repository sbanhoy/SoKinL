#!/usr/bin/env bash
# studio-health.sh — canh sức khoẻ studio mỗi 5 phút, bắn Telegram khi có vấn đề.
#
#   bash tools/studio-health.sh            # chạy 1 lần, in trạng thái, bắn alert nếu cần
#   bash tools/studio-health.sh --quiet    # chỉ bắn alert, không in (dùng cho launchd)
#   bash tools/studio-health.sh --json     # in JSON (cho bot/agent khác đọc)
#
# Ngưỡng đổi bằng env: STUDIO_QUEUE_MAX=10 STUDIO_DISK_MIN_GB=15 STUDIO_RAM_MIN_MB=1500
# Chống spam: mỗi loại cảnh báo im 30 phút sau khi bắn (state: .agents/state/health-alert.json).
set -uo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
ROOT="$(cd "$SELF/.." && pwd -P)"
STATE_DIR="$ROOT/.agents/state"
STATE="$STATE_DIR/health-alert.json"
URL="${STUDIO_URL:-http://127.0.0.1:4317}"
QUEUE_MAX="${STUDIO_QUEUE_MAX:-10}"
DISK_MIN_GB="${STUDIO_DISK_MIN_GB:-15}"
RAM_MIN_MB="${STUDIO_RAM_MIN_MB:-1500}"
COOLDOWN_MIN="${STUDIO_ALERT_COOLDOWN_MIN:-30}"
QUIET=0
JSON=0
for a in "$@"; do
  case "$a" in
    --quiet) QUIET=1 ;;
    --json) JSON=1 ;;
  esac
done

mkdir -p "$STATE_DIR"
now=$(date +%s)

# --- đo -------------------------------------------------------------------
health=$(curl -s -m 5 "$URL/health" 2>/dev/null || true)
server_up=0
case "$health" in *'"ok":true'*) server_up=1 ;; esac

queue_json=$(curl -s -m 5 "$URL/api/queue" 2>/dev/null || echo '{}')
read -r q_heavy q_light q_run <<<"$(printf '%s' "$queue_json" | node -e '
let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{
  try{const q=JSON.parse(d);const h=q.heavy||{},l=q.light||{};
    console.log([h.queued?.length||0,l.queued?.length||0,(h.running?.length||0)+(l.running?.length||0)].join(" "));
  }catch{console.log("0 0 0")}});' 2>/dev/null || echo "0 0 0")"
queue_total=$(( ${q_heavy:-0} + ${q_light:-0} ))

disk_gb=$(df -g / | awk 'NR==2{print $4}')
# RAM "dùng được" trên macOS = free + inactive + speculative (giống resource-guard.mjs)
ram_mb=$(vm_stat | awk '
  /page size of/{ps=$8}
  /Pages free:/{f=$3}
  /Pages inactive:/{i=$3}
  /Pages speculative:/{s=$3}
  END{gsub("\\.","",f);gsub("\\.","",i);gsub("\\.","",s);printf "%d",(f+i+s)*ps/1048576}')

# Bản backup Drive gần nhất (backup không được canh thì không phải backup)
DRIVE="$(ls -d "$HOME"/Library/CloudStorage/GoogleDrive-*/ 2>/dev/null | head -1)"
backup_h=999
if [ -n "$DRIVE" ]; then
  latest_bk=$(ls -t "$DRIVE""My Drive"/SoKinL-backup/studio-*.tgz 2>/dev/null | head -1)
  if [ -n "$latest_bk" ]; then
    backup_h=$(( ( now - $(stat -f %m "$latest_bk") ) / 3600 ))
  fi
fi

# --- quyết định -----------------------------------------------------------
alerts=()
[ "$server_up" = "1" ] || alerts+=("server_down|Studio không trả lời /health — kiểm tra launchd com.sokinl.studio")
[ "${disk_gb:-99}" -lt "$DISK_MIN_GB" ] 2>/dev/null && alerts+=("disk_low|Đĩa còn ${disk_gb} GB (ngưỡng ${DISK_MIN_GB} GB) — chạy: bash tools/disk-top.sh")
[ "${ram_mb:-9999}" -lt "$RAM_MIN_MB" ] 2>/dev/null && alerts+=("ram_low|RAM còn ${ram_mb} MB (ngưỡng ${RAM_MIN_MB} MB) — job render có thể phải chờ")
[ "$queue_total" -gt "$QUEUE_MAX" ] 2>/dev/null && alerts+=("queue_long|${queue_total} job đang xếp hàng (ngưỡng ${QUEUE_MAX}) — $q_run đang chạy")
if [ "$backup_h" -gt 48 ] 2>/dev/null; then
  alerts+=("backup_stale|Bản backup Drive gần nhất cách đây ${backup_h}h — chạy: bash tools/backup-to-drive.sh --apply")
fi

# --- chống spam + gửi -----------------------------------------------------
sent=()
if [ ${#alerts[@]} -gt 0 ]; then
  prev=$(cat "$STATE" 2>/dev/null || echo '{}')
  for item in "${alerts[@]}"; do
    key="${item%%|*}"; msg="${item#*|}"
    last=$(printf '%s' "$prev" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{console.log(JSON.parse(d)['$key']||0)}catch{console.log(0)}})" 2>/dev/null || echo 0)
    if [ $(( now - last )) -ge $(( COOLDOWN_MIN * 60 )) ]; then
      bash "$ROOT/tools/tg.sh" notify "⚠️ Studio · $msg" >/dev/null 2>&1 && sent+=("$key")
      prev=$(printf '%s' "$prev" | KEY="$key" NOW="$now" node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{const o=JSON.parse(d);o[process.env.KEY]=Number(process.env.NOW);console.log(JSON.stringify(o))}catch{console.log(JSON.stringify({[process.env.KEY]:Number(process.env.NOW)}))}})")
    fi
  done
  printf '%s' "$prev" > "$STATE"
fi

# --- in -------------------------------------------------------------------
if [ "$JSON" = "1" ]; then
  printf '{"ok":%s,"queue":{"heavy":%s,"light":%s,"running":%s},"diskGb":%s,"ramMb":%s,"alerts":%s,"sent":%s}\n' \
    "$([ "$server_up" = 1 ] && echo true || echo false)" "${q_heavy:-0}" "${q_light:-0}" "${q_run:-0}" "${disk_gb:-0}" "${ram_mb:-0}" \
    "$(printf '%s\n' "${alerts[@]:-}" | grep -c '|')" "$(printf '%s\n' "${sent[@]:-}" | grep -c .)"
  exit 0
fi
[ "$QUIET" = "1" ] && exit 0

if [ "$server_up" = "1" ]; then printf '✓ studio sống · '; else printf '✗ studio CHẾT · '; fi
printf 'hàng đợi %s (nặng %s / nhẹ %s, đang chạy %s) · đĩa %s GB · RAM %s MB\n' \
  "$queue_total" "${q_heavy:-0}" "${q_light:-0}" "${q_run:-0}" "${disk_gb:-?}" "${ram_mb:-?}"
if [ ${#alerts[@]} -gt 0 ]; then
  printf 'cảnh báo:\n'
  for item in "${alerts[@]}"; do printf '  - %s\n' "${item#*|}"; done
fi
exit 0
