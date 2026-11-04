# Sage ink press: choreography

One light tone for every format. The look stands out by ink contrast, never by brightness: navy ink text and outlines on aged cream
paper, a hard sage offset shadow under cards, one turmeric highlighter per scene, at most one vermilion stamp per scene.
Engines: motion ink-paper family (`agent-diagram-9x16`, `ink-paper-9x16`, `ink-paper-16x9`, `profile-intro-16x9` light path) and
the explainer theme `explainer-cuong-hoa`. Easing numbers are from the profile (`profile.json` `easing`).

## Scene enter / exit
Enter: rise y 24 to 0, `power3.out` 0.6 s, words of a headline staggered 0.04 s. Ink outlines of a card draw on (`stroke-dashoffset`,
0.5 s, `power2.out`). Page change: the new sheet slides in 0.6 s (`power3.inOut`) led by a 6 px sage brush stroke; the outgoing sheet is covered,
not animated out. Topic change inside a video: a stamp thump on the folio number (scale 1.15 to 1, 0.25 s). First scene is a hard cut.

## stat
Number card rises, digits count up with `power2.out` (1.2 s, finished at least 0.8 s before the cut); the number carries the misregistration
shadow; the label fades in 0.3 s later. A wrong or "before" number is struck through with a vermilion rule (the one vermilion element of the scene).

## list (checklist, steps, compare)
Rows rise one by one on the spoken words (0.35 s). `checklist` ticks draw in sage. `compare`: the "before" column is dashed, the "after" column solid
with a sage tint, the arrow between them is a drawn SVG arrow (project `brand.json` `textGlyphs.arrow = "svg"`), never the `→` character.
`steps`: numbered cards joined by hand-drawn strokes, drawn just before each card lands.

## quote / statement
One Lora line rises in (0.6 s); its single keyword gets the turmeric highlighter swept left to right (0.5 s) under the lower 40 % of the glyphs.
The channel card "Mà nói vậy thôi.." (a limit, a cost, one thing to do) uses this scene and ends on a short sage underline.

## diagram (agent-diagram)
Tile tones: main = sage, green = sage, blue = navy, gold = turmeric, plum = vermilion (CSS variables in `motion.css`). The main tile never leaves the board;
scenes crossfade (`dissolve` 0.35 s) so the board reads continuous. Gauges fill with hatched sage and turn vermilion past the alarm level.

## cta / outro (signed end card)
Avatar rises inside a navy ink ring with a sage offset shadow; name in Lora, then `voquoccuong.com`, then the vermilion stamp
"LÀM BẰNG AGENTVID" lands (scale 1.15 to 1, rotate to -12 degrees, 0.25 s, thump). Sonic logo plays under it. 2.5 s total.

## Rules
Small text is always navy ink. Sage is for large text (4.2:1 on the paper) and fills. Turmeric is a highlighter, never a block background.
No em-dash, en-dash or arrow characters on screen; no dark scenes; photos print slightly sepia inside an ink frame.
