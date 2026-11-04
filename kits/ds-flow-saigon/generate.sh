#!/usr/bin/env bash
set -euo pipefail
G=~/.local/bin/gflow
PROJ="631f27e5-e7db-45d6-9970-588e719b5794"
OUT="out/clips"
mkdir -p "$OUT"

$G video i2v --initial-frame out/storyboard/prompt_0_0.jpg \
"Slow handheld push-in at curb level as the two motorbikes ride from left to right through the puddle, rain falling steadily, steam drifting from the food cart, reflections rippling on the wet asphalt. The riders keep their helmets and ponchos; no new people enter frame. Camera stays low with subtle movement. AUDIO: rain, motorbike engines passing, street ambience; no music. NEGATIVE: no text, no captions, no watermark, no logos, no close-up faces, no extra fingers, no deformed hands, no morphing, no flicker, no jump cuts, no duplicate subjects." \
--model veo-fast --duration 8 --aspect 9:16 --project "$PROJ" -o "$OUT/01-street.mp4" --json | tee "$OUT/01-street.json"

$G video i2v --initial-frame out/storyboard/prompt_1_0.jpg \
"Slow macro push-in as dark coffee drips steadily from the phin into the cup, steam curling upward, condensation beading on the metal; the drip stays in sharp focus, the rain-streaked background soft. No hands enter frame. Camera movement is smooth and minimal. AUDIO: slow drip, soft rain on glass, low room tone; no music. NEGATIVE: no text, no captions, no watermark, no logos, no hands, no extra objects, no morphing, no flicker, no jump cuts." \
--model veo-fast --duration 8 --aspect 9:16 --project "$PROJ" -o "$OUT/02-coffee.mp4" --json | tee "$OUT/02-coffee.json"

$G video i2v --initial-frame out/storyboard/prompt_2_0.jpg \
"Slow push-in from behind as her hair moves gently in the morning breeze, the city bokeh shimmering below, the wet railing catching the light; she stays still and her face is not visible. Camera drifts forward a few centimeters. AUDIO: distant city wake-up, soft breeze, one motorbike passing below; no music. NEGATIVE: no text, no captions, no watermark, no logos, no face, no extra fingers, no morphing, no flicker, no jump cuts." \
--model veo-fast --duration 4 --aspect 9:16 --project "$PROJ" -o "$OUT/03-balcony.mp4" --json | tee "$OUT/03-balcony.json"
