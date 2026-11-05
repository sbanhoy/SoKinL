// kit-stickman-meme: không có giọng đọc, đúng 8 giây, 1:1.
// Trộn nhạc bed (đã cắt 8s) + một tiếng pop ở twist, chuẩn hoá -14 LUFS 2 pass, rồi bơm TIMING/BRAND/STORYBOARD.
// Usage: node scripts/build-loop.mjs [--no-audio]
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";
import { injectIntoComposition } from "./lib/inject-timing.mjs";
import { parseArgs, projectRoot, readJson, readJsonIf, round, writeJson } from "./lib/project-io.mjs";
import { loadTimeline } from "./lib/timeline-config.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const { cfg, arrangement } = loadTimeline(root);
const aspect = readJsonIf(root, "data/aspect.json", {});
const storyboard = readJson(root, "data/storyboard.json");
const D = cfg.duration;
const POP_AT = Number(storyboard.cues?.find((c) => c.act === "twist")?.t ?? 4.5);
const LN = "loudnorm=I=-14:TP=-1.5:LRA=11";

function mixAudio() {
  const bed = join(root, arrangement?.output || "assets/audio/music/bgm.flac");
  const pop = join(root, "assets/audio/sfx/pop.mp3");
  const fade = Math.max(0.3, D - cfg.fadeOut);
  const chain = `[0:a]atrim=0:${D},asetpts=PTS-STARTPTS,afade=t=out:st=${fade}:d=${cfg.fadeOut}[bed];` +
    `[1:a]adelay=${Math.round(POP_AT * 1000)}|${Math.round(POP_AT * 1000)},volume=0.55[pop];` +
    `[bed][pop]amix=inputs=2:normalize=0,apad=pad_dur=${D},atrim=0:${D},${LN}:print_format=json`;
  const err = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", bed, "-i", pop, "-filter_complex", chain, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const json = /\{[\s\S]*?\}/.exec(err.split("[Parsed_loudnorm")[1] || "")?.[0];
  if (!json) throw new Error("could not measure the loop mix");
  const m = JSON.parse(json);
  const pass2 = `[0:a]atrim=0:${D},asetpts=PTS-STARTPTS,afade=t=out:st=${fade}:d=${cfg.fadeOut}[bed];` +
    `[1:a]adelay=${Math.round(POP_AT * 1000)}|${Math.round(POP_AT * 1000)},volume=0.55[pop];` +
    `[bed][pop]amix=inputs=2:normalize=0,apad=pad_dur=${D},atrim=0:${D},${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.75:attack=1:release=60:level=false[out]`;
  execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-y", "-i", bed, "-i", pop, "-filter_complex", pass2, "-map", "[out]", "-t", String(D), "-ar", "48000", "-c:a", "aac", "-b:a", "256k", join(root, "assets/audio/mix.m4a")], { stdio: "inherit" });
  console.log(`mix -> assets/audio/mix.m4a (${D}s, pop @${POP_AT}s, premix ${m.input_i} LUFS)`);
}

if (!args.has("--no-audio")) mixAudio();

const timing = {
  duration: D,
  fps: cfg.fps,
  language: "vi",
  aspect: { width: aspect.width, height: aspect.height, safe: aspect.safe, captions: aspect.captions },
  beat0: 0,
  beatLen: round(60 / (cfg.bpm || 92), 6),
  kick: [],
  drops: [],
  outroBeat: 0,
  scenes: {},
  captions: [],
  sfx: [],
  env: [],
};
writeJson(root, "data/timeline.json", timing);
injectIntoComposition(root, { timing, brand: readJson(root, "brand.json"), storyboard, style: null });
console.log("timing -> index.html");
