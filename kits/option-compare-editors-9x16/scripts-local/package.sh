#!/usr/bin/env bash
# Package out/ for delivery. Run ONLY after the reviewer stamped gate C on the rendered MP4:
# copies the rendered masters byte-for-byte (no re-encode — the stamp is bound to their sha; the stamped sha is read
# from review/render-receipt.json), extracts the poster from the stack hook, writes captions.srt from
# data/timeline.json and qc-report.txt.
# Usage: bash scripts-local/package.sh
set -euo pipefail
cd "$(dirname "$0")/.."

MASTER="renders/agentvid.mp4"
SOCIAL="renders/agentvid-social.mp4"

[ -f "$MASTER" ] || { echo "missing $MASTER — render first"; exit 1; }
[ -f "$SOCIAL" ] || { echo "missing $SOCIAL — render with --social"; exit 1; }
mkdir -p out

STAMPED=$(python3 -c 'import json;print(json.load(open("review/render-receipt.json"))["artifactSha"])')

echo "== copy masters (byte-identical, no re-encode) =="
cp -p "$MASTER" out/master-9x16.mp4
cp -p "$SOCIAL" out/master-9x16-social.mp4
shasum -a 256 out/master-9x16.mp4 out/master-9x16-social.mp4

GOT=$(shasum -a 256 out/master-9x16.mp4 | cut -d' ' -f1)
if [ "$GOT" != "$STAMPED" ]; then
  echo "FATAL: out/master-9x16.mp4 sha $GOT != stamped artifact sha $STAMPED"
  exit 1
fi

echo "== poster.jpg (stack hook frame at 4.55 s: 4 labels + alert stamp (settled after the colour shuffle)) from the stamped master =="
ffmpeg -hide_banner -v error -y -ss 4.55 -i "$MASTER" -frames:v 1 -q:v 2 out/poster.jpg
ffprobe -v error -show_entries stream=width,height -of csv=s=x:p=0 out/poster.jpg

echo "== captions.srt (from data/timeline.json) =="
export PATH="$HOME/.agentvid/py/bin:$PATH"
python3 scripts-local/gen-srt.py .

echo "== qc-report.txt =="
bash scripts-local/qc.sh "$MASTER" > /dev/null
echo "qc-report lines: $(wc -l < out/qc-report.txt)"

echo "== brief/shotlist/README copies =="
cp -p brief.md shotlist.md README.md out/

echo "== out/ =="
ls -la out/
