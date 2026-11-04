# Linen editorial — choreography

Scene types (theme.json `sceneTypes`): `hook`, `why`, `reveal`, `journey`, `feature`, `recap`, `outro` — this look's
own narrative shape (magazine story, not generic stat/list/quote types). Widget kinds inside `feature`
(`widgetKinds`): bundle, crossSell, rewards, countdown, stock, coupons, promo, size, search, stores, blog,
highlight. Cite: `kits/motion-kit/themes/egany-themes-16x9/template/scenes/linen-{main,scenes-story,scene-feature}.js`.

## Scene enter/exit (shared, `linen-main.js`)
Two transitions only: `soft` (y 28->0, power3.out 0.7s) for ordinary cuts, and `sheet` for chapter changes — a
paper page slides in from the right (xPercent 102->0, power3.inOut 0.6s) holding the chapter number + name, its
children stagger in (y 16->0, 0.06 stagger), then it slides back out left (xPercent 0->-102, 0.65s) 0.15s after
the cut, revealing the new scene already in place underneath. First scene is a hard cut (`none`). Only `outro`
gets a dedicated exit: fade + rise up (y 0->-20, power2.in 0.4s) starting 0.4s before its end.

## stat → `recap` scene (closest analogue: table-of-contents count)
A large serif number counts up (`kit.odo`, 1.2s) to the feature count, followed by a headline + lede rising in
(0.7s each); below, each recap row (numeral + label + dotted leader + chapter tag) slides in from the right
(x 30->0, 0.5s), staggered 0.09s apart.

## list → `why` / `journey` scenes
- `why`: up to 3 reasons in columns, each a roman numeral (I/II/III) + serif line; a hairline draws in under each
  (power2.inOut, 0.6s) just before the column rises in (y 30->0, 0.7s).
- `journey`: up to 4 numbered touchpoints; a base rule (20% opacity) plus a champagne fill rule that grows
  (`scaleX`) to `(i+1)/total` as each touchpoint is named; columns pre-fade to 35% opacity early, then snap to
  full opacity (0.3s) exactly on their spoken-word anchor.

## quote/statement → `reveal` scene (the theme's signature moment)
The demo screenshot fills the left half (Ken-Burns photo reveal, zoom 1.1); on the right, a magazine masthead
title types on character-by-character (y 80->0, power3.out 0.9s, 0.07 stagger) followed by an italic serif
sub-line in champagne-deep (rise, 0.7s) and a platform-logo credit line. Framed by folio labels and a hairline
above/below. This is the closest thing to a "statement" beat: the theme's one big reveal per video.

## diagram → `feature` scene (widget kinds)
Copy block on the left, the official screenshot on the right, one interactive widget (bundle/cross-sell/rewards/
countdown/stock/coupons/promo/size/search/stores/blog/highlight, `linen-widgets-*.js`) drawn live on top of the
screenshot — the theme's way of showing "how it works" instead of an abstract diagram. A ghost chapter numeral
(7% opacity, 600px italic serif) floats behind these scenes as a running chapter marker.

## cta → `outro` scene
Logo fades in (0.8s); title types on character-by-character (y 50->0, power3.out 0.9s, 0.05 stagger); an italic
serif line + platform-logo pops in after (`back.out(1.6)`, 0.6s); underlined CTA links slide/rise in staggered
(0.12s); a strip of product photos Ken-Burns in along the bottom.

## `hook` (opening, not one of the 5 base types)
Two-line serif question beside a photo spread; a cursor prop animates across the frame and, at the "leave"
anchor, the photos desaturate + dim (grayscale 0.8, opacity 0.3) to dramatize a visitor leaving the old site —
this is the video's cold open, always first.
