#!/usr/bin/env bash
# Full audio pipeline for "TỪ VƯỢN ĐẾN NGƯỜI" (run after data/script.json FINAL lands).
#   synth 1 take -> cut 9 segments + align each (whisper medium, no prompt)
#   -> number-aware rematch -> timeline + captions (exactly 18000 frames)
#   -> timeline-aware music bed -> master mix (ducking + loudnorm 2-pass)
#   -> karaoke sync test -> verify + data/audio-report.md
# Usage: bash scripts/audio/run-all.sh        (from the project root)
set -euo pipefail
cd "$(dirname "$0")/../.."
VPY="$HOME/.agentvid/vieneu-env/bin/python"
PY="$HOME/.agentvid/py/bin/python3"

echo "=== [1/8] TTS take $(date +%H:%M:%S)"
"$VPY" scripts/audio/tts-take.py 2>&1 | tee /tmp/audio-tts.log
echo "=== [2/8] cut + align segments $(date +%H:%M:%S)"
"$VPY" scripts/audio/align-segments.py 2>&1 | tee /tmp/audio-align.log
echo "=== [3/8] number-aware rematch $(date +%H:%M:%S)"
"$PY" scripts/audio/rematch.py 2>&1 | tee /tmp/audio-rematch.log
echo "=== [4/8] timeline + captions $(date +%H:%M:%S)"
"$PY" scripts/audio/build-timeline.py 2>&1 | tee /tmp/audio-timeline.log
echo "=== [5/8] music bed on the real timeline $(date +%H:%M:%S)"
"$PY" scripts/audio/make-music.py --only music --timeline data/timeline.json 2>&1 | tee /tmp/audio-music.log
echo "=== [6/8] master mix $(date +%H:%M:%S)"
"$PY" scripts/audio/mix-master.py 2>&1 | tee /tmp/audio-mix.log
echo "=== [7/8] karaoke sync test $(date +%H:%M:%S)"
"$VPY" scripts/audio/sync-test.py 2>&1 | tee /tmp/audio-sync.log
echo "=== [8/8] verify $(date +%H:%M:%S)"
node scripts/audio/verify-audio.mjs 2>&1 | tee /tmp/audio-verify.log
echo "=== DONE $(date +%H:%M:%S)"
