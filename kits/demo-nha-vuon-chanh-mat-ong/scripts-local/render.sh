#!/usr/bin/env bash
# Rebuild this video from source, end to end. Run from the project dir:
#   bash scripts-local/render.sh
# Requires: node 20+, ffmpeg, ImageMagick 7, python 3.12 with numpy/scipy/pillow
# (use PATH="$HOME/.agentvid/py/bin:$PATH"), the local VieNeu voice env (python <skill>/scripts/setup-vieneu.py --align).
set -euo pipefail
SKILL="$HOME/.claude/skills/agentvid-motion-farm-market-9x16"
export PATH="$HOME/.agentvid/py/bin:$PATH"

# 1. voice (one take) + word alignment
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs

# 2. music: bgm-raw.mp3 is self-composed CC0 (scripts-local/make-music.py); arrange it on the 96 BPM grid
python "$SKILL/scripts/fit-beat-grid.py" assets/audio/music/bgm-raw.mp3 --min-bpm 90 --max-bpm 102
node scripts/arrange-music.mjs
python scripts/verify-arrangement.py .

# 3. timeline + captions + mix (music level in data/timeline-config.json "musicDb")
node scripts/build-timeline.mjs --stems
python scripts/measure-mix-balance.py . --body 12.5 29

# 4. visual gate frames, then the render (render-and-verify runs hyperframes lint/check, re-muxes the
#    untouched mix, and measures loudness/peak/black frames -> data/render-report.json)
rm -rf snapshots
npx --yes hyperframes@0.8.75 snapshot --at "3.2,7.5,11.8,15.7,20,24.3,29.2,36.4" --no-end
node scripts/render-and-verify.mjs --social

# 5. delivery files
python scripts-local/gen-srt.py .
ffmpeg -v error -y -ss 1.2 -i renders/nha-vuon-social.mp4 -frames:v 1 -q:v 2 out/poster.jpg
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate,codec_name,pix_fmt \
  -of default=nw=1 renders/nha-vuon-social.mp4 > out/qc-report.txt
