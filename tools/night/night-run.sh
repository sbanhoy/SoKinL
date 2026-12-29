#!/bin/bash
# tools/night/night-run.sh — hàng đợi ca đêm: chạy lần lượt task trong .agents/night-queue/.
#   night-run.sh [--queue .agents/night-queue] [--max-tasks 8] [--max-minutes 360] [--dry-run]
# Mỗi task chạy đúng MỘT lần: dsh headless → verify-task.sh → result-check.mjs → ghi sổ → .done/.failed.
# risk=high hoặc R3 không chạy, chuyển .blocked/ chờ anh duyệt. Có .agents/STOP thì dừng ngay.
# Kiểm trước như run-task.sh (27/11): task thiếu/sai muc_tieu_cha → .blocked/ (chạy lại bộ kiểm có khoá
#   tools/night/checks/check-parent-goal.mjs); gậy còn hạn ở tay người khác → bỏ đêm đó, không chuyển file.
# Móc test: NIGHTRUN_DSH (đường DSH), NIGHTRUN_WAIT_LIMIT (giây chờ phiên khác, mặc định 600),
#   NIGHTRUN_ENFORCE=0 (chỉ cảnh báo thay vì chặn).
# --dry-run: chỉ in kế hoạch, không gọi LLM, không chuyển file, không ghi sổ.
set -u

SELF_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$SELF_DIR/../.." && pwd)"
export PATH="/opt/homebrew/bin:$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
export LANG="en_US.UTF-8" LC_ALL="en_US.UTF-8"

# 29/12: app 0.2.2 khong gui duoc ma phien Command Code (HTTP 400) -> dung DSH 0.3.0-rc.4 o ~/dsh-cli, thieu thi lui ve app.
[ -n "${NIGHTRUN_DSH:-}" ] || { [ -x "/Users/luongthanhvanlong/dsh-cli/node_modules/.bin/dsh" ] && NIGHTRUN_DSH="/Users/luongthanhvanlong/dsh-cli/node_modules/.bin/dsh"; }
DSH="${NIGHTRUN_DSH:-/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh}"
CFG="$ROOT/.agents/config/dsh-headless-cc.yml"
# P3.2 (27/11): 2 hook ECC (chan bo qua git hook, chan sua config lint) qua plugin Cordis tools/dsh-ecc. Go: DSH_ECC=0.
ECC_ARGS=(); if [ "${DSH_ECC:-1}" != 0 ] && [ -f "$ROOT/tools/dsh-ecc/ecc.patch.yml" ]; then ECC_ARGS=(--patch "$ROOT/tools/dsh-ecc/ecc.patch.yml"); fi
LEDGER="$ROOT/.agents/state/run-ledger.csv"
STOP_FILE="$ROOT/.agents/STOP"
BATON="$ROOT/.agents/state/baton.json"
WAIT_LIMIT="${NIGHTRUN_WAIT_LIMIT:-600}"
ENFORCE="${NIGHTRUN_ENFORCE:-1}"

QUEUE="$ROOT/.agents/night-queue"
MAX_TASKS=8
MAX_MINUTES=360
DRY=0

usage() {
  echo "usage: night-run.sh [--queue <dir>] [--max-tasks N] [--max-minutes N] [--dry-run]" >&2
  exit 2
}

while [ $# -gt 0 ]; do
  case "$1" in
    --queue)       QUEUE="${2:-}"; shift 2 || usage ;;
    --max-tasks)   MAX_TASKS="${2:-}"; shift 2 || usage ;;
    --max-minutes) MAX_MINUTES="${2:-}"; shift 2 || usage ;;
    --dry-run)     DRY=1; shift ;;
    -h|--help)     usage ;;
    *)             echo "night-run: tham số lạ: $1" >&2; usage ;;
  esac
done

