#!/usr/bin/env node
// Verify rendered segments with ffprobe (1920x1080 / 30 fps / frame count ±1), concat them into
// render/master-video.mp4 (video only) and export QC stills into out/stills/.
//
//   node scripts/render/verify-render.mjs --id demo --mode placeholder   # demo: 600 frames, 3 stills
//   node scripts/render/verify-render.mjs                               # full film from data/timeline.json
//   node scripts/render/verify-render.mjs --no-concat
import path from 'node:path';
import {
  DIRS,
  PROJECT,
  concatVideos,
  ensureDirs,
  exists,
  extractStills,
  parseArgs,
  probeFailure,
  probeVideo,
  readJson,
  rel,
  writeJson,
} from './lib/renderer.mjs';

const args = parseArgs(process.argv.slice(2));
const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;

ensureDirs();

const mode = args.mode || 'real';
let timeline;
try {
  timeline = readJson(path.join(mode === 'real' ? DIRS.data : DIRS.placeholder, 'timeline.json'));
} catch (error) {
  console.error(`Không đọc được timeline.json (mode=${mode}): ${error.message}`);
  process.exit(2);
}

const onlyId = args.id;
const toVerify = onlyId
  ? (timeline.segments || []).filter((segment) => segment.id === onlyId)
  : timeline.segments || [];

if (onlyId === 'demo') {
  // demo is a single clip covering the first N frames
  const demoFrames = mode === 'real' ? 600 : Number(timeline.totalFrames);
  const file = path.join(DIRS.raw, 'demo.mp4');
  const probe = await probeVideo(file);
  const issues = probeFailure(probe, {width: WIDTH, height: HEIGHT, fps: FPS, frames: demoFrames});
  console.log(`\n── demo (${mode}) ──────────────────────────────`);
  console.log(`${probe ? `${probe.width}x${probe.height} ${probe.fps.toFixed(3)}fps ${probe.frames} f ${(probe.sizeBytes / 1e6).toFixed(1)} MB` : 'missing'}`);
  if (issues.length) console.error(`ISSUES: ${issues.join('; ')}`);
  const stills = probe
    ? await extractStills({
        videoFile: file,
        timesSec: [0.5, demoFrames / FPS / 2, Math.max(0.5, demoFrames / FPS - 0.5)],
        outDir: path.join(DIRS.stills, 'demo'),
        prefix: 'demo',
      })
    : [];
  if (stills.length) console.log(`stills: ${stills.join(', ')}`);
  writeJson(path.join(DIRS.render, 'verify-report.json'), {
    mode,
    id: 'demo',
    probe,
    issues,
    stills,
    checkedAt: new Date().toISOString(),
  });
  process.exit(issues.length ? 1 : 0);
}

if (!toVerify.length) {
  console.error(`Không có segment nào để verify (mode=${mode}${onlyId ? `, id=${onlyId}` : ''}).`);
  process.exit(2);
}

const rows = [];
const failures = [];
console.log(`\n── verify ${toVerify.length} segment (mode=${mode}) ─────────────`);
for (const segment of toVerify) {
  const file = path.join(DIRS.raw, `${segment.id}.mp4`);
  const expected = {
    width: WIDTH,
    height: HEIGHT,
    fps: FPS,
    frames: Number(segment.durationFrames),
  };
  const probe = await probeVideo(file);
  const issues = probeFailure(probe, expected);
  rows.push({id: segment.id, expected, probe, issues});
  if (issues.length) failures.push(`${segment.id}: ${issues.join('; ')}`);
  const line = probe
    ? `${segment.id.padEnd(9)} ${String(probe.frames).padStart(6)} f  ${probe.width}x${probe.height}  ${probe.fps.toFixed(3)} fps  ${(probe.sizeBytes / 1e6).toFixed(1)} MB`
    : `${segment.id.padEnd(9)} MISSING ${rel(file)}`;
  console.log(`${issues.length ? '✖' : '✔'} ${line}`);
  if (issues.length) console.log(`   → ${issues.join('; ')}`);
}

let concat = null;
let masterProbe = null;
let masterIssues = [];
let stills = [];
const shouldConcat = !args['no-concat'] && failures.length === 0 && toVerify.length > 1;
if (shouldConcat) {
  const inputs = toVerify.map((segment) => path.join(DIRS.raw, `${segment.id}.mp4`));
  console.log('\n▶ concat → out/master-video.mp4');
  const masterFile = path.join(DIRS.out, 'master-video.mp4');
  concat = await concatVideos({inputs, outputFile: masterFile});
  masterProbe = await probeVideo(masterFile);
  const expectedFrames = Number(timeline.totalFrames || toVerify.reduce((sum, segment) => sum + Number(segment.durationFrames), 0));
  masterIssues = probeFailure(masterProbe, {width: WIDTH, height: HEIGHT, fps: FPS, frames: expectedFrames});
  console.log(
    masterProbe
      ? `${masterIssues.length ? '✖' : '✔'} master: ${masterProbe.frames} f / ${expectedFrames} expected · ${masterProbe.durationSec.toFixed(3)} s · ${(masterProbe.sizeBytes / 1e6).toFixed(1)} MB`
      : '✖ master missing',
  );
  if (masterIssues.length) {
    console.log(`   → ${masterIssues.join('; ')}`);
    failures.push(...masterIssues.map((issue) => `master: ${issue}`));
  }
  const totalSec = masterProbe?.durationSec || 0;
  if (totalSec > 0) {
    const fractions = [0.03, 0.2, 0.36, 0.52, 0.7, 0.9];
    stills = await extractStills({
      videoFile: masterFile,
      timesSec: fractions.map((fraction) => fraction * totalSec),
      outDir: path.join(PROJECT, 'out/stills'),
      prefix: 'final',
    });
    console.log(`stills (6): ${stills.join(', ')}`);
  }
}

const report = {
  mode,
  checkedAt: new Date().toISOString(),
  width: WIDTH,
  height: HEIGHT,
  fps: FPS,
  rows,
  failures,
  concat,
  masterProbe,
  masterIssues,
  stills,
};
writeJson(path.join(DIRS.render, 'verify-report.json'), report);

console.log('\n──────────────────────────────────────────────────');
if (failures.length) {
  console.error(`✖ VERIFY FAIL: ${failures.length} lỗi`);
  failures.forEach((failure) => console.error(`  - ${failure}`));
  process.exit(1);
}
console.log(`✔ VERIFY PASS: ${rows.length} segment đúng 1920x1080@30fps${concat ? ' · master-video.mp4 đã tạo' : ''}`);
if (concat) console.log(`  ${concat.output}`);
