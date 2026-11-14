// Master timeline: schedules voice lines on the music grid, builds karaoke captions, resolves SFX cues,
// renders the audio mix + voice envelope, then injects TIMING and BRAND into index.html.
// Inputs: data/script.json, data/vo-lines.json, data/timeline-config.json, data/music-arrangement.json,
//         data/cues.json, data/aspect.json, brand.json, data/storyboard.json (+ data/theme.json scene types)
// Usage: node scripts/build-timeline.mjs [--dry] [--no-audio] [--stems] [--music-only] [--lenient]
//   --dry         print the schedule only (scene cuts with beat numbers, line spans)
//   --no-audio    keep the existing mix and envelope (captions / timing / visuals-only changes)
//   --stems       also write music and voice stems for scripts/measure-mix-balance.py
//   --music-only  kit không có giọng đọc: trộn nhạc một mình tới -14 LUFS, dựng TIMING theo storyboard.at (gộp 231d/33fc)
//   --lenient     cue SFX trỏ vào cảnh/từ đã mất thì fallback thay vì dừng build (gộp fc204fed)
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildCaptions } from "./lib/build-captions.mjs";
import { checkStyleMix } from "./lib/check-style-mix.mjs";
import { checkStoryboard } from "./lib/check-storyboard.mjs";
import { injectIntoComposition } from "./lib/inject-timing.mjs";
import { parseArgs, projectRoot, readJson, readJsonIf, round, writeJson } from "./lib/project-io.mjs";
import { renderAudioMix } from "./lib/render-audio-mix.mjs";
import { resolveSfxCues } from "./lib/resolve-sfx-cues.mjs";
import { scheduleVoiceLines } from "./lib/schedule-voice-lines.mjs";
import { loadTimeline } from "./lib/timeline-config.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
await validateRecipeIfPresent(root);
const grid = loadTimeline(root);
if (args.has("--music-only")) process.exit(musicOnlyTimeline(root, args, grid));
const script = readJson(root, "data/script.json");
const scenes = scheduleVoiceLines(script, readJson(root, "data/vo-lines.json"), grid);
// Scheduler có thể NỚI duration khi giọng đọc dài hơn template; phải ghi lại vào timeline-config.json,
// nếu không render-and-verify đọc số cũ và fail gate "duration" lệch > 0,2s (ca english-listening 05/11).
{
  const cfgFile = readJsonIf(root, "data/timeline-config.json", null);
  if (cfgFile && Number(cfgFile.duration) !== Number(grid.cfg.duration)) {
    writeJson(root, "data/timeline-config.json", { ...cfgFile, duration: grid.cfg.duration });
    console.log(`timeline: ghi duration mới ${grid.cfg.duration}s vào timeline-config.json`);
  }
}

const beatOf = (t) => ((t - grid.beat0) / grid.beatLen).toFixed(1);
for (const s of scenes) {
  console.log(`${s.id.padEnd(20)} ${s.start.toFixed(2).padStart(7)} (b${beatOf(s.start)}) → ${s.end.toFixed(2).padStart(7)}  ` +
    s.lines.map((l) => `${l.on.toFixed(2)}–${l.off.toFixed(2)}`).join(" | "));
}
const themeMeta = readJsonIf(root, "data/theme.json", {});
const storyboard = readJsonIf(root, "data/storyboard.json");
if (storyboard) {
  const warnings = checkStoryboard(storyboard, scenes, themeMeta.sceneTypes, { root, theme: themeMeta });
  for (const w of warnings) console.warn(`storyboard: ${w}`);
  if (!warnings.length) console.log("storyboard: all anchors spoken");
}

// scene mixer (phase 3): data/style.json is opt-in and only works after the skill was built with --styles
// (a styles/ folder installed next to this project). See core/scripts/lib/check-style-mix.mjs for the rules.
const styleCfg = readJsonIf(root, "data/style.json");
let style = null;
if (styleCfg) {
  const { errors, warnings, base, scenes: styleScenes, chip } = checkStyleMix(styleCfg, { root, scenes, themeMeta, language: script.language });
  for (const w of warnings) console.warn(`style: ${w}`);
  if (errors.length) {
    for (const e of errors) console.error(`style: ${e}`);
    process.exit(1);
  }
  style = { base, scenes: styleScenes, chip };
  const overrides = Object.keys(styleScenes).length;
  console.log(`style: base "${base}"${overrides ? `, ${overrides} scene override(s)` : ""}${chip ? ", chip on" : ""}`);
}
if (args.has("--dry")) process.exit(0);

const aspect = readJsonIf(root, "data/aspect.json", {});
const captions = buildCaptions(scenes, aspect.captions);
const sfxEvents = resolveSfxCues(readJsonIf(root, "data/cues.json", []), scenes, grid, { lenient: args.has("--lenient") });
const env = args.has("--no-audio")
  ? readJson(root, "data/vo-envelope.json")
  : renderAudioMix(root, { scenes, sfxEvents, grid, stems: args.has("--stems") });
if (!args.has("--no-audio")) writeJson(root, "data/vo-envelope.json", env, 0);

