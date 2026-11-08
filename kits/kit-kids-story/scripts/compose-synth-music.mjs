// Free music bed from the project's own scene timing: no API key, no beat detection, no arrangement step.
// data/music-plan.json {"source": "synth"} -> this script (also run by `generate-sfx-and-music.mjs music`):
//   1. picks the drop scene (music-plan "dropScene", else the storyboard scene marked "climax": true, else ~60 % in)
//   2. picks the tempo whose scene cuts put that scene on a downbeat (or uses music-plan "tempo")
//   3. writes data/synth-score.json (calm -> drive -> break -> pulse drop -> calm outro), renders it with the synth
//      in scripts/lib/shared-audio to assets/audio/music/bgm-raw.wav (+ beats.json, exact to the sample)
//   4. writes data/music-arrangement.json {"synth": true, bpm, beat0: 0} so build-timeline reads the exact grid, and
//      sets drops / kick / the drop scene's anchor in data/timeline-config.json where you have not set them yourself
//   5. renders the synth sound effects once as assets/audio/sfx/synth-<name>.mp3 for data/cues.json
// Needs data/script.json + data/vo-lines.json (run align-voiceover first). Rewrites its outputs on every run.
// Usage: node scripts/compose-synth-music.mjs [--dry] [--force]    (--force searches the tempo again)
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, projectRoot, readJson, readJsonIf, round, writeJson } from "./lib/project-io.mjs";
import { scheduleVoiceLines } from "./lib/schedule-voice-lines.mjs";
import { buildScore, chooseTempo, seedFromSlug } from "./lib/synth-music-plan.mjs";
import { loadTimeline } from "./lib/timeline-config.mjs";

const MUSIC_DIR = "assets/audio/music";
const SFX_NAMES = ["whoosh", "riser", "impact", "pop", "tick", "success", "error"];

/** The synth is copied into a built skill (scripts/lib/shared-audio); in the kit source it is kits/shared-audio. */
async function loadSynth() {
  const here = (rel) => new URL(rel, import.meta.url);
  const dir = existsSync(fileURLToPath(here("./lib/shared-audio/synth-bed.mjs"))) ? "./lib/shared-audio/" : "../../../shared-audio/";
  const [bed, sfx, score] = await Promise.all([import(here(`${dir}synth-bed.mjs`)), import(here(`${dir}sfx.mjs`)), import(here(`${dir}lib/score.mjs`))]);
  return { writeBed: bed.writeBed, writeSfx: sfx.writeSfx, validateScore: score.validateScore };
}

/** scheduleVoiceLines without its console warnings (a candidate tempo may clip a line; the chosen one is re-run loudly). */
function quietSchedule(script, vo, root, bpm, anchors) {
  const warn = console.warn;
  console.warn = () => {};
  try {
    return scheduleVoiceLines(script, vo, loadTimeline(root, { bpm, beat0: 0, arrangement: null, anchors }));
  } finally {
    console.warn = warn;
  }
}

