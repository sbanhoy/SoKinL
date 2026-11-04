# Prompt pack — Tuổi thơ 1993 — cậu bé và con trâu (demo v3)
- Runtime: 30s · 5 clips · 9:16 · model **Veo 3.1 Fast**
- Est. credits: **100** (20/clip × 5); storyboard images are not video credits
- Look: cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture
- Notes: Demo from the old v2 Flow tool: same refs, now with segment map + credit guard + Agent brief. Budget 0 = chỉ xuất prompt pack.
## Segment map
[s01] HOOK — 8s — Đặt nhân vật + thế giới trong 2 giây
[s02] USE — 8s — Một hành động kể chuyện duy nhất
[s03] PROOF — 8s — Chi tiết neo cảm xúc
[s04] PAYOFF — 8s — Khoảnh khắc cảm xúc
[s05] CTA — 8s — Kết lặng, chừa chỗ cho title/end card
## Refs
- `assets/refs/ref-boy.jpg` — character ("boy")
- `assets/refs/ref-buffalo.jpg` — character ("buffalo")
## Storyboard prompts (Nano Banana Pro, 9:16)
```bash
gflow image t2i --prompts-file flow-pack/storyboard.txt --aspect 9:16 --model nano-pro --out storyboard/
```
## Shot prompts (hero first)
### s01 — hook — 8s
**Image prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. 9:16 storyboard still, a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns (keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air). Beat hook: the character caught mid-moment, cinematic and specific, background tells the world in one glance. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Composition: 2-3 readable layers, subject not centred blindly, 25% negative space for later text. NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
**Video prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. One shot, 8s. slow handheld push-in, one held gesture, no cut. Subject: a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns, keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Keep these references exactly as supplied: character "boy", character "buffalo". AUDIO: wind, insects, distant village; one human sound; Vietnamese dialogue/ambience only if the brief says so. No music, no narration (added in post). NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
### s02 — use — 8s  ← HERO (generate this first)
**Image prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. 9:16 storyboard still, a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns (keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air). Beat use: the character's defining action of the scene (walking with the buffalo, sitting on its back, running through the field), whole body readable. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Composition: 2-3 readable layers, subject not centred blindly, 25% negative space for later text. NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
**Video prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. One shot, 8s. tracking follow, one continuous action, no cut. Subject: a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns, keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Keep these references exactly as supplied: character "boy", character "buffalo". AUDIO: hooves, cloth, footsteps, breath; Vietnamese dialogue/ambience only if the brief says so. No music, no narration (added in post). NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
### s03 — proof — 8s
**Image prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. 9:16 storyboard still, a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns (keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air). Beat proof: a tactile memory detail: a bare foot in dust, a small hand on the buffalo's back, rain on a straw hat, a cheap 1990s object. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Composition: 2-3 readable layers, subject not centred blindly, 25% negative space for later text. NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
**Video prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. One shot, 8s. macro drift, shallow focus pull. Subject: a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns, keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. AUDIO: one close practical detail; Vietnamese dialogue/ambience only if the brief says so. No music, no narration (added in post). NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
### s04 — payoff — 8s
**Image prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. 9:16 storyboard still, a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns (keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air). Beat payoff: emotional wide: character + landscape + sky, quiet and warm, the story lands without dialogue. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Composition: 2-3 readable layers, subject not centred blindly, 25% negative space for later text. NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
**Video prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. One shot, 8s. gentle pull-out or slight arc, tableaux stillness. Subject: a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns, keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Keep these references exactly as supplied: character "boy", character "buffalo". AUDIO: ambience opens up, a distant call; Vietnamese dialogue/ambience only if the brief says so. No music, no narration (added in post). NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
### s05 — cta — 8s
**Image prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. 9:16 storyboard still, a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns (keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air). Beat cta: final tableaux with 25-30% clean negative space for a later title, no text rendered. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Composition: 2-3 readable layers, subject not centred blindly, 25% negative space for later text. NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
**Video prompt**
```
cinematic 9:16, late-afternoon haze, 16mm film look, amber and green palette, dust in the air, nostalgic texture. One shot, 8s. almost still, slow settle, hold last 0.5s. Subject: a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns, keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air. Location: a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees. Keep these references exactly as supplied: character "boy", character "buffalo". AUDIO: clean ambient tail; Vietnamese dialogue/ambience only if the brief says so. No music, no narration (added in post). NEGATIVE: no text, no captions, no subtitles, no logo, no watermark, no UI, no extra fingers, no deformed hands, no face morphing, no animal distortion, no flicker, no jump cuts, no crowd.
```
## Guardrails
- One shot per generation, 4/6/8s (10s chỉ với omni-flash).
- Không text/logo/watermark trong frame; thêm ở post.
- Nhạc/VO thêm ở post; clip giữ ambience/practical sound sạch.
- Duyệt storyboard trước khi animate; hero clip trước, rồi mới batch.
- Product/character phải khớp ref; nếu trôi → i2v từ packshot, clip ngắn hơn, ít hành động hơn.
## Post
- Cut theo segment map, trim handle 0.2–0.4s, chuyển cảnh ≥0.2s.
- VO (VieNeu/TTS hoặc người thật) + nhạc + SFX + caption + logo + end card.
- Master 1080×1920 30fps H.264 yuv420p AAC, −14 LUFS, TP ≤ −1 dBTP.