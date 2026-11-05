#!/usr/bin/env bash
# icloud-keepalive.sh — workspace nằm trong iCloud Drive nên macOS tự "evict" file (dataless),
# làm magick/ffmpeg/hyperframes chết với "Resource deadlock avoided". Script này kéo lại định kỳ.
#   ./tools/icloud-keepalive.sh [thư-mục]   (mặc định = gốc workspace)
set -uo pipefail
DIR="${1:-$(cd "$(dirname "$0")/.." && pwd)}"
LOG=/tmp/icloud-keepalive.log
mkdir -p "$(dirname "$LOG")"
n=$(brctl download -r "$DIR" 2>&1 | wc -l | tr -d ' ')
printf '%s  download -r %s (brctl output lines: %s)\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$DIR" "$n" >> "$LOG"
tail -200 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
