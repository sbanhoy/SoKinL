// Calibration step 3 report: run the real Audio-First Sync over generated VieNeu WAVs
// and print scene_id / word count / real .wav duration / storyboard duration after sync.
//
// usage: node sync-report.mjs <projectDir> <outJson>
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { syncAudioDurations, getAudioDuration } from "../../app/tools/preflight-sync-gate.mjs";
import { countWords } from "../../app/tools/spoken-vietnamese.mjs";

const [, , projectDir, outJson] = process.argv;
if (!projectDir) {
  console.error("usage: node sync-report.mjs <projectDir> [out.json]");
  process.exit(1);
}

const dir = path.resolve(projectDir);
const script = JSON.parse(readFileSync(path.join(dir, "data/script.json"), "utf8"));
const before = JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8"));

const syncRes = syncAudioDurations(dir);

const after = JSON.parse(readFileSync(path.join(dir, "data/storyboard.json"), "utf8"));
const timeline = existsSync(path.join(dir, "data/timeline-config.json"))
  ? JSON.parse(readFileSync(path.join(dir, "data/timeline-config.json"), "utf8"))
  : null;

const voDir = path.join(dir, "assets/audio/vo");
const wavs = existsSync(voDir) ? readdirSync(voDir).filter((f) => f.endsWith(".wav") && !f.startsWith("_")) : [];

const rows = script.scenes.map((sc) => {
  const wav = wavs.find((f) => f.replace(/\.wav$/, "") === sc.id) || wavs.find((f) => f.startsWith(sc.id));
  const wavPath = wav ? path.join(voDir, wav) : null;
  const probe = wavPath ? Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wavPath], { encoding: "utf8" }).trim()) : 0;
  const headerDur = wavPath ? getAudioDuration(wavPath) : 0;
  const sb = (after.scenes || []).find((s) => s.id === sc.id) || {};
  const words = countWords(sc.voiceover || sc.lines?.map((l) => l.text).join(" "));
  return {
    scene_id: sc.id,
    words,
    wav: wav || null,
    wavDurationSec: Number(probe.toFixed(3)),
    headerDurationSec: Number(headerDur.toFixed(3)),
    audioDuration: sb.audioDuration ?? null,
    sceneDuration: sb.sceneDuration ?? null,
    storyboardDuration: sb.duration ?? null,
    charsPerSec: Number((String(sc.voiceover || "").length / probe).toFixed(2)),
    wordsPerSec: Number((words / probe).toFixed(2)),
  };
});

const out = {
  projectDir: dir,
  syncRes,
  timelineDurationBefore: before?.duration ?? null,
  timeline: timeline ? { duration: timeline.duration, anchors: timeline.anchors } : null,
  rows,
  storyboardBefore: (before.scenes || []).map((s) => ({ id: s.id, duration: s.duration ?? null })),
  storyboardAfter: (after.scenes || []).map((s) => ({ id: s.id, duration: s.duration ?? null, audioDuration: s.audioDuration ?? null })),
};

const line = "| " + ["scene_id", "từ", ".wav (s)", "audioDur", "sceneDur", "duration SB"].join(" | ") + " |";
console.log(line);
console.log("|" + ["---", "---", "---", "---", "---", "---"].join("|") + "|");
for (const r of rows) {
  console.log(`| ${r.scene_id} | ${r.words} | ${r.wavDurationSec.toFixed(2)} | ${r.audioDuration} | ${r.sceneDuration} | ${r.storyboardDuration} |`);
}
console.log(`\nsync ok=${syncRes.ok} totalAudioDuration=${syncRes.totalAudioDuration}s updatedTimeline=${syncRes.updatedTimeline} updatedStoryboard=${syncRes.updatedStoryboard}`);
console.log(`timeline-config duration: ${out.timeline?.duration} | anchors: ${JSON.stringify(out.timeline?.anchors)}`);

if (outJson) {
  writeFileSync(outJson, JSON.stringify(out, null, 2) + "\n");
  console.log(`[saved] ${outJson}`);
}
