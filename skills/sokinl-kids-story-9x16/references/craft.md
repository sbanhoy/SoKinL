# Craft: motion vocabulary shared by every style

A style's `choreography.md` overrides these defaults for its own look. Everything here is seek-safe GSAP on the
kit's single paused timeline.

## Director notes → parameters
| Note | Parameter change |
|---|---|
| "slower ×N" / "faster ×N" | duration × N / ÷ N (keep the start time on its anchor) |
| "push in" | wrapper scale 1.00 → 1.06–1.12 over the whole shot, `power2.out` (or `none` for a drift) |
| "pull out" | scale 1.10 → 1.00, `power2.inOut` |
| "whip" | 0.25–0.35 s, x ±100% of the frame, `power4.in` out / `expo.out` in, the cut hidden inside the blur |
| "slam" | from scale 1.6–2.2 + opacity 0 to 1 in 0.12–0.18 s, `expo.out`, 2–4 frame overshoot, SFX hit on the same frame |
| "on beat" / "on the word" | snap the start to the beat grid / the word's aligned start (never eyeball) |
| "hold" | no motion for ≥ 0.8 s so the viewer can read (text ≥ 0.25 s per word on screen) |
| "breathe" | insert a 1.5–2.5 s calmer shot, often a tone reversal (dark ↔ light) |
| "stagger" | 0.04–0.08 s between siblings, reading order |

## Easing vocabulary
- **snap** (default entrance): `expo.out`, `power4.out`
- **exit**: `power4.in`, `expo.in` (fastest just before the cut)
- **mechanical slide** (panels, splits, wipes): `expo.inOut`
- **pop** (chips, UI, icons; keep it rare): `back.out(1.7)`
- **drift** (slow push, scroll): `none`
- **step** (typing, flicker, pixel looks): `steps(n)` or instant `set`

## Pacing curve (share of runtime)
| Stage | % | Typical shot |
|---|---|---|
| open | 0–20 | 1.5–3 s, hook lands in the first 3 s |
| build | 20–45 | 1–2 s, key words, first transforms |
| accelerate | 45–65 | 0.4–1 s, cuts on beats |
| breather | 65–80 | 1.5–2.5 s, tone shift |
| climax → lockup | 80–100 | fast hits, then a ≥ 1.5 s hold on the CTA |

## Typography
- The main word fills 85–95% of the frame width (fit to width, never a fixed px size for hero words).
- One family per role; contrast by extremes (hero words huge, labels 12–16 px mono equivalents).
- Vietnamese text only in fonts with full diacritics; `latinOnly` families only for Latin words.
- Keep a motif alive across cuts (a signature, a chip, a dot, a colour) so the style changes but the video stays one.

## Text layout QA (every frame, every preview, every new skill)
Any text a viewer reads must pass these before a preview is sent or a render is called done:
1. **No orphans / widows**: a block never ends on a one-word line (and a column or card never starts with a lone line).
   Glue short Vietnamese pairs with NBSP, `text-wrap: balance` on titles, `pretty` on body; fix by rewording or by the
   fit size, never by hand-placed `<br>` that only works for one string.
2. **No overflow**: after `document.fonts.ready`, every box fits its container (`scrollWidth <= clientWidth`, same for
   height); hero words are fitted to width, not set at a fixed px size; long data (names, prices) gets a shrink rule.
3. **Nothing covers the text**: not the face, mouth or chin, not a widget, caption, mascot, watermark or another line, and
   not the platform UI (text-safe 1080x1920: TikTok x 60–940 / y 110–1730, FB Reels x 60–920 / y 360–1640). A depth title may hide up to about a third
   of its height behind the person (designed overlap), the first line and every word stay readable; other key text is
   never covered. Placement follows the measured
   head / body box of that clip, never a fixed y.
4. **Vietnamese marks**: stacked display lines leave room for the marks (đ, ắ, ỏ, ễ); line-height under 1.1 only when the
   overlap is designed and checked on the real words. Fonts with full Vietnamese only.
5. **No typos**: spell-check every on-screen string (Vietnamese diacritics, names, numbers, units); one spelling per term.
6. **Prove it with stills**: screenshot the densest moments and the moments of entry / exit with the safe-zone overlay,
   read each one, and run the kit's automated check where it has one (`auditWrap`, layout QA). A fix found in a preview
   goes back into the kit or the shared doc, so the same mistake cannot return.

## Style mixing
- ≤ 4 styles per video (each style carries one display font, so the mix never has more than 4 display faces
  either — there is no separate cap to hit); captions and the brand signature follow the `base` style. Prefer
  styles whose body font matches the base: past 2 body families in the mix the checker warns (build still
  succeeds; every extra family is still bundled and loaded).
- Change style on a cut or a carrier (wipe, flash, colour block) that belongs to the incoming style.
- A dark → dark change needs a visible carrier; viewers miss a change of shade.
