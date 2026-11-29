#!/usr/bin/env node
// tools/seed-flow-music-cache.mjs — Kho nhạc nền bản sắc cho 40 bộ kit (TASK DSH-02)
//
// Ý tưởng: mỗi bộ kit cần một "chất nhạc" riêng, nhưng 40 track là lãng phí. Ta gom 40 kit
// thành 12 NHÓM MOOD (lấy từ KIT_FLOW_STRATEGY[kitId].musicMood), sinh 1 stem/nhóm, rồi
// hard-link (cùng inode, 0 byte thêm) sang tên từng kit để router tìm thấy:
//   assets/music-cache/mood-<moodId>-stem.wav   <- stem gốc của nhóm
//   assets/music-cache/<kitId>-stem.wav        <- hard link, cùng nội dung
// Nhờ vậy buildProjectFlowPlan().musicTask.cacheKey (`assets/music-cache/<kitId>-stem.wav`)
// luôn HIT, Mac mini chỉ đọc file trong 0.01s, không tốn CPU/credit.
//
// Nguồn nhạc:
//   --live   : gọi `gflow music generate` (Flow Music / Lyria) nếu bản gflow đang cài có lệnh này.
//              Bản gflow 0.92.1 KHÔNG có lệnh `music`, nên đường này chỉ dùng khi CLI được nâng cấp;
//              nếu thiếu, script báo rõ và KHÔNG ghi đè stem đang có.
//   mặc định: tổng hợp bed instrumental cục bộ, deterministic (cùng mood -> cùng byte),
//              45-60s, không lời, đủ sạch để làm nền dưới giọng đọc (sẽ bị hạ -12..-18 dB khi mix).
//
// Dùng:
//   node tools/seed-flow-music-cache.mjs [--dry-run] [--force] [--seconds 48] [--live]

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { KIT_FLOW_STRATEGY } from "../sokinl-ai/app/tools/google-flow-router.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = path.join(ROOT, "assets", "music-cache");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const force = args.includes("--force");
const live = args.includes("--live");
const secondsArg = args.indexOf("--seconds");
const SECONDS = secondsArg >= 0 ? Math.min(90, Math.max(20, Number(args[secondsArg + 1]) || 48)) : 48;
const SR = 44100;

// 12 nhóm mood: slide, root (nốt gốc), scale, tiếng pad + tiếng gõ đặc trưng.
const MOODS = [
  { id: "kinetic-type", bpm: 120, root: 57, scale: "minor", pad: "saw", perc: "click", kits: ["kinetic-type"] },
  { id: "beat-motion", bpm: 128, root: 55, scale: "minor", pad: "square", perc: "kick", kits: ["beat-motion", "comic"] },
  { id: "math-formula", bpm: 96, root: 60, scale: "major", pad: "sine", perc: "marimba", kits: ["math-formula", "science-paper", "book-summary", "english-listening"] },
  { id: "system-decode", bpm: 100, root: 50, scale: "minor", pad: "saw", perc: "tick", kits: ["system-decode", "niche-explainer"] },
  { id: "big-canvas", bpm: 92, root: 53, scale: "minor", pad: "pad", perc: "swell", kits: ["big-canvas", "cinematic-explain", "documentary", "myth-busting"] },
  { id: "option-compare", bpm: 95, root: 58, scale: "major", pad: "rhodes", perc: "brush", kits: ["option-compare", "learning-path", "unboxing", "footage-bum"] },
  { id: "saas-demo", bpm: 112, root: 62, scale: "major", pad: "pluck", perc: "kick", kits: ["saas-demo", "product-launch", "tech", "news-reel"] },
  { id: "app-teardown", bpm: 98, root: 55, scale: "minor", pad: "rhodes", perc: "brush", kits: ["app-teardown", "review"] },
  { id: "english-learning", bpm: 102, root: 64, scale: "major", pad: "pluck", perc: "shaker", kits: ["english-learning", "whiteboard-draw", "life-problem"] },
  { id: "kids-story", bpm: 88, root: 67, scale: "major", pad: "musicbox", perc: "celesta", kits: ["kids-story", "mascot-3d", "stickman-meme", "paper-collage", "woodcut-film"] },
  { id: "explainer", bpm: 102, root: 60, scale: "major", pad: "marimba", perc: "shaker", kits: ["explainer", "animated-lecture", "profile-intro", "hiring"] },
  { id: "farm", bpm: 90, root: 59, scale: "major", pad: "guitar", perc: "brush", kits: ["farm", "food-recipe", "product-promo", "property", "travel-spot"] },
];

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };

