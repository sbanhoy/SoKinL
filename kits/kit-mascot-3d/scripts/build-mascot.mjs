#!/usr/bin/env node
// build-mascot.mjs — dựng TIMING/STORYBOARD/BRAND vào index.html, ghi data/timeline.json,
// và trộn nhạc nền (không lời thoại) thành assets/audio/mix.m4a chuẩn -14 LUFS / true peak <= -1.
// Dùng: node scripts/build-mascot.mjs [--no-audio]
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { injectIntoComposition } from "./lib/inject-timing.mjs";
import { parseArgs, projectRoot, readJson, round, writeJson } from "./lib/project-io.mjs";
import { loadTimeline } from "./lib/timeline-config.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const { cfg } = loadTimeline(root);
const D = cfg.duration;
const fps = cfg.fps;
const aspect = readJson(root, "data/aspect.json");
const storyboard = readJson(root, "data/storyboard.json");
const brand = readJson(root, "brand.json");
const script = readJson(root, "data/script.json");

const scenes = (storyboard.scenes || []).map((s) => ({
  id: s.id,
  start: round(Number(s.start)),
  end: round(Number(s.end)),
  outro: false,
  lines: []
}));

const timing = {
  duration: D,
  fps,
  language: script.language || "vi",
  aspect: { width: aspect.width, height: aspect.height, safe: aspect.safe, captions: aspect.captions },
  beat0: 0,
  beatLen: round(60 / (cfg.bpm || 92), 6),
  scenes: Object.fromEntries(scenes.map((s) => [s.id, s])),
  captions: [],
  sfx: [],
  env: []
};

writeJson(root, "data/timeline.json", timing);
injectIntoComposition(root, { timing, brand, storyboard });
console.log(`timing ${D}s @ ${fps}fps, ${scenes.length} nhịp, 0 lời thoại -> index.html`);

if (!args.has("--no-audio")) {
  const music = join(root, "assets/audio/music/bgm.mp3");
  if (!existsSync(music)) throw new Error(`thiếu nhạc ${music}`);
  buildMix(root, music, D, cfg.fadeOut);
}
console.log("xong build.");

function measure(file) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" });
  const sum = `${r.stdout}${r.stderr}`.slice(`${r.stdout}${r.stderr}`.lastIndexOf("Summary"));
  const I = Number((/I:\s*(-?[0-9.]+)\s*LUFS/.exec(sum) || [])[1]);
  const tp = Number((/Peak:\s*(-?[0-9.]+)\s*dBFS/.exec(sum) || [])[1]);
  return { I, tp };
}

function buildMix(rootDir, src, dur, fadeOut) {
  const premix = join(rootDir, "assets/audio/.premix.wav");
  const out = join(rootDir, "assets/audio/mix.m4a");
  const fade = Math.min(fadeOut || 1.1, dur / 2);
  execFileSync("ffmpeg", [
    "-hide_banner", "-nostats", "-y", "-i", src,
    "-t", String(dur),
    "-af", `atrim=0:${dur},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.35,afade=t=out:st=${(dur - fade).toFixed(2)}:d=${fade},aresample=48000`,
    "-ac", "2", "-c:a", "pcm_f32le", premix
  ], { stdio: ["ignore", "ignore", "inherit"] });

  let gain = -14 - measure(premix).I;
  for (let i = 0; i < 3; i++) {
    execFileSync("ffmpeg", [
      "-hide_banner", "-nostats", "-y", "-i", premix,
      "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.82:attack=2:release=80:level=false`,
      "-ar", "48000", "-c:a", "aac", "-b:a", "256k", out
    ], { stdio: ["ignore", "ignore", "inherit"] });
    const m = measure(out);
    if (Math.abs(m.I + 14) <= 0.5 && m.tp <= -1) {
      console.log(`mix -> assets/audio/mix.m4a (${m.I} LUFS, peak ${m.tp} dBFS)`);
      return;
    }
    gain += -14 - m.I;
  }
  const m = measure(out);
  console.log(`mix (best-effort) -> assets/audio/mix.m4a (${m.I} LUFS, peak ${m.tp} dBFS)`);
}
