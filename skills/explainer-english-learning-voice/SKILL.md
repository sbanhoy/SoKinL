---
name: explainer-english-learning-voice
description: >
  SoKinL AI skill: turn 2–3 common English mistakes Vietnamese learners make into a 60–90s vertical (1080x1920) lesson video —
  wrong sentence struck out → correct sentence, IPA with a hopping stress dot, flip flashcards, a sample dialogue, a 3-option
  quiz. Sticky-note doodle style with a green parrot mascot, free local Vietnamese voice (VieNeu-TTS/Kokoro, no API key) with karaoke captions, lo-fi music, rendered to MP4 with HyperFrames. Use for "làm video dạy tiếng Anh", "lỗi tiếng Anh hay gặp",
  "sửa câu tiếng Anh sai", "phát âm/trọng âm từ …". One use case only: common mistakes → correct usage.
  Not for: grammar courses, long lessons, or rules not checked in a real dictionary.
metadata:
  author: SoKinL AI
  version: "1.3.0"
  fit:
    bestFor: "2–3 common English mistakes Vietnamese learners make (wrong → right, pronunciation and stress, quiz)"
    notFor: "grammar courses or long lessons, rules not verified in a real dictionary, brand names, a different use case than common mistakes"
    story: "hook with the wrong sentence → mistake 1 (wrong → right) → how to say it (IPA + stress) → mistake 2 → mistake 3 (flashcards) → sample dialogue → quiz → closing"
    aspect: "9:16 1080x1920"
    length: "60–90 s (5–7 scenes)"
    inputs: "the mistakes to teach (or a topic to pick them from); every correction and IPA is checked in Cambridge or Oxford Learner's"
    flex: "locked"
    knobs: "which mistakes, scene count 5–7; lesson in Vietnamese with English lines read by a native voice, voice and captions or music only per edition"
---

# explainer-english-learning-voice (AgentVid)

Fixed story: **hook with the wrong sentence → mistake 1 (wrong → right) → how to say it (IPA + stress) → mistake 2 →
mistake 3 (flashcards) → sample dialogue → quiz → closing.** 5–7 scenes. Everything on screen and every spoken word lives
in `script.json`; scripts do the rest.

## Requirements
Node 18+ (`npx hyperframes`), ffmpeg, Python 3.10+. **Voice is free and local**: VieNeu-TTS (Vietnamese) and Kokoro
(English, when supported by the theme) run on the CPU with no API key, installed once per computer by `setup-voice.py`
(step 0). Optional keys (never commit or print them), one `KEY=VALUE`
per line in `~/.sokinl/keys.env`: `KEY4U_API_KEY` for new art or Suno music, `ELEVENLABS_API_KEY` only if the user wants
ElevenLabs instead of the local voice.
Write the narration for `script.json.audience` (one concrete outsider); the rules are in `references/writing-voice.md`.

## Hard rules
1. **Check every correction and IPA in a real dictionary** (Cambridge / Oxford Learner's; search results are fine when the site
   blocks bots). Use standard IPA with the stress mark ˈ. Never teach a rule you have not verified; name the dictionary in `outro.credit`.
   Studio lessons credit Wiktionary for the IPA only: their corrections are unverified until the gate A reviewer checks them.
2. English on screen must be spelled exactly and end with its punctuation. No hyphens/capitals for stress.
   **In `vo`, wrap every English word or sentence in braces**, single words too: "{Agree} là động từ. Hãy nói:
   {I agree with you.}" — braces are read by a native English voice (Kokoro, local) and spliced in; the Vietnamese voice
   would mispronounce them.
3. Write your own examples; no copying another teacher's script. No brand names.
4. Never edit `<SKILL_DIR>/template`; copy it. On Windows pass Vietnamese only through files written with your file tool (Git Bash heredocs with Vietnamese break), run scripts with `python`.

## Workflow (~8–10 min incl. render for 75s)
**Fit check first.** Compare the request with this skill's `metadata.fit` (story, aspect, length, inputs). If it misses on 2 or more of: goal, audience, aspect, length, source material, story shape, say so in one line and use `sokinl-video-router` (when installed) instead of forcing the template.

