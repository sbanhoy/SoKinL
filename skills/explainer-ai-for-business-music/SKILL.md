---
name: explainer-ai-for-business-music
version: 1.1.0
description: >
  SoKinL AI skill: turn one manual business process into a 60–90s vertical (1080x1920) explainer video that shows a
  non-technical business owner how an AI agent / automation takes it over — hours lost, before vs after, how the agent
  works in 3 steps, a sample chat, savings, an everyday analogy, where to start. Pencil-sketch robot style on parchment,
  background music only (no narration, no captions), rendered to MP4 with HyperFrames. The output follows an explicit Vietnamese/English request, otherwise
  the supplied source language, otherwise the prompt language. Use for "làm video giải thích AI agent / tự động hoá /
  chuyển đổi số cho doanh nghiệp", "AI làm thay việc X cho shop/công ty", "explain an AI agent to business owners".
---

# explainer-ai-for-business-music (SoKinL AI)

Fixed story, one process per video: **a day eaten by manual work → before vs after → the agent's 3 steps → a sample
chat → savings → everyday analogy → where to start → closing.** 6–7 scenes. Everything on screen
lives in `script.json`; scripts do the rest.

## Requirements
Node 18+ (`npx hyperframes`), ffmpeg, Python 3.10+ (standard library only). No voice, no API key needed. Optional:
`KEY4U_API_KEY` in `~/.agentvid/keys.env` (one `KEY=VALUE` per line, never commit or print it) for new art or Suno music.
This is the music-only edition; the `-voice` edition adds a free local narrator and karaoke captions.

## Hard rules
1. **Audience = business owners who don't code.** Never put technical words on screen: no API, prompt, token,
   model, LLM, workflow engine, webhook. Use plain actions such as "agent đọc tin nhắn" / "the agent reads messages",
   "tra giá" / "checks the price", "báo lại" / "reports back".
2. Numbers are examples unless the user gives real ones: say "ví dụ" / "example" in the selected language on screen
   (a heading or the outro credit).
   Never promise results. Keep them plausible (hours per day × 22 working days).
3. No real brand names or logos (write "mạng xã hội" / "social network", "ứng dụng chat" / "chat app", not a product
   name). Write your own wording.
4. Never edit `<SKILL_DIR>/template`; copy it. On Windows pass non-ASCII text through files written with your file tool
   (shell heredocs can corrupt Vietnamese), and run scripts with `python`.

## Workflow (~6–8 min incl. render)
```bash
cp -r <SKILL_DIR>/template <project>                                    # 1. project (e.g. projects/explainer/<slug>)
# 2. Choose script.json `language`: explicit user request → source language → prompt language; then write <project>/script.json (schema below) — start from the sample already in the copy
python <SKILL_DIR>/scripts/validate-script.py --project <project> [--target <seconds the user asked for>]   # lengths + duration (fails outside 60–90 s, or > 10% off an asked length; aim for 70–85 s)
ffmpeg -v error -y -i <avatar.png> -vf scale=192:192 <project>/assets/watermark.png   # optional (or copy any 192px PNG)
python <SKILL_DIR>/scripts/sync-narration.py --project <project> [--bgm <music file>]  # 3. timing + music
cd <project> && npx hyperframes lint && npx hyperframes check           # 4. must print "Check passed"
npx hyperframes snapshot --at <times printed by sync>   # open snapshots/contact-sheet*.jpg
npx hyperframes render --quality high --output <slug>-9x16.mp4          # ~3–4 min
```
Expected, ignore: lint warning `nested_structure_needs_subcomposition`; without a watermark file `missing_local_asset`
(add one or delete the `<img id="watermark">` line); `check` "info" lines are hints, not failures; `content_overlap` /
`canvas_overflow` must be inspected at the reported time. Ignore an overlap only when the specific decorative transition
causes it; never blanket-ignore the last half-second. Anything else: fix it.
Set top-level `script.json.language` to `"vi"`, `"en"`, or `"mixed"`; all on-screen text follows that choice. Existing
scripts without the field remain Vietnamese. This edition has no narration or captions in any language.
Re-run sync after any script.json change. **Length** comes from the screen text: each scene stays long enough to read it
(≈ 5 syllables per second + 2.5 s of animation, 7–11 s), intro 7 s, outro 6–9 s. Shorter video = fewer scenes or less text.
**Music:** the bundled calm lo-fi bed is used automatically. The user's own track: `--bgm <file>` (loops if short).
New track (needs Key4u): `python <SKILL_DIR>/scripts/generate-bgm-suno.py --out-dir <project>/assets/audio --prompt
"<genre, instruments, mood, instrumental>"`, then put the chosen file at `<project>/assets/audio/bgm-source.m4a`.

## Review gates (mandatory, before render)
Authoring and review are different jobs: the session that built the video does **not** approve it. Ask another agent
or model (e.g. Codex reviewing a Claude or Antigravity build) to run the gates and report. A video is "rendered" only
after the gates below pass for the **current** `script.json` (a later edit invalidates the stamps).

