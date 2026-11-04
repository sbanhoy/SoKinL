#!/usr/bin/env node
// qc.mjs — đo và ghi qc.json cho video của kit. Dùng: node qc.mjs [--file out/master-9x16.mp4]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const i = process.argv.indexOf("--file");
const file = path.resolve(HERE, i > -1 ? process.argv[i + 1] : "out/master-9x16.mp4");
const sb = JSON.parse(fs.readFileSync(path.join(HERE, "data/storyboard.json"), "utf8"));
const run = (argv) => spawnSync(argv[0], argv.slice(1), { encoding: "utf8" });
const sh = (argv) => run(argv).stdout || "";
const shAll = (argv) => { const r = run(argv); return (r.stdout || "") + (r.stderr || ""); };
const probe = JSON.parse(sh(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", file]));
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const loudTxt = shAll(["ffmpeg", "-hide_banner", "-i", file, "-af", "loudnorm=print_format=json", "-f", "null", "-"]);
const mi = loudTxt.match(/"input_i"\s*:\s*"(-?[\d.]+)"/);
const mt = loudTxt.match(/"input_tp"\s*:\s*"(-?[\d.]+)"/);
const blacks = (shAll(["ffmpeg", "-hide_banner", "-i", file, "-vf", "blackdetect=d=0.1:pix_th=0.10", "-f", "null", "-"]).match(/black_start/g) || []).length;
const freezes = (shAll(["ffmpeg", "-hide_banner", "-i", file, "-vf", "freezedetect=n=0.003:d=0.4", "-f", "null", "-"]).match(/freeze_start/g) || []).length;
const dur = parseFloat(probe.format.duration);
const lufs = mi ? parseFloat(mi[1]) : null, tp = mt ? parseFloat(mt[1]) : null;

const checks = {
  duration: Math.abs(dur - sb.durationSec) <= 0.2,
  aspect: v.width === 1080 && v.height === 1920,
  fps: v.r_frame_rate === "30/1",
  sar: v.sample_aspect_ratio === "1:1",
  audioTrack: !!a,
  loudness: lufs !== null && Math.abs(lufs + 14) <= 0.5,
  truePeak: tp !== null && tp <= -1.0,
  noBlackFrames: blacks === 0,
  noFrozenFrames: freezes === 0,
};
const verdict = Object.values(checks).every(Boolean) ? "pass" : "fail";
const out = {
  kit: sb.kit, style: sb.style, file: path.relative(HERE, file),
  measured: { durationSec: dur, width: v.width, height: v.height, fps: v.r_frame_rate, sar: v.sample_aspect_ratio,
    loudnessLUFS: lufs, truePeakDBTP: tp, blackEvents: blacks, freezeEvents: freezes,
    videoCodec: v.codec_name, audioCodec: a?.codec_name, sizeBytes: parseInt(probe.format.size, 10) },
  checks, verdict, at: new Date().toISOString(),
};
fs.writeFileSync(path.join(HERE, "out/qc.json"), JSON.stringify(out, null, 2));
console.log(verdict.toUpperCase(), JSON.stringify(out.measured));
process.exit(verdict === "pass" ? 0 : 1);
