#!/bin/bash
export PATH=/opt/homebrew/bin:$HOME/.local/bin:$PATH
cd "$(dirname "$0")"
echo "start $(date +%H:%M:%S)" > logs/dl.STATUS
uvx --quiet yt-dlp@latest -a reels.txt --no-playlist -i --write-info-json --download-archive logs/dl.archive \
  -f "bv*+ba/b" --merge-output-format mp4 -o "ref_raw/%(upload_date)s_%(id)s.%(ext)s" \
  --sleep-interval 3 --max-sleep-interval 6 --retries 2 --no-progress > logs/dl.log 2>&1
echo "done $(date +%H:%M:%S) files=$(ls ref_raw/*.mp4 2>/dev/null | wc -l | tr -d ' ') errors=$(grep -c '^ERROR' logs/dl.log)" >> logs/dl.STATUS