**0. First time on this computer only** — install the local voice (~2–5 min, ~1.2 GB download, no key):
```bash
python <SKILL_DIR>/scripts/setup-voice.py --check || python <SKILL_DIR>/scripts/setup-voice.py
```
If it prints a command to install `uv`, run that command, open a new terminal, and run setup again. Do this once, not per video;
it can run in the background while you research and write the script.
```bash
cp -r <SKILL_DIR>/template <project>                                    # 1. project (e.g. projects/explainer/<slug>)
# 2. Choose script.json `language`: explicit user request → source language → prompt language; then write <project>/script.json (schema below) — the sample in the copy is a full example
#    Before writing script.json: fill `audience` {who, knows, wants, worry} for THIS topic and write review/story-draft.md
#    (the video said aloud to that person, 150-250 words) per references/writing-voice.md; then cut the story into scenes.
python <SKILL_DIR>/scripts/validate-script.py --project <project> [--target <seconds the user asked for>]   # lengths + duration (fails outside 60–90 s, or > 10% off an asked length; aim for 60–75 s; a `Storyboard` block of `!` warnings is advice, not a failure)
python <SKILL_DIR>/scripts/tts.py --project <project>                   # 3. voice, local (~1 min per minute of video)
# 3b. Optional animatic (internal AgentVid repo only, when .claude/skills/skill-ui-preview-html/scripts/make-animatic.py exists): check pacing with sound before building visuals
#   python .claude/skills/skill-ui-preview-html/scripts/make-animatic.py <project> --out <bundle_dir>
ffmpeg -v error -y -i <avatar.png> -vf scale=192:192 <project>/assets/watermark.png   # optional (or copy any 192px PNG)
python <SKILL_DIR>/scripts/sync-narration.py --project <project> [--bgm <music file>]  # 4. timing + audio
cd <project> && npx hyperframes lint && npx hyperframes check           # 5. must print "Check passed"
npx hyperframes snapshot --at <times printed by sync>   # intro 3 s, 5 s + 1 s before each section ends; open snapshots/contact-sheet*.jpg
npx hyperframes render --quality high --output <slug>-9x16.mp4          # ~3–4 min for 75s
```
Expected, ignore: lint warning `nested_structure_needs_subcomposition`; without a watermark file `missing_local_asset`
(add one or delete the `<img id="watermark">` line); `check` "info" lines are hints, not failures; `content_overlap` /
`canvas_overflow` must be inspected at the reported time. Ignore an overlap only when the specific decorative transition
causes it; never blanket-ignore the last half-second. Anything else: fix it.
Re-run sync after any script.json change; if a `vo` changed run tts first — it only re-voices changed sections
(`--force` redoes all). **Length:** total ≈ Σ(voice seconds) + 1.25 s × sections; a scene never goes below 6.5 s,
intro 5 s, outro 6 s. This skill's voice reads ≈ 4.5 Vietnamese words (space-separated syllables) per second, measured — for
60–75 s aim at ~220–290 words of `vo` in total, ~27–36 per section. Overshooting is the most common
first-pass error: validate-script counts for you. Keep a comma or full stop at least every 25 words (captions are timed per clause).

