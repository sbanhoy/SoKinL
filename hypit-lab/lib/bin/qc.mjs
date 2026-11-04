#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKENS_PATH = path.resolve(__dirname, "../tokens.json");

let tokens = {
  colors: {
    primary: "#52d6a4",
    secondary: "#264a40",
    accent: "#ffc21a",
    bgDark: "#0b1a24"
  }
};
if (fs.existsSync(TOKENS_PATH)) {
  try {
    tokens = JSON.parse(fs.readFileSync(TOKENS_PATH, "utf-8"));
  } catch (e) {}
}

function printUsage() {
  console.log(`
Usage:
  node bin/qc.mjs --video <file.mp4> [--srt <captions.srt>] [--out qc.json]

Checks:
  1. LUFS (ebur128) -14 ± 1 LUFS, True Peak <= -1.5 dBFS
  2. Black frame detection (no black duration > 0.3s)
  3. Caption ink presence in bottom region (y: 1450..1800) for SRT cues
  4. Brand color compliance (primary #52d6a4 present in >= 80% frames)
`);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const val = args[i + 1];
      if (val && !val.startsWith("--")) {
        options[key] = val;
        i++;
      } else {
        options[key] = true;
      }
    }
  }
  return options;
}

function parseSrt(srtContent) {
  const pattern = /(\d+)\s*\n(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*\n((?:[^\n]+\n?)+)/g;
  const cues = [];
  let m;
  while ((m = pattern.exec(srtContent)) !== null) {
    const idx = parseInt(m[1], 10);
    const s1 = parseInt(m[2], 10) * 3600 + parseInt(m[3], 10) * 60 + parseInt(m[4], 10) + parseInt(m[5], 10) / 1000.0;
    const s2 = parseInt(m[6], 10) * 3600 + parseInt(m[7], 10) * 60 + parseInt(m[8], 10) + parseInt(m[9], 10) / 1000.0;
    const text = m[10].trim().replace(/\r?\n/g, " ");
    cues.push({ idx, start: s1, end: s2, text });
  }
  return cues;
}

function getVideoDuration(videoPath) {
  const out = execSync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${videoPath}"`, { encoding: "utf-8" });
  return parseFloat(out.trim());
}

function checkAudioLoudness(videoPath) {
  try {
    const res = spawnSync("ffmpeg", ["-i", videoPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf-8" });
    const log = res.stderr || "";

    const lufsMatch = log.match(/Integrated loudness:\s+I:\s+([-\d.]+)\s+LUFS/);
    const tpMatch = log.match(/True peak:\s+Peak:\s+([-\d.]+)\s+dBFS/);

    const lufs = lufsMatch ? parseFloat(lufsMatch[1]) : NaN;
    const tp = tpMatch ? parseFloat(tpMatch[1]) : NaN;

    const lufsPass = !isNaN(lufs) && lufs >= -15.0 && lufs <= -13.0;
    const tpPass = !isNaN(tp) && tp <= -1.5;

    return {
      pass: lufsPass && tpPass,
      lufs,
      tp,
      lufsPass,
      tpPass,
      evidence: `LUFS: ${lufs} (target: -14 ± 1), TruePeak: ${tp} dBFS (target: <= -1.5)`
    };
  } catch (e) {
    return {
      pass: false,
      lufs: NaN,
      tp: NaN,
      evidence: `Audio check error: ${e.message}`
    };
  }
}

function checkBlackFrames(videoPath) {
  try {
    const res = spawnSync("ffmpeg", ["-i", videoPath, "-vf", "blackdetect=d=0.3:pix_th=0.10", "-f", "null", "-"], { encoding: "utf-8" });
    const log = res.stderr || "";

    const blackMatches = [...log.matchAll(/black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)/g)];
    const longBlacks = blackMatches.filter(m => parseFloat(m[3]) > 0.3);

    const pass = longBlacks.length === 0;
    return {
      pass,
      count: longBlacks.length,
      evidence: pass ? "No black frame segments > 0.3s detected" : `Found ${longBlacks.length} black frame segments > 0.3s`
    };
  } catch (e) {
    return {
      pass: false,
      count: -1,
      evidence: `Black frame check error: ${e.message}`
    };
  }
}

function checkCaptionInk(videoPath, srtPath, duration) {
  if (!srtPath || !fs.existsSync(srtPath)) {
    return {
      pass: false,
      skipped: true,
      evidence: "No SRT file provided; caption ink check skipped"
    };
  }

  const srtContent = fs.readFileSync(srtPath, "utf-8");
  const cues = parseSrt(srtContent).filter(c => c.start < duration);

  if (cues.length === 0) {
    return {
      pass: true,
      evidence: "0 cues within video duration"
    };
  }

  let cuesWithInk = 0;
  const samples = [];

  for (const cue of cues) {
    const midT = Math.min(duration - 0.05, (cue.start + cue.end) / 2);
    // Extract raw RGB24 frame at midT (1080x1920)
    // We can crop just the caption region (1080x350 at 0, 1450)
    try {
      const res = spawnSync("ffmpeg", [
        "-ss", midT.toString(),
        "-i", videoPath,
        "-vf", "crop=1080:350:0:1450",
        "-frames:v", "1",
        "-f", "rawvideo",
        "-pix_fmt", "rgb24",
        "pipe:1"
      ], { maxBuffer: 10 * 1024 * 1024 });

      const buf = res.stdout;
      if (!buf || buf.length < 1080 * 350 * 3) {
        continue;
      }

      // Count ink pixels: text pixel is bright (contrast against dark background)
      // e.g. luminance > 110 or high saturation primary/yellow
      let inkPixels = 0;
      for (let i = 0; i < buf.length; i += 3) {
        const r = buf[i];
        const g = buf[i + 1];
        const b = buf[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum > 110) {
          inkPixels++;
        }
      }

      const hasInk = inkPixels >= 100; // text on screen
      if (hasInk) cuesWithInk++;
      samples.push({ cue: cue.idx, time: midT, text: cue.text, inkPixels, hasInk });
    } catch (e) {}
  }

  const inkRatio = cuesWithInk / cues.length;
  const pass = inkRatio >= 0.85; // at least 85% cues verified with ink

  return {
    pass,
    totalCues: cues.length,
    cuesWithInk,
    inkRatio,
    evidence: `${cuesWithInk}/${cues.length} cues (${(inkRatio * 100).toFixed(1)}%) have physical ink in caption zone (>=85% required)`
  };
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16)
  };
}

