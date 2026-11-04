---
name: agentvid-motion-product-promo-9x16
description: "AgentVid motion skill: turn ONE shop's product range (a few product page URLs or product photos + prices) into a 15–25 s vertical (1080x1920) music-only ad for Reels / TikTok / Shorts — logo reveal on the beat, one card per product (cut-out photo, name, price, optional spec number, giant ghost word behind), a word slam (soft-luxe and editorial-mono: a phrase that builds word by word), a drifting photo-wall finale with the website. Five looks: night-block (black stage, the shop's brand colour in hard colour blocks — sport, shoes, fashion, tech), pastel-band (the brand colour as a field, pastel bands per product — kids, stationery, gifts), soft-luxe (ivory, serif type, arch-shaped photos, slow soft fades — bedding, home, jewellery, cosmetics), pop-sticker (saturated colour fields, white-outlined sticker cut-outs, bouncy springs, starburst price badges — beauty, mum and baby, snacks, toys) and editorial-mono (paper white, hairline rules, big serif names, black-and-white photos that turn to colour — fashion, accessories, decor). Every look ends on a drifting wall of the shop's photos and a call to action (website, optional hotline). Local background removal for packshots, no API key, no voice. The agent only fills data/product.json and photos; scenes, motion, music, fonts and QA are pre-built. Use for 'video quảng cáo sản phẩm', 'video giới thiệu sản phẩm cho shop online', 'ad ngắn cho cửa hàng', 'product promo from my product pages'. Not for a long narrated explainer (explainer-ecommerce-retail-*) or a software launch (agentvid-motion-keynote-launch-16x9)."
user-invocable: true
metadata:
  author: AgentVid
  version: "1.1.0"
---

# Product promo (9:16, music only)

One video = one shop and 1–6 of its products, facts and photos from the **shop's own listing**. No voice, no captions.
The agent never writes scene HTML: it fills `data/product.json`, gets it approved once, builds, checks, renders.

## Run (lean mode, about 10 min + one review)
Evidence rules: `references/evidence-discipline.md` — every name, price and spec traces to a URL in `data/facts.md`.

| # | Step | Command / action | Check |
|---|---|---|---|
| 1 | Scaffold | `node <skill>/scripts/new-project.mjs projects/motion/<slug> [--style=pastel-band|soft-luxe|pop-sticker|editorial-mono]` | prints "music only (no voice)" |
| 2 | Extract | `node scripts/extract-products.mjs <product-url> [<product-url>...]` (3–5 URLs of one shop) | `data/product.draft.json`, `data/facts.md`, `assets/products/`, `assets/products/contact-sheet.jpg` |
| 3 | Fill | copy `data/product.example.json` → `data/product.json`; keep the real names/prices; pick the hero per product from the contact sheet; write `kicker`, `ghost`, the slam line, the end card; put the shop logo in `assets/shop/` | schema: `references/product-schema.md` |
| 4 | **Review gate** (owner) | `node scripts/review-product.mjs` → open `data/product-review.html`: products with pictures and prices, slam line, hotline, look, music, risky-claim hits, owner checklist | explicit user OK before step 5 |
| 4b | Music (optional) | copy `data/music-plan.example.<look>.json` → `data/music-plan.json`, `node scripts/generate-sfx-and-music.mjs music` (ElevenLabs key), measure with `python scripts/fit-beat-grid.py assets/audio/music/bgm-raw.mp3`, add a track to `assets/audio/music/library.json` (offset so the drop lands at ≈ 2 s, loop, energyEnd, end; `hit` null) and set `"music"` in product.json | the built-in tracks work without this |
| 5 | Build | `node scripts/build-promo.mjs --dry`, then without `--dry` (`--music=drive\|cinematic\|minimal`) | plan prints the hit on the end card; mix −14 LUFS |
| 6 | QA | `node scripts/qa-promo-video.mjs` | `check` 0 errors; look at `renders/qa-sheet*.jpg` (every scene + each card's colour-block wipe): no text outside the safe box, no cut-out shredded |
| 7 | Render | `node scripts/render-and-verify.mjs` | all gates ok |

Text/photo edits that do not change the product count or the slam word count → `build-promo --no-audio`.

## Looks
- `night-block` (default): near-black stage, `accent` = the brand colour (blocks, price chip, end card), Oswald slam words,
  cut-out hero with floor shadow. Pick for sport, shoes, fashion, tech, tools.
- `soft-luxe`: ivory paper, Cormorant serif, gold hairlines, arch-shaped photos on cards of two bars, a phrase instead of a slam, a soft wall behind the end card. `accent` = the brand colour used for prices and small details. Pick for bedding, home, jewellery, cosmetics, premium fashion; wants lifestyle photos.
- `pop-sticker`: colour field per card (brand colour first, then sun yellow, mint, pink, sky), the product as a white-outlined sticker that springs in, a starburst price badge, a taped name label, one bar per card. `accent` = the first field and the finale veil. Wants clean cut-outs; photos get a sticker frame.
- `editorial-mono`: paper white and ink black, hairline rules that draw on, Playfair names, mono folio and price, two bars per card; photos start black and white and turn to colour, cut-outs sit on a grey panel over a giant outlined numeral. `accent` = the price underline only. Wants lifestyle photos or clean cut-outs.
- `pastel-band`: `accent` = the brand colour as the FIELD; card backgrounds cycle through brand, cream, orange, pink, blue,
  lime; photos in the slam under a colour band. Pick for home, kids, stationery, gifts, cosmetics.
Take `accent` from the shop's logo or site; check it against the screenshots before keeping it.

## Rules
- No phone number is ever invented: without a real hotline show the website only, or the placeholder `09xx xxx xxx` in demos.
- Infographics and size charts pass the packshot test: mark them `skip: true` in `images[]` after looking at the contact sheet.
- Facts only from the shop's listing. Prices are copied verbatim with the currency; never round, never invent a spec.
- No claims the shop did not make ("rẻ nhất", "chính hãng", discounts, warranty, free shipping) unless the owner confirmed
  and the date is right (review gate lists them).
- Pictures: the shop's own, downloaded locally (renders never fetch). Cut out only packshots; lifestyle photos stay photos.
- Brand names of third parties appear only if the shop sells them; the logo shown belongs to the shop.
- Never edit `compositions/*.html` for one shop; if a scene cannot hold the content, change the data (shorter name,
  fewer words) or report it.

## Music
`assets/audio/music/library.json`: `drive` (electronic, own hit), `cinematic`, `minimal`, or a bed made for the video (step 4b). All 120 BPM; the track is spliced by
whole bars so its hit (or an impact SFX) lands where the call to action starts; leftovers lengthen the photo wall, never a cut off the beat.

## References
`references/product-schema.md` (every field, limits) · `references/pipeline.md` (shared motion-kit steps, render gates) · `references/review-gates.md`.

## Review gates (before posting for a client or selling)
`build-promo` writes `data/profile.json` (the text the viewer reads), so the shared gates work unchanged:
gate A `python scripts/review-motion-script.py --project .` (on-screen text, brand blocklist, claims, numbers without `facts.md`),
gate B `python scripts/review-ui.py --capture --project .` (frames of every scene, lint + check), then
`node scripts/render-and-verify.mjs --require-review`. Each gate must be stamped by another model, subagent or person
(`references/review-gates.md`); the stamp is void once `product.json`, the music or the scenes change.