**Language.** Set top-level `script.json.language` to `"vi"`, `"en"`, or `"mixed"`. The local runtime uses VieNeu for
Vietnamese and Kokoro for English; captions follow the narration words. For mixed speech, keep Vietnamese unwrapped and
wrap English spans in `{braces}`. Existing scripts without `language` remain Vietnamese.
**Voice.** This skill's Vietnamese narrator is **Thiện Minh** (VieNeu-TTS preset). List others: `python <SKILL_DIR>/scripts/tts-vieneu.py --list-voices`.
One video: `tts.py --project <project> --voice "Hải Đăng"`; every video: `setup-voice.py --voice "Hải Đăng"`.
Paid alternative: `ELEVENLABS_API_KEY=...` in `~/.sokinl/keys.env`, then `tts.py --project <project> --engine elevenlabs --voice <voice id>`
(a voice id from the user's own ElevenLabs "My Voices").
**Music only** (no voice, no captions): skip step 3 and run `sync-narration.py --project <project> --music-only`; each scene then
lasts long enough to read its screen text (7–11 s). Running sync without the flag brings the voice back.
**Music:** the bundled calm lo-fi bed is used automatically; the user's own track: `--bgm <file>`. New track (needs Key4u):
`python <SKILL_DIR>/scripts/generate-bgm-suno.py --out-dir <project>/assets/audio --prompt "<genre, instruments, mood, instrumental>"`,
then put the chosen file at `<project>/assets/audio/bgm-source.m4a`.

## Review gates (mandatory, before render)
Authoring and review are different jobs: the session that built the video does **not** approve it. Ask another agent
or model (e.g. Codex reviewing a Claude or Antigravity build) to run the gates and report. A video is "rendered" only
after the gates below pass for the **current** `script.json` (a later edit invalidates the stamps).

| Gate | When | Run | Reviewer must |
|---|---|---|---|
| **A content** | after `script.json`, before `tts.py` | `python <SKILL_DIR>/scripts/review-script.py --project <project>` | read `review/content-review.md`, resolve every warning (fix it or write why it is fine), open each cited source, answer the checklist; play `script.json.audience` and fill `review/plain-retell.json` (below) |
| **B UI** | after `sync-narration.py`, before render | `python <SKILL_DIR>/scripts/review-ui.py --project <project> --capture` | open `review/ui-contact-sheet.jpg` and the frames in `snapshots/`, answer the checklist |
| **C render** | after render | open the MP4 at the hook, one frame per scene and the outro; read the narration transcript and caption timing for numbers, brand words and English terms (listening is not required for now) | confirm it matches what gate B approved |

Gate A also lists storyboard warnings: neighbouring scenes with the same widget, pose or non-default layout, a scene's `mustNotShow`
term found on screen or in its narration, and a later scene's `mustShow` idea already said by an earlier scene. When any scene
has `mustShow`/`mustNotShow`, `content-review.md` adds a "Ranh giới khái niệm" table and a checklist line to confirm each scene shows
its `mustShow` and none of its `mustNotShow`, on screen and in narration.

**Platform content safety (gate A).** `review-script.py` lints the narration, every on-screen string and the post caption (`publish-copy.md` or `caption.txt` in the project) against a word table of what costs reach on TikTok / Reels (violence, body, get-rich-quick, hack, bait; money amounts are never flagged). A table word of level `error` in the opening line, the cover (intro screen text), a scene title or the first caption line is an error; the same words elsewhere and every soft word are warnings, each with a replacement. A word the owner chose on purpose goes in `script.json` as `"contentSafety": {"allow": [{"term": "...", "why": "..."}]}` (no `why` = not allowed); a theme tunes the table in `theme.json` `contentSafety {add, remove}`. It also warns when an asset or the script mentions a QR code: run the media-redact scan. Rules, swaps and the non-word checklist (commercial label, AI label): `references/content-safety.md`.

**Outsider retell (gate A, blocking).** The reviewer (a fresh subagent or another model, never the builder) plays the person in `script.json.audience`, who knows nothing of the field. From `review/plain-retell.template.json` it writes `review/plain-retell.json`: for every part (intro, each scene, outro) it retells the narration in its own words as that person (8+ words), gives a verdict `hiểu` / `nửa hiểu` / `không hiểu`, a `fix` for every `nửa hiểu`, and at most one `nửa hiểu` part (more = apply the fixes and retell again). `nửa hiểu` = that person would be confused or misremember the point (an unknown term, a number without meaning, a jump); wanting more detail is not `nửa hiểu`. Any `không hiểu`: rewrite that scene (`references/writing-voice.md`), re-run `review-script.py`, retell again. The stamp is refused until the file matches the current `script.json`, and `require` / `render` refuse a stale one.

Record each verdict. A pass is refused without `--reviewer` and a different `--author`, when the report has errors or
is for an older `script.json`/timing, when lint+check were skipped (B), or when the report has warnings and `--notes` does
not say how each was resolved or why it is fine (sources opened, numbers reconciled):
```bash
python <SKILL_DIR>/scripts/review-gate.py stamp --project <project> --gate A --reviewer <agent/model> --author <builder> --verdict pass|fail --notes "sources: ..."
python <SKILL_DIR>/scripts/review-gate.py render --project <project> --output <file.mp4>   # requires A and B, then runs hyperframes render and writes the receipt gate C needs
python <SKILL_DIR>/scripts/review-gate.py stamp --project <project> --gate C --artifact <file.mp4> --reviewer ... --author ... --verdict pass
python <SKILL_DIR>/scripts/review-gate.py status --project <project>                      # stale or missing gates exit 1
```
Only after gate C passes mark the video rendered in your status list; replacing the MP4 or editing `script.json` invalidates the stamps. A `fail` goes back to the author with the
report; fix, re-run the script, and ask for a new review. Errors are blocking (a stat showing "55-55%", a heading that
miscounts its list, no "example"/source credit, a real brand name on screen, missing or stale frames, word timings in
`timings.json` that run backwards, end at or before their start or (VieNeu estimates) last under 0.08 s: `sync-narration.py` and gate B both refuse them; re-run `tts.py --force`); warnings need a written answer in `--notes`, not silence. Gate C is a transcript and caption-timing
check for now (no listening); note that in `--notes`.

**Optional gate B0 (animatic)**: before any visual exists, a timed card animatic (`skill-ui-preview-html/scripts/make-animatic.py`, an AgentVid Live bundle) lets the reviewer judge pacing with sound.
`python <SKILL_DIR>/scripts/review-ui.py --project <project> --animatic <bundle_dir>` checks the bundle is this project's (chapters equal sections, audio length equals the timing total) and writes
`review/animatic-review.md` with a pacing checklist; stamp it with `--gate B0`. It goes stale when `script.json` or `timings.json` changes. `require` and `render` ignore B0 unless you pass `--gates A,B0,B`
or set `"requireB0": true` in `review/gates.json`.

**Cut sheet**: `review-ui.py --project <project> --cuts` (after the gate B run) adds `review/cuts-sheet.jpg`: one row per scene join, the frame 0.12 s before and 0.12 s after it. Open it at gate B to catch flashes, pops
and half-finished reveals; at gate C use `--cuts --mp4 <file.mp4>` (ffmpeg, fast) to see the same joins in the real render.

### Who reviews when Codex is not installed
Any reviewer works if it is not the builder's own session. In order of preference:
1. **A different model or tool** (Codex, another vendor's CLI) given the report and frames.
2. **A fresh subagent** of your own tool (Claude Code: the Agent tool; no conversation history, only the task below). Name it in the stamp, e.g. `--reviewer "subagent-reviewer"`, and give it this task: *"Review the video project at <project>. Run the gate script, read the report, open every cited source and each frame, answer the checklist item by item, and list every defect with file and field. Gate A: play `script.json.audience` and write `review/plain-retell.json` from the template, retelling each part as that person. Do not edit any project file; run the `review-gate.py stamp` command yourself with your own name as reviewer. End with PASS or FAIL."* The builder only fixes and re-runs; it never runs the stamp for it.
3. **The person who requested the video**, reading `review/content-review.md`, `review/ui-contact-sheet.jpg` and, for gate C, the narration transcript and caption timing, and stamping with their own name.

The builder reviewing its own work in the same session is not a review: `--reviewer` must name a different party than `--author`, and `--notes` must say what that party actually opened. The script can only compare the two names: this is procedural separation, not proof of identity, so keep the stamps honest.

**Listen to the English lines once** (open `assets/audio/vo-*.mp3`): English is read by a native voice (Kokoro `am_michael`, local); if a line sounds wrong, rephrase it.

## script.json
`title` (≤ 20 chars), `subtitle` (≤ 28), `intro {prompt ≤ 30 (the wrong sentence), line1 ≤ 18, line2a ≤ 14, line2b ≤ 20, vo}`,
`labels {before: "Hay nói", after: "Nói đúng"}`, `scenes[]` (5–7),
`outro {line1 ≤ 18, line2 ≤ 20, line3 ≤ 24, credit ≤ 50 (dictionary + "tham khảo"), vo}`.
Intro = the wrong sentence (`prompt`) on a sticky note is struck out in red, then `line1` / `line2a line2b` (highlighted), then the title + `subtitle`. Outro = a "Remember:" note with `line3` (the key words), `line1` + `line2` under it.
Scene: `title` (≤ 20 chars, e.g. "Lỗi 1: agree"), `pose` (`talking` | `thinking` | `pointing` | `cheer`), optional `prop`
(`sticky` | `notebook` | `bubble` | `headphones` | `dictionary` | `chalkboard`; only on `chat`, `checklist`),
`widget`, `before` (the wrong form, ≤ 32 chars), `after` (the right form, ≤ 32 chars), `vo` (1–3 sentences, 6–10 s).

| widget `kind` | fields | use for |
|---|---|---|
| `strike-correct` | `wrong` ≤ 26, `right` ≤ 26, `highlight` (part of `right`), `note` ≤ 44 | one mistake → the fix |
| `ipa` | `word[{s, stress?}]` (1–4 syllables), `ipa` ("/əˈɡriː/"), `gloss` ≤ 24, `tip` ≤ 36 (no prop; the dot hops every syllable, then rests on the stressed one) | pronunciation + stress |
| `flashcard` | `heading`, `cards[{front ≤ 20, back ≤ 20, frontLabel?, backLabel?}]` (1–2) | Vietnamese → English |
| `chat` | `heading`, `them`/`me` names, `messages[{from: them\|me, text ≤ 34}]` (2–4) | the words in a dialogue |
| `quiz` | `question` ≤ 36, `options[3]` ≤ 24, `answer` (0–2) | the last scene before the outro |
| `checklist` | `heading`, `items[2–4]` (≤ 30 chars) | a recap / study tips |
Use at least 4 different widgets. In the quiz `vo`, say "đáp án sau hai giây" before the answer.
**Layout per scene** (optional scene field `layout`): `notes` (card + two notes + mascot), `card` (a bigger card, only the
`after` line — `before` is still required but not shown —, small mascot: for dense widgets), `speaker` (big mascot + speech bubble with `before` small and `after` big).
Default in this theme: `notes`. Mix 2 layouts in a video for rhythm.

**Concept limits per scene** (optional, lists of short phrases): `mustShow` = the idea this scene owns, `mustNotShow` = what it must
not say yet (a later scene's idea, a brand, a claim). Example: `"mustShow": ["giỏ hàng"], "mustNotShow": ["thanh toán"]`.
validate-script and Gate A warn (never fail) when a `mustNotShow` term appears in that scene's screen text or narration, or when an
earlier scene already says a later scene's `mustShow` term (matching ignores case and accents; later scenes may recap). They also warn
when two neighbouring scenes use the same widget, pose or non-default layout (3+ in a row are reported as one line): vary them.

## New art (optional)
Style, parrot and poses are locked in `<SKILL_DIR>/theme.json`. New props in the same style (~70s, needs Key4u):
```bash
python <SKILL_DIR>/scripts/generate-theme-assets.py --theme <SKILL_DIR>/theme.json --out-dir <project>/assets --only props \
  --props "plane: a paper plane|coffee: a coffee cup|globe: a globe|phone: a phone|ticket: a travel ticket|suitcase: a suitcase"
```
Look at the cut-outs before use; `prop` = the name before the colon.

## Check before render
Snapshot each section 1 s before it ends: English sentences on one line and spelled right, IPA symbols rendered (no boxes),
the strike line over the wrong sentence, quiz answer = the one named in `vo`,  every Vietnamese diacritic intact.

## Run modes
This skill ships with **one style already locked** (`theme.json`), so it runs **lean by default**: one session
plays every role (director, builder, mechanic, verifier), reads only this `SKILL.md` + `script.json`, and every
gate in "Check before render" still runs — lean means fewer readers, not fewer checks.

If your runtime can spawn subagents or call another CLI and the video is long (> ~45 s) or the brief is unusual,
you may run **director mode** instead: a director drafts `script.json` and a still gate (one frame per scene,
before animating) is reviewed for layout/contrast/overflow, then builders fill 2–3 scenes each from a scene brief,
a mechanic handles audio/render, and a verifier on a different model checks gates and numbers. Details, roles (not
model names, so this runs on Claude Code, Codex or Antigravity) and the motion vocabulary for director notes:
`references/director-mode.md`, `references/agent-roster.md`, `references/craft.md`. Evidence rules for any claim
you put on screen or in a report: `references/evidence-discipline.md`.
Before render (and before any preview), apply "Text layout QA" in `references/craft.md`: no orphans, no overflow, nothing covering text, Vietnamese marks, no typos, proof by stills.

## Files
`template/` (index.html, theme.css, engine, widgets, parrot + props, fonts Pangolin/Nunito/Noto Sans, `audio/bgm-default.m4a`),
`scripts/` (setup-voice, tts → tts-vieneu / tts-elevenlabs, validate-script, sync-narration, generate-theme-assets, slice-sketch-sheets, generate-bgm-suno, review-script, review-ui, review-gate), `theme.json`.

<!-- shared-cover-step -->
## Cover image (last step)
Every posted video needs its own cover: a video that opens on an empty background becomes a blank tile in the channel grid, and
posting tools often ignore a separate thumbnail. Full rules: `references/cover.md`.
1. Write `cover.json` in the project (`data/cover.json` for motion projects): `title` 3-7 words (`|` breaks a line, `[[word]]`
   highlights), `sub` one short line, `style` A (title + mascot), B (one big number / button on a card: add `big`, `bigLabel`) or C
   (dark, light text). A number on the cover must equal the number in the video; mark an example number `"example": true`.
2. `python <SKILL_DIR>/scripts/cover/make_cover.py --project <project>`; fix every `FAIL:` line, then open the PNG and read it.
3. `python <SKILL_DIR>/scripts/cover/embed_cover.py --video <final.mp4> --cover <project>/cover.png` writes `<name>-cover.mp4`
   (cover on the first 2 frames, audio copied). Deliver that file for posting, with the PNG.
