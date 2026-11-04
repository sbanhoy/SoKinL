---
name: agentvid-motion-option-compare-pro-9x16
description: "SoKinL AI motion skill, Pro-equivalent edition (Experimental Equivalent): 5 looks (CRT signal HUD, Card Table, Terminal Amber, Titanium Select, Industrial Panel). Compare 3-4 similar options people confuse (tools, methods, plans: 'Prompt, RAG, fine-tune or agent?', 'Cron, webhook, queue or worker?') in a 40-56 s vertical (1080x1920) video that ends with which one to pick. Every option keeps one signal colour all the way through: names drop onto a stack with a counter and an alert stamp, accordion/card/panel columns open one option at a time (icon, name, chips), a quick-pick table, the last option grows into a highlighted focus card, a rule-of-thumb card, an optional teaser and an end card, with customizable HUD and scene transitions. AI voice in the input's language (Vietnamese or English), karaoke captions lit in the current option colour, a steady electronic bed, rendered to MP4 with HyperFrames. Use for 'video so sánh 4 thứ dễ nhầm', 'chọn cái nào', 'X vs Y vs Z', 'explain the difference between A, B and C and when to pick each'. Note: This is an experimental Pro-equivalent built for SoKinL AI, not an official upstream vendor release."
user-invocable: true
metadata:
  author: SoKinL AI
  version: "1.2.0-pro-equivalent"
---

# Option compare Pro-equivalent (9:16)

> **Lưu ý quan trọng (Experimental Equivalent):** Đây là bản tương đương Pro (Pro-equivalent) được thiết kế và bổ sung 4 look mới (`card-table`, `terminal-amber`, `titanium-select`, `industrial-panel`) dựa trên kiến trúc mở rộng layout của Option Compare Basic. Không phải gói Pro chính thức từ nhà cung cấp gốc.

N similar options (3 or 4), one video, one answer. The viewer first sees the options pile up and feels how easy they are to
mix up, then meets each one in plain words, gets a quick-pick table, and learns when the LAST option (the "only when..." one)
is the right call. You write data (facts, script, storyboard); the scripts do voice, timing, music, mix and render.

## Inputs and language
A topic with 3-4 options, notes or a brief. **Language = the language of the input** unless the user asks otherwise:
`--language=vi` or `--language=en`. Audience: people who use these things but cannot say how they differ.

## 5 Looks & Layouts
Tùy chọn phong cách hiển thị qua cờ `--style=<name>` khi tạo dự án:
1. `crt-signal-hud` (layout `crt`): Dark CRT monitor, green/cyan signal HUD, scanlines, RGB glitch cuts.
2. `terminal-amber` (layout `crt`): Vintage monochrome amber CRT terminal, amber phosphor glow, retro console feel.
3. `card-table` (layout `cards`): Modern tactile cards on dark felt/slate surface, clean rounded cards, card deck transition.
4. `titanium-select` (layout `select`): Aerospace brushed titanium UI, precision radio/segmented selector, laser cyan indicators.
5. `industrial-panel` (layout `panel`): Rugged heavy machinery panel, hazard stripes, technical bezel borders, mechanical shutter cuts.

## Fixed story (40-56 s)
1. `stack` hook: each option name drops on its spoken word, counter "N THINGS", then the alert stamp ("easy to mix up").
2. `option` x N: one scene per option, 2-3 spoken lines: what it is in one sentence, one more fact or limit. Chips (<= 3) echo the words.
3. `pick`: quick-pick table, one short "pick it when..." answer per option; the last row stays `?`.
4. `focus`: the last option grows into a card; kicker = the condition ("only when..."), 2-3 bullets.
5. `rule`: a rule of thumb in 2-3 heavy lines (last line accent). Optional `source` label only for a real, named source.
6. `teaser` (optional, drop it for a shorter cut): next episode as a drawn terminal or a real screenshot (`src`).
7. `outro`: brand wordmark (+ brand `url`) and one episode line.
Order the options so the LAST one is the one that is right only in a special case (agent, worker...). Keep that order everywhere. Optional `teaser` costs ~3 s: to drop it, delete the scene from `script.json`, `storyboard.json` and its cues (a cue naming a missing scene is only skipped with a warning).

## Hard rules
- **Rewrite everything in your own words.** Never copy another channel's script, wording, colours, logo or name. The look is the CRT signal HUD
  with the option palette of `theme.json`; do not swap in colours from a reference video.
- **Every definition is true and sourced**: each option's one-sentence definition, limits and numbers trace to `data/facts.md`
  (claim | source + day read). No made-up quotes: the `rule` scene is a rule of thumb in your own words, a `source` label only when real.
