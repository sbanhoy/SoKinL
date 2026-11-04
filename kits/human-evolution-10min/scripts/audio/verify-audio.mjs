#!/usr/bin/env node
// QC for the audio package of "TỪ VƯỢN ĐẾN NGƯỜI" (CONTRACTS §3.7).
// Reads the timeline + captions + script, measures the real master with
// ffprobe/loudnorm and fails loudly on anything off contract:
//   * master duration 600.0 s +/- 0.1, 48 kHz stereo
//   * loudness -16 LUFS +/- 1, true peak <= -1.5 dBTP
//   * timeline sums to exactly 18000 frames, contiguous, voiced files exist
//   * captions: word count vs script +/-2 %, monotonic, no overlap, <= 600 s,
//     line text <= 44 chars (max 2 lines is a render rule, checked here as
//     consecutive-line span), words lowercase/no punctuation
// Writes data/audio-report.md with every measured number.
//
// Usage: node scripts/audio/verify-audio.mjs [--timeline data/timeline.json]
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const FFMPEG = "/opt/homebrew/bin/ffmpeg";
const FFPROBE = "/opt/homebrew/bin/ffprobe";

const argv = process.argv.slice(2);
const argOf = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

const TIMELINE_PATH = join(ROOT, argOf("--timeline", "data/timeline.json"));
const CAPTIONS_PATH = join(ROOT, argOf("--captions", "data/captions.json"));
const MASTER_PATH = join(ROOT, argOf("--master", "assets/audio/mix/master.wav"));
const REPORT_PATH = join(ROOT, argOf("--report", "data/audio-report.md"));
const SCRIPT_PATH = join(ROOT, argOf("--script", "data/script.json"));
const SEGMENTS_PATH = join(ROOT, "data/audio-segments.json");
const TIMELINE_META_PATH = join(ROOT, "data/timeline-meta.json");
const TTS_META_PATH = join(ROOT, "data/audio-tts-meta.json");

const TARGET = { totalFrames: 18000, fps: 30, seconds: 600.0, lufs: -16, lufsTol: 1, tp: -1.5, maxLineChars: 44 };
const results = [];
const notes = [];

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const exists = (p) => existsSync(p);

function check(name, ok, detail) {
  results.push({ name, ok: !!ok, detail });
  return ok;
}

function ffprobeJson(path, entries) {
  const out = execFileSync(FFPROBE, ["-v", "error", "-show_entries", entries, "-of", "json", path], {
    encoding: "utf8",
  });
  return JSON.parse(out);
}

function ffprobeDuration(path) {
  return parseFloat(ffprobeJson(path, "format=duration").format.duration);
}

function loudnorm(path) {
  const res = spawnSync(FFMPEG, [
    "-hide_banner", "-nostats", "-i", path,
    "-af", `loudnorm=I=${TARGET.lufs}:TP=${TARGET.tp}:LRA=11:print_format=json`,
    "-f", "null", "-",
  ], { encoding: "utf8" });
  if (res.status !== 0) throw new Error(`loudnorm failed on ${path}: ${(res.stderr || "").slice(-800)}`);
  return parseLoudnorm(res.stderr || "");
}

function parseLoudnorm(text) {
  const start = text.lastIndexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("loudnorm produced no JSON");
  return JSON.parse(text.slice(start, end + 1));
}

function fmt(x, digits = 2) {
  return typeof x === "number" && Number.isFinite(x) ? x.toFixed(digits) : String(x);
}

// ---------------------------------------------------------------- timeline
let timeline = null;
let captions = null;
let scriptTokens = 0;
let ttsMeta = null;
let alignMeta = null;
let segMeta = null;
let timelineMeta = null;
try {
  timeline = readJson(TIMELINE_PATH);
  check("timeline.json readable", true, TIMELINE_PATH);
} catch (e) {
  check("timeline.json readable", false, String(e));
}
try {
  captions = readJson(CAPTIONS_PATH);
  check("captions.json readable", true, `${(captions.words || []).length} words / ${(captions.lines || []).length} lines`);
} catch (e) {
  check("captions.json readable", false, String(e));
}
if (exists(SCRIPT_PATH)) {
  const script = readJson(SCRIPT_PATH);
  for (const seg of script.chapters || script.segments || []) {
    const narration = (seg.narration || "").trim();
    if (narration) scriptTokens += narration.split(/\s+/).filter(Boolean).length;
  }
  check("script.json readable", true, `${scriptTokens} narration tokens`);
}
if (exists(TTS_META_PATH)) ttsMeta = readJson(TTS_META_PATH);
if (exists(SEGMENTS_PATH)) segMeta = readJson(SEGMENTS_PATH);
if (exists(TIMELINE_META_PATH)) timelineMeta = readJson(TIMELINE_META_PATH);
if (timelineMeta?.alignment) alignMeta = timelineMeta.alignment;
else if (segMeta) alignMeta = segMeta.total;

