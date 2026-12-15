---
name: ds-flow-video
description: >-
  Produce ads, TikTok/Reels/Shorts and short brand films with Google Flow (Veo 3.1 /
  Gemini Omni Flash) driven by gflow-cli. Turns a vague request into a segment map,
  storyboard, Flow-ready prompt pack, generated clips, QC and a final cut. Use when
  the user has Google AI Pro/Ultra Flow access and wants AI video generation instead
  of stock/Remotion-only.
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
---

# DS Flow Video — Google Flow production machine

**Goal:** request → prompt pack → Flow generation → QC → final cut, without guessing.

Read `references/01-prompt-rules.md` before writing any prompt. Read
`references/02-gflow-cli.md` before running commands. For deep storyboard/continuity
work, also load the `google-flow-scripting` skill.

## 0. Prerequisites (check first)

```bash
gflow --version
gflow auth status
gflow credits user
```

- Google AI Pro: **1,000 Flow credits/month + 50/day** (Ultra has more).
- `gflow` is an **unofficial alpha** CLI that drives a headed Chrome on the user's
  own Flow session. It is not affiliated with Google. Automation is subject to
  Google's ToS; use the user's own account, do not spam, do not run multiple
  accounts to evade quotas.
- If auth fails: `gflow auth login --browser chrome --profile default`, complete
  Google login **and** wait until the Flow editor loads, then re-check.

## 1. Non-negotiables

1. **One shot per generation.** 4/6/8s (10s only Omni Flash). Do not ask one clip
   to contain multiple scenes or costume changes.
2. **Storyboard before paid video.** Generate stills first (`gflow image t2i`);
   approve composition, product, wardrobe, geography, then animate.
3. **Product is an asset.** Use a real packshot/reference (`--ref`, `i2v`,
   `r2v`); state "match the reference exactly; no invented label/shape". Never
   rely on prose for a real product.
4. **No generated on-screen text/logos.** Generate clean plates; add Vietnamese
   text, logo, CTA in Remotion/FFmpeg. If text is unavoidable, specify exact
   words/surface/placement and expect to fix it.
5. **Audio is directed.** Quote dialogue exactly; name SFX/ambient; or write
   `AUDIO: Intentional silence.` If music/VO will be replaced, say so and plan
   the mix.
6. **No named competitor, no real-person likeness/endorsement without rights,
   no fake claims.** AI disclosure when required.
7. **Budget guard.** Estimate credits before generating; generate one hero clip
   first, inspect, then batch. Never `--count 4` on an unproven prompt.
8. **Cut, VO, captions, mix are post-production — do them locally.** Flow clips are
   raw material. Pacing, Vietnamese voiceover, caption timing, music/SFX, loudness
   must be built in Remotion/FFmpeg (see `ds-tao-video/references/07-production-pipeline.md`).
9. **Every asset has a license line.** Record source + license for music, SFX, stills,
   map tiles in `content-kit/assets.md`; unknown license = not used.

## 2. Workflow

### Step 0.5 — Teardown the reference (optional, when matching a style)
If the client points at a video ("làm giống clip này"), measure it instead of guessing:
```bash
bash ~/.claude/skills/ds-tao-video/scripts/teardown-video.sh ref.mp4 --out ref-deep
```
Use `summary.md` (shots, sec/shot, cuts per 10s, first cut, LUFS/TP) for the segment
map and grade. Do not copy a slow explainer's rhythm into a 15s ad.

### Step 1 — Brief (1 page)
Resolve: runtime, platform, aspect, message (one), product facts, audience,
style, audio policy, text policy, rights constraints, model/budget.
Use `assets/brief-template.json`.

### Step 2 — Segment map
Build runtime from 4/6/8s clips.

| Runtime | Shape |
|---|---|
| 6s | one image, one message |
| 15s | hook 0–2s, product/use 2–9s, payoff 9–15s |
| 20s | hook 0–3s, product/use 3–12s, proof/payoff 12–17s, CTA 17–20s |
| 30s | problem 0–6s, product 6–14s, benefit 14–22s, payoff/CTA 22–30s |

Example 20s: `8 + 8 + 4` (hook, use, CTA), or `6 + 8 + 6`.
Every segment gets: id, duration, one action, camera, location, audio, handoff.

