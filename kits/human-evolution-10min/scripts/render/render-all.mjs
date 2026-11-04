#!/usr/bin/env node
// Render ALL segments in data/timeline.json order, sequentially (never two Remotion processes), then
// log to render/render.log. Existing valid segments are skipped unless --force.
//
//   node scripts/render/render-all.mjs                 # real data (requires data/timeline.json)
//   node scripts/render/render-all.mjs --mode placeholder --force   # smoke test the placeholder set
//   node scripts/render/render-all.mjs --verify        # run verify-render.mjs at the end
import path from 'node:path';
import {spawn} from 'node:child_process';
import {
  DIRS,
  FFMPEG_BIN,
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
const concurrency = Number(args.concurrency || 6);
const force = Boolean(args.force);

ensureDirs();
const prepared = await prepareData(args.mode || 'real', {bake: args['no-bake'] ? false : undefined});
const {timeline, mode} = prepared;
const segments = timeline.segments || [];

if (!segments.length) {
  console.error('timeline.json không có segments.');
  process.exit(2);
}

const release = acquireLock('render-all');
const summary = [];
const startedAt = Date.now();

try {
  console.log(`\n▶ render-all: ${segments.length} segment, mode=${mode}, concurrency=${concurrency}${force ? ', force' : ''}`);
  for (const segment of segments) {
    const id = segment.id;
    const startFrame = Number(segment.startFrame);
    const endFrame = startFrame + Number(segment.durationFrames) - 1;
    const frames = endFrame - startFrame + 1;
    const outFile = path.join(DIRS.raw, `${id}.mp4`);
    const logFile = path.join(DIRS.logs, `${id}.log`);
    const expected = {width: 1920, height: 1080, fps: 30, frames};

    if (!force && exists(outFile)) {
      const existing = await probeVideo(outFile);
      const issues = probeFailure(existing, expected);
      if (!issues.length) {
        console.log(`SKIP ${id} — ${rel(outFile)} đã đúng (${frames} f) — dùng --force để render lại`);
        summary.push({id, status: 'skip', frames, seconds: 0, fps: null});
        continue;
      }
      console.log(`RE-RENDER ${id} — file cũ sai: ${issues.join('; ')}`);
    }

    console.log(`\n▶ ${id}: frames ${startFrame}-${endFrame} (${frames} f)`);
    try {
      const result = await runRender({composition: 'Longform', startFrame, endFrame, outFile, concurrency, logFile});
      const probe = await probeVideo(outFile);
      const issues = probeFailure(probe, expected);
      writeMetrics(id, {...result, mode, probe, issues, renderedAt: new Date().toISOString()});
      summary.push({id, status: issues.length ? 'issues' : 'ok', frames, seconds: result.elapsedSec, fps: result.fps, issues});
      console.log(`  ✔ ${id}: ${result.elapsedSec}s · ${result.fps} fps${issues.length ? ' · ISSUES: ' + issues.join('; ') : ''}`);
      appendRenderLog(`${stamp()} | segment ${id} | mode=${mode} | ${result.frames} f | ${result.elapsedSec}s | ${result.fps} fps | ${issues.length ? 'ISSUES: ' + issues.join('; ') : 'ok'}`);
    } catch (error) {
      summary.push({id, status: 'failed', frames, seconds: 0, fps: null, error: error.message});
      console.error(`  ✖ ${id}: ${error.message}`);
      appendRenderLog(`${stamp()} | segment ${id} | mode=${mode} | FAILED: ${error.message}`);
      // keep the queue alive: fix the segment and re-run render-all (valid files are skipped)
    }
  }

  const totalSeconds = (Date.now() - startedAt) / 1000;
  const renderedFrames = summary.reduce((sum, row) => sum + (row.status === 'skip' ? 0 : row.frames), 0);
  const overallFps = renderedFrames ? Number((renderedFrames / totalSeconds).toFixed(3)) : null;
  const report = {mode, concurrency, totalSeconds: Number(totalSeconds.toFixed(1)), renderedFrames, overallFps, segments: summary, finishedAt: new Date().toISOString()};
  writeJson(path.join(DIRS.render, 'render-all-report.json'), report);

  console.log('\n── summary ──────────────────────────────────────');
  for (const row of summary) {
    console.log(`${row.status.padEnd(7)} ${row.id.padEnd(8)} ${String(row.frames).padStart(5)} f ${row.fps ? row.fps + ' fps' : ''} ${row.error || ''}`);
  }
  console.log(`total ${totalSeconds.toFixed(1)}s · ${renderedFrames} frames · ${overallFps} fps`);
  console.log(`report: ${rel(path.join(DIRS.render, 'render-all-report.json'))}`);

  if (args.verify) {
    console.log('\n▶ verify…');
    const child = spawn(process.execPath, [path.join(PROJECT, 'scripts/render/verify-render.mjs'), '--mode', mode], {
      cwd: PROJECT,
      stdio: 'inherit',
      env: {...process.env, FFMPEG: FFMPEG_BIN},
    });
    const code = await new Promise((resolve) => child.on('close', resolve));
    if (code !== 0) process.exitCode = code;
  }
} catch (error) {
  console.error(`\n✖ render-all dừng: ${error.message}`);
  process.exitCode = 1;
} finally {
  release();
}
