// new-project picks data examples (cues, music-plan...) by language and style:
//   X.example.<lang>.<style>.json > X.example.<style>.json > X.example.<lang>.json > X.example.json
// and accepts hyphenated style ids (card-table).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const scripts = join(dirname(fileURLToPath(import.meta.url)), "..");
const core = join(scripts, "..");

function fakeSkill(files) {
  const dir = mkdtempSync(join(tmpdir(), "motion-example-data-"));
  cpSync(scripts, join(dir, "scripts"), { recursive: true, filter: (p) => !/[\/]tests([\/]|$)/.test(p) });
  const theme = { skill_name: "fake", aspect: "landscape-16x9", defaultLanguage: "vi", narration: "none", musicTracks: [], styles: { "card-table": {}, "night-block": {}, plain: {} } };
  writeFileSync(join(dir, "theme.json"), JSON.stringify(theme));
  const pick = (...paths) => paths.find(existsSync);
  cpSync(pick(join(core, "aspect", "landscape-16x9.json"), join(core, "aspect.json")), join(dir, "aspect.json"));
  cpSync(pick(join(core, "brand", "brand.default.json"), join(core, "brand.default.json")), join(dir, "brand.default.json"));
  mkdirSync(join(dir, "template", "data"), { recursive: true });
  writeFileSync(join(dir, "template", "index.html"), '<div data-width="{{WIDTH}}" data-height="{{HEIGHT}}"></div>');
  writeFileSync(join(dir, "template", "data", "timeline-config.example.json"), JSON.stringify({ duration: 30, fps: 30 }));
  for (const [name, tag] of Object.entries(files)) writeFileSync(join(dir, "template", "data", name), JSON.stringify({ tag }));
  return dir;
}
function scaffold(files, ...flags) {
  const skill = fakeSkill(files);
  const target = join(mkdtempSync(join(tmpdir(), "motion-example-out-")), "p");
  const r = spawnSync(process.execPath, [join(skill, "scripts", "new-project.mjs"), target, ...flags], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  const read = (f) => (existsSync(join(target, "data", f)) ? JSON.parse(readFileSync(join(target, "data", f), "utf8")).tag : null);
  return read;
}
const all = {
  "cues.example.json": "generic",
  "cues.example.en.json": "en",
  "cues.example.card-table.json": "card-table",
  "cues.example.en.card-table.json": "en-card-table",
  "cues.example.night-block.json": "night-block",
};

test("hyphenated style id picks its own example", () => {
  assert.equal(scaffold(all, "--language=vi", "--style=card-table")("cues.json"), "card-table");
  assert.equal(scaffold(all, "--language=vi", "--style=night-block")("cues.json"), "night-block");
});

test("language + style beats style, style beats language, language beats generic", () => {
  assert.equal(scaffold(all, "--language=en", "--style=card-table")("cues.json"), "en-card-table");
  assert.equal(scaffold(all, "--language=en", "--style=night-block")("cues.json"), "night-block");
  assert.equal(scaffold(all, "--language=en", "--style=plain")("cues.json"), "en");
  assert.equal(scaffold(all, "--language=vi", "--style=plain")("cues.json"), "generic");
});

test("only a generic example exists: used for any language and style", () => {
  assert.equal(scaffold({ "cues.example.json": "generic" }, "--language=en", "--style=card-table")("cues.json"), "generic");
});

test("style.example.json stays opt-in", () => {
  assert.equal(scaffold({ "style.example.json": "x" }, "--language=vi")("style.json"), null);
});
