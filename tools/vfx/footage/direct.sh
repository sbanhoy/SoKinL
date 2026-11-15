#!/bin/bash
# direct.sh --words <words-final.json> --job <job.json> --assets <dir> --out <plan.json>
# Goi DSH headless lam Dao dien: doc loi noi + job.json -> plan.json, tu validate,
# sai thi gui loi lai sua toi da 2 lan. Log: <out>.log (thoi gian, exit, so lan sua).
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
WS="$(cd "$HERE/../../.." && pwd)"
PROMPT_FILE="$HERE/director-prompt.md"
VALIDATE="$HERE/validate_plan.py"
DSH_BIN="${DSH:-/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh}"
CFG="$WS/.agents/config/dsh-headless-cc.yml"
MAX_FIX=2
ALARM_SEC=300

usage() {
  echo "usage: direct.sh --words <words-final.json> --job <job.json> --assets <dir> --out <plan.json>" >&2
  exit 2
}

WORDS="" JOB="" ASSETS="" OUT=""
while [ $# -gt 0 ]; do
  case "$1" in
    --words) WORDS="${2:-}"; shift 2 ;;
    --job) JOB="${2:-}"; shift 2 ;;
    --assets) ASSETS="${2:-}"; shift 2 ;;
    --out) OUT="${2:-}"; shift 2 ;;
    -h|--help) usage ;;
    *) echo "tham so la: $1" >&2; usage ;;
  esac
done
[ -n "$WORDS" ] && [ -n "$JOB" ] && [ -n "$OUT" ] || usage
[ -f "$WORDS" ] || { echo "khong thay words: $WORDS" >&2; exit 2; }
[ -f "$JOB" ] || { echo "khong thay job: $JOB" >&2; exit 2; }
[ -x "$DSH_BIN" ] || { echo "khong thay DSH: $DSH_BIN" >&2; exit 2; }
[ -f "$PROMPT_FILE" ] && [ -f "$VALIDATE" ] || { echo "thieu director-prompt.md/validate_plan.py" >&2; exit 2; }
[ -n "$ASSETS" ] || ASSETS="$(cd "$(dirname "$WORDS")/assets" 2>/dev/null && pwd || true)"

LOG="${OUT%.plan.json}.log"
mkdir -p "$(dirname "$OUT")" "$(dirname "$LOG")"
export PATH="/opt/homebrew/bin:$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8

TMP="$(mktemp -d /tmp/footage-director.XXXXXX)"
START="$(date '+%F %T')"
T0="$(date +%s)"
: > "$LOG"
echo "# direct.sh — $START" >> "$LOG"
echo "words=$WORDS" >> "$LOG"
echo "job=$JOB" >> "$LOG"
echo "assets=$ASSETS" >> "$LOG"
echo "out=$OUT" >> "$LOG"

# Job + loi noi gon (chu + moc) lam ngu canh cho Dao dien.
# notes (neu co) tach thanh muc rieng trong prompt — loi dan cua anh Long.
/usr/bin/python3 - "$JOB" "$WORDS" "$ASSETS" "$WS" "$TMP/notes.txt" > "$TMP/context.txt" <<'PY'
import json, sys
job_p, words_p, assets, ws, notes_p = sys.argv[1:6]
job = json.load(open(job_p, encoding="utf-8"))
notes = job.get("notes")
if isinstance(notes, str):
    notes = [notes]
elif not isinstance(notes, list):
    notes = []
notes = [str(n).strip() for n in notes if str(n).strip()]
with open(notes_p, "w", encoding="utf-8") as f:
    if notes:
        f.write("## LỜI DẶN CỦA ANH LONG — bắt buộc tuân theo\n")
        for n in notes:
            f.write("- %s\n" % n)
wj = json.load(open(words_p, encoding="utf-8"))
words = wj.get("words", wj if isinstance(wj, list) else [])
print("JOB:")
print(json.dumps(job, ensure_ascii=False, indent=1))
print("\nASSETS: %s" % assets)
print("WORDS: %s" % words_p)
print("BRAND: brand/sokinl/brand.json")
print("DURATION: %.3fs" % float(wj.get("duration") or (words[-1]["e"] if words else 0)))
print("\nLOI NOI (giay bat dau - ket thuc | tu):")
for w in words:
    print("%.2f-%.2f | %s" % (float(w["s"]), float(w["e"]), w["w"]))
PY
NOTES_N=$(grep -c '^- ' "$TMP/notes.txt" 2>/dev/null || true)
echo "notes=$NOTES_N" >> "$LOG"

build_prompt() {  # $1 = file loi (rong neu lan dau), $2 = file prompt ra
  {
    cat "$PROMPT_FILE"
    echo
    echo "## Du lieu lan chay nay"
    echo '```'
    cat "$TMP/context.txt"
    echo '```'
    if [ -s "$TMP/notes.txt" ]; then
      echo
      cat "$TMP/notes.txt"
    fi
    if [ -s "$1" ]; then
      echo
      echo "## Ban tra loi truoc SAI. Sua dung cac loi sau roi tra lai TOAN BO JSON:"
      echo '```'
      cat "$1"
      echo '```'
    fi
    echo
    echo "Tra ve DUY NHAT mot object JSON plan v1, khong markdown, khong loi binh."
  } > "$2"
}