case "$MAX_TASKS" in ''|*[!0-9]*) echo "night-run: --max-tasks phải là số nguyên dương" >&2; exit 2 ;; esac
case "$MAX_MINUTES" in ''|*[!0-9]*) echo "night-run: --max-minutes phải là số nguyên dương" >&2; exit 2 ;; esac
[ "$MAX_TASKS" -ge 1 ] || { echo "night-run: --max-tasks >= 1" >&2; exit 2; }
[ "$MAX_MINUTES" -ge 1 ] || { echo "night-run: --max-minutes >= 1" >&2; exit 2; }
case "$WAIT_LIMIT" in ''|*[!0-9]*) echo "night-run: NIGHTRUN_WAIT_LIMIT phải là số nguyên >= 0, dùng 600" >&2; WAIT_LIMIT=600 ;; esac

case "$QUEUE" in
  /*) : ;;
  *)  QUEUE="$ROOT/$QUEUE" ;;
esac
[ -d "$QUEUE" ] || { echo "night-run: không có thư mục hàng đợi $QUEUE" >&2; exit 2; }
cd "$ROOT" || exit 2

# Tinh gọn 2.3 (anh Long duyệt 15/12/2026): đếm rác 1 dòng mỗi tối, chỉ với hàng đợi thật (bộ kiểm dùng fixture thì bỏ qua).
if [ "$DRY" = 0 ] && [ "$QUEUE" = "$ROOT/.agents/night-queue" ] && [ -f "$ROOT/tools/rac/dem_rac.py" ]; then
  python3 "$ROOT/tools/rac/dem_rac.py" --root "$ROOT" --tg || true
fi

# Giá trị đầu tiên của một khoá trong khối <!-- meta --> của task.
meta_val() {
  sed -n '/<!-- meta/,/-->/p' "$1" 2>/dev/null | grep -m1 "^$2=" | cut -d= -f2- | tr -d '[:space:]'
}

# Bậc chỉ anh duyệt (PROTOCOL §2): kiểu cũ `high`, kiểu mới `R3`.
is_r3() {
  case "$1" in high|HIGH|R3|r3) return 0 ;; *) return 1 ;; esac
}

# Đọc một khoá từ JSON (không dùng jq).
json_field() {
  node -e '
    const fs = require("fs");
    try {
      const d = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      const v = d[process.argv[2]];
      process.stdout.write(v === undefined || v === null ? "" : String(v));
    } catch { process.stdout.write(""); }
  ' "$1" "$2" 2>/dev/null
}

csv_clean() {
  printf '%s' "$1" | tr ',' ';' | tr '\n\r' '  ' | cut -c1-200
}

# Chuỗi pid của chính script + tổ tiên, để không tự nhận mình là "phiên khác"
# khi night-run.sh được gọi từ trong một session dsh headless.
ANCESTORS=" $(p=$$; while [ -n "$p" ] && [ "$p" -gt 1 ]; do printf '%s\n' "$p"; p="$(ps -o ppid= -p "$p" 2>/dev/null | tr -d ' ')"; done | tr '\n' ' ') "
is_ancestor() {
  case "$ANCESTORS" in *" $1 "*) return 0 ;; esac
  return 1
}

# In các pid đang chạy "dsh headless" (khác script này), gồm cả pid sống trong
# .agents/runs/*/pid. Rỗng = không có phiên nào khác.
other_headless() {
  {
    pgrep -f "dsh.*headless" 2>/dev/null
    for pf in "$ROOT"/.agents/runs/*/pid; do
      [ -f "$pf" ] || continue
      p="$(tr -dc '0-9' < "$pf" 2>/dev/null)"
      [ -n "$p" ] || continue
      kill -0 "$p" 2>/dev/null && printf '%s\n' "$p"
    done
  } | sort -u | while read -r p; do
    [ -n "$p" ] || continue
    is_ancestor "$p" && continue
    printf '%s ' "$p"
  done
}

# Trước mỗi task: nếu có phiên headless khác thì chờ tối đa NIGHTRUN_WAIT_LIMIT giây rồi vẫn chạy.
# Trả 1 khi thấy .agents/STOP trong lúc chờ (dừng hàng đợi).
wait_for_other_headless() {
  waited=0
  limit="$WAIT_LIMIT"
  interval=15
  pids="$(other_headless)"
  if [ -z "${pids// /}" ]; then
    echo "night-run: không có phiên dsh headless khác — chạy task ngay."
    return 0
  fi
  echo "night-run: thấy phiên dsh headless khác đang chạy (pid: $pids) — chờ tối đa ${limit}s để tránh 2 phiên cùng sửa một vùng."
  while [ "$waited" -lt "$limit" ]; do
    if [ -f "$STOP_FILE" ]; then
      echo "night-run: thấy $STOP_FILE trong lúc chờ phiên khác — dừng hàng đợi."
      return 1
    fi
    sleep "$interval"
    waited=$(( waited + interval ))
    pids="$(other_headless)"
    if [ -z "${pids// /}" ]; then
      echo "night-run: phiên khác đã xong sau ${waited}s — chạy tiếp."
      return 0
    fi
    echo "night-run: vẫn còn phiên khác (pid: $pids) — đã chờ ${waited}s/${limit}s."
  done
  echo "night-run: chờ đủ ${limit}s nhưng phiên khác vẫn chạy (pid: $pids) — vẫn chạy tiếp, ghi rõ trong sổ."
  return 0
}

# Cửa muc_tieu_cha: dùng lại bộ kiểm có khoá, chỉ đưa đúng file task vào thư mục tạm.
# Đường dẫn phải resolve symlink (pwd -P): bộ kiểm tự chạy main() bằng cách so process.argv[1]
# với import.meta.url, nên /var/... (chưa resolve) sẽ khớp sai và bộ kiểm thoát 0 mà không kiểm gì.
# Trả 0 = task hợp lệ, khác 0 = thiếu/sai muc_tieu_cha (hoặc bộ kiểm không chạy được).
CHECK_PARENT="$(cd "$ROOT/tools/night/checks" 2>/dev/null && pwd -P)/check-parent-goal.mjs"
LO_TRINH="$(cd "$ROOT/map/kenh" 2>/dev/null && pwd -P)/lo-trinh.md"

parent_goal_ok() {
  pg_dir="$(mktemp -d)" || return 2
  cp "$1" "$pg_dir/" 2>/dev/null
  node "$CHECK_PARENT" --since 2000-01-01 \
    --dir "$pg_dir" --lo-trinh "$LO_TRINH" > "$pg_dir/out.txt" 2>&1
  pg_rc=$?
  [ "$pg_rc" -eq 0 ] || cat "$pg_dir/out.txt"
  rm -rf "$pg_dir"
  return "$pg_rc"
}

# Người đang giữ gậy còn hạn; rỗng = gậy trống (file thiếu/hỏng/hết hạn cũng là trống).
baton_holder() {
  [ -f "$BATON" ] || return 0
  node -e '
    try {
      const b = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
      const live = b.until && Date.parse(b.until) > Date.now();
      process.stdout.write(live ? String(b.holder || "") : "");
    } catch {}
  ' "$BATON" 2>/dev/null
}

# Người được chạy khi gậy còn hạn: tick, night-run, hoặc đúng $BATON_AS.
baton_allows() {
  holder="$1"
  [ -n "$holder" ] || return 0
  case "$holder" in tick|night-run) return 0 ;; esac
  [ -n "${BATON_AS:-}" ] && [ "$holder" = "$BATON_AS" ] && return 0
  return 1
}

now="$(date +%s)"
deadline=$(( now + MAX_MINUTES * 60 ))

# Đếm task trước để in kế hoạch. Bỏ README và file phụ (bắt đầu bằng . hoặc _).
tasks=()
task_count=0
for f in "$QUEUE"/*.md; do
  [ -f "$f" ] || continue
  base="$(basename "$f")"
  case "$base" in
    README.md|README|.*|_*) continue ;;
  esac
  tasks+=("$f")
  task_count=$((task_count+1))
done

echo "night-run: queue=$QUEUE · task=$task_count · trần ${MAX_TASKS} task / ${MAX_MINUTES} phút"
[ "$DRY" -eq 1 ] && echo "night-run: DRY-RUN — không gọi LLM, không chuyển file, không ghi sổ."

if [ "$DRY" -eq 1 ]; then
  dry_pids="$(other_headless)"
  if [ -z "${dry_pids// /}" ]; then
    echo "night-run: tình trạng phiên khác: không có dsh headless nào khác đang chạy — chạy thật sẽ vào việc ngay."
  else
    echo "night-run: tình trạng phiên khác: đang có dsh headless chạy (pid: $dry_pids) — chạy thật sẽ chờ tối đa ${WAIT_LIMIT}s trước mỗi task."
  fi
  dry_holder="$(baton_holder)"
  if [ -n "$dry_holder" ] && ! baton_allows "$dry_holder"; then
    echo "night-run: gậy đang ở '$dry_holder' — chạy thật sẽ bỏ đêm nay, không chuyển file nào."
  fi
  i=0
  for f in ${tasks[@]+"${tasks[@]}"}; do
    i=$((i+1))
    [ "$i" -le "$MAX_TASKS" ] || { echo "  (bỏ qua $(( $task_count - MAX_TASKS )) task vì chạm trần $MAX_TASKS)"; break; }
    name="$(basename "$f")"
    risk="$(meta_val "$f" risk)"; [ -n "$risk" ] || risk=normal
    tmin="$(meta_val "$f" timeout_min)"; [ -n "$tmin" ] || tmin=45
    if is_r3 "$risk"; then
      printf '  [%d] %s · risk=%s · %s phút → CHẶN: chuyển %s/.blocked/ chờ anh duyệt\n' \
        "$i" "$name" "$risk" "$tmin" "$QUEUE"
    elif ! parent_goal_ok "$f" >/dev/null 2>&1; then
      printf '  [%d] %s · risk=%s · %s phút → CHẶN: thiếu/sai muc_tieu_cha, chuyển %s/.blocked/\n' \
        "$i" "$name" "$risk" "$tmin" "$QUEUE"
    elif [ "$tmin" -gt "$MAX_MINUTES" ] 2>/dev/null; then
      printf '  [%d] %s · risk=%s · %s phút → KHÔNG CHẠY: vượt trần tổng %s phút\n' \
        "$i" "$name" "$risk" "$tmin" "$MAX_MINUTES"
    else
      printf '  [%d] %s · risk=%s · %s phút → SẼ CHẠY bằng dsh headless, rồi verify-task + result-check\n' \
        "$i" "$name" "$risk" "$tmin"
    fi
  done
  echo "night-run: hết kế hoạch (dry-run)."
  exit 0
fi

mkdir -p "$QUEUE/.running" "$QUEUE/.done" "$QUEUE/.failed" "$QUEUE/.blocked" || exit 2
mkdir -p "$ROOT/.agents/runs" "$(dirname "$LEDGER")" || exit 2

# Cửa gậy: một lần, ngay sau khi tạo thư mục, trước vòng chạy. Gậy ở người khác thì bỏ đêm nay.
holder="$(baton_holder)"
if [ -n "$holder" ] && ! baton_allows "$holder"; then
  if [ "$ENFORCE" = "0" ]; then
    echo "night-run: CẢNH BÁO gậy đang ở '$holder' (không phải tick/night-run/\$BATON_AS) — NIGHTRUN_ENFORCE=0 nên vẫn chạy."
  else
    echo "night-run: gậy đang ở '$holder' — không phải lượt của night-run, bỏ đêm nay (không chuyển file, không gọi DSH)."
    node "$ROOT/tools/night/brief.mjs" || echo "night-run: brief.mjs lỗi (xem ở trên), không chặn hàng đợi."
    echo "night-run: xong."
    exit 0
  fi
fi

[ -f "$LEDGER" ] || printf 'id,started,finished,sec,exit,result_status,qc_pass,qc_total,note\n' > "$LEDGER"
[ -x "$DSH" ] || { echo "night-run: không thấy DSH CLI ở $DSH" >&2; exit 2; }

ran=0
for f in ${tasks[@]+"${tasks[@]}"}; do
  [ -f "$f" ] || continue
  if [ -f "$STOP_FILE" ]; then
    echo "night-run: thấy $STOP_FILE — dừng hàng đợi."
    break
  fi
  [ "$ran" -lt "$MAX_TASKS" ] || { echo "night-run: chạm trần $MAX_TASKS task — dừng."; break; }
  if [ "$(date +%s)" -ge "$deadline" ]; then
    echo "night-run: chạm trần $MAX_MINUTES phút — dừng."
    break
  fi

  name="$(basename "$f")"
  id="${name%.md}"
  risk="$(meta_val "$f" risk)"; [ -n "$risk" ] || risk=normal
  tmin="$(meta_val "$f" timeout_min)"; [ -n "$tmin" ] || tmin=45
  case "$tmin" in ''|*[!0-9]*) tmin=45 ;; esac

  if is_r3 "$risk"; then
    mv "$f" "$QUEUE/.blocked/$name"
    printf '{"task":"%s","at":"%s","reason":"risk=%s — cần anh Long duyệt, không chạy tự động"}\n' \
      "$id" "$(date '+%F %T')" "$risk" > "$QUEUE/.blocked/$id.blocked.json"
    echo "[$((ran+1))] $name — CHẶN risk=$risk, chuyển .blocked/ (cần anh duyệt)"
    continue
  fi

  if ! parent_goal_ok "$f"; then
    if [ "$ENFORCE" = "0" ]; then
      echo "[$((ran+1))] $name — CẢNH BÁO muc_tieu_cha thiếu/sai, NIGHTRUN_ENFORCE=0 nên vẫn chạy."
    else
      mv "$f" "$QUEUE/.blocked/$name"
      printf '{"task":"%s","at":"%s","reason":"thiếu/sai muc_tieu_cha — không chạy tự động, chờ quản lý sửa task"}\n' \
        "$id" "$(date '+%F %T')" > "$QUEUE/.blocked/$id.blocked.json"
      echo "[$((ran+1))] $name — CHẶN muc_tieu_cha thiếu/sai, chuyển .blocked/"
      continue
    fi
  fi

  wait_for_other_headless || break

  ran=$((ran+1))
  RUN="$ROOT/.agents/runs/$id"
  mkdir -p "$RUN" || { echo "night-run: không tạo được $RUN"; continue; }
  started_s=$(date +%s)
  started_at="$(date '+%F %T')"
  mv "$f" "$QUEUE/.running/$name"
  task_path="$QUEUE/.running/$name"

  cat > "$RUN/prompt.txt" <<EOF
Ban dang chay headless, khong co nguoi tra loi giua chung. Nguoi giao viec: Claude (quan ly, tren PC cua anh Long). Lenh goc: .agents/inbox/claude/LENH-ANH-LONG-2026-11-13.md.

Viec: doc file $task_path roi thi hanh dung theo do. Tu tay lam trong session nay: khong giao worker khac, khong bat goal auto-continuation, khong spawn team.

Luat cung: chi ghi trong write_scope cua task; khong xoa file; khong restart/bat/tat dich vu live; khong goi gflow; khong dang bai, khong gui Telegram. Task da duoc duyet, khong hoi lai; thieu thong tin thi chon phuong an an toan nhat va ghi gia dinh.

Chay du cac lenh qc= trong meta. QC fail thi sua toi da 2 vong; van fail thi ghi status=failed kem output loi, KHONG noi cong. Ket thuc bat buoc ghi .agents/runs/$id/RESULT.md (toi da 40 dong) va .agents/runs/$id/RESULT.json hop le: status ∈ done|failed|blocked, files la mang duong dan, qc la mang {cmd,status}.
EOF

  echo "[$ran/$MAX_TASKS] $id — START (risk=$risk, trần ${tmin} phút)"
  echo "$started_s" > "$RUN/started"
  date '+%F %T' > "$RUN/started_at"
  timeout_s=$(( tmin * 60 ))
  (
    cd "$ROOT" || exit 2
    perl -e 'alarm shift; exec @ARGV' "$timeout_s" "$DSH" headless --patch "$CFG" ${ECC_ARGS[@]+"${ECC_ARGS[@]}"} - \
      < "$RUN/prompt.txt" > "$RUN/out.txt" 2> "$RUN/err.txt"
  ) &
  dsh_pid=$!
  echo "$dsh_pid" > "$RUN/pid"
  wait "$dsh_pid"
  rc=$?
  finished_s=$(date +%s)
  dur=$(( finished_s - started_s ))
  echo "$finished_s" > "$RUN/finished"
  echo "$rc" > "$RUN/exit"

  # Kiểm độc lập: không tin lời worker.
  bash "$ROOT/tools/night/verify-task.sh" "$task_path" >> "$RUN/verify.log" 2>&1
  vrc=$?
  qc_pass=""; qc_total=""
  if [ -f "$RUN/QC.json" ]; then
    qc_total="$(json_field "$RUN/QC.json" total)"
    qcf="$(json_field "$RUN/QC.json" failed)"
    case "$qcf" in ''|*[!0-9]*) qcf=0 ;; esac
    case "$qc_total" in ''|*[!0-9]*) qc_total=0 ;; esac
    qc_pass=$(( qc_total - qcf ))
    [ "$qc_pass" -lt 0 ] && qc_pass=0
  fi

  result_status="missing"
  if [ -f "$RUN/RESULT.json" ]; then
    result_status="$(json_field "$RUN/RESULT.json" status)"
    [ -n "$result_status" ] || result_status="missing"
  fi
  node "$ROOT/tools/night/result-check.mjs" "$RUN/RESULT.json" > "$RUN/result-check.txt" 2>&1
  crc=$?

  verdict="done"; note="rc=$rc; verify=$vrc; qc=$qc_pass/$qc_total; result=$result_status; check=$crc"
  if [ "$rc" -ne 0 ] || [ "$vrc" -ne 0 ] || [ "$crc" -ne 0 ]; then
    verdict="failed"
    [ "$rc" -ne 0 ] && note="$note; dsh exit $rc (xem err.txt)"
    [ "$crc" -ne 0 ] && note="$note; RESULT.json không hợp lệ"
    [ "$vrc" -ne 0 ] && note="$note; QC đỏ"
  fi

  if [ "$verdict" = "done" ]; then
    mv "$task_path" "$QUEUE/.done/$name"
  else
    mv "$task_path" "$QUEUE/.failed/$name"
  fi
  printf '%s,%s,%s,%s,%s,%s,%s,%s,%s\n' \
    "$id" "$started_at" "$(date '+%F %T')" "$dur" "$rc" "$result_status" \
    "$qc_pass" "$qc_total" "$(csv_clean "$verdict: $note")" >> "$LEDGER"
  echo "[$ran/$MAX_TASKS] $id — $verdict · ${dur}s · rc=$rc · QC $qc_pass/$qc_total · RESULT=$result_status"
done

if [ "$ran" -eq 0 ]; then
  echo "night-run: không có task nào chạy."
fi
node "$ROOT/tools/night/brief.mjs" || echo "night-run: brief.mjs lỗi (xem ở trên), không chặn hàng đợi."
echo "night-run: xong."
