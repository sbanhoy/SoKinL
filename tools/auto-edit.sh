#!/usr/bin/env bash
# Bọc CLI auto-edit: bash tools/auto-edit.sh run <video> --out <dir>
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PYTHONPATH="$HERE/auto-edit${PYTHONPATH:+:$PYTHONPATH}" exec python3 -m cli "$@"
