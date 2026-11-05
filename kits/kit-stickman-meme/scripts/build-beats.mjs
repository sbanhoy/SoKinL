// kit-beat-motion: không có giọng đọc, nên không dùng build-timeline.mjs (script đó đòi mỗi cảnh có lời).
// Script này: trộn nhạc một mình tới -14 LUFS (2 pass loudnorm như lib/render-audio-mix), dựng TIMING theo lưới beat,
// rồi bơm TIMING/BRAND/STORYBOARD vào index.html.
// Usage: node scripts/build-beats.mjs [--no-audio]
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";
import { injectIntoComposition } from "./lib/inject-timing.mjs";
import { parseArgs, projectRoot, readJson, readJsonIf, round, writeJson } from "./lib/project-io.mjs";
import { loadTimeline } from "./lib/timeline-config.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const { cfg, arrangement, beat0, beatLen, outroBeat } = loadTimeline(root);
const aspect = readJsonIf(root, "data/aspect.json", {});
const D = cfg.duration;

function musicOnly() {
  const src = join(root, arrangement?.output || "assets/audio/music/bgm.flac");
  const out = join(root, "assets/audio/mix.m4a");
  const fade = `afade=t=out:st=${(D - cfg.fadeOut).toFixed(3)}:d=${cfg.fadeOut},`;
  const LN = "loudnorm=I=-14:TP=-1.5:LRA=11";
  const err = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", src, "-af", `${fade}${LN}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const json = /\{[\s\S]*?\}/.exec(err.split("[Parsed_loudnorm")[1] || "")?.[0];
  if (!json) throw new Error("could not measure loudness of the music bed");
  const m = JSON.parse(json);
  const pass2 = `${fade}${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.75:attack=1:release=60:level=false`;
  execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-y", "-i", src, "-af", pass2, "-ar", "48000", "-c:a", "aac", "-b:a", "256k", out], { stdio: "inherit" });
  console.log(`mix -> assets/audio/mix.m4a (premix ${m.input_i} LUFS -> -14), no voice`);
}

if (!args.has("--no-audio")) musicOnly();

const storyboard = readJson(root, "data/storyboard.json");
const timing = {
  duration: D,
  fps: cfg.fps,
  language: "vi",
  aspect: { width: aspect.width, height: aspect.height, safe: aspect.safe, captions: aspect.captions },
  beat0,
  beatLen: round(beatLen, 6),
  kick: cfg.kick,
  drops: cfg.drops,
  outroBeat,
  scenes: {},
  captions: [],
  sfx: [],
  env: [],
};
writeJson(root, "data/timeline.json", timing);
injectIntoComposition(root, { timing, brand: readJson(root, "brand.json"), storyboard, style: null });
console.log(`beats ${Math.round((D - beat0) / beatLen)} @ ${round(60 / beatLen, 2)} bpm, cues ${(storyboard.cues || []).length} -> index.html`);
