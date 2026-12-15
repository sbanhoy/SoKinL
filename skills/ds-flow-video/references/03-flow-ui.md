# 03 — Manual Google Flow fallback

Use when `gflow` auth/selector drift blocks automation, or for a one-off hero
clip. UI changes often; trust the active screen.

## Open
`https://labs.google/fx/tools/flow`

Sign in with the Google account that owns AI Pro. Wait for the **Flow editor**
(prompt box, projects), not just the Google account page.

## Create
1. New project, name it `client-runtime-version`.
2. Model: **Veo 3.1 Fast** for drafts/ads; **Lite** for cheap tests; **Quality**
   only for a proven 8s hero; **Omni Flash** for 10s / conversational edits.
3. Aspect: **9:16** (or 16:9). Duration: 4/6/8s (10s Omni only).
4. Mode:
   - **Text to video**: prompt only.
   - **Frames to video**: first frame (and last frame) + motion prompt.
   - **Ingredients / References**: product/location/person refs + prompt.
   - **Extend**: continue an eligible 8s clip (Flow uses Lite).
5. Paste the prompt from `flow-pack/clip-XX.txt`.
6. Generate one clip, inspect, then continue. Do not queue four variants of an
   unproven prompt.
7. Download MP4 to `out/clips/`; keep the prompt in `renders.md`.

## Prompt box rules
- One shot, one action, one camera move.
- Product exact-match sentence + reference image.
- No on-screen text/logos; add in post.
- Audio directed or replaced.
- Negative block at the end.

## Credits
Top-right profile → remaining Flow credits. Pro: 1,000/month + 50/day.
Fast 20/clip, Lite 10, Quality 100, Omni 7–15. Check before a batch.

## Common UI failures
- Model/duration control missing: pick another model or use API/CLI; do not
  assume the same cohort.
- Product label drifts: use Frames to video from the real packshot, shorter clip,
  closer framing.
- Text artifacts: remove text from prompt; add Vietnamese text in post.
- Extra fingers/morphing: simplify action, one subject, 4s, tighter shot.
- Watermark/SynthID: keep it; do not attempt to remove platform provenance.
