# Storyboard reference (farm market 9:16)

`data/storyboard.json` = `{ "scenes": [ { "id": "<same id as script.json>", "type": "...", ... } ] }`, in script order.
Text fields accept `*word*` for the accent (hook: highlighted words). Anchors (`"at"`): a word the scene speaks
(`"chanh"`), its n-th occurrence (`"một#2"`), seconds after the cut (`1.2`) or `{ "word": "x", "plus": 0.2 }`; items
without one spread evenly. Media paths are the ingest outputs in `assets/media/` (see `data/media.json`).
All three styles read the same fields; only the look changes.

`build-timeline` rejects duplicate IDs, unknown scene/transition types, invalid anchor values, empty photo arrays,
missing local assets, and illustrations without a disclosure caption. Each media path stays inside the project.
Word onset plus `plus` must remain inside its scene; explicit `nth` must be a positive integer.
Unspoken word anchors without offsets warn and retain the field's runtime fallback. A nonzero `plus` requires
that word occurrence to be spoken; otherwise validation stops before mixing.
The second photo stays hidden until its anchor, then cross-fades over 0.5 seconds; backward seeks restore it.

## Fixed story (keep the order, drop what the product lacks)
hook → label → 1–3 `photo`/`illus` scenes (one per ingredient or strength, numbered with `no`) → `howto` → `tips` → `offer`.

## Scene types
| type | fields | notes |
|---|---|---|
| `hook` | `lines: [{ text, at }]` (1–2, ≤ 26 chars each), `sub: { text, at }`, `bg` | plays over the hero clip; `bg` (a `-full.jpg`) is used only when the project has no clip |
| `label` | `top`, `title` (≤ 14 chars), `bottom`, `stamp` (≤ 18 chars), `bg`, `at: { label, stamp }` | cuts in over the running clip; `bg` = `assets/media/clip-last.jpg` holds the last frame when the clip ends |
| `photo` | `no`, `photos: [{ src, pan: in\|left\|right\|up, at }]` (1–2; the 2nd cross-fades on its word), `tag: { text, at }` (≤ 14 chars), `notes: [{ text, at }]` (2–3, ≤ 28 chars) | the seller's photos; `-full.jpg` files |
| `illus` | `no`, `src` (transparent PNG), `caption` ("ảnh minh hoạ"), `tag`, `notes` | only for what has no photo |
| `howto` | `title`, `src` (illustration or a `-card.jpg`), `caption`, `steps: [{ n, text, at }]` (3; `n` ≤ 3 chars, `text` ≤ 12) | three chips in a row |
| `tips` | `title`, `photo` (a product still), `card: { kind: "checklist", items: [{ text, at }] }` (2–3, ≤ 22 chars) | storage / care |
| `offer` | `bg`, `price` (number, shown with vi-VN dots; or text), `unit` ("K", "đ"), `per` ("hũ 1 lít"), `stamp`, `cta`, `at: { price, cta }` | last scene (`"outro": true` in the script) |
| `feature` | the ink-paper card scene (`title`, `card`) | rarely needed |

`no` counters read "n/N" where N = scenes that have `no`. Transitions are automatic (the label cuts in, the rest use
paper moves); set `"transition": "none|sweep|lift|turn|fade"` on a scene only to override.

## Per-style wording hints
- kraft: stamps in capitals ("NHÀ VƯỜN LÀM TAY", "GIÁ VƯỜN"); handwritten, short, homely.
- gift: calm and elegant; stamp short ("LÀM TAY"); offer stamp is a ribbon ("ĐẶC SẢN NHÀ VƯỜN"); notes are 1–3 words.
- fresh: convenience and cleanliness ("Thái lát sẵn", "Mở nắp là dùng"); stickers in sentence case ("Giá vườn").
