# Storyboard reference (option compare, 9:16)

`data/storyboard.json` = `{ "topic": "...", "options": [...], "scenes": [...] }`. Scene ids equal the ids in `script.json`, in script order.
`options` = 3 or 4 entries `{ "name": "CRON", "icon": "clock" }` in the order they are introduced; **the LAST one is the "only when..." option**.
Option n owns colour `--opt-n` (mint, blue, magenta, tangerine) everywhere; scenes refer to an option by `opt` (1-based).
Text is shown in capitals by the theme; `*word*` is not used. Anchors (`"at"`): a word the scene speaks (`"prompt"`), its n-th
occurrence (`"vòng#2"`), seconds after the cut (`1.2`) or `{ "word": "x", "plus": 0.3 }`. Items without one spread out evenly.
Anchors always sit under the key `at` so `build-timeline` can check that every word is spoken.

Zones (1080x1920): HUD y 372-415 (brand `hudLabel`, REC timecode, progress), stage y 440-1400, captions y 1440-1620, text x 80-900.

## Options
| field | limit |
|---|---|
| `name` | <= 12 chars, shown in caps (short names read best: one word) |
| `icon` | a Lucide name from the bundled set: message-square search database brain bot cpu terminal code file-text book-open folder layers boxes package workflow git-branch plug link webhook clock calendar repeat refresh-cw list-checks server cloud zap send mail bell settings wrench sliders-horizontal shield users user globe smartphone laptop credit-card wallet store shopping-cart truck chart-column target lightbulb star scale timer |

## Scene types
| type | fields | limits |
|---|---|---|
| `stack` | `count { unit }` ("THINGS" / "THỨ"), `items [{ opt, at }]`, `alert { text, at }` | one item per option, `at` = the word naming it; alert <= 18 chars on the "confusable" word; the labels shuffle colours 3 times then settle |
| `option` | `opt`, `at` (name word), `chips [{ text, at }]` | <= 3 chips of <= 19 chars (wider wraps with an orphan word); the first is filled; name + icon from `options`; consecutive option scenes morph the columns in place |
| `pick` | `title { text, at }`, `rows [{ opt, text, at }]` | answer <= 28 chars (when to pick it); the last option's row is `"?"` (or omit it) |
| `focus` | `opt` (the last), `title { text, at }`, `bullets [{ text, at }]`, `kicker { text, at }` | 2-3 bullets <= 30 chars; kicker <= 26 chars, the condition ("ONLY WHEN..."); earlier rows come from the `pick` scene |
| `rule` | `source` (optional label), `lines [{ text, at }]` | 2-3 lines <= 34 chars, the last in the LAST option's colour; hold >= 2 s; `source` only for a real named source |
| `teaser` | `label`, `lines [{ text, at, tone }]` or `src`, `note` | <= 6 terminal lines <= 36 chars, tone `ink` (default) / `ok` / `mute`; `src` = `assets/images/<file>` (a real screenshot); say "illustration" in `note` when drawn |
| `outro` | `line` | one episode line <= 40 chars; wordmark = brand `name`, url = brand `url` (empty = hidden) |

## Look
This Basic edition has one look, `crt-signal-hud` (dark CRT monitor, REC HUD, glitch cuts). Its cue example uses `sfx-glitch` on cuts.

## Glitch and colour rules (in the engine)
- A flash frame + RGB split + slice offsets mark every scene change; new elements land with a split that settles. Nothing glitches on a held frame.
- The caption highlight and the background tint follow the option on screen (accent on stack, pick, teaser, outro; the last option on rule).
- Limits not in `theme.json` (kicker <= 26, teaser lines <= 36, outro line <= 40 chars) are advisory: nothing checks them, keep to them by hand.
- Columns: 3 options -> wide column 600 px, 4 -> 490 px (slivers 96 px with the name rotated).

## Example (bundled Vietnamese sample, 4 options)
```json
{ "id": "s05-agent", "type": "option", "opt": 4, "at": "agent",
  "chips": [ { "text": "TỰ GỌI CÔNG CỤ", "at": "gọi" }, { "text": "NHIỀU BƯỚC", "at": "nhiều" } ] }
```
