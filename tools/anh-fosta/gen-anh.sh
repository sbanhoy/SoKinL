#!/usr/bin/env bash
# gen-anh.sh — tạo / sửa ảnh qua gateway codex.fosta.app (OpenAI-compatible).
# Key: $FOSTA_KEY hoặc file $FOSTA_ENV_FILE (mặc định <repo>/.agents/state/fosta.env).
# Xem spec: docs/superpowers/specs/2026-11-10-ds-tao-anh-design.md
set -uo pipefail

MODEL="gpt-image-2"
DEFAULT_BASE="https://codex.fosta.app/v1"
# shellcheck disable=SC2034  # được main dùng, test source không cần
PROMPT=""
OUT_DIR="anh"
SIZE_ALIAS="square"
QUALITY="medium"
ATTEMPTS=6
DRY_RUN=0
REFS=()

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

usage() {
  cat >&2 <<'EOF'
Dùng: gen-anh.sh -p "<mô tả>" [-d <thư mục ra>] [-s square|portrait|landscape|WxH]
                  [-q low|medium|high] [-r <ảnh mẫu>]... [-n <số lần thử>] [--dry-run]
Mã thoát: 0 xong, 1 sai tham số, 2 thiếu key, 3 server từ chối hết lượt, 4 lỗi mạng/JSON/PNG.
EOF
}

main() {
  while [ $# -gt 0 ]; do
    case "$1" in
      -p) PROMPT="${2:-}"; shift 2 ;;
      -d) OUT_DIR="${2:-}"; shift 2 ;;
      -s) SIZE_ALIAS="${2:-}"; shift 2 ;;
      -q) QUALITY="${2:-}"; shift 2 ;;
      -r) REFS+=("${2:-}"); shift 2 ;;
      -n) ATTEMPTS="${2:-}"; shift 2 ;;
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

  if [ "$DRY_RUN" = 1 ]; then
    printf 'dry-run: model=%s size=%s quality=%s attempts=%s dir=%s refs=%s prompt=%s\n' \
      "$MODEL" "$size" "$QUALITY" "$ATTEMPTS" "$OUT_DIR" "${#REFS[@]}" "$PROMPT"
    return 0
  fi

  local key
  key="$(load_key)" || { echo "thiếu key (FOSTA_KEY hoặc .agents/state/fosta.env)" >&2; return 2; }
  : "$key"
  echo "chưa nối mạng ở bước này (Task 2)" >&2
  return 4
}

if [ "${BASH_SOURCE[0]}" = "$0" ]; then
  main "$@"
  exit $?
fi
