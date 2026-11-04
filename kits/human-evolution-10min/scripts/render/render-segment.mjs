#!/usr/bin/env node
// Render ONE segment (or the 20 s demo) to render/raw/<id>.mp4 — video only, H.264 crf18 yuv420p.
//
//   node scripts/render/render-segment.mjs --id demo                  # placeholder look-dev (20 s)
//   node scripts/render/render-segment.mjs --id demo --mode real      # first 20 s of real data (G2)
//   node scripts/render/render-segment.mjs --id ch1                   # real segment (Longform frames)
//   node scripts/render/render-segment.mjs --id ch1 --concurrency=6
import fs from 'node:fs';
import path from 'node:path';
import {
  DIRS,
  PROJECT,
  acquireLock,
  appendRenderLog,
  ensureDirs,
  exists,
  parseArgs,
  prepareData,
  probeFailure,
  probeVideo,
  rel,
  runRender,
  stamp,
  writeJson,
  writeMetrics,
} from './lib/renderer.mjs';

const args = parseArgs(process.argv.slice(2));
const id = args.id;
const concurrency = Number(args.concurrency || 6);

if (!id) {
  console.error('Thiếu --id. Ví dụ: --id demo | --id intro | --id ch1 ... (xem data/timeline.json)');
  process.exit(2);
}

ensureDirs();

const guessedMode =
  args.mode || (id === 'demo' ? 'placeholder' : exists(path.join(DIRS.data, 'timeline.json')) ? 'real' : 'placeholder');

const prepared = await prepareData(guessedMode, {bake: args['no-bake'] ? false : undefined});
const {timeline, mode} = prepared;

let composition;
let startFrame;
let endFrame;
let outFile;
let label;

if (id === 'demo') {
  composition = 'Demo';
  startFrame = 0;
  endFrame = mode === 'placeholder' ? Number(timeline.totalFrames) - 1 : 599;
  outFile = path.join(DIRS.raw, 'demo.mp4');
  label = `demo-${mode}`;
} else {
  const segment = (timeline.segments || []).find((candidate) => candidate.id === id);
  if (!segment) {
    const ids = (timeline.segments || []).map((candidate) => candidate.id).join(', ');
    console.error(`Không thấy segment "${id}" trong ${mode === 'real' ? 'data' : 'render/placeholder'}/timeline.json`);
    console.error(`Segment có sẵn: ${ids}`);
    process.exit(2);
  }
  composition = 'Longform';
  startFrame = Number(segment.startFrame);
  endFrame = startFrame + Number(segment.durationFrames) - 1;
  outFile = path.join(DIRS.raw, `${id}.mp4`);
  label = id;
}

if (exists(outFile) && !args.force) {
  console.log(`NOTE ${rel(outFile)} đã tồn tại — dùng --force để render đè.`);
}

const logFile = path.join(DIRS.logs, `${label}.log`);
const release = acquireLock(`render-segment:${label}`);

try {
  console.log(`\n▶ render ${label}: composition=${composition} frames=${startFrame}-${endFrame} (${endFrame - startFrame + 1} f) mode=${mode} concurrency=${concurrency}`);
  const result = await runRender({
    composition,
    startFrame,
    endFrame,
    outFile,
    concurrency,
    logFile,
  });
  const probe = await probeVideo(outFile);
  const issues = probeFailure(probe, {
    width: 1920,
    height: 1080,
    fps: 30,
    frames: result.frames,
  });
  const etaSeconds = result.fps ? Math.round(18000 / result.fps) : null;
  const report = {
    ...result,
    mode,
    probe,
    issues,
    eta18000Sec: etaSeconds,
    eta18000Human: etaSeconds ? `${Math.floor(etaSeconds / 60)}m${String(etaSeconds % 60).padStart(2, '0')}s` : null,
    renderedAt: new Date().toISOString(),
  };
  const metricsFile = writeMetrics(label, report);

  console.log(`\n✔ ${rel(outFile)}`);
  console.log(`  ${probe ? `${probe.width}x${probe.height} ${probe.fps.toFixed(3)}fps ${probe.frames} frames ${(probe.sizeBytes / 1e6).toFixed(1)} MB` : 'probe failed'}`);
  console.log(`  render ${result.elapsedSec}s (${result.fps} fps) → ETA 18000 frame ≈ ${report.eta18000Human}`);
  console.log(`  metrics: ${rel(metricsFile)} · log: ${rel(logFile)}`);
  appendRenderLog(`${stamp()} | segment ${label} | mode=${mode} | ${result.frames} f | ${result.elapsedSec}s | ${result.fps} fps | ${issues.length ? 'ISSUES: ' + issues.join('; ') : 'ok'}`);
  if (issues.length) {
    console.error(`  ISSUES: ${issues.join('; ')}`);
    process.exitCode = 1;
  }
} catch (error) {
  appendRenderLog(`${stamp()} | segment ${label} | mode=${mode} | FAILED: ${error.message}`);
  console.error(`\n✖ ${error.message}`);
  process.exitCode = 1;
} finally {
  release();
}
