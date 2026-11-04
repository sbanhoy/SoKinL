# data/product.json — every field

Facts (names, prices, specs, hotline) come from the shop's own listing. Keep `data/facts.md` (the extractor writes it)
with the URL and date of each fact.

| Field | Type | Notes |
|---|---|---|
| `language` | `"vi"` \| `"en"` | sets `<html lang>`; text is whatever you write |
| `style` | `night-block` \| `pastel-band` \| `soft-luxe` \| `pop-sticker` \| `editorial-mono` | the look (see SKILL.md) |
| `accent` | `#rrggbb` | night-block: the brand colour of blocks, chips, end card. pastel-band: the colour of the FIELD. Take it from the shop's logo/site |
| `music` | `drive` \| `cinematic` \| `minimal` | default `drive` (has its own hit that lands on the end card) |
| `shop.name` | text | shown as a wordmark when there is no logo |
| `shop.logo` | path | for DARK canvases (white or coloured logo, transparent PNG) |
| `shop.logoOnLight` | path | for LIGHT canvases (end card in a light accent, pastel cards). Without it the light logo is darkened |
| `shop.tagline` | text ≤ 28 chars | under the logo, upper-cased |
| `products[]` | 1–6 | one card each: one bar (2 s) in night-block / pastel-band / pop-sticker, two bars (4 s) in soft-luxe / editorial-mono |
| `products[].name` | text ≤ 40 | big, upper-cased, shrinks to 820 px. `nameLines` (max 2 short lines) to control the break |
| `products[].kicker` | text | small line above the name: category / brand / model |
| `products[].ghost` | text ≤ 14 | the giant word drifting behind (default: the name) |
| `products[].price` | text | shown exactly as written (`795.000đ`); empty hides the chip |
| `products[].spec` | `{value, suffix?, unit}` | optional big number top-right (`{ "value": "236", "suffix": "g", "unit": "mỗi chiếc" }`) |
| `products[].image` | path | the hero picture. A transparent cut-out PNG stands free (`imageKind: "cutout"`); a photo sits in a slanted frame (`"photo"`) |
| `products[].photos[]` | paths | more pictures for the slam and the grid (a path or `{src, kind}`) |
| `products[].images[]` | extractor shape | `{file, kind: packshot\|lifestyle, cutout, suspect}`: accepted as is; build picks the cut-out, else the photo. `skip: true` drops a picture (infographics, size charts and care labels on a white background pass the packshot test, so look at the contact sheet) |
| `slam.words[]` | 2–8 words | one per beat (half beat from 5 words); empty = no slam scene. Read together they are one line: "Bứt / mỗi / bước / chạy" |
| `grid.title` / `grid.highlight` | text | the caption over the photo wall and the part coloured with the accent |
| `outro.line` / `outro.highlight` | text | one line + the part in the accent / highlight colour |
| `outro.chips[]` | ≤ 6 short texts | cities, showrooms, platforms the shop owns |
| `outro.contact` | `{value}` | the website or address shown big (**required**; never invent a phone number) |
| `outro.hotline` | text | optional hotline; the demos use the placeholder `09xx xxx xxx` until the shop gives a real number. `hotlineLabel` renames the small "Hotline" label |

## Timing (computed, never typed)
`open` = the track's drop (≈ 2 s) → one `card` per product → `slam` (1.5–3 s) → `finale`: the drifting photo wall (3 s + up to
1 bar of slack so the call to action lands on a bar line / the music hit) and then the call to action (4 s). night-block and pop-sticker with 3 products
≈ 18 s, soft-luxe and editorial-mono ≈ 24 s.

## Pictures
- Cut out only packshots (product on a plain background). Lifestyle photos stay photos: matting a bedroom scene
  shreds the bed (measured on a duvet photo). The extractor marks each image `packshot` or `lifestyle`.
- Cut-outs whose opaque share is under 8 % or over 92 % are `suspect`: use the original.
- Pastel-band wants at least 2 lifestyle photos for the slam; night-block wants cut-outs.
