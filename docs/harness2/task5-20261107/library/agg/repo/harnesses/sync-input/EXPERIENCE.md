# sync-input

- adopted: `agg1`  (run `repo-oc-agg1-s7/sync-input/agg1`)
- components: always-on edits only; 1,774 always-on chars

## Why this was chosen
trivial pool: single final at k=1; delivered without a selector session

## What each edit did
component: tool_descriptions/tool_guidance.md
candidates: inv1, dom1, agg1
change: All three edited the `git` line away from "git diff shows your change" to a no-git verification (inv1/agg1: read the function back or diff a generated profile; dom1: re-read or diff against a saved /tmp copy). Separately, the `bash` line: inv1 and agg1 rewrote it to run qc in a scratch copy (`cp -a . /tmp/qc && cd /tmp/qc`) and explained why (qc rewrites `.agents/config/cc-routing.json`); dom1 left the bash line as "run from the repository root."
observed: base1 (base harness, unchanged guidance) already noted `git diff` fails ("Repo không phải git repo") and moved qc to a /tmp copy on its own, PASS in 8 turns/38s. agg1 followed the new prose, running qc in `/tmp/qc` and reporting exit 0, PASS 9/39s. inv1 PASS 6 turns/175s. dom1 kept "run from repo root," ran qc in place, overwrote `.agents/config/cc-routing.json`, and restored it from `__base__` (rollouts/dom1.md worker report). No candidate produced a correctness delta; every run PASSed.
verdict: confounded
component: systemprompt.md
candidates: inv1, dom1, agg1
change: inv1 added an always-on line to run `python3 scripts/verify_dsh_sync.py` and report qc PASS only on the qc command's exit 0; dom1 added an always-on line to load the `dsh-profile-sync` skill before editing; agg1 replaced "run the qc command from the copy root, then stop" with "find the code that produces the wrong output, patch it there," plus the scratch-copy rule and the exit-0 PASS rule.
observed: inv1 worker reported the named script absent from the copy and substituted manual checks (rollouts/inv1.md). dom1 worker reported the named skill absent from repo and `~/.claude/skills`/`~/.agents/skills`, so it could not load; it fell back to re-deriving the fix (rollouts/dom1.md). agg1 worker followed the prose, ran in `/tmp/qc`, exit 0 (rollouts/agg1.md). All four rollouts PASS.
verdict: confounded
component: LongTermMEMORY.md
candidates: inv1
change: Replaced the four generic bullets with task-specific facts: the defect is in `build_models_block` of `.agents/bin/cc-dsh-sync`; only `deepseek/deepseek-v4.1-flash` declares `input` -> `["text","image"]` and `vision-exp` must not get one; the qc command rewrites `.agents/config/cc-routing.json` so run in a scratch copy; the generated profile must carry `agent-default-model` and be idempotent; plus a no-git note.
observed: inv1 completed in 6 turns / 175s / $0.0254 (fewest turns and tokens) vs base1 8 turns / 38s / $0.0345. But inv1 also added a helper script, a systemprompt trigger, and tool-guidance rewrites in the same run, so the cheaper/faster trajectory cannot be attributed to the memory edit.
verdict: confounded
component: skills/dsh-profile-sync/SKILL.md
candidates: dom1
change: New skill file carrying the DSH profile-sync facts and check list, plus a `systemprompt.md` trigger line instructing the worker to load `dsh-profile-sync` before editing.
observed: dom1 worker: "Skill `dsh-profile-sync` không tồn tại trong repo lẫn `~/.claude/skills`, `~/.agents/skills` nên không load được" — the component was not present/loadable in the worker's copy and was silently skipped; the worker re-derived the fix from scratch and the run took 13 turns / 449s / $0.0633 vs base 8 turns / 38s / $0.0345 (rollouts/dom1.md). The unavailability is a deterministic property of the added file; the cost regression is a single rollout.
verdict: hurt
component: scripts/verify_dsh_sync.py
candidates: inv1
change: New helper script plus a `systemprompt.md` line to run `python3 scripts/verify_dsh_sync.py`; tool_guidance also pointed at it.
observed: inv1 worker: "`scripts/verify_dsh_sync.py` không tồn tại trong bản copy nên không thể chạy" — the named helper was absent and it hand-rolled an equivalent check; the run still PASSed in 6 turns / $0.0254, so outcome and cost were unchanged (rollouts/inv1.md). Same mechanical failure as the dom1 skill: the added file did not reach the worker's copy.
verdict: no observed effect

## Transferable lesson
- **cue**: When you are editing an agent harness that exposes editable capability slots (skills/, scripts/, plugins/, sub_agents/) and you are tempted to change solver behavior by dropping a new file into one of those slots and naming it in the prompt.
- **lesson**: Do not rely on a newly added skill or helper script and a prompt pointer to it. In this harness, two independent rollouts reported the named `skills/<name>/SKILL.md` and `scripts/<name>.py` "do not exist in the copy," so the components were silently skipped; put the instruction you actually need into the always-on prose that the worker reads (`systemprompt.md` / `tool_descriptions/tool_guidance.md`), and if you must add a capability file, first confirm it is present in the worker's copy before naming it.
- **evidence**: `skills/dsh-profile-sync/SKILL.md` row (dom1: worker "không tồn tại... nên không load được"; 13 turns/449s) and `scripts/verify_dsh_sync.py` row (inv1: worker "không tồn tại trong bản copy"; hand-rolled equivalent). Positive control is the `systemprompt.md`/`tool_guidance.md` prose rows: agg1's rewritten always-on guidance was followed (worker ran qc in /tmp/qc, exit 0). The "absent" mechanism is corroborated across two candidates; the run-cost/quality differences remain single-rollout and should be read as corroboration, not measured effect.
- **confidence**: medium — the unreachability is a deterministic fact stated in two separate worker reports, but every candidate here is a single rollout and the outcome/quality differences are confounded with the other edits each candidate carried.