| Gate | When | Run | Reviewer must |
|---|---|---|---|
| **A content** | after `script.json`, before `sync-narration.py` | `python <SKILL_DIR>/scripts/review-script.py --project <project>` | read `review/content-review.md`, resolve every warning (fix it or write why it is fine), open each cited source, answer the checklist |
| **B UI** | after `sync-narration.py`, before render | `python <SKILL_DIR>/scripts/review-ui.py --project <project> --capture` | open `review/ui-contact-sheet.jpg` and the frames in `snapshots/`, answer the checklist |
| **C render** | after render | open the MP4 at the hook, one frame per scene and the outro | confirm it matches what gate B approved |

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
miscounts its list, no "example"/source credit, a real brand name on screen, missing or stale frames, caption words whose
timing runs backwards); warnings need a written answer in `--notes`, not silence. Gate C is a transcript and caption-timing
check for now (no listening); note that in `--notes`.

### Who reviews when Codex is not installed
Any reviewer works if it is not the builder's own session. In order of preference:
1. **A different model or tool** (Codex, another vendor's CLI) given the report and frames.
2. **A fresh subagent** of your own tool (Claude Code: the Agent tool; no conversation history, only the task below). Name it in the stamp, e.g. `--reviewer "subagent-reviewer"`, and give it this task: *"Review the video project at <project>. Run the gate script, read the report, open every cited source and each frame, answer the checklist item by item, and list every defect with file and field. Do not edit any project file; run the `review-gate.py stamp` command yourself with your own name as reviewer. End with PASS or FAIL."* The builder only fixes and re-runs; it never runs the stamp for it.
3. **The person who requested the video**, reading `review/content-review.md`, `review/ui-contact-sheet.jpg` and, for gate C, the narration transcript and caption timing, and stamping with their own name.

The builder reviewing its own work in the same session is not a review: `--reviewer` must name a different party than `--author`, and `--notes` must say what that party actually opened. The script can only compare the two names: this is procedural separation, not proof of identity, so keep the stamps honest.

## Output language
Choose one language before writing `script.json`: an explicit user request wins; otherwise follow the supplied source
content; otherwise follow the user's prompt. If those signals conflict or are unclear, ask once; if there is no answer,
default to Vietnamese. Set top-level `language` to `"vi"` or `"en"`, and write every on-screen field in that language.
Use `"mixed"` only when the user asks for bilingual content or the source meaningfully mixes both languages.

## script.json
Script schema version `"1.1"` (optional top-level `schemaVersion`; omission accepts legacy scripts).
Both music and voice variants use skill version `1.1.0`; the previous unversioned release is treated as `1.0.0`.

Top-level `language` (`"vi"` | `"en"` | `"mixed"`), `title` (≤ 22 chars, the process: "AI trả lời inbox" / "AI answers inbox"),
`subtitle` (≤ 30), `intro {prompt ≤ 32, line1 ≤ 18, line2a ≤ 16, line2b ≤ 20}`,
`labels {before, after}` (each ≤ 24 chars; for example `"Trước đây"` / `"Với AI agent"` or `"Before"` / `"With an AI agent"`), `scenes[]` (6–7),
`outro {line1 ≤ 18, line2 ≤ 20, line3 ≤ 28, credit ≤ 55}` — text must fit inside the selected content bounds.
Intro = notifications pile up: `prompt` is the first notification (its first number becomes the unread counter, e.g. "Inbox: 57 tin nhắn chưa đọc"), a clock spins, then the hook `line1` / `line2a line2b`, then the title + `subtitle`. Outro: `line1`, `line2`, then `line3` on a big "start" button.
Scene: `title` (≤ 24 chars), `pose` (`map` | `magnifier` | `confused` | `cheer`), optional `prop` (only with `stat` and
`checklist`: `workflow` | `invoices` | `clock` | `counter` | `inbox` | `phone`), `widget`, `before` (the pain, ≤ 40 chars),
`after` (the gain, ≤ 36 chars — its box is narrower).

| widget `kind` | fields | use for |
|---|---|---|
| `day-timeline` | `heading`, `start`/`end` (hours, e.g. 8/18), `blocks[{from, to, label ≤ 18}]` (1–4), `summary` ≤ 26 | hours lost in one day |
| `before-after` | `left{title, items[2–4] ≤ 22, total ≤ 10}`, `right{…}` | manual vs agent: steps + time |
| `flow-3step` | `heading`, `steps[3]{icon, title ≤ 12, text ≤ 34}`; icon: `inbox gear report chat doc check clock money cart phone` | how the agent works |
| `chat` | `heading`, `them`/`me` names, `messages[2–4]{from: them\|me, text ≤ 60}` | a real-looking exchange |
| `stat` | `heading`, `items[{value, to?, suffix, label, prefix?, decimals?}]` (1–2; `to` = range "5–7"; number + suffix ≤ 11 chars) | hours / money saved |
| `analogy` | `heading?` (optional, never the scene title), `left ≤ 14`, `right ≤ 24`, `points[2–3]{text ≤ 34, ok}` (ok:false = limit) | agent ≈ everyday thing |
| `checklist` | `heading`, `items[2–4]` (≤ 34 chars) | first steps |
| `load-meter` | `heading?`, `items[3–6]` (≤ 20, task slips piling up), `meter{label ≤ 14, from, to}` (%, ≥ 80 ends red) | one person drowning in manual work |
| `fan-out` | `agent?` (≤ 4, default "AI"), `helpers[2–3]{label ≤ 14}`, `serial{label ≤ 14, value ≤ 10}`, `parallel{label, value, ratio?}` | agent splits a job, parallel vs one by one |
| `delegate-split` | `stamp` ≤ 20, `left{title ≤ 16, items[2–3] ≤ 22}` (give to AI), `right{…}` (keep for people) | what to automate vs keep |
Use at least 5 different widgets. `heading` ≤ 36 chars (≤ 30 with a prop). No `prop` on the other widgets (they use the full card).
**Layout per scene** (optional scene field `layout`): `notes` (card + two notes + mascot), `card` (a bigger card, only the
`after` line — `before` is still required but not shown —, small mascot: for dense widgets), `speaker` (big mascot + speech bubble with `before` small and `after` big).
Default in this theme: `speaker`. Mix 2 layouts in a video for rhythm.

## Publication bounds (AI-business variants only)
Optional top-level `safeZone`, schema `1.1`:
`{preset: "universal"|"tiktok"|"instagram-reels"|"youtube-shorts"|"custom", insets?: {top,right,bottom,left}, guides?: false}`.
Canvas stays 1080×1920; background/transition fills stay full bleed. Titles, cards, notes, captions and watermark
use the content rectangle. Omitted `safeZone` or `preset` selects `universal`, intentionally moving the previous
canvas-edge content inward. Insets are finite nonnegative integer canvas pixels; specified sides override the preset.
`custom` requires all four sides. Leave at least 640×1180 readable pixels; dense content may still require shorter text.

| preset | top | right | bottom | left |
|---|---:|---:|---:|---:|
| universal | 150 | 180 | 340 | 80 |
| tiktok | 140 | 160 | 340 | 80 |
| instagram-reels | 150 | 140 | 320 | 80 |
| youtube-shorts | 120 | 180 | 300 | 80 |

These are editable working design margins, not immutable official platform UI boundaries; inspect the target placement.
For example: `"safeZone":{"preset":"tiktok","insets":{"bottom":360},"guides":false}`.
Custom example: `"safeZone":{"preset":"custom","insets":{"top":100,"right":120,"bottom":280,"left":80}}`.
`guides:true` draws a preview boundary; default is false. Set it to false before any delivery render.
Other explainer themes retain their original layout; this option is supported only by the two AI-business variants.

## New art (optional)
Style, robot and poses are locked in `<SKILL_DIR>/theme.json`. New props for another industry (~70s, needs Key4u):
```bash
python <SKILL_DIR>/scripts/generate-theme-assets.py --theme <SKILL_DIR>/theme.json --out-dir <project>/assets --only props \
  --props "truck: a delivery truck|crate: a wooden crate|forklift: a forklift|tablet: a tablet on a stand|form: a paper form|bell: a service bell"
```
Look at the cut-outs before use; `prop` = the name before the colon.

## Check before render
The number in the intro hook must equal the one shown later (e.g. the timeline total or the stat).
Snapshot each section 1 s before it ends (everything has appeared by then): no text overflowing a box or a bubble,
day-timeline labels not colliding, all characters intact
(especially Vietnamese diacritics), numbers identical across scenes,
no technical jargon anywhere on screen.
Also sample intermediate reveals and final count-up values with the layout check below.
Character limits are authoring ceilings, not a guarantee that every combination fits; `[layout-fit]` errors identify
the scene/field to shorten. Comparison footers share a baseline and chat includes sender labels in its height budget.
After `await window.ExplainerReady` in a browser, run `window.ExplainerCheckLayout()` and require an empty result.
Automatic checks sample every caption cue at a stable visible time, section reveals/end states, and final numeric
count-up values after fonts/images settle. Supply extra seconds to `window.ExplainerCheckLayout([3, 5, ...])` for
custom choreography. `[text-wrap]`, `[text-balance]`, `[layout-fit]`, `[containment]`, `[collision]` and `[safe-zone]`
name the failing scene/field: shorten or reword it, then check again. Never hide/truncate text or shrink below its floor.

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

## Files
`template/` (index.html, theme.css, engine, widgets, robot + props, plank title, fonts Mali/Be Vietnam Pro, `audio/bgm-default.m4a`),
`scripts/` (validate-script, sync-narration, generate-bgm-suno, generate-theme-assets, slice-sketch-sheets, review-script, review-ui, review-gate), `theme.json`.
