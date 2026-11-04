# Package — Sài Gòn, 6 giờ sáng (Flow test)

## Final
- Video: `out/saigon-6am.mp4` — 16.000s, 1080×1920, 30fps, 12MB
- Poster: `out/poster.jpg` (balcony); `out/poster-street.jpg`
- SRT: `out/captions.srt`
- QC: `out/qc/qc-report.txt` — 10/10 pass, −14.7 LUFS, −1.1 dBTP
- SHA256: `3cbac83438e89194e5eea275f5fa626a368216039fadb9bea802d133cc9e331a`

## Flow
- Account: longkin93@gmail.com (Google AI Pro)
- Project: `631f27e5-e7db-45d6-9970-588e719b5794`
- Surface: migrated `flow.google.com` agent-only composer
- Models: Nano Banana Pro storyboards; Veo 3.1 Fast t2v; Veo 3.1 Lite tests
- Source: 720×1280, 24fps, H.264 + AAC; final upscaled to 1080×1920/30fps
- Credits: ~80 (approximate; check Flow profile)
- Watermark/SynthID kept.

## Contents
- `README.md`, `brief.md`, `renders.md`, `PACKAGE.md`
- `flow-pack/` — prompt pack + gflow commands
- `out/storyboard/` — 3 approved stills
- `out/clips/` — final clips (test clip excluded)
- `out/audio/` — VO, music, mix
- `out/text/` — title PNGs
- `assets/fonts/BeVietnamPro-Bold.ttf` (OFL)
- `generate_t2v.sh`, `assemble.sh`

## Rebuild
See README. Flow commands are in `flow-pack/gflow-commands.sh` (t2v form).
