#!/usr/bin/env bash
# tools/auto-audio.sh — CLI tự động hoá âm thanh bài giảng & video SoKinL AI
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WORKSPACE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PYTHON_EXEC="python3"

if command -v python3 >/dev/null 2>&1; then
  PYTHON_EXEC="python3"
elif [ -f "$WORKSPACE_ROOT/../.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3" ]; then
  PYTHON_EXEC="$WORKSPACE_ROOT/../.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/bin/python3"
fi

exec "$PYTHON_EXEC" "$WORKSPACE_ROOT/video-lib/audio/auto-audio.py" "$@"
