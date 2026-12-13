// Synth music option: the plan puts the drop scene on a downbeat, the score's drop bar is that downbeat, and the
// files compose-synth-music.mjs writes give build-timeline an exact grid (no detection, no splice).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { composeSynthMusic } from "../compose-synth-music.mjs";
import { scheduleVoiceLines } from "../lib/schedule-voice-lines.mjs";
import { buildScore, chooseTempo, dropAlignment, pickDropScene, seedFromSlug } from "../lib/synth-music-plan.mjs";
import { loadTimeline } from "../lib/timeline-config.mjs";

// the score validator of the shared synth: scripts/lib/shared-audio in a built skill, kits/shared-audio in the kit source
const here = (rel) => new URL(rel, import.meta.url);
const { validateScore } = await import(existsSync(fileURLToPath(here("../lib/shared-audio/lib/score.mjs"))) ? "../lib/shared-audio/lib/score.mjs" : "../../../../shared-audio/lib/score.mjs");

const scene = (id, start, extra = {}) => ({ id, start, end: start + 5, outro: false, lines: [{ segEnd: start + 3 }], ...extra });

test("seed from the project name is stable and distinguishes projects", () => {
  assert.equal(seedFromSlug("claude-code-hooks"), seedFromSlug("claude-code-hooks"));
  assert.notEqual(seedFromSlug("claude-code-hooks"), seedFromSlug("claude-code-hook"));
  assert.ok(Number.isInteger(seedFromSlug("x")) && seedFromSlug("x") >= 0);
});

test("drop scene: explicit id, then storyboard climax, then the scene nearest 60 %, never the first or the outro", () => {
  const scenes = [scene("a", 0), scene("b", 8), scene("c", 18), scene("d", 28), scene("e", 40, { outro: true })];
  assert.equal(pickDropScene(scenes, null, { duration: 50 }).id, "d"); // 30 s = 60 % of 50: d starts at 28
  assert.equal(pickDropScene(scenes, { scenes: [{ id: "b", climax: true }] }, { duration: 50 }).id, "b");
  assert.equal(pickDropScene(scenes, { scenes: [{ id: "c", drop: true }] }, { duration: 50 }).id, "c");
  assert.equal(pickDropScene(scenes, { scenes: [{ id: "b", climax: true }] }, { duration: 50, explicit: "c" }).id, "c");
  assert.throws(() => pickDropScene(scenes, null, { duration: 50, explicit: "zzz" }), /not a scene/);
  assert.throws(() => pickDropScene([scene("a", 0)], null, { duration: 10 }), /after the first/);
  assert.notEqual(pickDropScene(scenes, { scenes: [{ id: "a", climax: true }] }, { duration: 50 }).id, "a"); // first scene ignored
});

test("alignment numbers: cut beat, nearest downbeat, nudge", () => {
  // 120 BPM: beat = 0.5 s. 24.5 s = beat 49 -> downbeat 48 (bar 12), nudge -1
  assert.deepEqual(dropAlignment(24.5, 120), { beat: 49, downbeat: 48, bar: 12, nudgeBeats: -1 });
  assert.deepEqual(dropAlignment(24.0, 120), { beat: 48, downbeat: 48, bar: 12, nudgeBeats: 0 });
  assert.equal(dropAlignment(25.5, 120).nudgeBeats, 1); // beat 51 -> 52
});

test("tempo search lands the drop scene on a downbeat and leaves room before and after", () => {
  // scene cuts are on beats of the candidate tempo: first cut at the first beat after 24.3 s
  const schedule = (bpm) => {
    const beat = 60 / bpm;
    const at = (t) => Math.ceil(t / beat - 1e-6) * beat;
    return [scene("a", 0), scene("b", at(8)), scene("c", at(16)), scene("d", at(24.3)), scene("e", at(34), { outro: true })];
  };
  const pick = chooseTempo({ schedule, storyboard: { scenes: [{ id: "d", climax: true }] }, duration: 44 });
  assert.equal(pick.dropScene.id, "d");
  assert.equal(pick.nudgeBeats, 0, `tempo ${pick.bpm} should need no nudge`);
  assert.equal(pick.downbeat % 4, 0);
  assert.equal(pick.bar * 4, pick.downbeat);
  assert.ok(pick.bpm >= 96 && pick.bpm <= 128);
  assert.ok(Math.abs(pick.dropScene.start - pick.downbeat * 60 / pick.bpm) < 1e-9);
  // a fixed tempo is used as is
  assert.equal(chooseTempo({ schedule, storyboard: null, duration: 44, explicitDrop: "d", fixedBpm: 100 }).bpm, 100);
  // no tempo leaves 2 bars of intro: a drop scene that starts at 1 s fails clearly
  assert.throws(() => chooseTempo({ schedule: () => [scene("a", 0), scene("b", 1)], storyboard: null, duration: 40, explicitDrop: "b" }), /no tempo/);
});

