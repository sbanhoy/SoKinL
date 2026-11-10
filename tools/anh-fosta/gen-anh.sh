#!/usr/bin/env bash
# gen-anh.sh — tạo / sửa ảnh qua gateway codex.fosta.app (OpenAI-compatible).
# Key: $FOSTA_KEY hoặc file $FOSTA_ENV_FILE (mặc định <repo>/.agents/state/fosta.env).
# Xem spec: docs/superpowers/specs/2026-11-10-ds-tao-anh-design.md
set -uo pipefail

MODEL="gpt-image-2"
DEFAULT_BASE="https://codex.fosta.app/v1"
FOSTA_BASE="${FOSTA_BASE:-$DEFAULT_BASE}"
PROMPT=""
OUT_DIR="anh"
SIZE_ALIAS="square"
QUALITY="medium"
ATTEMPTS=6
DRY_RUN=0
REFS=()
KEY=""
SIZE=""
LOG_FILE=""
WORK_DIR=""
CURL_CFG=""
HTTP_CODE="000"
TIMEOUT="${FOSTA_TIMEOUT:-1200}"
TASK_START="$SECONDS"
DEADLINE="$((TASK_START + TIMEOUT))"

py3() { command -v python3 >/dev/null 2>&1 && python3 "$@" || /usr/bin/python3 "$@"; }

# alias hoặc WxH -> size API. Sai -> return 1.
map_size() {
  case "${1:-}" in
    square|1:1|vuong)        echo "1024x1024" ;;
    portrait|doc|9:16)       echo "1024x1536" ;;
    landscape|ngang|16:9)    echo "1536x1024" ;;
    1024x1024|1024x1536|1536x1024) echo "$1" ;;
    *) return 1 ;;
  esac
}

# prompt -> slug ASCII, tối đa 40 ký tự, rỗng -> "anh"
slugify() {
  local s="${1-}"
  [ -n "$s" ] || s="$(cat)"
  py3 - "$s" <<'PY' 2>/dev/null || printf '%s\n' "${s:-}" | LC_ALL=C tr -c 'A-Za-z0-9' '-' | cut -c1-40
import re, sys, unicodedata
s = sys.argv[1] if len(sys.argv) > 1 else ""
s = unicodedata.normalize("NFD", s)
s = "".join(c for c in s if unicodedata.category(c) != "Mn")
s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
s = s[:40].strip("-")
print(s or "anh")
PY
}

# body lỗi -> số giây server dặn đợi, không thấy -> 30
parse_reset_seconds() {
  local n
  n="$(printf '%s' "${1:-}" | sed -n 's/.*reset after \([0-9][0-9]*\)s.*/\1/p' | head -1)"
  echo "${n:-30}"
}

# thư mục chưa tồn tại: <base>/<slug>, trùng thì -2, -3...
unique_dir() {
  local base="${1:-.}" slug="${2:-anh}" cand i=1
  cand="$base/$slug"
  while [ -e "$cand" ]; do
    i=$((i + 1))
    cand="$base/$slug-$i"
  done
  echo "$cand"
}

# in key ra stdout; thiếu -> return 2
load_key() {
  local k="${FOSTA_KEY:-}"
  if [ -z "$k" ]; then
    local f="${FOSTA_ENV_FILE:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)/.agents/state/fosta.env}"
    if [ -f "$f" ]; then
      k="$(awk -F= '/^[[:space:]]*FOSTA_KEY[[:space:]]*=/{sub(/^[[:space:]]*/,"",$2); print $2; exit}' "$f")"
      k="${k%\"}"
      k="${k#\"}"
    fi
  fi
  [ -n "$k" ] || return 2
  printf '%s' "$k"
}

# che key và mọi token dạng sk-... trước khi ghi log / status / stderr
redact() {
  local out
  out="$(cat)"
  if [ -n "$KEY" ]; then
    out="$(printf '%s' "$out" | sed "s|$KEY|[REDACTED]|g")"
  fi
  printf '%s' "$out" | sed -E 's|sk-[A-Za-z0-9_-]{8,}|sk-[REDACTED]|g'
}

# gọi endpoint ảnh. $1=file response, $2=max-time giây. Đặt HTTP_CODE.
call_api() {
  local resp="$1" max_time="$2"
  rm -f "$resp"   # body cũ của lần trước không được dùng lại khi lần này không có body
  if [ "${#REFS[@]}" -eq 0 ]; then
    local body="$WORK_DIR/.body.json"
    py3 -c 'import json,sys
print(json.dumps({"model":sys.argv[1],"prompt":sys.argv[2],"size":sys.argv[3],"quality":sys.argv[4],"n":1}))' \
      "$MODEL" "$PROMPT" "$SIZE" "$QUALITY" >"$body" || { HTTP_CODE="000"; return 0; }
    HTTP_CODE="$(curl -sS --max-time "$max_time" -K "$CURL_CFG" -o "$resp" -w '%{http_code}' \
      -X POST "$FOSTA_BASE/images/generations" -H "Content-Type: application/json" \
      --data-binary "@$body" 2>>"$LOG_FILE")" || HTTP_CODE="000"
  else
    local f r
    f=(-sS --max-time "$max_time" -K "$CURL_CFG" -o "$resp" -w '%{http_code}' \
       -X POST "$FOSTA_BASE/images/edits"
       --form-string "model=$MODEL" --form-string "prompt=$PROMPT"
       --form-string "size=$SIZE" --form-string "quality=$QUALITY")
    for r in "${REFS[@]}"; do f+=(-F "image[]=@$r"); done
    HTTP_CODE="$(curl "${f[@]}" 2>>"$LOG_FILE")" || HTTP_CODE="000"
  fi
}