function checkBrandColors(videoPath, duration) {
  // Sample 6-8 frames across video
  const numSamples = Math.min(8, Math.max(4, Math.floor(duration / 2)));
  const times = [];
  for (let i = 1; i <= numSamples; i++) {
    times.push((duration * i) / (numSamples + 1));
  }

  const primaryRgb = hexToRgb(tokens.colors?.primary || "#52d6a4");
  let framesWithPrimary = 0;

  for (const t of times) {
    try {
      const res = spawnSync("ffmpeg", [
        "-ss", t.toFixed(2),
        "-i", videoPath,
        "-vf", "scale=270:480", // 1/4 scale for rapid scan
        "-frames:v", "1",
        "-f", "rawvideo",
        "-pix_fmt", "rgb24",
        "pipe:1"
      ], { maxBuffer: 2 * 1024 * 1024 });

      const buf = res.stdout;
      if (!buf || buf.length < 270 * 480 * 3) continue;

      let primaryHits = 0;
      for (let i = 0; i < buf.length; i += 3) {
        const r = buf[i];
        const g = buf[i + 1];
        const b = buf[i + 2];
        const dist = Math.sqrt(
          (r - primaryRgb.r) ** 2 +
          (g - primaryRgb.g) ** 2 +
          (b - primaryRgb.b) ** 2
        );
        if (dist <= 50) {
          primaryHits++;
        }
      }

      if (primaryHits >= 10) { // significant primary pixels found
        framesWithPrimary++;
      }
    } catch (e) {}
  }

  const ratio = times.length > 0 ? framesWithPrimary / times.length : 1.0;
  const pass = ratio >= 0.80;

  return {
    pass,
    samplesChecked: times.length,
    framesWithPrimary,
    ratio,
    evidence: `Primary color (#52d6a4) present in ${framesWithPrimary}/${times.length} sampled frames (${(ratio * 100).toFixed(1)}%, target >=80%)`
  };
}