### Step 3 — Visual system
Pick palette, lens, camera movement, lighting, grade, pacing. Write one
**style suffix** reused in every prompt (e.g. "warm amber practicals, 35mm,
shallow depth of field, subtle grain, premium food-commercial grade").

### Step 4 — Storyboard
Generate 4–6 stills at 9:16:
```bash
gflow image t2i --prompts-file storyboard-prompts.txt --aspect 9:16 --model nano-pro --out storyboard/
```
Approve: product shape/label, hands, geography, eyelines, composition, text-free.
Do not animate a broken frame.

### Step 5 — Prompt pack
Run:
```bash
python scripts/flow_prompt.py --brief brief.json --out flow-pack/
```
It writes `prompt-pack.md`, `prompt-pack.json`, and `gflow-commands.sh`.
Each prompt is self-contained: Subject + Action + Location + Composition +
Style/Lighting + Audio + Negative. No "same as before" unless a reference frame
is attached.

### Step 6 — Generate
Hero clip first:
```bash
gflow video t2v "$(cat flow-pack/01-hook.txt)" \
  --model veo-fast --duration 8 --aspect 9:16 \
  --project-name "client-20s" --out-dir out/clips --json
```
For a real product, use image-to-video:
```bash
gflow video i2v --initial-frame packshot.png "$(cat flow-pack/01-hook.txt)" \
  --model veo-fast --duration 8 --aspect 9:16 --out-dir out/clips --json
```
References/ingredients:
```bash
gflow video r2v "$(cat flow-pack/02-use.txt)" \
  --ref product.png --ref location.png --model veo-fast --duration 8 \
  --aspect 9:16 --out-dir out/clips --json
```
Then inspect; only then generate the remaining segments.

### Step 7 — QC
For each clip: duration, 9:16, 1080×1920 or 720p, audio present, no text/watermark,
no morphing/flicker, product label intact, hands/faces clean, start/end frames
usable. Use `scripts/flow_qc.sh`.

### Step 8 — Assemble (local post-production)
- Cut to the segment map; trim handles; 0.2–0.4s transitions max.
- **Vietnamese VO**: `bash ~/.claude/skills/ds-tao-video/scripts/tts-vi.sh --file script.txt --out out/vo`
  (engines edge → gtts → say, auto). It also writes `out/vo.srt` (2–5 words per cue)
  with timings taken from the real audio — use that for captions, don't hand-time them.
- If VO is a human recording: `python3.11 -m whisper out/vo.wav --model small --language vi --word_timestamps True --output_format json -o out/`
  then `python3 ~/.claude/skills/ds-tao-video/scripts/captions.py --input out/vo.json --out out/captions.srt`.
- **Music + SFX**: use the existing library first —
  `python3 ~/.claude/skills/ds-tao-video/scripts/assets-lib.py` lists 5 beds + 15 SFX + icon packs
  with licenses (07 doc, mục 2). Bed −12…−18 dB under VO, ducked via sidechain (khâu 13);
  3–6 SFX at cuts; log everything in `content-kit/assets.md`.
- Add packshot/end card from the real product image, not generated. Add logo/CTA in
  Remotion/FFmpeg (never generated inside Flow).
- Final: 1080×1920, 30fps, H.264 yuv420p, AAC 192k, −14 LUFS, TP ≤ −1 dBTP.
- QC: `~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/master-9x16.mp4`
  + `python3 tools/srt-qc.py out/captions.srt --video out/master-9x16.mp4` (if the
  workspace has it) + `teardown-video.sh out/master-9x16.mp4 --out check` to compare
  pacing/loudness with the reference.

## 3. Model & credit selection

| Need | Model | Credits/clip |
|---|---|---|
| Cheap draft, 4/6/8s | `veo-lite` | 10 |
| Default ads, 4/6/8s | `veo-fast` | 20 |
| Hero packshot, 8s only | `veo-quality` | 100 |
| 10s / conversational edit / refs | `omni-flash` | 7–15 |

Pro 1,000/month ≈ 50 Fast 8s clips. A 20s ad (8+8+4) ≈ 60 credits. Do not spend
Quality until the prompt is proven on Fast.

## 4. Failure handling

- **Auth/session**: re-run `gflow auth login --browser chrome`; complete Flow editor load.
- **Migrated `flow.google.com`**: `t2v`/`t2i` work; `i2v` may exit 36. Use `t2v`, `r2v` if supported, or manual UI. Pass `--project ID`; `credits` may fail but generation works. Output is often 720×1280/24fps; upscale/fps in post.
- **Selector drift / exit 23**: Flow UI changed; update `gflow` or use manual UI fallback.
- **No credits / cohort control**: stop; do not retry blindly.
- **Product drifts**: switch to `i2v` from a real packshot, shorter clip, fewer actions.
- **Text/logo artifacts**: remove text from prompt; add in post.
- **Morphing/extra fingers**: simplify action, one subject, 4s, closer framing.

## 5. References
- `references/01-prompt-rules.md` — 5-component formula, shot grammar, templates.
- `references/02-gflow-cli.md` — auth, models, commands, credits, JSON, errors.
- `references/03-flow-ui.md` — manual Flow fallback.
- `google-flow-scripting` skill — deep storyboard/continuity/audit.
- `prompt-engineering-patterns` skill — general prompt patterns.
- `ds-tao-video/references/07-production-pipeline.md` — the 17-stage local pipeline
  (TTS, word-timed captions, music/SFX duck, cutout, real maps, asset registry, gates).
- `ds-tao-video/scripts/` — `tts-vi.sh`, `captions.py`, `teardown-video.sh`, `qc-video.sh`.

## 6. Deliverables
`brief.md`, `segment-map.md`, `storyboard/`, `flow-pack/`, `out/clips/`,
`out/vo.wav`, `out/vo.srt`, `out/master-9x16.mp4`, `out/poster.jpg`,
`out/captions.srt`, `out/qc-report.txt`, `content-kit/assets.md` (licenses),
`check/summary.md` (teardown of own output), `renders.md` (models, prompts, credits, seeds/IDs).
