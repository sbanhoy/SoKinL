#!/usr/bin/env bash
# Rebuild the tech brief end to end. Run from the project dir: bash scripts-local/render.sh
# Needs: node 20+, ffmpeg, ImageMagick 7, python 3.12 + numpy/scipy/pillow (use PATH="$HOME/.agentvid/py/bin" below),
# and the local VieNeu voice env (python <skill>/scripts/setup-vieneu.py --align).
set -euo pipefail
SKILL="$HOME/.claude/skills/agentvid-motion-tech-brief-9x16"
export PATH="$HOME/.agentvid/py/bin:$PATH"
export AGENTVID_WHISPER_MODEL=medium   # no Soniox key: local recogniser, medium model

# 1) voice (one take) + word alignment
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs

# 2) free synth bed + SFX (no ElevenLabs, no key) -> bgm-raw.wav, beats.json, music-arrangement.json, synth-* sfx
node scripts/compose-synth-music.mjs --force

# 3) timeline + captions + mix (music level in data/timeline-config.json "musicDb"; duration = last word + ~4s)
node scripts/build-timeline.mjs --dry
node scripts/build-timeline.mjs --stems
python scripts/measure-mix-balance.py . --body 15 70

# 4) still gate frames, then the render (--require-review needs gates A+B stamped)
rm -rf snapshots
npx --yes hyperframes@0.8.75 snapshot --at "4.2,13,25.3,34.8,44.6,55.6,63.8,70.7,76.4,84.7" --no-end
node scripts/render-and-verify.mjs --social --require-review

# 5) delivery files + cover
python scripts-local/gen-srt.py .
node scripts/make-cover.mjs --square
mkdir -p out
cp renders/agentvid.mp4 out/master-9x16.mp4
cp renders/agentvid-social.mp4 out/master-9x16-social.mp4
cp renders/cover.png out/poster.jpg
ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate,codec_name,pix_fmt \
  -of default=nw=1 renders/agentvid.mp4 > out/qc-report.txt