const { cfg } = grid;
const timing = {
  duration: cfg.duration,
  fps: cfg.fps,
  language: script.language,
  aspect: { width: aspect.width, height: aspect.height, safe: aspect.safe, captions: aspect.captions },
  beat0: grid.beat0,
  beatLen: round(grid.beatLen, 6),
  kick: cfg.kick,
  drops: cfg.drops,
  outroBeat: grid.outroBeat,
  scenes: Object.fromEntries(scenes.map((s) => [s.id, {
    start: round(s.start), end: round(s.end), outro: s.outro,
    lines: s.lines.map((l) => ({ on: l.on, off: l.off, words: l.words.map(([key, , on, off]) => [key, on, off]) })),
  }])),
  captions,
  sfx: sfxEvents,
  env,
};
writeJson(root, "data/timeline.json", { ...timing, env: undefined });
// Gộp e349085f (kids-story): 2 template page-turn/cinematic đọc art/flow-plan/template đã inject thay vì fetch lúc
// render. Chỉ bật khi project thật sự có file flow, nên project thường giữ index.html y như trước.
const flowFiles = { art: "data/art.json", plan: "data/flow-plan.json", template: "data/template.json" };
const hasFlow = Object.values(flowFiles).some((f) => existsSync(join(root, f)));
const flow = hasFlow ? { art: readJsonIf(root, flowFiles.art), plan: readJsonIf(root, flowFiles.plan), template: readJsonIf(root, flowFiles.template) } : undefined;
injectIntoComposition(root, { timing, brand: readJson(root, "brand.json"), storyboard, style, flow });
console.log(`captions ${captions.length}, sfx ${sfxEvents.length}, env frames ${env.length} -> index.html`);

// Gộp a98bb75f (food-recipe) thành HOOK CẤU HÌNH: chỉ kiểm công thức khi project có data/recipe.json VÀ bản
// validate-recipe.mjs đi kèm kit; lõi không phụ thuộc file của riêng kit nào.
async function validateRecipeIfPresent(projectDir) {
  if (!existsSync(join(projectDir, "data/recipe.json"))) return;
  const validator = join(dirname(fileURLToPath(import.meta.url)), "lib/validate-recipe.mjs");
  if (!existsSync(validator)) {
    console.warn("recipe: có data/recipe.json nhưng thiếu lib/validate-recipe.mjs — bỏ qua kiểm công thức");
    return;
  }
  const { validateRecipe } = await import(pathToFileURL(validator).href);
  validateRecipe(readJson(projectDir, "data/recipe.json"));
}

// Gộp 231d87b7 (kinetic-type) + 33fcdbcc (website-build-reel): kit không có giọng đọc dựng TIMING từ
// storyboard.at, trộn nhạc 2 pass loudnorm tới -14 LUFS, không voice/caption/SFX.
function musicOnlyTimeline(projectDir, cliArgs, grid) {
  const { cfg, arrangement, beat0, beatLen, outroBeat } = grid;
  const D = cfg.duration;
  if (!cliArgs.has("--no-audio")) {
    const src = join(projectDir, arrangement?.output || "assets/audio/music/bgm.flac");
    const out = join(projectDir, "assets/audio/mix.m4a");
    const fade = `afade=t=out:st=${(D - cfg.fadeOut).toFixed(3)}:d=${cfg.fadeOut},`;
    const LN = "loudnorm=I=-14:TP=-1.5:LRA=11";
    const err = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", src, "-af", `${fade}${LN}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
    const json = /\{[\s\S]*?\}/.exec(String(err).split("[Parsed_loudnorm")[1] || "")?.[0];
    if (!json) throw new Error("could not measure loudness of the music bed");
    const m = JSON.parse(json);
    const pass2 = `${fade}${LN}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,alimiter=limit=0.75:attack=1:release=60:level=false`;
    execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-y", "-i", src, "-af", pass2, "-t", D.toFixed(3), "-ar", "48000", "-c:a", "aac", "-b:a", "256k", out], { stdio: "inherit" });
    console.log(`mix -> assets/audio/mix.m4a (premix ${m.input_i} LUFS -> -14), no voice`);
  }
  const storyboard = readJson(projectDir, "data/storyboard.json");
  const scenes = storyboard.scenes || [];
  let prev = -1;
  for (const s of scenes) {
    if (!Number.isFinite(s.at) || s.at < 0 || s.at >= D) throw new Error(`${s.id}: at=${s.at} nằm ngoài ${D}s`);
    if (s.at <= prev) throw new Error(`${s.id}: at phải tăng dần`);
    prev = s.at;
  }
  if (cliArgs.has("--dry")) {
    for (const s of scenes) console.log(`${s.id.padEnd(12)} ${s.at.toFixed(2)}s → ${(s.at + (s.dur || 0)).toFixed(2)}s  ${s.type}`);
    return 0;
  }
  const aspect = readJsonIf(projectDir, "data/aspect.json", {});
  const timing = {
    duration: D,
    fps: cfg.fps,
    language: "vi",
    aspect: { width: aspect.width, height: aspect.height, safe: aspect.safe, captions: aspect.captions },
    beat0: grid.beat0,
    beatLen: round(beatLen, 6),
    kick: cfg.kick,
    drops: cfg.drops,
    outroBeat,
    scenes: Object.fromEntries(scenes.map((s, i) => [s.id, {
      start: round(s.at),
      end: round(scenes[i + 1] ? scenes[i + 1].at : D),
      lines: [],
    }])),
    captions: [],
    sfx: [],
    env: [],
  };
  writeJson(projectDir, "data/timeline.json", timing);
  injectIntoComposition(projectDir, { timing, brand: readJson(projectDir, "brand.json"), storyboard, style: null });
  console.log(`beats ${Math.round((D - beat0) / beatLen)} @ ${round(60 / beatLen, 2)} bpm, scenes ${scenes.length} -> index.html (music-only)`);
  return 0;
}