export async function composeSynthMusic(root, { dry = false, force = false, log = console.log } = {}) {
  const plan = readJsonIf(root, "data/music-plan.json", {});
  if (plan.source !== "synth") throw new Error('data/music-plan.json must have "source": "synth"');
  if (!existsSync(join(root, "data/vo-lines.json"))) throw new Error("data/vo-lines.json is missing: run align-voiceover first (the drop is placed from the scene timing)");
  const script = readJson(root, "data/script.json");
  const vo = readJson(root, "data/vo-lines.json");
  const rawCfg = readJson(root, "data/timeline-config.json");
  const previous = readJsonIf(root, "data/music-arrangement.json");
  // --force searches the tempo again: drop the cut anchor a previous run pinned, or it would fix the old beat
  const anchors = structuredClone(rawCfg.anchors || {});
  const old = previous?.synth ? previous.dropScene : null;
  if (force && old && JSON.stringify(anchors[old]?.scene) === JSON.stringify({ beat: previous.dropBeat })) delete anchors[old].scene;
  const cfg = loadTimeline(root, { arrangement: null, anchors }).cfg;
  const storyboard = readJsonIf(root, "data/storyboard.json");

  // a tempo from the plan wins; else keep the one a previous run chose (stable re-runs), else search
  let fixedBpm = plan.tempo ?? (!force && previous?.synth ? previous.bpm : undefined);
  if (fixedBpm !== undefined && !(Number.isInteger(fixedBpm) && fixedBpm >= 60 && fixedBpm <= 180)) throw new Error("music-plan tempo must be a whole BPM from 60 to 180");
  const pick = chooseTempo({
    schedule: (bpm) => quietSchedule(script, vo, root, bpm, anchors), storyboard, duration: cfg.duration, explicitDrop: plan.dropScene, fixedBpm,
  });
  const { bpm, dropScene } = pick;
  const { writeBed, writeSfx, validateScore } = await loadSynth();
  const barLen = 240 / bpm;
  const anchored = anchors[dropScene.id]?.scene != null; // the author already pinned this cut: keep it
  const align = pick;
  const outro = pick.scenes.find((s) => s.outro);
  const { score, kick, dropBeat, outroBeat } = buildScore({
    bpm, duration: cfg.duration, dropBar: align.bar, outroSceneStart: outro?.start,
    seed: plan.seed ?? seedFromSlug(basename(root)), key: plan.key, chords: plan.chords, chordBars: plan.chordBars,
  });
  const faults = validateScore(score);
  if (faults.length) throw new Error(`synth score invalid:\n${faults.join("\n")}`);

  log(`synth music: ${bpm} BPM, ${score.bars} bars (${round(score.bars * barLen, 2)} s), drop scene ${dropScene.id}`);
  log(`  scene cut b${pick.beat} (${round(dropScene.start, 2)} s) -> downbeat b${align.downbeat} = bar ${align.bar} (${round(align.downbeat * 60 / bpm, 2)} s)` +
    (align.nudgeBeats ? `, ${anchored ? "NOT aligned (your anchor stays):" : "cut nudged by"} ${align.nudgeBeats > 0 ? "+" : ""}${align.nudgeBeats} beat(s)` : ", already on the downbeat"));
  log(`  sections: ${score.sections.map((s) => `${s.name}@${s.bar}+${s.bars}`).join("  ")}`);
  if (dry) return { score, bpm, dropScene: dropScene.id, align };

  writeJson(root, "data/synth-score.json", score, 2);
  const work = join(root, MUSIC_DIR, ".synth-work");
  try {
    const r = writeBed(score, work, "wav");
    mkdirSync(join(root, MUSIC_DIR), { recursive: true });
    copyFileSync(join(work, "bgm.wav"), join(root, MUSIC_DIR, "bgm-raw.wav"));
    copyFileSync(join(work, "beats.json"), join(root, MUSIC_DIR, "beats.json"));
    log(`  bed -> ${MUSIC_DIR}/bgm-raw.wav (${round(r.duration, 2)} s, rendered in ${round(r.renderMs / 1000, 1)} s)`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  // the exact grid: build-timeline reads bpm/beat0/fadeOut from here, nothing is detected or spliced
  writeJson(root, "data/music-arrangement.json", {
    synth: true, bpm, beat0: 0, dropScene: dropScene.id, dropBeat, output: `${MUSIC_DIR}/bgm-raw.wav`, beats: `${MUSIC_DIR}/beats.json`, segments: [],
    fadeOut: { beat: outroBeat, seconds: round(score.fadeOutBeats * 60 / bpm, 2) },
  }, 2);

  const next = { ...rawCfg };
  const set = [];
  const ours = previous?.synth === true; // drops / kick written by an earlier run are ours to refresh
  if (ours || !rawCfg.drops?.length) (next.drops = [dropBeat], set.push(`drops [${dropBeat}]`));
  if (ours || !rawCfg.kick?.length) (next.kick = kick, set.push(`kick ${JSON.stringify(kick)}`));
  if (!anchored) { // pin the drop scene's cut to the downbeat (it stays there if the voice is re-timed)
    next.anchors = { ...anchors, [dropScene.id]: { ...anchors[dropScene.id], scene: { beat: align.downbeat } } };
    set.push(`anchor ${dropScene.id} = beat ${align.downbeat}`);
  }
  if (next.outroBed != null) (next.outroBed = null, set.push("outroBed off (the score has its own calm outro)"));
  if (set.length) {
    writeJson(root, "data/timeline-config.json", next, 1);
    log(`  timeline-config: ${set.join("; ")}`);
  }

  if (plan.sfx !== false) {
    const dir = join(root, "assets/audio/sfx");
    const made = SFX_NAMES.filter((n) => !existsSync(join(dir, `synth-${n}.mp3`)));
    for (const n of made) writeSfx(n, join(dir, `synth-${n}.mp3`));
    if (made.length) log(`  sfx -> assets/audio/sfx/synth-{${made.join(",")}}.mp3 (use "synth-<name>" in data/cues.json)`);
  }
  return { score, bpm, dropScene: dropScene.id, align };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = parseArgs();
  try {
    await composeSynthMusic(projectRoot(import.meta.url), { dry: args.has("--dry"), force: args.has("--force") });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