extract_json() {  # $1 = raw reply, $2 = file plan ra; exit 1 neu khong tach duoc JSON
  /usr/bin/python3 - "$1" "$2" <<'PY'
import json, sys
raw = open(sys.argv[1], encoding="utf-8", errors="replace").read()
start = raw.find("{")
while start >= 0:
    depth, in_str, esc = 0, False, False
    for i in range(start, len(raw)):
        c = raw[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
            continue
        if c == '"':
            in_str = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                blob = raw[start:i + 1]
                try:
                    obj = json.loads(blob)
                except Exception:
                    break
                if isinstance(obj, dict) and "events" in obj:
                    obj.setdefault("version", 1)
                    open(sys.argv[2], "w", encoding="utf-8").write(
                        json.dumps(obj, ensure_ascii=False, indent=1) + "\n")
                    print("JSON OK")
                    sys.exit(0)
                break
    start = raw.find("{", start + 1)
print("khong tach duoc JSON plan tu tra loi")
sys.exit(1)
PY
}

ATTEMPT=0
FIXES=0
FINAL_RC=1
ERRORS=""
while [ "$ATTEMPT" -le "$MAX_FIX" ]; do
  ATTEMPT=$((ATTEMPT + 1))
  P="$TMP/prompt-$ATTEMPT.txt"
  RAW="$TMP/reply-$ATTEMPT.txt"
  ERR="$TMP/stderr-$ATTEMPT.txt"
  build_prompt "$ERRORS" "$P"
  echo "--- lan $ATTEMPT: goi DSH ($(date '+%T'))" >> "$LOG"
  perl -e 'alarm shift; exec @ARGV' "$ALARM_SEC" "$DSH_BIN" headless --patch "$CFG" - \
    < "$P" > "$RAW" 2> "$ERR"
  RC=$?
  echo "lan $ATTEMPT exit=$RC raw_bytes=$(wc -c < "$RAW" | tr -d ' ')" >> "$LOG"
  if [ "$RC" -eq 142 ] || [ "$RC" -eq 124 ]; then
    echo "lan $ATTEMPT: qua han ${ALARM_SEC}s" >> "$LOG"
    ERRORS="$TMP/alarm.txt"
    echo "Lan chay truoc qua han ${ALARM_SEC}s, tra loi ngan hon va tra JSON ngay." > "$ERRORS"
    continue
  fi
  if [ "$RC" -ne 0 ]; then
    ERRORS="$TMP/runerr.txt"
    { echo "DSH exit=$RC. stderr:"; tail -20 "$ERR"; } > "$ERRORS"
    continue
  fi
  if ! extract_json "$RAW" "$TMP/candidate.json" >> "$LOG" 2>&1; then
    ERRORS="$TMP/jsonerr.txt"
    echo "Tra loi khong chua JSON plan hop le. Chi tra mot object JSON, khong markdown." > "$ERRORS"
    continue
  fi
  /usr/bin/python3 "$VALIDATE" "$TMP/candidate.json" "$WORDS" > "$TMP/validate.txt" 2>&1
  VRC=$?
  echo "lan $ATTEMPT validate exit=$VRC: $(tail -1 "$TMP/validate.txt")" >> "$LOG"
  if [ "$VRC" -eq 0 ]; then
    cp "$TMP/candidate.json" "$OUT"
    FINAL_RC=0
    break
  fi
  ERRORS="$TMP/validate-errors.txt"
  cp "$TMP/validate.txt" "$ERRORS"
  FIXES=$((FIXES + 1))
  [ "$ATTEMPT" -le "$MAX_FIX" ] && echo "lan $ATTEMPT: gui loi validate lai DSH sua" >> "$LOG"
done

if [ "$FINAL_RC" -eq 0 ]; then
  echo "OK plan=$OUT" >> "$LOG"
else
  [ -f "$TMP/candidate.json" ] && cp "$TMP/candidate.json" "$OUT"
  echo "FAIL: het $MAX_FIX lan sua ma plan van khong dat" >> "$LOG"
fi
END="$(date '+%F %T')"
DUR=$(( $(date +%s) - T0 ))
{
  echo "ket_thuc=$END"
  echo "thoi_gian=${DUR}s"
  echo "so_lan_goi=$ATTEMPT"
  echo "so_lan_sua=$FIXES"
  echo "exit=$FINAL_RC"
  echo "plan=$OUT"
} >> "$LOG"
echo "direct.sh: exit=$FINAL_RC sau ${DUR}s, $FIXES lan sua — log: $LOG"
exit "$FINAL_RC"
