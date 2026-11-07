#!/usr/bin/env node
// kits/kit-kids-story/scripts/voice-director.mjs — Đạo diễn nhịp đọc (Spec §5.5: rate, pauseBefore, pauseAfter bằng FFmpeg)
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = process.argv.find((a, i) => i >= 2 && !a.startsWith("--")) || path.resolve(SCRIPT_DIR, "..");
const dir = path.resolve(PROJECT_DIR);

const planPath = path.join(dir, "data/voice-plan.json");
const voInDir = path.join(dir, "assets/audio/vo");
const voOutDir = path.join(dir, "assets/audio/vo-directed");

if (!fs.existsSync(voInDir)) {
  console.log("[voice-director] Chưa có thư mục assets/audio/vo, bỏ qua.");
  process.exit(0);
}

const plan = fs.existsSync(planPath) ? JSON.parse(fs.readFileSync(planPath, "utf8")) : { scenes: {} };
fs.mkdirSync(voOutDir, { recursive: true });

for (const fn of fs.readdirSync(voInDir).filter((f) => f.endsWith(".wav") || f.endsWith(".mp3"))) {
  const sceneId = path.basename(fn, path.extname(fn));
  const cfg = plan?.scenes?.[sceneId] || {};
  const rate = Math.min(1.08, Math.max(0.88, Number(cfg.rate || 1.0)));
  const pauseBefore = Math.max(0, Number(cfg.pauseBefore ?? 0));
  const pauseAfter = Math.max(0, Number(cfg.pauseAfter ?? 0.35));

  const inFile = path.join(voInDir, fn);
  const outFile = path.join(voOutDir, fn);

  const filters = [];
  if (Math.abs(rate - 1.0) > 0.01) filters.push(`atempo=${rate.toFixed(3)}`);
  if (pauseBefore > 0) filters.push(`adelay=${Math.round(pauseBefore * 1000)}|${Math.round(pauseBefore * 1000)}`);
  if (pauseAfter > 0) filters.push(`apad=pad_dur=${pauseAfter.toFixed(2)}`);

  if (!filters.length) {
    fs.copyFileSync(inFile, outFile);
  } else {
    const res = spawnSync("ffmpeg", ["-y", "-i", inFile, "-af", filters.join(","), outFile], { stdio: "ignore" });
    if (res.status !== 0) fs.copyFileSync(inFile, outFile);
  }
}
console.log("[voice-director] Đã xuất giọng đọc đạo diễn nhịp vào assets/audio/vo-directed/");
