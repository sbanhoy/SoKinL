#!/usr/bin/env bash
# Generate one Flow clip from a prompt file.
# Usage:
#   flow_generate.sh prompt.txt out/clips [model] [duration] [aspect] [project]
#   flow_generate.sh prompt.txt out/clips veo-fast 8 9:16 saigon-6am --image packshot.png
set -euo pipefail
PROMPT_FILE="${1:?prompt file}"
OUT_DIR="${2:?out dir}"
MODEL="${3:-veo-fast}"
DURATION="${4:-8}"
ASPECT="${5:-9:16}"
PROJECT="${6:-flow-video}"
shift 6 || true

mkdir -p "$OUT_DIR"
NAME="$(basename "$PROMPT_FILE" .txt)"
PROMPT="$(cat "$PROMPT_FILE")"

if ! gflow auth status >/dev/null 2>&1; then
  echo "Flow auth not verified. Run: gflow auth login --browser chrome --profile default" >&2
  exit 1
fi

COMMON=(--model "$MODEL" --duration "$DURATION" --aspect "$ASPECT"
        --project-name "$PROJECT" --out-dir "$OUT_DIR" --json)

if [[ "${1:-}" == "--image" ]]; then
  IMG="${2:?image path}"
  gflow video i2v --initial-frame "$IMG" "$PROMPT" "${COMMON[@]}" | tee "$OUT_DIR/$NAME.json"
elif [[ "${1:-}" == "--ref" ]]; then
  shift
  REFS=()
  while [[ $# -gt 0 && "$1" == "--ref" ]]; do REFS+=(--ref "$2"); shift 2; done
  gflow video r2v "$PROMPT" "${REFS[@]}" "${COMMON[@]}" | tee "$OUT_DIR/$NAME.json"
else
  gflow video t2v "$PROMPT" "${COMMON[@]}" | tee "$OUT_DIR/$NAME.json"
fi