# json -> png; 0 nếu ra PNG hợp lệ, 4 nếu không
save_png() {
  local json="$1" out="$2" tmp="$WORK_DIR/.b64"
  py3 -c 'import base64, json, sys
try:
    d = json.load(open(sys.argv[1]))
except Exception:
    sys.exit(1)
data = (d.get("data") or [{}])
b = (data[0] or {}).get("b64_json") or ""
if not b:
    sys.exit(1)
try:
    open(sys.argv[2], "wb").write(base64.b64decode(b))
except Exception:
    sys.exit(1)' "$json" "$tmp" 2>/dev/null || { rm -f "$tmp"; return 4; }
  [ -s "$tmp" ] || { rm -f "$tmp"; return 4; }
  head -c 4 "$tmp" | od -An -tx1 | tr -d ' \n' | grep -q '^89504e47' || { rm -f "$tmp"; return 4; }
  mv "$tmp" "$out"
}

write_status() { # 1 dòng trạng thái cạnh ảnh, luôn đã redact
  printf '%s\n' "$1" | redact >"$WORK_DIR/.status"
}

write_meta() { # $1 dir, $2 attempts, $3 png
  py3 -c 'import json, sys, datetime
json.dump({
    "prompt": sys.argv[2],
    "model": sys.argv[3],
    "size": sys.argv[4],
    "quality": sys.argv[5],
    "attempts": int(sys.argv[6]),
    "seconds": int(sys.argv[7]),
    "png": sys.argv[8],
    "created_at": datetime.datetime.now().astimezone().isoformat(timespec="seconds"),
}, open(sys.argv[1], "w"), ensure_ascii=False, indent=2)' \
    "$1/meta.json" "$PROMPT" "$MODEL" "$SIZE" "$QUALITY" "$2" "$((SECONDS - TASK_START))" "$3" 2>/dev/null \
    || return 1
}

usage() {
  cat >&2 <<'EOF'
Dùng: gen-anh.sh -p "<mô tả>" [-d <thư mục ra>] [-s square|portrait|landscape|WxH]
                  [-q low|medium|high] [-r <ảnh mẫu>]... [-n <số lần thử>] [--dry-run]
Mã thoát: 0 xong, 1 sai tham số, 2 thiếu key, 3 server từ chối hết lượt, 4 lỗi mạng/quá hạn/PNG hỏng.
EOF
}

