# Sài Gòn, 6 giờ sáng — Google Flow test

16s cinematic mood film, 1080×1920, 30fps. Made with **Google Flow / Veo 3.1 Fast**,
storyboarded with **Nano Banana Pro**, voiced with **VieNeu-TTS**, assembled with FFmpeg.

## Watch
- `out/saigon-6am.mp4`
- `out/poster.jpg` (balcony) / `out/poster-street.jpg` (street)
- `out/captions.srt`
- `out/contact.jpg`
- `out/qc/qc-report.txt` — 10/10 pass, 16.000s, −14.7 LUFS, −1.1 dBTP

## Concept
A rain-soaked Saigon wakes up: a motorbike cuts through the puddles, a phin drips
in a quiet kitchen, a woman watches the city from a balcony. No product, no CTA;
a pure Flow capability test.

## Segment map
| # | Time | Source | Prompt |
|---|---|---|---|
| 1 | 0–8s | `out/clips/01-street.mp4` | rain-slick street, motorbike, neon reflections |
| 2 | 8–12s | `out/clips/02-coffee-4s.mp4` | macro phin coffee drip, steam, rain window |
| 3 | 12–16s | `out/clips/03-balcony.mp4` | woman from behind, balcony, city bokeh |

## Flow profile
- Account: `longkin93@gmail.com` (Google AI Pro)
- Surface: migrated `flow.google.com` agent-only composer
- Model: **Veo 3.1 Fast**, text-to-video only (i2v not ported; exit 36)
- Storyboard: **Nano Banana Pro** 9:16
- Source output: 720×1280, 24fps, H.264 + AAC
- Final: 1080×1920, 30fps, H.264 yuv420p, AAC 192k
- Flow watermark/SynthID kept.

## Credits
Approximate: **80 Flow credits**.
- 3 storyboard images (image generation; no video credits)
- 2 × 4s Veo Lite coffee tests: 20
- 1 × 8s Veo Fast street: 20
- 1 × 8s Veo Fast coffee (download failed; unused): 20
- 1 × 4s Veo Fast balcony: 20

`gflow credits` cannot read the balance on this migrated account; check Flow's
profile menu. Pro includes 1,000/month + 50/day.

## Files
- `brief.md`, `flow-pack/prompt-pack.md`, `renders.md`
- `out/storyboard/` — 3 approved stills
- `out/clips/` — final clips
- `out/audio/` — VO, music, mix
- `assets/fonts/BeVietnamPro-Bold.ttf` (OFL)
- `generate_t2v.sh` — Flow generation commands
- `assemble.sh` — final assembly (create from README commands)

## Rebuild
```bash
# 1. generate storyboard stills (no video credits)
gflow image t2i --prompts-file storyboard-prompts.txt --model nano-pro --aspect 9:16 --out out/storyboard

# 2. generate clips (t2v; migrated host)
bash generate_t2v.sh

# 3. if a download fails, recover by media ID
gflow data download <MEDIA_ID> --out out/clips
# or download from the Flow project UI: open clip -> download -> 720p

# 4. assemble
bash assemble.sh
```

## Notes
- `gflow` is unofficial alpha; automation is subject to Google ToS and uses your
  own Flow quota. Not affiliated with Google.
- On migrated accounts `video i2v` can fail with exit 36; this project uses t2v.
- Flow output is 720p/24fps; upscaled to 1080p/30fps in post.
