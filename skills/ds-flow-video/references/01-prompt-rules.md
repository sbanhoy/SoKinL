# 01 — Prompt rules for Flow / Veo 3.1 / Omni Flash

Sources: Google's five-component formula (gflow `creative-director`), Google Veo
docs, and the `google-flow-scripting` skill (v1.6.0). Rules are for **one clip**,
not the whole film.

## 1. The five components (in order)

1. **Subject** — who/what is the focus. Specific physical characteristics,
   material, age, expression, wardrobe, product label. Never "a person" or
   "a product".
2. **Action** — one clear present-tense action or visual state. Strong verb.
   No multiple beats, no costume change, no scene change.
3. **Location / Context** — environment, time of day, weather, atmosphere,
   surfaces, background.
4. **Composition** — camera height, angle, framing, lens, depth of field,
   subject position, negative space.
5. **Style (lighting included)** — visual register + medium + lighting + grade.
   Lighting is part of style, not a sixth component. Reference real cameras,
   film stocks, photographers, publications or art movements.

**Write a natural narrative paragraph, not a comma-separated keyword list.**
Keep it 80–150 words for an 8s clip. More words do not equal more control.

## 2. Shot grammar by duration

| Duration | What fits | What does not |
|---|---|---|
| 4s | one action, one camera move, one product reveal | dialogue + reaction + product turn |
| 6s | action + small reaction / one reveal | two locations, two costume states |
| 8s | one complete micro-beat with a beginning/end | a mini-story with a cut |
| 10s (Omni only) | one continuous action, slow camera | multiple scenes |

**One clip = one shot.** If the idea needs a cut, write two clips.

## 3. Camera vocabulary

- **Framing**: extreme wide, wide, medium-wide, medium, medium close-up, close-up,
  extreme close-up, macro.
- **Angle**: eye level, low angle, high angle, overhead/top-down, Dutch angle,
  over-the-shoulder, POV.
- **Movement**: locked-off, slow push-in, pull-back, pan, tilt, tracking,
  dolly-in, orbit, handheld, whip pan, crane.
- **Lens**: 18/24mm wide, 35mm natural, 50mm portrait, 85mm compression,
  100mm macro. State shallow/deep depth of field.
- **Speed**: real-time, slow motion (60/120fps look), speed ramp, timelapse.

Prefer **one movement** per clip. "Camera slowly pushes in" beats "orbits, zooms,
pans and racks focus".

## 4. Lighting & style

- **Natural**: golden hour, overcast soft light, window light, dappled shade.
- **Studio**: large softbox, beauty dish, hard key, rim light, practicals,
  infinity cove, controlled highlights.
- **Mood**: warm amber, cool blue, high-key, low-key, chiaroscuro, volumetric
  haze, film grain.
- **Product**: clean highlights, no blown specular, controlled reflections,
  immaculate surfaces, shallow DOF, macro detail.
- **Grade**: warm amber and teal, desaturated earthy, pastel, high-contrast
  editorial, Kodak Portra 400, Vision3 500T.

Use **one style suffix** across all clips for continuity.

## 5. Product ads

### Structure
- **6s**: one hero image + one message.
- **15s**: hook 0–2s, product/use 2–9s, payoff 9–15s.
- **20s**: hook 0–3s, product/use 3–12s, proof/payoff 12–17s, CTA 17–20s.
- **30s**: problem 0–6s, product 6–14s, benefit 14–22s, payoff/CTA 22–30s.

### Product rules
- Real product = **reference asset**, not prose. Use `--ref` / `i2v` with a
  packshot. Say: "The product must match the reference exactly: same shape,
  proportions, colour, label, typography. Do not invent variants."
- **Do not generate the label text.** Generate a clean plate; add exact label,
  logo and CTA in post. If unavoidable, specify exact words, surface, placement;
  expect artifacts.
- Show the product **being used**, not just floating. Hands must be clean and
  plausible; no extra fingers.
- **Packshot** is better built in Remotion/Photoshop from the real image than
  generated.
- No comparative claims, no named competitor, no fake testimonial.

### Product prompt template
```
A [SHOT TYPE] of [PRODUCT] on [SURFACE], [ONE ACTION: poured / opened / placed /
rotated]. [LOCATION/CONTEXT]. [COMPOSITION: lens, angle, framing, depth of field].
[STYLE: lighting, grade, mood, camera reference]. The product matches the
reference exactly: same shape, colour, label and proportions; no invented text or
variants. AUDIO: [SFX / ambient / silence]. NEGATIVE: no text, no watermark, no
extra fingers, no morphing, no label distortion, no jump cuts.
```

## 6. Audio

Veo 3.1 can generate audio. Direct it, or explicitly disable/replace it.

- **Dialogue**: quote exactly, one short line per 8s. Name tone: warm, confident,
  conversational, playful. Keep it under ~10 words.
- **SFX**: name the product sound (pour, click, seal, spoon, sizzle, crunch).
- **Ambient**: clean room tone, street, café, kitchen; low level.
- **Music**: avoid generated music if replacing in post; say "AUDIO: no music,
  clean SFX and room tone only".
- **Silence**: `AUDIO: Intentional silence.`

If the final will use a Vietnamese VO, generate the clip **without dialogue**
(or with a guide track), then add VieNeu-TTS/real VO in post. Lip-sync is not
needed for voiceover.

## 7. Continuity

- Reuse one **style suffix** and one **product reference** across clips.
- Use `i2v` with **last frame → next first frame** for seamless handoffs.
- Use `extend` only when the model/surface supports it (Flow extends eligible
  Veo via Lite).
- Keep screen direction, wardrobe, props and location consistent. State them in
  every prompt; do not rely on memory.
- Name recurring subjects with `@Handle` only if the reference/entity is
  attached; otherwise describe them.

## 8. Negative / constraints

Always include:
```
NEGATIVE: no on-screen text, no captions, no watermark, no logo distortion,
no extra fingers, no deformed hands, no morphing, no flicker, no jump cuts,
no duplicate product, no invented label, no floating objects, no gap between touching objects, no cartoon look (unless requested).
```
Use ALL CAPS for hard constraints. Do not use "4k, 8k, masterpiece, highly
detailed, photorealistic" as quality boosters; set resolution/model instead.

## 9. Storyboard prompts

Generate stills before video:
```
A 2x2 storyboard contact sheet, four equal panels, 9:16. Panel 1: ... Panel 2:
... Panel 3: ... Panel 4: ... Consistent product, wardrobe, location, lighting.
No text, no labels, no captions, no watermark. Clean panel borders.
```
Approve product shape, hands, geography, eyelines and text-free frames before
spending video credits.

## 10. Prompt QA checklist

- [ ] One subject, one action, one location, one camera move.
- [ ] 80–150 words; no keyword soup.
- [ ] Product reference attached and exact-match sentence present.
- [ ] No generated text/logo; clean plate.
- [ ] Audio directed or explicitly replaced.
- [ ] Negative block present.
- [ ] Style suffix matches other clips.
- [ ] Duration/model/aspect correct for the platform.
- [ ] No named competitor, real person likeness, or fake claim.
