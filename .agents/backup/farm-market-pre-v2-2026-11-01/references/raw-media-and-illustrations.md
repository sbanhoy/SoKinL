# Raw media, gaps and illustrations

Re-ingest preserves `shows` labels by source filename and existing unique output names. Colliding new names
receive deterministic suffixes; use the paths in `data/media.json`. Photo and video focal points both mean the
crop centre in the displayed orientation, clamped at the source edges. Phone rotation and sample aspect
metadata are normalized before cropping; output clips use square pixels. Photos-only projects retain a clip slot so adding/removing a clip
and re-ingesting restores/removes the video layer without duplicate elements. Use the managed Python
environment with Pillow installed.

## Ingest (`scripts/ingest-raw-media.py`)
Run from the project directory after copying the seller's files into `assets/raw/`:
```bash
python scripts/ingest-raw-media.py assets/raw                # first video = hero clip
python scripts/ingest-raw-media.py assets/raw --clip pour.mp4 --max-clip 8
```
| Output | Use it for |
|---|---|
| `assets/media/<name>-full.jpg` (1080x1920 cover crop) | `photo.photos[].src`, `hook.bg`, `offer.bg` |
| `assets/media/<name>-card.jpg` (long side 1200) | `howto.src`, `tips.photo` when the subject must stay whole |
| `assets/media/<video>-still.jpg` | any photo slot (a frame from a clip) |
| `assets/media/clip.mp4` + `clip-last.jpg` | the hook plays the clip; `label.bg` / `tips.photo` use the last frame |
| `data/media.json`, `assets/media/contact-sheet.jpg` | look once, write what each file `shows` |

The hero clip is re-encoded to 1080x1920, 30 fps, GOP 15 (seek-safe), phone audio dropped, trimmed to `--max-clip`
seconds, and `<video id="clip">` in `index.html` gets its real length. No video at all → the element is removed and the
hook uses `hook.bg`. A 720p clip is upscaled: fine behind text, soft if shown alone for long.

Landscape photos lose their sides in a 9:16 crop. If the subject is cut, add a focal point and re-run:
`data/media-focus.json` = `{ "IMG_6155.JPG": [0.4, 0.5] }` (x, y from 0 to 1 in the original photo).

## Choosing shots
- Hook: the clip with the most motion (pouring, cutting, picking). The first 2 s must show the product.
- One `photo` scene per ingredient or strength; hands, trees, bees, harvest beat a plain product shot.
- Offer: the cleanest product photo (top view or the full jar/pack).
- Dark or messy photo: prefer kraft (frames and tape hide it) over fresh (big rounded card shows everything).

## Gaps (no photo of it)
1. Say it with HTML: a step chip, a checklist line, a sticker.
2. Still needs a picture (an ingredient, a drink, a tool) → one illustration:
   ```bash
   python scripts/generate-illustration.py "a small knobby fresh ginger root with two slices" assets/media/illus-ginger.png
   ```
   Key4u gpt-image-2 (`KEY4U_API_KEY`), ~60–90 s, white background cut to transparency. Put `"caption": "ảnh minh hoạ"`
   on the scene. Never generate the seller's product, farm, people or packaging: that would mislead buyers.

## Rights and privacy
The seller's photos and clip are theirs: use them only for their video. `assets/raw/`, `assets/media/`, `snapshots/`
and `renders/` stay out of git (add a `.gitignore` in the project if the repo does not already ignore them).