function main() {
  const opts = parseArgs();
  if (opts.help || !opts.video) {
    printUsage();
    process.exit(opts.help ? 0 : 1);
  }

  const videoPath = path.resolve(opts.video);
  if (!fs.existsSync(videoPath)) {
    console.error(`[qc.mjs] Video file not found: ${videoPath}`);
    process.exit(1);
  }

  console.log("================================================================================");
  console.log(`                     AUTOMATED VIDEO QUALITY CONTROL (QC)                       `);
  console.log(`Target: ${path.basename(videoPath)}`);
  console.log("================================================================================");

  const duration = getVideoDuration(videoPath);
  console.log(`Duration: ${duration.toFixed(2)}s | Resolution: 1080x1920 (9:16)`);

  // Run Checks
  console.log("\n[1/4] Checking EBU R128 Audio Loudness & True Peak...");
  const audioResult = checkAudioLoudness(videoPath);

  console.log("[2/4] Checking Black Frames (> 0.3s)...");
  const blackResult = checkBlackFrames(videoPath);

  console.log("[3/4] Checking Caption Ink Coverage...");
  const captionResult = checkCaptionInk(videoPath, opts.srt, duration);

  console.log("[4/4] Checking SoKinL Brand Identity Colors...");
  const brandResult = checkBrandColors(videoPath, duration);

  const allPass = audioResult.pass && blackResult.pass && captionResult.pass && brandResult.pass && !captionResult.skipped;

  // Print Summary Table
  console.log("\n" + "-".repeat(80));
  console.log(
    "CHECK".padEnd(22) +
    "TARGET".padEnd(24) +
    "RESULT".padEnd(10) +
    "EVIDENCE"
  );
  console.log("-".repeat(80));

  function row(name, target, pass, evidence, skipped = false) {
    let status;
    if (skipped) {
      status = "\x1b[33mSKIP\x1b[0m";
    } else {
      status = pass ? "\x1b[32mPASS\x1b[0m" : "\x1b[31mFAIL\x1b[0m";
    }
    console.log(
      name.padEnd(22) +
      target.padEnd(24) +
      status.padEnd(19) +
      evidence
    );
  }

  row("Audio LUFS", "-14 ± 1 LUFS", audioResult.lufsPass, `Measured: ${audioResult.lufs} LUFS`);
  row("Audio True Peak", "<= -1.5 dBFS", audioResult.tpPass, `Measured: ${audioResult.tp} dBFS`);
  row("Black Frames", "No black > 0.3s", blackResult.pass, blackResult.evidence);
  row("Caption Ink", "Ink in >= 85% cues", captionResult.pass, captionResult.evidence, captionResult.skipped);
  row("Brand Palette", ">= 80% primary frames", brandResult.pass, brandResult.evidence);
  console.log("-".repeat(80));

  const qcReport = {
    timestamp: new Date().toISOString(),
    video: videoPath,
    duration,
    status: allPass ? "PASS" : "FAIL",
    checks: {
      audioLoudness: audioResult,
      blackFrames: blackResult,
      captionInk: captionResult,
      brandColors: brandResult
    }
  };

  const outJsonPath = opts.out ? path.resolve(opts.out) : path.join(path.dirname(videoPath), "qc.json");
  fs.writeFileSync(outJsonPath, JSON.stringify(qcReport, null, 2), "utf-8");
  console.log(`Report saved to: ${outJsonPath}`);

  if (allPass) {
    console.log("\n>>> \x1b[32mALL QC CHECKS PASSED!\x1b[0m <<<\n");
    process.exit(0);
  } else {
    console.error("\n>>> \x1b[31mQC FAILED: One or more checks did not meet standards.\x1b[0m <<<\n");
    process.exit(1);
  }
}

main();