test("score: calm -> drive -> break -> drop -> outro, contiguous, drop on the right bar, valid for the synth", () => {
  const { score, kick, dropBeat, outroBeat } = buildScore({ bpm: 108, duration: 47, dropBar: 11, outroSceneStart: 37.78, seed: 7 });
  assert.deepEqual(validateScore(score), []);
  assert.deepEqual(score.sections.map((s) => s.name), ["calm", "drive", "break", "drop", "outro"]);
  assert.deepEqual(score.sections.map((s) => [s.bar, s.bars]), [[0, 3], [3, 7], [10, 1], [11, 6], [17, 5]]);
  assert.deepEqual(score.drops, [11]);
  assert.equal(dropBeat, 44);
  assert.equal(outroBeat, 68); // 37.78 s / (240/108) = bar 17
  assert.equal(score.bars, Math.ceil(47 / (240 / 108)));
  assert.deepEqual(kick, [[12, 40], [44, 68]]);
  assert.equal(score.sections.at(-1).pattern, "calm");
  assert.equal(score.sections.find((s) => s.name === "break").pattern, "break");
  // short build: no drive section, calm fills up to the break bar
  const short = buildScore({ bpm: 120, duration: 30, dropBar: 2, seed: 1 });
  assert.deepEqual(validateScore(short.score), []);
  assert.deepEqual(short.score.sections.map((s) => s.name).slice(0, 2), ["calm", "break"]);
  assert.throws(() => buildScore({ bpm: 120, duration: 30, dropBar: 1, seed: 1 }), /too early/);
  assert.throws(() => buildScore({ bpm: 120, duration: 30, dropBar: 14, seed: 1 }), /no room/);
});

/** a throwaway project: n voiced scenes of ~3 s each, the last one is the outro */
function makeProject(extra = {}) {
  const root = mkdtempSync(join(tmpdir(), "synth-music-"));
  mkdirSync(join(root, "data"), { recursive: true });
  const ids = ["s1", "s2", "s3", "s4", "s5", "s6"];
  const word = (s) => ({ t: "w", s, e: s + 0.5 });
  writeFileSync(join(root, "data/script.json"), JSON.stringify({ language: "en", scenes: ids.map((id, i) => ({ id, ...(i === 5 ? { outro: true } : {}), lines: [{ text: "w w w" }] })) }));
  writeFileSync(join(root, "data/vo-lines.json"), JSON.stringify(Object.fromEntries(ids.map((id) => [id, { lines: [{ start: 0.2, end: 3.0, words: [word(0.2), word(1.0), word(2.4)] }] }]))));
  writeFileSync(join(root, "data/timeline-config.json"), JSON.stringify({ duration: 36, fps: 30, tempo: 1, cutAfter: 1.2, voLead: 0.6, ...extra.config }));
  writeFileSync(join(root, "data/music-plan.json"), JSON.stringify({ source: "synth", sfx: false, ...extra.plan }));
  writeFileSync(join(root, "data/storyboard.json"), JSON.stringify({ scenes: ids.map((id) => ({ id, type: "x", ...(id === "s4" ? { climax: true } : {}) })) }));
  return root;
}

test("compose: exact grid files, the drop scene starts on the drop downbeat, reruns are stable", async () => {
  const root = makeProject();
  try {
    const out = await composeSynthMusic(root, { log: () => {} });
    assert.equal(out.dropScene, "s4");
    const arr = JSON.parse(readFileSync(join(root, "data/music-arrangement.json"), "utf8"));
    const beats = JSON.parse(readFileSync(join(root, "assets/audio/music/beats.json"), "utf8"));
    const score = JSON.parse(readFileSync(join(root, "data/synth-score.json"), "utf8"));
    assert.equal(arr.synth, true);
    assert.equal(arr.beat0, 0);
    assert.equal(arr.bpm, score.tempo);
    assert.equal(beats.tempo, arr.bpm);
    assert.equal(beats.beats[0], 0);
    beats.beats.forEach((t, i) => assert.ok(Math.abs(t - (i * 60) / arr.bpm) < 1e-9, `beat ${i}`)); // exact, not detected
    // build-timeline's view: scene s4 starts on the drop bar's downbeat (to the frame, far better than +-1)
    const grid = loadTimeline(root);
    const script = JSON.parse(readFileSync(join(root, "data/script.json"), "utf8"));
    const vo = JSON.parse(readFileSync(join(root, "data/vo-lines.json"), "utf8"));
    const s4 = scheduleVoiceLines(script, vo, grid).find((s) => s.id === "s4");
    const dropTime = beats.downbeats[score.drops[0]]; // downbeats[] is one entry per bar
    assert.ok(Math.abs(beats.drops[0] - dropTime) < 1e-9); // beats.json drops are in seconds
    assert.ok(Math.abs(s4.start - dropTime) < 1 / 30, `s4 at ${s4.start}, drop at ${dropTime}`);
    assert.ok(Math.abs(grid.cfg.drops[0] * grid.beatLen - dropTime) < 1e-9);
    assert.ok(grid.cfg.kick.length >= 1);
    assert.equal(grid.outroBeat, arr.fadeOut.beat);
    // the same project composes to the same bytes
    const wav = () => createHash("sha256").update(readFileSync(join(root, "assets/audio/music/bgm-raw.wav"))).digest("hex");
    const first = wav();
    await composeSynthMusic(root, { log: () => {} });
    assert.equal(wav(), first);
    assert.equal(JSON.parse(readFileSync(join(root, "data/music-arrangement.json"), "utf8")).bpm, arr.bpm);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("compose: music-plan tempo and dropScene win; a plan without source synth is refused", async () => {
  const root = makeProject({ plan: { tempo: 100, dropScene: "s3" } });
  try {
    const out = await composeSynthMusic(root, { log: () => {} });
    assert.equal(out.bpm, 100);
    assert.equal(out.dropScene, "s3");
    writeFileSync(join(root, "data/music-plan.json"), JSON.stringify({ positive_global_styles: ["x"] }));
    await assert.rejects(() => composeSynthMusic(root, { log: () => {} }), /"source": "synth"/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