// PRNG có seed: cùng mood -> cùng stem (chạy lại không ra bản khác).
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function osc(kind, phase) {
  const p = phase % 1;
  switch (kind) {
    case "square": return p < 0.5 ? 1 : -1;
    case "saw": return 2 * p - 1;
    case "pad": return Math.sin(2 * Math.PI * p) * 0.6 + Math.sin(4 * Math.PI * p) * 0.25 + Math.sin(6 * Math.PI * p) * 0.15;
    case "pluck": return Math.sin(2 * Math.PI * p) * Math.exp(-3 * p);
    case "rhodes": return Math.sin(2 * Math.PI * p) * 0.7 + Math.sin(2 * Math.PI * p * 2.01) * 0.2;
    case "marimba": return Math.sin(2 * Math.PI * p) * Math.exp(-6 * p) + Math.sin(4 * Math.PI * p) * Math.exp(-9 * p) * 0.4;
    case "musicbox": return Math.sin(2 * Math.PI * p * 2) * Math.exp(-4 * p) + Math.sin(2 * Math.PI * p * 3.01) * Math.exp(-7 * p) * 0.3;
    case "guitar": return Math.sin(2 * Math.PI * p) * Math.exp(-2.2 * p) + Math.sin(2 * Math.PI * p * 2) * Math.exp(-4 * p) * 0.35;
    default: return Math.sin(2 * Math.PI * p);
  }
}

// Tổng hợp 1 bed instrumental: pad hợp âm (I-V-vi-IV), bass theo phách, gõ nhẹ, fade 1.5s.
function synthBed(mood) {
  const n = Math.round(SR * SECONDS);
  const buf = new Float32Array(n);
  const rnd = mulberry32([...mood.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7));
  const step = 60 / mood.bpm; // 1 phách
  const barLen = step * 4;
  const deg = SCALES[mood.scale];
  const progression = [0, 4, 5, 3]; // I - V - vi - IV (theo bậc)
  const chordOf = (bar) => {
    const d = progression[bar % progression.length];
    const rootMidi = mood.root + deg[d % 7] + 12 * Math.floor(d / 7);
    return [rootMidi, rootMidi + (mood.scale === "major" ? 4 : 3), rootMidi + 7];
  };
  for (let bar = 0; bar * barLen < SECONDS; bar++) {
    const chord = chordOf(bar);
    const t0 = bar * barLen;
    // pad: 3 nốt, vào chậm 0.6s, giữ tới hết ô nhịp
    for (const m of chord) {
      const f = midiToHz(m);
      for (let i = 0; i < barLen * SR; i++) {
        const t = i / SR;
        const idx = Math.round((t0 + t) * SR);
        if (idx >= n) break;
        const env = Math.min(1, t / 0.6) * Math.min(1, (barLen - t) / 0.5);
        buf[idx] += osc(mood.pad, f * t) * env * 0.075;
      }
    }
    // bass: nốt gốc mỗi phách
    for (let beat = 0; beat < 4; beat++) {
      const f = midiToHz(chord[0] - 12);
      const bs = t0 + beat * step;
      for (let i = 0; i < step * SR * 0.9; i++) {
        const t = i / SR;
        const idx = Math.round((bs + t) * SR);
        if (idx >= n) break;
        buf[idx] += Math.sin(2 * Math.PI * f * t) * Math.exp(-2.5 * t) * 0.16;
      }
    }
    // gõ / arpeggio nhẹ, lệch chút cho tự nhiên
    const hits = mood.perc === "brush" || mood.perc === "shaker" ? 8 : 4;
    for (let h = 0; h < hits; h++) {
      const at = t0 + (h * barLen) / hits + (rnd() - 0.5) * 0.02;
      const note = chord[1] + deg[Math.floor(rnd() * 5)] + 12;
      const f = midiToHz(note);
      const len = mood.perc === "tick" ? 0.06 : 0.28;
      for (let i = 0; i < len * SR; i++) {
        const t = i / SR;
        const idx = Math.round((at + t) * SR);
        if (idx >= n) break;
        const body = mood.perc === "click" || mood.perc === "tick" ? Math.exp(-40 * t) : osc(mood.perc === "kick" ? "sine" : mood.pad, f * t) * Math.exp(-8 * t);
        buf[idx] += body * (mood.perc === "kick" ? 0.2 : 0.05);
      }
    }
  }
  // fade in/out + chuẩn hoá đỉnh 0.7
  const fade = Math.round(SR * 1.5);
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const g = Math.min(1, i / fade, (n - i) / fade);
    buf[i] *= g;
    peak = Math.max(peak, Math.abs(buf[i]));
  }
  const k = peak > 0 ? 0.7 / peak : 1;
  for (let i = 0; i < n; i++) buf[i] *= k;
  return buf;
}

