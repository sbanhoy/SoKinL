# Storyboard reference (tech-brief)

`data/storyboard.json`: `{ "topic", "accent"?, "keywords": [...], "captions"?, "wordmarkMulti"?, "mascot"?, "scenes": [...] }`. One scene per scene of `script.json` (same `id`), in the same order.

## Common
- **Anchors** (`at`): `"word"`, `"word#2"` (second time it is said), seconds after the scene starts (number), or `{ "word": "x", "nth": 2, "plus": 0.2 }`. The word must be one the scene says
  (tokens of the line `text`; a number written `Gấp 90%` is the token `90`). A scene-level `at` is a map (`"at": { "title": "email", "sub": "2" }`); its keys must not be `word`, `nth`, `plus`, `beat`.
  Default when missing: items spread evenly over the first 70 % of the scene.
- **Tones** (`tone`): `mint`, `blue`, `amber`, `red`, `orange`, `accent` (the video's `accent`, default orange), `mute`, `ink`.
- **Text**: `"x"` or `{ "vi": "x", "en": "y" }`. `*word*` makes an amber word (titles, questions, quote text, compare cells, flow notes).
- **keywords** (whole video) and a scene's own `"keywords"` (only while it is on screen): caption words / phrases shown in amber.
- **header**: any scene may have `"header": { "text", "sub"?, "tone"?, "at"? }`; the title sits at y 318 outside the board and the board starts lower. Scenes after it with `"keepHeader": true`
  keep it on screen; it leaves with the first scene that does not carry it.
- **Foot zone** (every type except where the type has its own, see bars / segments / shot / quote): `"chips": [ { "text", "tone"?, "at", "mono"? } ]` (row of pills), `"note": "text"` (annotation line, enters on `at.note`),
  `"source": "Nguồn: …"` (small grey line, `at.source`; give a number of seconds such as `0.4` to show it from the start). The zone sits at y 1090-1280 under the board (the board shrinks by 110 px). Use it so a frame
  always carries a second and third layer: header + diagram + chips / note / source. Chips and the note use the same anchors as items.
- **transition** (optional): `rise` (default: board rises 14 px), `fade`, `none`. The old board always fades with scale .98.
- `dim`: on an item, an anchor (or list) at which it drops to 28 % opacity.
- Images (`src`, `logo`) are paths inside the project, e.g. `assets/shots/pricing.png`; `src` is checked to exist when you run `build-timeline`.

- **Video-level options** (top of the storyboard): `"captions": false` = no caption line at all (the reference whiteboard videos have none; default true). `"wordmarkMulti": true` = the wordmark is one colour per letter
  (grid-whiteboard: `--l1..--l5`). `"mascot": { "img": "assets/....png", "side": "left"|"right", "at": seconds, "w": px }` = a transparent PNG you supply pops in once at `at` s and stays in a bottom corner just above
  the caption line (y 1040-1290); the skill ships no mascot (the example chick is original art for tests).
- **Styles**: `night-teal` (default) and `grid-whiteboard` are chosen at `new-project --style=...`; every scene type works in both. Tokens live in `styles/<style>.css`.

## title
`{ "type": "title", "logo"?, "logoName"?, "title": "Vì sao *model nhỏ* nhanh hơn?", "sub"?, "at": { "logo", "title", "sub" } }`. Logo = the user's own file (white-bordered card), `logoName` is the mint word beside it.

## tree
```json
{ "type": "tree", "root": { "text": "Jev", "tone": "mint", "at": "jev" },
  "children": [ { "icon": "≡", "title": "Choice", "sub": "phòng ban nào?", "tone": "mint",
                  "extra": { "type": "abc", "letters": ["A","B","C"], "on": "B" }, "at": "choice" },
                { "icon": "★", "title": "Score", "sub": "mức mấy?", "tone": "amber", "extra": { "type": "dots", "total": 5, "on": 4 }, "at": "score" } ],
  "focus": [ { "child": 0, "at": "choice" }, { "child": -1, "at": "xong" } ] }
```
1–4 children; the arrow from the root is drawn just before each child appears. Child text: title 42 px, sub 34 px (28 px with 4 children). A second level: `children[].children = [ { "text", "sub"?, "tone"?, "at" } ]` (1–3 leaves per child, at most 6 in all) draws a leaf row under the cards with arrows from their parent (B-tree: root + 3 children + leaves); cards without `sub` / `extra` become low cards. `extra`: `dots {total, on}`, `abc {letters, on}`, `bar {value 0..1, label}`. `focus` lights one child (outline amber, the others dim); `child: -1` clears.

## stack
```json
{ "type": "stack", "top": { "text": "Cloudflare", "logo": "assets/logos/cf.png", "tag": "gói Free", "tone": "orange", "tagTone": "mint", "at": "free" },
  "rows": [ { "label": "Web tĩnh", "value": "không giới hạn", "tone": "mute", "valueTone": "mint", "at": "web" }, { "label": "D1", "value": "5 GB", "at": "d1" } ],
  "highlight": [ { "row": 1, "at": "d1" }, { "row": -1, "at": "hết" } ] }
```
Rows hang on a left bracket. `highlight` (list) puts an amber outline on one row and dims the others to 40 %.

## compare
```json
{ "type": "compare", "a": { "name": "Cloudflare", "tone": "orange", "sub": "Việc nhẹ · 2,2 ms", "at": "cloudflare" }, "b": { "name": "Server riêng", "tone": "mute", "at": "server" },
  "rows": [ { "a": "Chạy *1 lần*", "b": "Viết từng chữ", "at": "chạy", "atB": "viết" } ],
  "side": [ { "side": "a", "at": "cloudflare" }, { "side": "b", "at": "server" }, { "side": "both", "at": "cả" } ],
  "winner": { "side": "a", "text": "nhanh hơn", "at": "nhanh" } }
```
Two columns of 420 px. `side` dims the column not being talked about (30 %). Row `atB` defaults to `at`.

## bars
```json
{ "type": "bars", "chips": [ { "text": "⚡ ×5 nhanh", "tone": "amber", "at": "năm" } ],
  "bars": [ { "label": "Jev", "value": 0.34, "dec": 2, "unit": "$", "tone": "mint", "at": "jev" }, { "label": "Claude Sonnet", "value": 28.17, "dec": 2, "unit": "$", "tone": "blue", "at": "sonnet" } ],
  "note": "LangChain · 5 bài × 100 lần chấm", "at": { "note": "lần" } }
```
1–4 bars; `"ghost": true` shows every bar row (label + empty track, 30 %) from the scene start and lights each on its own `at` (no scene sits on one chip while the numbers are announced); `"numbers": false` hides the numbers of illustrative bars (lengths only); `note` / `chips` are the bars' own (chips on top, note below). A bar may have `"parts": [ { "value", "tone" } ]` instead of `value` = a stacked bar (segments in tone colours; the number is the sum). Width ∝ `value` (longest = full width); the number counts up in the video language's format (`1.234,5` / `1,234.5`), `prefix` / `unit` are added around it.

## segments
```json
{ "type": "segments", "title": "Mã UUID",
  "parts": [ { "text": "019f2b18", "label": "thời gian", "tone": "red", "at": "thời" }, { "text": "f2a4", "label": "phiên bản", "tone": "blue", "at": "phiên" }, { "text": "78be", "tone": "mint", "at": "ngẫu" } ],
  "note": "Mã minh hoạ", "focus": [ { "part": 0, "at": "thời" } ], "at": { "title": "mã", "note": "nhiên" } }
```
An identifier (UUID, token, version, date, IP, hash) cut into 1-8 monospace parts joined by dashes, each part appearing on its word in its own tone; `label` (optional) hangs under the part on a line,
dropping to a second row for every other part when it is wider than the part. Font size is computed from the total character count (up to 60 px, so long ids get small: keep to about 32 characters, or put `"break": true` on a part to start a second row: each row is sized on its own so a 36-character UUID stays about 40 px); `width` (default 880) can narrow it.

## flow
```json
{ "type": "flow", "steps": [ { "label": "Lịch", "at": "lịch", "focus": "lịch" }, { "label": "Crawl bài", "note": "mỗi giờ", "at": "crawl" }, { "label": "AI tóm tắt", "tone": "orange", "at": "tóm" } ] }
```
2–6 steps joined by short lines. The step being spoken (`focus`, default = its `at`) has the accent outline, the others dim to 35 %. `note` is the grey text to the right.

## stat
`{ "type": "stat", "label": "Sebastian Raschka", "value": 25000, "dec": 0, "suffix": "", "countFor": 1.2, "verdict": { "text": "đúng *96,47%*", "tone": "mint" }, "at": { "label", "value", "verdict" } }`.
Or a verdict word: `"word": { "text": "Không", "tone": "red" }` with `at.big`. `"sub": "…"` adds a context line under the verdict (`at.sub`); add `source` / `chips` / `note` from the foot zone. Scene-level `at` keys: `label`, `big`, `value`, `verdict`, `sub`.

## shot
`{ "type": "shot", "src": "assets/shots/post.png", "ratio": 0.62, "w": 840, "push": true, "marks": [ { "rect": [x, y, w, h], "at": "word" } ], "caption": "…", "at": { "card": "word", "caption": "word" } }`.
`ratio` = image height / width (set it from the real file), `rect` in % of the image. A screenshot you captured yourself (`scripts/capture-shot.mjs` for public pages); blur private data. `caption` is the credit line under the card ("Nguồn: site, date"); `chips` come from the foot zone.

## quote
`{ "type": "quote", "author": { "name": "Tên", "handle": "@x", "initials"? }, "text": "… *cụm được tô* …", "marks": ["word1", "word2"], "source": "trích từ …", "at": { "card": 0, "source": "word" } }`.
One mark per `*phrase*`, in order. Initials avatar only (no photo). Quote only what the source says.

## code
`{ "type": "code", "title": "terminal", "lines": [ { "text": "model.score(email)", "tone": "mint", "at": "chạy", "cps": 38 } ], "chip": { "text": "lượt chạy model: 18", "tone": "blue", "at": "mười" }, "at": { "box": 0 } }`.

## meme
`{ "type": "meme", "src": "assets/meme/pose.png", "w": 520, "top": "Đừng dùng *dao mổ trâu*", "chip": "việc nhỏ, model nhỏ", "at": { "top", "sticker", "chip" } }`. Transparent PNG you made or generated yourself (no copyrighted memes).

## outro
`{ "type": "outro", "question": "Việc nào chỉ cần *một con số*?", "cta": "Bình luận cho mình biết", "credit": "Phong cách: 200Lab", "sources": ["…"], "at": { "question", "cta", "foot" } }`. Last scene, `"outro": true` in script.json.

## Cover (thumbnail)
`node scripts/make-cover.mjs [--style=...] [--data=data/cover.json] [--out=renders/cover.png] [--size=1080x1920|1080x1350] [--square]` renders a static page with the project's fonts and style (headless Chromium, stopped at the end).
```json
{ "title": ["Cloudflare"], "line2": { "text": "Lỗ hổng kinh tế ?", "tone": "amber" }, "bubble": "40$ vs 0$", "tape": "Số liệu minh hoạ", "wordmark": true, "wordmarkMulti": false,
  "visual": { "kind": "image|tree|bars|code|slider|pill" } }
```
`title` 1-2 lines (max 30 chars each, ~120 px, auto-fit), `line2` ~80 px in a tone, `bubble` = yellow speech bubble (max 28 chars, tilted -2 deg) under it, `tape` = hazard-stripe banner at the bottom.
Visuals (middle-lower 55 %): `image` `{ src, outline: "cutout"|"border", w?, h? }` (white outline + shadow; `src` must exist), `tree` `{ root, children: [{ title, sub?, tone? }] (2-3) }`,
`bars` `{ bars: [{ label, value, text?, unit?, tone? }] (1-3) }`, `code` `{ title?, lines: ["..." | { text, tone }] (1-5) }`, `slider` `{ from, to, value 0..1, tone? }`, `pill` `{ text, tone? }`. Invalid data stops with a list of what is wrong.

## Layout numbers
1080x1920. Wordmark 44 px at x 60, y 108 (grid-whiteboard: right-aligned, 60 px from the right edge, y 70). Board x 60-1020, y 300-1180, content centred (with header y 410-1180, header at y 318); cards and diagrams span 80-90 % of the width, body text 32-42 px, titles 54-86 px. Caption: one line centred at x 500, y ≈ 1335, 34-54 px by length. Nothing below y 1450.
