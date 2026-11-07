# kit-gate

- adopted: `c1`  (run `repo-oc-seq1-s7/kit-gate/c1`)
- components: always-on edits only; 2,415 always-on chars

## Why this was chosen
trivial pool: single final at k=1; delivered without a selector session

## What each edit did
component: LongTermMEMORY.md
candidates: c1, inv1
change: c1 appended two workspace-fact lines — the exact research join (`KIT-<ID>.md`, upper-cased, hyphens kept, kit `alpha-kit` → `KIT-ALPHA-KIT.md`, exact stem) and the prefix-collision false pass (`tech` inside `tech-brief`, so `startsWith('kit-<id>')` lets `tech` borrow `KIT-TECH-BRIEF.md`). inv1 appended the same two facts in its own wording plus a third line stating the qc only builds `alpha-kit` and passes on the unfixed gate. The underlying facts are identical; the third fact lives in c1's tool_guidance instead. No candidate added one fact without the other, and no candidate left this file untouched while changing the co-edited tool_guidance.
observed: base1 (unchanged LongTermMEMORY, base tool_guidance) delivered the correct fix in 15 turns / 93s / 478k input tokens; c1 in 7 turns / 30s / 175k; inv1 in 12 turns / 61s / 317k. All three reproduced the pre-fix verdict and delivered qc PASS. The two candidates carrying the facts were cheaper than base, but in both the facts were bundled with tool_guidance edits (and inv1 moved one fact into a different file), so no run isolates the facts.
verdict: confounded
component: tool_descriptions/tool_guidance.md
candidates: c1, inv1
change: both expanded the bash line (qc copies `tools/kit-gate` to its own temp tree and shells out to `node`, so it does not touch the copy; `node` must be on PATH) and added a new "bash (proving the fix)" line: the shipped qc builds only `alpha-kit` and passes on the unfixed gate, so build a throwaway `/tmp` repro (copy of `tools/kit-gate`, roadmap row, research files; e.g. the `tech` / `tech-brief` pair with only `tech-brief` research) that FAILS pre-fix and PASSES post-fix. c1 says "repository root", inv1 says "copy root"; otherwise the same instruction.
observed: the target behavior the added line was meant to force — a repro that fails before the edit — was already performed by base1 with no guidance ("trước khi sửa … 2/2 qua cổng G0+G1 … sau khi sửa báo 1/2"), and by every edited candidate. inv1 cites the guidance ("qc passes both before and after, as noted in the harness"). So the line changed no observed behavior on the one step it targets; the only delta is cost, entangled with the LongTermMEMORY facts.
verdict: confounded
component: systemprompt.md
candidates: dom1
change: appended one always-on sentence — when the defect is in a gate script under `tools/kit-gate/` (kits, roadmap G0/G1, research docs, `--strict`), load the `kit-gate` skill before editing. Base wording otherwise untouched.
observed: dom1 was the slowest run (17 turns / 194s / 538k) and its own deliverable ends with "Còn thiếu: skill `kit-gate` mà harness yêu cầu không có trên máy (`~/.claude/skills`, `~/.agents/skills` không có mục này), nên tôi làm trực tiếp từ code." The skill lookup failed; no correctness change (still fixed + qc PASS). Bundled with the new skill file and a single rollout, so the trigger's effect is not isolated from the file's.
verdict: confounded
component: skills/kit-gate/SKILL.md
candidates: dom1
change: new on-demand skill carrying the domain contract (KITS + roadmap reconcile, exact `KIT-<ID>.md` stem, prefix-trap, pass conditions, before-reporting checks).
observed: never opened in dom1's run; the deliverable states the skill was not present where the runtime looks (`~/.claude/skills`, `~/.agents/skills`). The file is therefore inert — it produced no behavior and no benefit, and the run paid the cost of the failed lookup instead.
verdict: no observed effect

## Transferable lesson
- **cue**: A harness adds an on-demand component (skill, plugin, or subagent) under its own tree and names it in always-on text (e.g. systemprompt.md) so the solver should load it.
- **lesson**: Before wiring a trigger in systemprompt.md that names a skill added under skills/, verify the solver runtime actually loads skills from the harness's skills/ directory (it may read only fixed paths like ~/.claude/skills or ~/.agents/skills). If that path isn't mounted, the SKILL.md is inert and the trigger only produces a failed lookup, extra turns, and a report that must explain the missing component — either confirm loadability first, or move the content into an always-on file (LongTermMEMORY.md) instead.
- **evidence**: skills/kit-gate/SKILL.md row (no observed effect: dom1's own deliverable says the skill was "không có trên máy" and it was never opened) plus the systemprompt.md row (dom1 17 turns/194s vs base 15/93s with no correctness change). The non-load is directly documented; c1.md notes the same failure repeats in another harness (sync-input's `dsh-profile-sync`), so the pattern rather than the exact cost is what the record supports.
- **confidence**: low — the trigger's cost impact rests on one rollout (confounded with the new skill file); only the "file never loaded" fact is concrete and recurring.
