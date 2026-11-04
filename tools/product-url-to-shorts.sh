#!/bin/sh
# tools/product-url-to-shorts.sh — Wrapper CLI cho module Product URL → Shorts 9:16 (1080×1920)
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
exec python3 "$SCRIPT_DIR/product-url-to-shorts.py" "$@"
