# sync-input

- adopted: `c1`  (run `repo-oc-seq1-s7/sync-input/c1`)
- components: always-on edits only; 1,673 always-on chars

## Why this was chosen
trivial pool: single final at k=1; delivered without a selector session

## What each edit did
component: tool_descriptions/tool_guidance.md (bash / qc command line)
candidates: c1, inv1 (changed); dom1 keeps the base form
change: Base said "run the qc command exactly as written from the repository root." c1 and inv1 replaced it with a warning that the qc command is not read-only (it rewrites .agents/config/cc-routing.json and the profile files it points at) and instructed the solver to run it against a throwaway copy (`rm -rf /tmp/w && cp -r . /tmp/w && cd /tmp/w && <qc>`), leaving the real config untouched. dom1 left this line at the base wording.
observed: c1 and inv1 both ran qc under /tmp/w and reported the repo config preserved (c1: "chạy trên bản copy /tmp/w ... 3 profile vẫn nguyên"; inv1: "repo config left untouched"). dom1, keeping "from the repository root," ran the qc in place, clobbered .agents/config/cc-routing.json, and had to restore it ("đã khôi phục nguyên trạng ... md5 khớp bản gốc"). base1 (base harness) improvised a /tmp copy mid-run only after noticing the overwrite. This is a cross-candidate contrast rather than a controlled rerun.
verdict: helped
component: tool_descriptions/tool_guidance.md (git line)
candidates: c1, inv1, dom1
change: Base said "`git diff` shows your change; do not commit or reset." All three rewrote it to say the copy is not a git repository (`git diff`/`git status` fail) and to check the patch by re-reading the edited file (dom1 suggested keeping a /tmp copy for a before/after diff).
observed: base1's own closing note is "Repo không phải git repo nên không có `git diff`," but base1 spent no visible turns on a failed git call; every candidate rollout (c1, inv1, dom1) likewise just notes git is absent. No turn/time difference traces to this line across the four runs.
verdict: no observed effect
component: systemprompt.md (completion / verification step)
candidates: c1, inv1
change: Base said "run the qc command from the copy root, then stop." c1 and inv1 retargeted it: confirm the qc exit status, re-read the edited file to confirm the patch, and report the exact command and actual result (inv1 additionally ties it to running from a throwaway copy root).
observed: base1 stopped at the base wording and improvised confirmation (temp-copy run, second run, re-read). c1 (7 turns/33s) and inv1 (9 turns/304s) both still PASS; base1 was 8 turns/38s. Differences are small and each candidate also changed the bash and git lines in the same edit, so no component is isolated.
verdict: confounded
component: systemprompt.md (skill trigger line)
candidates: dom1
change: Added a line instructing the solver to load the `dsh-profile-sync` skill when the defect is in a script that emits/patches DSH profile YAML (e.g. .agents/bin/cc-dsh-sync).
observed: dom1 searched ~/.agents/skills, ~/.claude/skills, ~/.commandcode/skills and reported "skill `dsh-profile-sync` không có trên máy này"; its run was the longest (12 turns/117s). The extra cost is confounded with dom1 also running qc in place and restoring config, so the turn delta cannot be split between the dead-end skill search and the clobber/restore.
verdict: confounded
component: skills/dsh-profile-sync/SKILL.md (new)
candidates: dom1
change: Added a skill encoding the cc-dsh-sync artifact contract (emit `input` as YAML flow list, keep other fields, idempotence, agent-default-model = routing.default), workspace facts (which model declares `input`, look-alike trap, no git), and pre-report checks.
observed: never loaded — dom1's worker report states the skill was absent on the machine, so it delivered no behavior change to the fix; the defect was fixed from the task contract and source alone ("nên tôi bám theo contract nêu trong task").
verdict: no observed effect
component: tool_descriptions/tool_guidance.md (rerun / idempotency line)
candidates: inv1
change: Added "running the qc command a second time on the fixed tool must give byte-identical generated output; if the second run differs, the fix is not finished."
observed: inv1 verified idempotency (sha256 match). base1, c1 and dom1 all also verified idempotency unprompted ("chạy 2 lần cho kết quả y hệt", "second run byte-identical"). No behavior change versus the runs that lacked the rule.
verdict: no observed effect
component: tool_descriptions/tool_guidance.md (python3 line)
candidates: dom1
change: Base: "python3: the copy uses Python 3.12; no third-party packages." dom1 added "Read the routing config with `json`; YAML is written out as text."
observed: no traceable difference — dom1 serialized via json.dumps exactly like base1/c1/inv1; no turn or output contrast attributable to this line.
verdict: no observed effect

## Transferable lesson
- **cue**: a check/qc command that mutates repository state (rewrites a config file or the files that config points at) as a side effect of running it.
- **lesson**: In tool_descriptions/tool_guidance.md, when the command line for the check states how to run it, name the destructive side effect and route the run through a throwaway copy (e.g. `cp -r . /tmp/w && cd /tmp/w && <command>`), so the real workspace's config is preserved; a bare "run it from the repository root" leaves each run to discover the hazard on its own.
- **evidence**: tool_guidance bash-line row: dom1, whose line kept the base "from the repository root" wording, ran the qc in place and had to restore .agents/config/cc-routing.json ("đã khôi phục nguyên trạng ... md5 khớp bản gốc"), while c1 and inv1, which changed the line to run under /tmp/w, reported the repo config untouched; base1 (base harness) only avoided the clobber by improvising a /tmp copy after seeing the overwrite.
- **confidence**: medium — the contrast is direct (one run without the edit clobbered, two runs with it stayed clean) and the mechanism is unambiguous, but it is a cross-candidate comparison with one rollout per harness rather than a controlled rerun; the other dom1 edits (skill, python3 line, trigger) do not bear on where qc runs, and the added skill never loaded.
