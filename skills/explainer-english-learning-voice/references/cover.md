# Cover image

One PNG per video, 1080x1920 (16:9 skills: 1920x1080), made from the skill's own palette and mascot. It does two jobs:
the thumbnail in a channel grid, and frames 0-1 of the posted MP4 (`embed_cover.py`), because posting tools (GoHighLevel and
other scheduler APIs) usually ignore an uploaded thumbnail and take the first frame of the video. Do not send a separate thumbnail field through GoHighLevel at all: TikTok ignores it and Facebook posts that carry one fail to publish ("Facebook ran into a temporary issue"); the same post without it publishes.

## Three looks (`style` in cover.json)
| Style | Use when | Needs |
|---|---|---|
| A | most videos: a hook line you can read in one glance | `title`, `sub` (optional), mascot |
| B | the video is about one number or one UI element (a button, a price, a percentage) | `title`, `big`, `bigLabel`; `bigKind: "button"` draws it as a button |
| C | a grid of covers that must stand out: dark ground, light text | `title`, `sub` (optional), mascot |

Mix looks across a series (for example: A for the main series, C for a second one, B for the number-led ones) so the grid does
not look like one block. `cover-theme.json` (next to `make_cover.py`) holds the default look, the palette and the mascot poses
of this skill; `mascot` in cover.json picks a pose (`"none"` hides it, a file path uses your own art).

## Writing the cover
- Title 3-7 words that name the hook or the tension, not the topic: "Khách tắt vì phí hiện trễ", not "Phí vận chuyển".
  Highlight the one or two words that carry it with `[[ ]]`. No full stop. No single-word last line (the tool refuses it).
- Same safety as the script: no word the platform suppresses (see `references/writing-voice.md` / the content-safety lint),
  no claim the video does not prove, no QR code or personal data.
- A number on the cover is the number in the video, spelled the same way. An invented example number is marked
  `"example": true` (a "VÍ DỤ" pill on style B) or says "ví dụ" in `sub`.
- Series tag: `"tag": "CRO", "tagNum": "Tập 5"` draws two chips above the title. `brand` adds a logo + name bottom left
  (above the zone the view counter covers).

## Layout rules the tool enforces (do not fight them)
- 9:16: main text inside the middle 1080x1200 (y 360-1560; TikTok crops grids to 3:4), at least 60 px from the sides,
  title font 110 px or more, nothing under the view-count corner (bottom left, below y 1560).
- No orphan: a title over 3 words never ends on a one-word line. No text over the mascot. `sub` is at most 2 lines.
- Any failed check prints `FAIL:` and exits 1; the PNG is still written. Fix the wording first (shorter title), not the size.
- After it passes, open the PNG and read every word: diacritics intact, nothing clipped, highlight on the right words.

## Embedding
`embed_cover.py --video <final.mp4> --cover <cover.png>` re-encodes the picture (x264 crf 17, same fps and size), copies the
audio, keeps faststart, and checks: duration equal to the original within 0.05 s, frame 0 equals the cover, frame at 0.5 s is the
real video. The original render is not touched; post the `-cover.mp4`. Do it on the approved final render, not on a draft.
For a batch, `--post-dir <dir>` writes each file under its original name into one folder.
