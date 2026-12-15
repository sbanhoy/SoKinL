#!/bin/bash
# Fetch the woodcut plates from upload.wikimedia.org, retrying while Wikimedia throttles this IP.
# Usage: bash scripts/fetch-loop.sh <out_dir> <rounds>
set -u
out="${1:-assets/images/candidates}"
rounds="${2:-14}"
list="$(dirname "$0")/../scripts/woodcut-sources.txt"
tsv="/tmp/woodcut-urls.tsv"
python3 "$(dirname "$0")/commons-urls.py" "$list" > "$tsv"
mkdir -p "$out"

for r in $(seq 1 "$rounds"); do
  missing=0
  while IFS=$'\t' read -r slug url title; do
    [ -z "$slug" ] && continue
    f="$out/$slug.jpg"
    if [ -s "$f" ]; then continue; fi
    missing=$((missing + 1))
    code=$(curl -s -f -m 90 -o "$f.part" -w "%{http_code}" "$url" -H "User-Agent: SoKinL-kit/1.0 (woodcut-film; local)")
    if [ "$code" = "200" ] && [ "$(wc -c < "$f.part")" -gt 30000 ]; then
      mv "$f.part" "$f"
      echo "ok   $slug ($(wc -c < "$f") bytes)"
    else
      rm -f "$f.part"
      echo "wait $slug ($code)"
    fi
    sleep 3
  done < "$tsv"
  echo "round $r done, missing $missing"
  [ "$missing" = "0" ] && break
  sleep 45
done
