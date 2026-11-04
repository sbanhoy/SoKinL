// Calm lo-fi bed for the tech-brief theme: no key, no drop, deterministic. A news explainer needs music that stays under the
// voice the whole time (the reference has no silence and no climax), so this replaces the core synth plan's drop section.
//   1. reads data/timeline-config.json (duration) and data/music-plan.json ("tempo", "key", "chords", "seed" optional)
//   2. writes data/synth-score.json (pad intro, calm body, pad-only outro) and renders it with scripts/lib/shared-audio
//      -> assets/audio/music/bgm-raw.wav + beats.json (exact grid)
//   3. writes data/music-arrangement.json {"synth": true, bpm, beat0: 0} so build-timeline reads the grid (no beat detection)
//   4. renders the synth sound effects once: assets/audio/sfx/synth-<name>.mp3 (use "synth-<name>" in data/cues.json)
// Usage: node scripts/compose-calm-bed.mjs [--dry]
import { copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, projectRoot, readJson, readJsonIf, round, writeJson } from "./lib/project-io.mjs";

const MUSIC_DIR = "assets/audio/music";
const SFX_NAMES = ["whoosh", "riser", "impact", "pop", "tick", "success", "error"];
const LOFI_CHORDS = ["Am7", "Fmaj7", "C", "G"];

/** Stable 31-bit seed from a project folder name (FNV-1a): a project always gets the same bed. */
export function seedFromSlug(slug) {
  let h = 0x811c9dc5;
  for (const c of String(slug)) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0;
  return h & 0x7fffffff;
}

/** Score for kits/shared-audio: 2 bars of pad, calm body, 2 bars of pad at the end; always covers `duration` plus the final fade. */
export function buildCalmScore({ duration, bpm = 84, seed = 1, key = "Am", chords = LOFI_CHORDS, chordBars = 2 }) {
  if (!(duration > 0)) throw new Error("calm bed: duration must be > 0");
  if (!Number.isInteger(bpm) || bpm < 60 || bpm > 120) throw new Error("calm bed: tempo must be a whole BPM from 60 to 120");
  const barLen = 240 / bpm;
  const bars = Math.max(6, Math.ceil((duration + 3) / barLen));
  const intro = 2;
  const tail = 2;
  const sections = [
    { name: "intro", bar: 0, bars: intro, pattern: "break", energy: 0.4 },
    { name: "body", bar: intro, bars: bars - intro - tail, pattern: "calm", energy: 0.5 },
    { name: "outro", bar: bars - tail, bars: tail, pattern: "break", energy: 0.4 },
  ];
  return { tempo: bpm, bars, seed, key, chords, chordBars, sections, drops: [], fadeOutBeats: 4 };
}

async function loadSynth() {
  // the synth is copied into every built skill (scripts/lib/shared-audio), as for compose-synth-music.mjs
  const here = (rel) => new URL(rel, import.meta.url);
  const [bed, sfx, score] = await Promise.all([import(here("./lib/shared-audio/synth-bed.mjs")), import(here("./lib/shared-audio/sfx.mjs")), import(here("./lib/shared-audio/lib/score.mjs"))]);
  return { writeBed: bed.writeBed, writeSfx: sfx.writeSfx, validateScore: score.validateScore };
}

export async function composeCalmBed(root, { dry = false, log = console.log } = {}) {
  const plan = readJsonIf(root, "data/music-plan.json", {});
  const cfg = readJson(root, "data/timeline-config.json");
  const score = buildCalmScore({ duration: cfg.duration, bpm: plan.tempo, seed: plan.seed ?? seedFromSlug(basename(root)), key: plan.key, chords: plan.chords, chordBars: plan.chordBars });
  const { writeBed, writeSfx, validateScore } = await loadSynth();
  const faults = validateScore(score);
  if (faults.length) throw new Error(`calm score invalid:\n${faults.join("\n")}`);
  const seconds = round(score.bars * 240 / score.tempo, 2);
  log(`calm bed: ${score.tempo} BPM, ${score.bars} bars (${seconds} s) for a ${cfg.duration} s video`);
  if (dry) return { score, seconds };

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
  writeJson(root, "data/music-arrangement.json", {
    synth: true, bpm: score.tempo, beat0: 0, output: `${MUSIC_DIR}/bgm-raw.wav`, beats: `${MUSIC_DIR}/beats.json`, segments: [],
    fadeOut: { beat: Math.max(0, Math.floor((cfg.duration * score.tempo) / 60) - 4), seconds: 3 },
  }, 2);
  const dir = join(root, "assets/audio/sfx");
  mkdirSync(dir, { recursive: true });
  const made = SFX_NAMES.filter((n) => !existsSync(join(dir, `synth-${n}.mp3`)));
  for (const n of made) writeSfx(n, join(dir, `synth-${n}.mp3`));
  if (made.length) log(`  sfx -> assets/audio/sfx/synth-{${made.join(",")}}.mp3`);
  return { score, seconds };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    await composeCalmBed(projectRoot(import.meta.url), { dry: parseArgs().has("--dry") });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
