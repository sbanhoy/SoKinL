# Prompt pack — Mùa trâu đi qua (boy + buffalo)

## References
- `@Boy` — `assets/boy-user.jpg` (real child; keep face, hair, smile, striped polo)
- `@Buffalo` — `assets/buffalo-user.jpg` (dark grey water buffalo, curved horns, rope halter)
- Aspect 9:16, 30s, 5 scenes × 6s
- Model: Veo 3.1 Lite (test/animatic) or Fast (final)
- Use `r2v` (reference-to-video) with both refs; on the migrated Flow host this is the supported multi-reference path.

## Credits
| Model | 5 × 6s | Notes |
|---|---:|---|
| Veo 3.1 Lite | 50 | test/animatic |
| Veo 3.1 Fast | 100 | final quality |
| 1 × 4s Lite test | 10 | validate boy+buffalo identity |

## Scene 1 — Café present (0–6s)
**Refs:** @Boy only.
**Prompt:**
A cinematic 9:16 film still in motion: a 7-year-old Vietnamese boy with short black hair and a striped polo shirt sits in a bright café, hands behind his head, smiling at someone off-screen; family members are soft bokeh behind him. He turns his head to look at a small framed photo of a water buffalo on the wall. Slow push-in toward his eyes. Warm neutral daylight, 50mm, shallow depth of field, subtle 16mm grain. AUDIO: ice in a glass, ceiling fan, distant café chatter, then a single cicada. NEGATIVE: no text, no captions, no watermark, no extra fingers, no face morphing, no flicker, no jump cuts.

## Scene 2 — Memory: field (6–12s)
**Refs:** @Boy + @Buffalo.
**Prompt:**
Match cut from the boy’s eyes to a ripe rice field in 1993. The same boy, barefoot, stands beside the large dark water buffalo, one hand on its back; the buffalo turns its head toward him. Late afternoon amber sunlight, dust and rice husks in the air, bamboo fence and palm trees at the field edge. Wide to medium shot, slow track right, 35mm, backlit, shallow depth of field, 16mm grain. The boy keeps the exact face, hair and smile of @Boy; the buffalo matches @Buffalo exactly. AUDIO: wind through rice, buffalo hooves, cicadas. NEGATIVE: no text, no watermark, no extra people, no face morphing, no animal distortion, no flicker, no jump cuts.

## Scene 3 — On the buffalo (12–18s)
**Refs:** @Boy + @Buffalo.
**Prompt:**
The boy sits on the buffalo’s back, bare feet dangling, laughing as the buffalo walks slowly through the rice field. A mother’s figure stands behind a bamboo fence in the distance, one hand raised, calling him home. Medium-wide from behind, tracking with the buffalo, then a close-up of the boy’s bare foot and smile. Golden hour, warm haze, 35mm, shallow depth of field, 16mm grain. AUDIO: a woman’s voice calling “Về ăn cơm!”, the boy’s laugh, hooves, cicadas. NEGATIVE: no text, no watermark, no close-up of the mother’s face, no extra fingers, no morphing, no flicker, no jump cuts.

## Scene 4 — The buffalo is led away (18–24s)
**Refs:** @Boy + @Buffalo.
**Prompt:**
Early morning, cooler light. A man’s hand leads the buffalo away by its rope halter; the boy stands behind a bamboo gate, one hand gripping the post, watching. The buffalo turns its head back once. Static wide shot, then close-up of the boy’s hand on the post; 85mm, shallow depth of field, muted cool grade, 16mm grain. The boy does not cry. AUDIO: rope pulling, hooves fading, a dog barking far away, then silence. NEGATIVE: no text, no watermark, no close-up of the man’s face, no extra fingers, no face morphing, no animal distortion, no flicker, no jump cuts.

## Scene 5 — Back to the café (24–30s)
**Refs:** @Boy only.
**Prompt:**
The boy blinks and is back in the café, same seat, same striped shirt. He looks at the framed buffalo photo on the wall and smiles gently. Outside the window, a white cloud drifts past, briefly shaped like a buffalo. Medium close-up from behind, slow pull-back, 50mm, warm late-afternoon light, shallow depth of field, 16mm grain. AUDIO: café sounds return, one last cicada, then quiet. NEGATIVE: no text, no watermark, no captions, no face morphing, no extra fingers, no flicker, no jump cuts.

## Commands (test one first)
```bash
# 4s Lite identity test (10 credits)
gflow video r2v "$(cat prompts/02-field.txt)" \
  --ref assets/boy-user.jpg --ref assets/buffalo-user.jpg \
  --model veo-lite --duration 4 --aspect 9:16 \
  --project 631f27e5-e7db-45d6-9970-588e719b5794 \
  --out-dir out/film-clips --json

# Full scene (after approval)
gflow video r2v "$(cat prompts/02-field.txt)" \
  --ref assets/boy-user.jpg --ref assets/buffalo-user.jpg \
  --model veo-fast --duration 6 --aspect 9:16 \
  --project 631f27e5-e7db-45d6-9970-588e719b5794 \
  --out-dir out/film-clips --json
```
