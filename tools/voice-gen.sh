#!/usr/bin/env bash
# voice-gen.sh — wrapper gọi runner Python, luôn chạy từ gốc workspace.
set -euo pipefail
cd "$(dirname "$0")/.."
exec python3 tools/voice-gen.py "$@"