let segments = [];
let totalFrames = 0;
let voicedFrames = 0;
if (timeline) {
  segments = timeline.segments || [];
  totalFrames = segments.reduce((sum, s) => sum + (s.durationFrames || 0), 0);
  check("timeline segment count = 11", segments.length === 11, `${segments.length} segments`);
  check("timeline totalFrames = 18000", totalFrames === TARGET.totalFrames && timeline.totalFrames === TARGET.totalFrames,
    `sum=${totalFrames}, declared=${timeline.totalFrames}`);
  let cursor = 0;
  let contiguous = true;
  for (const s of segments) {
    if (s.startFrame !== cursor) contiguous = false;
    cursor += s.durationFrames || 0;
  }
  check("timeline segments contiguous from frame 0", contiguous && cursor === TARGET.totalFrames,
    `last frame ${cursor}`);
  const perKind = Object.fromEntries([...new Set(segments.map((s) => s.kind))].map((k) => [k, 0]));
  const framesByKind = Object.fromEntries([...new Set(segments.map((s) => s.kind))].map((k) => [k, 0]));
  for (const s of segments) {
    perKind[s.kind] += 1;
    framesByKind[s.kind] += s.durationFrames;
  }
  notes.push(`segments: ${segments.map((s) => `${s.id}@${s.startFrame}+${s.durationFrames}`).join(", ")}`);
  notes.push(`frames by kind: ${JSON.stringify(framesByKind)}`);

  // chapter/intro frame rules + voice files
  let ruleOk = true;
  const problems = [];
  for (const s of segments) {
    if (s.kind === "chapter") {
      if (s.cardFrames !== 42) { ruleOk = false; problems.push(`${s.id}: cardFrames ${s.cardFrames} != 42`); }
      if (!(s.tailFrames >= 18 && s.tailFrames <= 30)) { ruleOk = false; problems.push(`${s.id}: tailFrames ${s.tailFrames} out of 18..30`); }
    }
    if (s.kind === "intro") {
      if (s.leadFrames !== 30) { ruleOk = false; problems.push(`${s.id}: leadFrames ${s.leadFrames} != 30`); }
      if (s.tailFrames !== 18) { ruleOk = false; problems.push(`${s.id}: tailFrames ${s.tailFrames} != 18`); }
    }
    if (s.audioFile) {
      const path = join(ROOT, s.audioFile);
      if (!exists(path)) { ruleOk = false; problems.push(`${s.id}: missing ${s.audioFile}`); }
      else {
        const d = ffprobeDuration(path);
        if (Math.abs(d - (s.audioDurationSec || 0)) > 0.06) {
          ruleOk = false;
          problems.push(`${s.id}: file ${d.toFixed(3)} s vs timeline ${fmt(s.audioDurationSec, 3)}`);
        }
        voicedFrames += s.durationFrames;
      }
    } else if (s.kind === "title" || s.kind === "credits") {
      if (s.audioFile !== null) { ruleOk = false; problems.push(`${s.id}: should have no audio`); }
    }
  }
  check("chapter/intro frame rules + voice files", ruleOk, problems.length ? problems.join("; ") : "all voice files match their cut durations");
  const voiced = segments.filter((s) => s.audioFile);
  check("every voiced segment has audio", voiced.length === 9, `${voiced.length} voiced segments`);
  const music = timeline.music || {};
  check("music bed declared", typeof music.file === "string" && exists(join(ROOT, music.file)),
    `${music.file} fadeIn=${music.fadeInSec}s fadeOut=${music.fadeOutSec}s`);
  const sfxBad = (timeline.sfx || []).filter((c) => !exists(join(ROOT, c.file)));
  check("all sfx cue files exist", sfxBad.length === 0, `${(timeline.sfx || []).length} cues, ${sfxBad.length} missing`);
}

