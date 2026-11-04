// Calibration problem 3 re-run: take the new d1 (option-compare) draft, scaffold a REAL project,
// synthesize VieNeu WAVs per scene and run syncAudioDurations (two-way timeline fit).
// usage: node rerun-p3.mjs [sourceDir=d1] [target=p3-audio-v2]
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { syncAudioDurations } from "../../app/tools/preflight-sync-gate.mjs";
import { countWords } from "../../app/tools/spoken-vietnamese.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(here, "bench", process.argv[2] || "d1");
const target = path.join(here, process.argv[3] || "p3-audio-v2");
const skill = path.join(os.homedir(), ".claude/skills/agentvid-motion-option-compare-basic-9x16");

if (!existsSync(path.join(srcDir, "data/script.json"))) {
  console.error(`missing ${srcDir}/data/script.json — run run-benchmark.mjs first`);
  process.exit(1);
}
if (existsSync(target)) rmSync(target, { recursive: true, force: true });
execFileSync("node", [path.join(skill, "scripts/new-project.mjs"), target, "--style=crt-signal-hud", "--language=vi", "--voice=Hải Đăng"], { stdio: "inherit" });

for (const rel of ["data/script.json", "data/storyboard.json", "data/facts.md"]) {
  const src = path.join(srcDir, rel);
  if (existsSync(src)) copyFileSync(src, path.join(target, rel));
}
console.log(`copied script+storyboard from ${srcDir} → ${target}`);

execFileSync("node", ["scripts/generate-voiceover.mjs", "--per-scene"], { cwd: target, stdio: "inherit" });

const script = JSON.parse(readFileSync(path.join(target, "data/script.json"), "utf8"));
const before = JSON.parse(readFileSync(path.join(target, "data/storyboard.json"), "utf8"));
const beforeTimeline = JSON.parse(readFileSync(path.join(target, "data/timeline-config.json"), "utf8"));
const res = syncAudioDurations(target);
const after = JSON.parse(readFileSync(path.join(target, "data/storyboard.json"), "utf8"));
const afterTimeline = JSON.parse(readFileSync(path.join(target, "data/timeline-config.json"), "utf8"));

const rows = script.scenes.map((sc) => {
  const sb = (after.scenes || []).find((x) => x.id === sc.id) || {};
  const wav = path.join(target, "assets/audio/vo", `${sc.id}.wav`);
  const dur = existsSync(wav) ? Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], { encoding: "utf8" }).trim()) : 0;
  const words = countWords(sc.voiceover || "".concat(...(sc.lines || []).map((l) => l.text)));
  return { id: sc.id, words, wavDuration: Number(dur.toFixed(2)), audioDuration: sb.audioDuration ?? null, sceneDuration: sb.sceneDuration ?? null, duration: sb.duration ?? null };
});
const storyboardBefore = (before.scenes || []).map((s) => ({ id: s.id, type: s.type, duration: s.duration ?? null }));
const totalScene = rows.reduce((a, r) => a + (r.duration || 0), 0);
console.log("\n| scene_id | từ | .wav (s) | audioDuration | sceneDuration | duration storyboard |");
console.log("|---|---|---|---|---|---|");
for (const r of rows) console.log(`| ${r.id} | ${r.words} | ${r.wavDuration.toFixed(2)} | ${r.audioDuration} | ${r.sceneDuration} | ${r.duration} |`);
console.log(`\nsync: totalAudio=${res.totalAudioDuration}s updatedTimeline=${res.updatedTimeline} updatedStoryboard=${res.updatedStoryboard}`);
console.log(`timeline: ${beforeTimeline.duration}s → ${afterTimeline.duration}s (tổng scene sau sync = ${totalScene.toFixed(2)}s)`);
writeFileSync(path.join(here, "p3-sync-v2.json"), JSON.stringify({ srcDir, target, rows, syncRes: res, timelineBefore: beforeTimeline.duration, timelineAfter: afterTimeline.duration, totalScene: Number(totalScene.toFixed(2)), storyboardBefore }, null, 2) + "\n");
console.log(`[saved] ${path.join(here, "p3-sync-v2.json")}`);
