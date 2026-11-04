---
name: agentvid-motion-farm-market-9x16
description: "SoKinL AI motion skill: turn ONE farm / food product (fruit, honey, pickled lemon, coffee, tea, dried goods, OCOP specialties…) into a 25–45 s vertical (1080x1920) selling video for Reels / TikTok / Shorts from the seller's RAW material: a product description, a few phone photos and one phone clip. The real clip opens the video, real photos carry the ingredient scenes (Ken Burns), HTML draws labels, stamps, steps and the price, and a generated illustration fills only what the seller has no photo of. Three looks from one storyboard: kraft (chợ quê, nhà vườn làm tay, default), gift (quà quê cao cấp, serif + gold, for gifts and Tết), fresh (tươi sạch sticker, for office workers and apartment dwellers who like clean and convenient). Warm AI voice in the input's language (Vietnamese by default, free local VieNeu) with karaoke captions, SFX and generated acoustic music, rendered to MP4 with HyperFrames. Use for 'video bán nông sản', 'video đặc sản nhà vườn', 'làm video từ ảnh và clip quay điện thoại', 'video giới thiệu sản phẩm nông nghiệp 9:16', 'video quà biếu đặc sản'. One video type only: one product, from raw seller material to a short that ends on the price."
user-invocable: true
metadata:
  author: SoKinL AI
  version: "1.3.0"
---

# Farm market (9:16)

One product, told with the seller's own photos and clip: a hook over the real clip, the product label, one scene per
ingredient or strength, how to use, how to store, the price. You write data (facts, media labels, script, storyboard);
the scripts ingest the media and do voice, timing, music, mix and render. Never hand-write scene HTML.

## Pick the style (ask if unclear)
| `--style` | Look | For |
|---|---|---|
| `kraft` (default) | kraft paper, hanging tags, red stamps, handwriting | nhà vườn, hàng làm tay, bán online giá bình dân |
| `gift` | cream + double gold frame, arch photos, serif, wax seal | đặc sản làm quà biếu, Tết, hàng giá cao |
| `fresh` | mint, white rounded photo card, green/lemon stickers | dân văn phòng, người ở chung cư ưa sạch, gọn, tiện |
Each style ships its own example script (angle), storyboard wording and music plan. Same scene types, same data shape.

## Inputs
A folder with a product description (text / docx), phone photos and at most one hero clip (more clips are fine: they
become stills). **Language = the description's language** unless asked. Missing channel for the call to action (Zalo,
phone, page)? Ask; otherwise use a generic "Nhắn tin đặt hàng".

## Workflow
1. Setup check (once): `references/setup-and-brand.md` (VieNeu: `python <skill>/scripts/setup-vieneu.py --align`;
   ElevenLabs; Soniox optional; `KEY4U_API_KEY` only if you need an illustration).
2. Project: `node <skill>/scripts/new-project.mjs <dir> --style=kraft|gift|fresh --language=vi`. New dir per video.
3. Media: copy the raw files to `<dir>/assets/raw/`, then `python scripts/ingest-raw-media.py assets/raw [--clip <name>]`.
   Look at `assets/media/contact-sheet.jpg`; fill `"shows"` in `data/media.json`; if a crop cuts the subject, set a focal
   point in `data/media-focus.json` and re-run (`references/raw-media-and-illustrations.md`).
4. Facts `data/facts.md`: one line per claim from the description, with where it came from. Price and numbers verbatim.
   Food and health: experience words only ("dịu cổ họng", "ấm người"); drop cure / medical claims.
5. Gaps: something with no photo → an HTML chip or icon first; a real picture is needed → one illustration with
   `python scripts/generate-illustration.py "<subject>" assets/media/illus-<name>.png`, shown with caption "ảnh minh hoạ".
6. Script `data/script.json`: 6–8 scenes, ≤ 12 words per line, ~3.5 words/s VI; last scene `"outro": true` (the offer).
   Speak prices in words ("bốn trăm năm mươi nghìn"); the screen shows digits.
7. Storyboard `data/storyboard.json` (`references/storyboard-reference.md`), SFX cues `data/cues.json` (anchor words
   must be spoken in that scene).
8. Pipeline `references/pipeline.md`; music `references/music-and-mix.md` (the style's plan is already in
   `data/music-plan.json`; fit the grid with `--min-bpm/--max-bpm` around its tempo).
9. `node scripts/snapshot-scenes.mjs` → look at `renders/contact-sheet.jpg`: photos not cut badly, text off faces,
   nothing under the captions, counters right.
10. `node scripts/render-and-verify.mjs --social`; report the gate numbers.

## Done when
- `build-timeline`: "storyboard: all anchors spoken", no warnings that move visuals; `verify-arrangement.py` all `ok`.
- `hyperframes check` passed (it runs inside render-and-verify); render gates all `ok` (1080x1920, 30 fps, −14 LUFS,
  peak ≤ −1 dBTP, no black); music 4–6 dB under speech.
- Every on-screen claim traces to `data/facts.md`; every photo is the seller's; every illustration says so.

## Do not
Fake a photo of the seller's product, farm or people; invent prices, origins, certifications or health effects; commit
the seller's media (`assets/raw`, `assets/media`, `renders` stay out of git); print API keys; voice scenes one by one
or in parallel (`generate-voiceover` reads the whole script in one take so the voice stays one speaker; over the one-call limit it stops — shorten the script, `--allow-multi-take` only on the user's request).

## Review gates (before posting or selling)
Run gate A (`scripts/review-motion-script.py`) before voice and music, gate B (`scripts/review-ui.py --capture`) before render, and render with `node scripts/render-and-verify.mjs --require-review`. Another model, subagent or person must stamp each gate. Full steps, strictness for a sold demo and what to do without Codex: `references/review-gates.md`.