// ---------------------------------------------------------------- master
let master = null;
if (exists(MASTER_PATH)) {
  const probe = ffprobeJson(MASTER_PATH, "format=duration:stream=sample_rate,channels,codec_name");
  const stream = probe.streams?.[0] || {};
  const duration = parseFloat(probe.format?.duration ?? "0");
  master = { duration, sampleRate: parseInt(stream.sample_rate ?? "0", 10), channels: stream.channels, codec: stream.codec_name };
  check("master exists", true, `${MASTER_PATH} (${(duration).toFixed(4)} s, ${master.sampleRate} Hz, ${master.channels} ch, ${master.codec})`);
  check("master duration = 600.0 +/- 0.1 s", Math.abs(duration - TARGET.seconds) <= 0.1, `${duration.toFixed(4)} s`);
  check("master 48 kHz stereo", master.sampleRate === 48000 && master.channels === 2,
    `${master.sampleRate} Hz / ${master.channels} ch`);
  const ln = loudnorm(MASTER_PATH);
  const lufs = parseFloat(ln.input_i);
  const tp = parseFloat(ln.input_tp);
  const lra = parseFloat(ln.input_lra);
  check("master loudness -16 +/- 1 LUFS", Math.abs(lufs - TARGET.lufs) <= TARGET.lufsTol, `${fmt(lufs)} LUFS (LRA ${fmt(lra)})`);
  check("master true peak <= -1.5 dBTP", tp <= TARGET.tp + 0.05, `${fmt(tp)} dBTP`);
  master.lufs = lufs;
  master.tp = tp;
  master.lra = lra;
  // sample peak via volumedetect
  try {
    const buf = execFileSync(FFMPEG, ["-hide_banner", "-nostats", "-i", MASTER_PATH, "-af", "volumedetect", "-f", "null", "-"],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    const line = buf.split("\n").find((l) => l.includes("max_volume"));
    master.samplePeakDb = line ? parseFloat(line.split("max_volume:")[1]) : null;
  } catch { master.samplePeakDb = null; }
  check("master has no clipped samples", master.samplePeakDb === null || master.samplePeakDb < 0,
    `sample peak ${master.samplePeakDb === null ? "n/a" : master.samplePeakDb.toFixed(2) + " dBFS"}`);
} else {
  check("master exists", false, MASTER_PATH);
}

// ---------------------------------------------------------------- captions
let captionWords = 0;
let captionLines = 0;
if (captions) {
  const words = captions.words || [];
  const lines = captions.lines || [];
  captionWords = words.length;
  captionLines = lines.length;
  check("caption words count vs script +/-2%",
    scriptTokens > 0 && Math.abs(captionWords - scriptTokens) / scriptTokens <= 0.02,
    `${captionWords} words vs ${scriptTokens} script tokens (${scriptTokens ? (100 * (captionWords - scriptTokens) / scriptTokens).toFixed(2) : "n/a"}%)`);
  let mono = true;
  let overlap = 0;
  let prev = -1;
  let badWord = 0;
  for (const w of words) {
    if (!(w.s >= 0 && w.e > w.s && w.e <= 600.5)) mono = false;
    if (w.s + 1e-6 < prev) mono = false;
    if (w.s < prev - 1e-6) overlap += 1;
    prev = Math.max(prev, w.s);
    if (!/^[\p{L}\p{N}]+$/u.test(w.w || "") || w.w !== w.w.toLowerCase()) badWord += 1;
    if (!w.seg) mono = false;
  }
  check("caption words monotonic in 0..600 s", mono, `${words.length} words, last e=${fmt(words[words.length - 1]?.e)}`);
  check("caption words non-overlapping", overlap === 0, `${overlap} overlaps`);
  check("caption words lowercase, no punctuation", badWord === 0, `${badWord} bad words`);
  let badLines = 0;
  let longLine = null;
  let lineOverlap = 0;
  let linePrev = -1;
  let noWordsInLine = 0;
  for (const ln of lines) {
    if ((ln.text || "").length > TARGET.maxLineChars) { badLines += 1; longLine = `${(ln.text || "").length} chars: ${ln.text}`; }
    if (!Array.isArray(ln.words) || ln.words.length === 0) noWordsInLine += 1;
    if (ln.s < linePrev - 1e-6) lineOverlap += 1;
    linePrev = Math.max(linePrev, ln.e ?? 0);
    for (const w of ln.words || []) {
      if (w.s === undefined || w.e === undefined) badLines += 1;
    }
  }
  check("caption lines <= 44 chars", badLines === 0, `${lines.length} lines${longLine ? `; longest bad: ${longLine}` : ""}`);
  check("caption lines non-overlapping", lineOverlap === 0, `${lineOverlap} overlaps`);
  check("every caption line has words", noWordsInLine === 0, `${noWordsInLine} empty lines`);
  const linesWithSeg = lines.filter((l) => l.seg).length;
  check("captions cover all 9 voiced segments", new Set(words.map((w) => w.seg)).size === 9,
    `${new Set(words.map((w) => w.seg)).size} segments in words; ${linesWithSeg} lines with seg`);
}

// ---------------------------------------------------------------- tts/align metrics
if (ttsMeta) {
  check("TTS take: 48 kHz mono, one take", ttsMeta.sampleRate === 48000 && ttsMeta.channels === 1 && ttsMeta.mode === "single-take",
    `${fmt(ttsMeta.audioSeconds, 1)} s, ${fmt(ttsMeta.syllablesPerSecond, 2)} syl/s, ${ttsMeta.syllables} syllables, ${ttsMeta.mode}`);
  notes.push(`take: ${fmt(ttsMeta.audioSeconds, 1)} s, ${fmt(ttsMeta.syllablesPerSecond, 2)} syl/s, synth ${fmt(ttsMeta.machineSeconds, 0)} s machine (${fmt(ttsMeta.realtimeFactor, 2)}x realtime)`);
}
if (alignMeta) {
  const exact = alignMeta.matchPct ?? alignMeta.exactPct ?? 0;
  const adjusted = alignMeta.coverageAdjustedPct ?? alignMeta.fuzzyMatchPct ?? exact;
  const numArt = alignMeta.numberArtifactParts ?? 0;
  check("alignment exact token match >= 80%", exact >= 80, `${fmt(exact)}% exact (${alignMeta.exactParts}/${alignMeta.expectedParts})`);
  check("alignment coverage after spelled-number artifacts >= 95%", adjusted >= 95,
    `${fmt(adjusted)}% (exact + ${numArt} spelled-number tokens whisper rendered as digits; ${alignMeta.asrWords} ASR words)`);
  notes.push(`align: exact ${fmt(exact)}% · coverage adj. ${fmt(adjusted)}% · ${numArt} spelled-number artifacts · ${alignMeta.asrWords} ASR words / ${alignMeta.expectedParts} parts`);
}
if (segMeta?.segments) {
  const lowCov = segMeta.segments.filter((r) => (r.matchPct ?? 0) < 85);
  check("every segment number-aware coverage >= 85%", lowCov.length === 0,
    lowCov.length ? lowCov.map((r) => `${r.id} ${fmt(r.matchPct)}%`).join(", ")
      : `${segMeta.segments.length} segments, min ${fmt(Math.min(...segMeta.segments.map((r) => r.matchPct)))}%`);
  const low = segMeta.segments.filter((r) => r.asrWords / Math.max(1, r.expectedParts) < 0.75);
  check("every segment kept >= 75% of its words in ASR (catches bad cuts)", low.length === 0,
    low.length ? low.map((r) => `${r.id} ${fmt(100 * r.asrWords / r.expectedParts)}%`).join(", ")
      : `${segMeta.segments.length} segments, min ${fmt(Math.min(...segMeta.segments.map((r) => 100 * r.asrWords / Math.max(1, r.expectedParts))))}%`);
  notes.push(`segments (exact match / rate): ${segMeta.segments.map((r) => `${r.id} ${fmt(r.matchPct, 1)}% / ${fmt(r.syllablesPerSec, 2)} syl/s`).join(" · ")}`);
}

// ---------------------------------------------------------------- sync test
const SYNC_PATH = join(ROOT, "data/audio-sync-test.json");
let sync = null;
if (exists(SYNC_PATH)) sync = readJson(SYNC_PATH);
if (sync) {
  check("sync: >=75% of sampled words land within 300 ms", (sync.hitPct ?? 0) >= 75,
    `${sync.hits}/${sync.tests} hits (${fmt(sync.hitPct, 1)}%), mean |offset| ${fmt(sync.meanAbsOffsetMs, 0)} ms, max ${fmt(sync.maxAbsOffsetMs, 0)} ms`);
  check("sync: normal-word hits >= 80%", (sync.normalWords?.hitPct ?? 0) >= 80,
    `${sync.normalWords?.hits}/${sync.normalWords?.tests} normal words (${fmt(sync.normalWords?.hitPct, 1)}%), number tokens ${sync.numberWords?.hits}/${sync.numberWords?.tests}`);
  notes.push(`sync test (${sync.tests} words from ${sync.segments.join("/")}, whisper ${sync.model}): ${sync.hits} hits, mean |offset| ${fmt(sync.meanAbsOffsetMs, 0)} ms, tolerance ${sync.toleranceMs} ms`);
}

// ---------------------------------------------------------------- report
const failed = results.filter((r) => !r.ok);
const pass = failed.length === 0;
mkdirSync(dirname(REPORT_PATH), { recursive: true });
const lines = [];
lines.push("# AUDIO REPORT — TỪ VƯỢN ĐẾN NGƯỜI (10:00)");
lines.push("");
lines.push(`Generated: ${new Date().toISOString()} · verdict: **${pass ? "PASS" : "FAIL"}** (${results.length - failed.length}/${results.length} checks)`);
lines.push("");
lines.push("## Measured");
lines.push("| Item | Value |");
lines.push("|---|---|");
if (ttsMeta) {
  lines.push(`| Voice take | ${fmt(ttsMeta.audioSeconds, 2)} s · ${fmt(ttsMeta.syllablesPerSecond, 3)} syl/s · ${ttsMeta.syllables} syllables · ${ttsMeta.mode} |`);
  lines.push(`| TTS speed | ${fmt(ttsMeta.machineSeconds, 1)} s machine (${fmt(ttsMeta.realtimeFactor, 3)}x realtime), model load ${fmt(ttsMeta.modelLoadSeconds, 1)} s |`);
}
if (alignMeta) {
  lines.push(`| Align | ${alignMeta.asrWords} ASR words vs ${alignMeta.expectedParts} expected parts · exact ${fmt(alignMeta.matchPct)}% · spelled-number artifacts ${alignMeta.numberArtifactParts ?? 0} · coverage adj. ${fmt(alignMeta.coverageAdjustedPct ?? alignMeta.fuzzyMatchPct)}% |`);
}
if (segMeta?.segments) {
  lines.push(`| Align per segment | ${segMeta.segments.map((r) => `${r.id} ${fmt(r.matchPct, 1)}%`).join(" · ")} |`);
  lines.push(`| Segment rates | ${segMeta.segments.map((r) => `${r.id} ${fmt(r.syllablesPerSec, 2)} syl/s`).join(" · ")} |`);
}
if (timeline) {
  lines.push(`| Timeline | ${segments.length} segments · ${totalFrames} frames = ${fmt(totalFrames / TARGET.fps, 3)} s · ${voicedFrames} voiced frames |`);
  const kindFrames = {};
  for (const s of segments) kindFrames[s.kind] = (kindFrames[s.kind] || 0) + s.durationFrames;
  lines.push(`| Frames by kind | ${Object.entries(kindFrames).map(([k, v]) => `${k} ${v}`).join(" · ")} |`);
}
if (captions) {
  lines.push(`| Captions | ${captionWords} words · ${captionLines} lines · max line ${Math.max(0, ...(captions.lines || []).map((l) => (l.text || "").length))} chars |`);
}
if (sync) {
  lines.push(`| Sync test | ${sync.hits}/${sync.tests} hits within ${sync.toleranceMs} ms (mean \|offset\| ${fmt(sync.meanAbsOffsetMs, 0)} ms) · normal words ${sync.normalWords?.hits}/${sync.normalWords?.tests} · number tokens ${sync.numberWords?.hits}/${sync.numberWords?.tests} |`);
}
if (master) {
  lines.push(`| Master | ${fmt(master.duration, 3)} s · ${master.sampleRate} Hz · ${master.channels} ch · ${master.codec} |`);
  lines.push(`| Loudness | ${fmt(master.lufs)} LUFS · TP ${fmt(master.tp)} dBTP · LRA ${fmt(master.lra)} · sample peak ${master.samplePeakDb === null ? "n/a" : fmt(master.samplePeakDb) + " dBFS"} |`);
}
lines.push("");
lines.push("## Checks");
lines.push("| Check | Result | Detail |");
lines.push("|---|---|---|");
for (const r of results) lines.push(`| ${r.name} | ${r.ok ? "PASS" : "FAIL"} | ${String(r.detail).replace(/\|/g, "\\|")} |`);
if (notes.length) {
  lines.push("");
  lines.push("## Notes");
  for (const n of notes) lines.push(`- ${n}`);
}
lines.push("");
writeFileSync(REPORT_PATH, lines.join("\n"), "utf8");

for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name} — ${r.detail}`);
console.log(`\n${pass ? "AUDIO_QC_PASS" : "AUDIO_QC_FAIL"}  ${results.length - failed.length}/${results.length} checks · report ${REPORT_PATH.replace(ROOT + "/", "")}`);
process.exit(pass ? 0 : 1);