main() {
  while [ $# -gt 0 ]; do
    case "$1" in
      -p|-d|-s|-q|-r|-n)
        if [ $# -lt 2 ]; then
          echo "thiếu giá trị cho $1" >&2; usage; return 1
        fi
        case "$1" in
          -p) PROMPT="$2" ;;
          -d) OUT_DIR="$2" ;;
          -s) SIZE_ALIAS="$2" ;;
          -q) QUALITY="$2" ;;
          -r) REFS+=("$2") ;;
          -n) ATTEMPTS="$2" ;;
        esac
        shift 2
        ;;
      --dry-run) DRY_RUN=1; shift ;;
      -h|--help) usage; return 0 ;;
      *) echo "tham số lạ: $1" >&2; usage; return 1 ;;
    esac
  done

  if [ -z "$(printf '%s' "$PROMPT" | tr -d '[:space:]')" ]; then
    echo "thiếu prompt (-p)" >&2; return 1
  fi
  local size
  size="$(map_size "$SIZE_ALIAS")" || { echo "size không hợp lệ: $SIZE_ALIAS" >&2; return 1; }
  case "$QUALITY" in low|medium|high) ;; *) echo "quality không hợp lệ: $QUALITY" >&2; return 1 ;; esac
  case "$ATTEMPTS" in ''|*[!0-9]*) echo "-n phải là số: $ATTEMPTS" >&2; return 1 ;; esac
  [ "$ATTEMPTS" -ge 1 ] || { echo "-n phải >= 1" >&2; return 1; }
  case "$TIMEOUT" in ''|*[!0-9]*) echo "FOSTA_TIMEOUT phải là số giây: $TIMEOUT" >&2; return 1 ;; esac
  [ "$TIMEOUT" -ge 5 ] || { echo "FOSTA_TIMEOUT phải >= 5" >&2; return 1; }
  local r
  for r in ${REFS+"${REFS[@]}"}; do
    [ -r "$r" ] || { echo "ảnh mẫu không đọc được: $r" >&2; return 1; }
  done

  if [ "$DRY_RUN" = 1 ]; then
    printf 'dry-run: model=%s base=%s size=%s quality=%s attempts=%s timeout=%s dir=%s refs=%s prompt=%s\n' \
      "$MODEL" "$FOSTA_BASE" "$size" "$QUALITY" "$ATTEMPTS" "$TIMEOUT" "$OUT_DIR" "${#REFS[@]}" "$PROMPT"
    return 0
  fi

  local key
  key="$(load_key)" || { echo "thiếu key (FOSTA_KEY hoặc .agents/state/fosta.env)" >&2; return 2; }
  KEY="$key"
  SIZE="$size"
  DEADLINE=$((SECONDS + TIMEOUT))

  local slug dir png attempt=0 wait_s body remaining max_time timed_out=0
  slug="$(slugify "$PROMPT")"
  mkdir -p "$OUT_DIR" 2>/dev/null
  dir="$(unique_dir "$OUT_DIR" "$(date +%Y%m%d-%H%M%S)-$slug")"
  mkdir -p "$dir" || { echo "không tạo được thư mục $dir" >&2; return 1; }
  LOG_FILE="$dir/log.txt"
  WORK_DIR="$dir"
  : > "$LOG_FILE"

  # key đi qua file cấu hình 0600, không nằm trong argv (ps không đọc được)
  CURL_CFG="$dir/.curlrc"
  ( umask 077; printf 'header = "Authorization: Bearer %s"\n' "$KEY" >"$CURL_CFG" ) || {
    echo "không tạo được file cấu hình curl" >&2; return 1; }
  trap 'rm -f "$CURL_CFG"' EXIT INT TERM

  png="$dir/$slug.png"
  local last_err=""

  while [ "$attempt" -lt "$ATTEMPTS" ]; do
    remaining=$((DEADLINE - SECONDS))
    if [ "$remaining" -lt 3 ]; then
      timed_out=1; last_err="vượt trần thời gian ${TIMEOUT}s"
      break
    fi
    max_time=$(( remaining < 300 ? remaining : 300 ))
    attempt=$((attempt + 1))
    call_api "$dir/.response.json" "$max_time"
    echo "attempt $attempt: http=$HTTP_CODE (max-time ${max_time}s)" >>"$LOG_FILE"

    if [ "$HTTP_CODE" = "200" ]; then
      if save_png "$dir/.response.json" "$png"; then
        if write_meta "$dir" "$attempt" "$png"; then
          write_status "OK $png"
        else
          write_status "OK $png (không ghi được meta.json)"
        fi
        rm -f "$dir/.response.json" "$dir/.body.json" "$dir/.b64"
        echo "OK $png"
        return 0
      fi
      rm -f "$png" "$dir/.b64"
      last_err="server trả 200 nhưng không có b64_json hoặc dữ liệu không phải PNG"
      echo "attempt $attempt: $last_err" >>"$LOG_FILE"
      write_status "FAIL 4 $last_err"
      echo "FAIL 4 $last_err" >&2
      return 4
    fi

    case "$HTTP_CODE" in
      401|403)
        body="$(head -c 300 "$dir/.response.json" 2>/dev/null | tr -d '\n' | redact)"
        if [ -n "$body" ]; then
          last_err="HTTP $HTTP_CODE từ server: $body"
        else
          last_err="key sai hoặc bị khoá (HTTP $HTTP_CODE)"
        fi
        echo "attempt $attempt: $last_err" >>"$LOG_FILE"
        write_status "FAIL 2 $last_err"
        echo "FAIL 2 $last_err" >&2
        return 2
        ;;
    esac

    last_err="$(head -c 300 "$dir/.response.json" 2>/dev/null | tr -d '\n' | redact)"
    [ -n "$last_err" ] || last_err="curl không trả gì (lỗi mạng hoặc quá hạn)"
    echo "attempt $attempt: server từ chối, body: $last_err" >>"$LOG_FILE"

    [ "$attempt" -lt "$ATTEMPTS" ] || break
    wait_s="$(parse_reset_seconds "$last_err")"
    echo "wait=${wait_s}s" >>"$LOG_FILE"
    if [ $((SECONDS + wait_s + 3)) -ge "$DEADLINE" ]; then
      timed_out=1; last_err="vượt trần thời gian ${TIMEOUT}s (server dặn đợi ${wait_s}s)"
      break
    fi
    sleep "$((wait_s + 1))"
  done

  if [ "$timed_out" = 1 ]; then
    write_status "FAIL 4 $last_err"
    echo "FAIL 4 $last_err" >&2
    return 4
  fi
  write_status "FAIL 3 server từ chối sau $attempt lần: $last_err"
  echo "FAIL 3 server từ chối sau $attempt lần: $last_err" >&2
  return 3
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
  main "$@"
  exit $?
fi
