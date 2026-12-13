// Storyboard validation of the camera transitions (zoom-into, match, implode): a theme opts in through theme.json
// "transitionTypes"; neighbouring scenes with the same explicit transition only warn.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { validateStoryboard } from "../lib/check-storyboard.mjs";

const themes = resolve(dirname(fileURLToPath(import.meta.url)), "../../../themes");
const agentPath = join(themes, "agent-diagram-9x16/theme.json");
const kitOnly = { skip: existsSync(agentPath) ? false : "repo-only: needs kits/motion-kit/themes" };
const KINDS = ["zoom-into", "match", "implode"];

const voiced = (ids) => ids.map((id) => ({ id, start: 0, end: 4, lines: [{ words: [["spoken", "spoken", 1, 2]] }] }));
const board = (...rows) => ({ scenes: rows.map(([id, transition]) => ({ id, type: "statement", text: "x", ...(transition ? { transition } : {}) })) });

test("agent-diagram accepts the three camera kinds and still rejects unknown ones", kitOnly, () => {
  const theme = { ...JSON.parse(readFileSync(join(themes, "_ink-paper-shared/theme.json"), "utf8")), ...JSON.parse(readFileSync(agentPath, "utf8")) };
  for (const kind of KINDS) {
    const { errors } = validateStoryboard(board(["a"], ["b", kind]), voiced(["a", "b"]), { theme });
    assert.deepEqual(errors, [], kind);
  }
  assert.ok(validateStoryboard(board(["a"], ["b", "teleport"]), voiced(["a", "b"]), { theme }).errors.some((e) => /unknown transition "teleport"/.test(e)));
});

test("a theme that has not opted in does not accept the camera kinds", kitOnly, () => {
  const ink = JSON.parse(readFileSync(join(themes, "_ink-paper-shared/theme.json"), "utf8"));
  for (const kind of KINDS) {
    const { errors } = validateStoryboard(board(["a"], ["b", kind]), voiced(["a", "b"]), { theme: ink });
    assert.ok(errors.some((e) => e.includes(`unknown transition "${kind}"`)), kind);
  }
});

test("two neighbouring scenes with the same explicit transition warn (not fail); different or separated ones do not", () => {
  const theme = { transitionTypes: ["none", "lift", ...KINDS], sceneTypes: ["statement"] };
  const ids = ["a", "b", "c", "d"];
  const run = (...t) => validateStoryboard(board(...ids.map((id, i) => [id, t[i]])), voiced(ids), { theme });
  const same = run(null, "implode", "implode", null);
  assert.deepEqual(same.errors, []);
  assert.deepEqual(same.warnings.filter((w) => /same transition/.test(w)), ['c: same transition "implode" as the scene before; vary the kind']);
  assert.deepEqual(run(null, "implode", "match", "zoom-into").warnings, []);
  assert.deepEqual(run(null, "implode", null, "implode").warnings, []);
  assert.deepEqual(run(null, "none", "none", null).warnings, []); // "none" repeats freely
});
