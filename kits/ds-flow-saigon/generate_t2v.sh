#!/usr/bin/env bash
set -euo pipefail
G=~/.local/bin/gflow
PROJ="631f27e5-e7db-45d6-9970-588e719b5794"
OUT="out/clips"
mkdir -p "$OUT"

$G video t2v "$(cat flow-pack/01-street.txt)" \
  --model veo-fast --duration 8 --aspect 9:16 --project "$PROJ" \
  -o "$OUT/01-street.mp4" --json | tee "$OUT/01-street.json"

$G video t2v "$(cat flow-pack/02-coffee.txt)" \
  --model veo-fast --duration 8 --aspect 9:16 --project "$PROJ" \
  -o "$OUT/02-coffee.mp4" --json | tee "$OUT/02-coffee.json"

$G video t2v "$(cat flow-pack/03-balcony.txt)" \
  --model veo-fast --duration 4 --aspect 9:16 --project "$PROJ" \
  -o "$OUT/03-balcony.mp4" --json | tee "$OUT/03-balcony.json"