- **Honest comparisons**: no "best / fastest / always / never"; say "usually", "when". Numbers on screen equal the spoken ones and are labelled.
- **Option colour is fixed by index**: option n = `--opt-n` in every scene and in the caption highlight; the `rule` scene lights its last line (and the caption) in the LAST option's colour. Do not set colours in data.
- Limits (theme.json `limits`): name <= 12 chars, chip <= 19 (longer wraps with an orphan word), pick answer <= 28, bullet <= 30, rule line <= 34, alert <= 18.
- Windows: write Vietnamese only through files; run Python with the skills venv.

## Workflow
1. Setup (once): `references/setup-and-brand.md` (multix, `ELEVENLABS_API_KEY` for English; Vietnamese voice: `python <skill>/scripts/setup-vieneu.py`).
2. Project: `node <skill>/scripts/new-project.mjs projects/motion/<slug> --language=vi|en [--style=<style>] [--brand=<brand.json>]`. New dir per video.
   Styles available: `card-table`, `terminal-amber`, `titanium-select`, `industrial-panel`, `crt-signal-hud`.
   The example data is a full video in that language: replace it, do not ship it. Language picks the cue example
   automatically (the stamp cue names a word of that language). English voice = ElevenLabs "Adam"
   (`voice` is its id `pNInz6obpgDQGcFmaJgB`; a name is not accepted).
3. `data/facts.md` first, then `data/script.json`: one scene per storyboard scene, <= 18 syllables (VI) / <= 12 words (EN) per line,
   **budget <= 190 syllables (VI) / <= 105 words (EN)** so the video lands <= 52 s (measured: 215 syl = 57 s VI, 117 words = 56.8 s EN).
   Measure after the voice take and trim if the last word ends after 54 s (the bed's drums end near 58 s); EN may need `tempo` 1.1 in
   `timeline-config.json`. Last scene `"outro": true`. `say` spells numbers and acronyms for the voice.
4. `data/storyboard.json` (`references/storyboard-reference.md`): `options` first, then scenes with anchors on words each scene really says.
   `data/cues.json` comes from the language's example: `sfx-glitch` on every scene cut, `sfx-stamp` on the alert word, `sfx-tick` on chips (full file basenames). Edit scene names and the stamp word to match your storyboard.
5. Pipeline: `references/pipeline.md`. **Skip step 4** (`generate-sfx-and-music`): the 116 BPM bed (`bgm-raw.mp3`) and `sfx-glitch/stamp/tick` are
   bundled, `data/sfx.json` is empty and no paid audio is needed. `music-arrangement.json`: one segment `to: [0, N]`, `fadeOut.beat` = duration x 116 / 60 - 4
   (54 s -> 100, 52 s -> 96). `timeline-config.json`: `duration` = video length, no `kick` / `drops`.
   **Mix**: after `build-timeline --stems` run `python scripts/measure-mix-balance.py .` and adjust `musicDb` (+1 dB = music 1 dB louder) until the music
   sits 4-6 dB under the voice (default -1; measured ending values -1 VI, +1.5 EN with ElevenLabs Adam).
6. `node scripts/snapshot-scenes.mjs --at=0.93` (the default 0.85 catches late chips mid-reveal). Review `renders/contact-sheet.jpg`: names fit their columns, no text in the caption band, every diacritic intact, the same colour
   for the same option everywhere, chips and rows readable. Listen to the voice once: acronyms (RAG, fine-tune, cron) are not verified by the transcript match.
7. `node scripts/render-and-verify.mjs --social`; report the gate numbers.

## Done when
- `build-timeline`: no warnings, "storyboard: all anchors spoken"; `hyperframes check` passed (a 2.56:1 contrast warning on sliver names / the dim index number is known; write it in the report, do not hide it).
- Mix measured with `measure-mix-balance.py`, music 4-6 dB under the voice; last word <= 54 s.
- `render-and-verify` all gates `ok` (1080x1920, 30 fps, -14 LUFS, peak <= -1 dBTP, no black).
- Every claim on screen is in `data/facts.md` with its source.

## Do not
Hand-write scene HTML (extend the storyboard), use a fifth option, put a brand colour on an option, glitch a held frame, print API keys.

## Voice: one take
Never voice scenes one by one or in parallel (sub-agents): `generate-voiceover` reads the whole script in one TTS call so the voice stays one speaker.
A script over the one-call limit stops there: shorten it. `--allow-multi-take` only when the user asks for the long version.

## Review gates (before posting or selling)
Run gate A (`scripts/review-motion-script.py`) before voice and music, gate B (`scripts/review-ui.py --capture`) before render, and render with
`node scripts/render-and-verify.mjs --require-review`. Another model, subagent or person must stamp each gate. Full steps: `references/review-gates.md`. Before gate B `rm -rf snapshots` (snapshot-scenes leaves `descriptions.md` and a stray extra frame).