function writeWav(file, samples) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20); // PCM
  head.writeUInt16LE(1, 22); // mono
  head.writeUInt32LE(SR, 24);
  head.writeUInt32LE(SR * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([head, data]));
}

const known = new Set(Object.keys(KIT_FLOW_STRATEGY));
const covered = new Set(MOODS.flatMap((m) => m.kits));
const missing = [...known].filter((k) => !covered.has(k));
const stray = [...covered].filter((k) => !known.has(k));

console.log(`==> [Music Cache] ${MOODS.length} nhóm mood phủ ${covered.size}/${known.size} kit | ${SECONDS}s @ ${SR}Hz mono`);
if (missing.length) console.log(`  [Cảnh báo] Kit chưa gán mood: ${missing.join(", ")}`);
if (stray.length) console.log(`  [Cảnh báo] Kit không có trong KIT_FLOW_STRATEGY: ${stray.join(", ")}`);

if (!dryRun) fs.mkdirSync(CACHE_DIR, { recursive: true });
const index = { generatedAt: null, seconds: SECONDS, sampleRate: SR, source: live ? "flow-music" : "local-synth", moods: [], kits: {} };

for (const mood of MOODS) {
  const stemFile = path.join(CACHE_DIR, `mood-${mood.id}-stem.wav`);
  const exists = fs.existsSync(stemFile);
  const prompt = `instrumental background bed, ${mood.bpm} BPM — ${KIT_FLOW_STRATEGY[mood.id]?.musicMood || mood.id}`;
  let made = false;

  if (live) {
    const bin = process.env.GFLOW_BIN || path.join(ROOT, "tmp/gflow-venv/bin/gflow");
    if (!exists || force) {
      const r = spawnSync(path.resolve(ROOT, bin), ["music", "generate", "--out", stemFile, prompt], { stdio: "inherit" });
      made = r.status === 0;
      if (!made) console.log(`  [Live] gflow không sinh được nhạc cho ${mood.id} (bản CLI này không có lệnh \`music\`) — giữ stem cục bộ.`);
    }
  }
  if (!made && (dryRun || force || !exists)) {
    if (dryRun) {
      console.log(`  [Plan] mood-${mood.id}-stem.wav  ${mood.bpm} BPM  ${mood.kits.length} kit  "${prompt}"`);
    } else {
      writeWav(stemFile, synthBed(mood));
      console.log(`  [Synth] mood-${mood.id}-stem.wav  ${mood.bpm} BPM  ${mood.kits.length} kit`);
    }
  } else if (exists && !force) {
    console.log(`  [Hit] mood-${mood.id}-stem.wav đã có, giữ nguyên`);
  }

  // Bí danh theo từng kit: hard link (cùng inode) để router HIT `assets/music-cache/<kitId>-stem.wav`.
  for (const kit of mood.kits) {
    const kitFile = path.join(CACHE_DIR, `${kit}-stem.wav`);
    if (!dryRun && fs.existsSync(stemFile) && !fs.existsSync(kitFile)) {
      try {
        fs.linkSync(stemFile, kitFile);
      } catch {
        fs.copyFileSync(stemFile, kitFile);
      }
    }
    index.kits[kit] = { mood: mood.id, file: `assets/music-cache/${kit}-stem.wav`, prompt };
  }
  index.moods.push({ id: mood.id, bpm: mood.bpm, file: `assets/music-cache/mood-${mood.id}-stem.wav`, prompt, kits: mood.kits });
}

if (!dryRun) {
  index.generatedAt = new Date().toISOString();
  fs.writeFileSync(path.join(CACHE_DIR, "index.json"), JSON.stringify(index, null, 2) + "\n");
  const wavs = fs.readdirSync(CACHE_DIR).filter((f) => f.endsWith(".wav"));
  console.log(`==> [Music Cache] ${wavs.length} file .wav trong assets/music-cache/ (12 stem + bí danh từng kit)`);
} else {
  console.log("==> [Music Cache] --dry-run: không ghi file.");
}
