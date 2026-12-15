#!/usr/bin/env node
// Compute data/timeline.json (30 fps) from data/video.json + data/vo-timing.json.
// Usage:
//   node scripts/build-timeline.mjs [projectDir]
//
// Scene duration = max(offset + frames of its voice lines) + pad, minimum 2s.
// Line start    = scene.start + offset; when `offset` is omitted the line is chained
//                 after the previous line of the same scene + gap 14 frames (style 03B).
import fs from 'node:fs';
import {
  FPS,
  DEFAULT_CHAIN_GAP_FRAMES,
  MIN_SCENE_FRAMES,
  FORMATS,
  resolveDir,
  readJson,
  writeJson,
  die,
  ok,
  warn,
  paths,
} from './lib.mjs';

const HELP = `
Dùng: node scripts/build-timeline.mjs [projectDir]

Đọc   <project>/data/video.json + <project>/data/vo-timing.json
Ghi   <project>/data/timeline.json  {fps, scenes:[{id,start,frames}], lines:[{id,scene,start,frames}], totalFrames}
`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}
const positional = args.filter((arg) => !arg.startsWith('-'));
if (positional.length > 1) die(`quá nhiều tham số.\n${HELP}`);

const projectDir = resolveDir(positional[0], process.cwd());
const p = paths(projectDir);
const video = readJson(p.video, 'data/video.json');

if (!Array.isArray(video.scenes) || !Array.isArray(video.lines)) {
  die('data/video.json: thiếu scenes[] hoặc lines[] — chạy new-video.mjs/verify.mjs để xem schema');
}
if (!fs.existsSync(p.voTiming)) {
  die(`chưa có data/vo-timing.json.\n  → chạy: node scripts/make-voice.mjs "${projectDir}"`);
}
const voTiming = readJson(p.voTiming, 'data/vo-timing.json');

const missingTiming = video.lines.filter((line) => typeof voTiming[line.id] !== 'number' || !(voTiming[line.id] > 0));
if (missingTiming.length) {
  die(
    `thiếu timing cho line: ${missingTiming.map((line) => line.id).join(', ')}\n` +
      `  → chạy: node scripts/make-voice.mjs "${projectDir}"`,
  );
}

const scenes = [];
const outLines = [];
let cursor = 0;

for (const scene of video.scenes) {
  const sceneLines = video.lines.filter((line) => line.scene === scene.id);
  if (sceneLines.length === 0) die(`scene "${scene.id}": không có line voice nào`);

  const records = [];
  let previous = null;
  let voiceEnd = 0;
  for (const line of sceneLines) {
    const frames = Math.round(voTiming[line.id] * FPS);
    let offsetFrames;
    if (line.offset != null) {
      offsetFrames = Math.round(line.offset * FPS);
    } else if (previous) {
      const gapFrames = line.gap != null ? Math.round(line.gap * FPS) : DEFAULT_CHAIN_GAP_FRAMES;
      offsetFrames = previous.offsetFrames + previous.frames + gapFrames;
    } else {
      offsetFrames = 0;
    }
    const record = {id: line.id, scene: scene.id, start: cursor + offsetFrames, frames};
    records.push({record, offsetFrames, frames});
    voiceEnd = Math.max(voiceEnd, offsetFrames + frames);
    previous = {offsetFrames, frames};
  }

  const padFrames = Math.round((scene.pad ?? 0) * FPS);
  const frames = Math.max(MIN_SCENE_FRAMES, voiceEnd + padFrames);
  if (voiceEnd > frames) {
    die(`scene "${scene.id}": voice dài hơn scene (${voiceEnd}f > ${frames}f) — kiểm tra pad/offset`);
  }

  scenes.push({id: scene.id, start: cursor, frames});
  outLines.push(...records.map((entry) => entry.record));
  cursor += frames;
}

const timeline = {fps: FPS, scenes, lines: outLines, totalFrames: cursor};
writeJson(p.timeline, timeline);

const spec = FORMATS[video.format];
const totalSeconds = (cursor / FPS).toFixed(2);
ok(`data/timeline.json — ${cursor} frames @${FPS}fps = ${totalSeconds}s (${scenes.length} scenes, ${outLines.length} lines)`);

const sceneWidth = Math.max(...scenes.map((scene) => scene.id.length), 5);
console.log(`\n  ${'scene'.padEnd(sceneWidth)}  ${'start'.padStart(6)}  ${'frames'.padStart(6)}  ${'seconds'.padStart(8)}`);
for (const scene of scenes) {
  console.log(
    `  ${scene.id.padEnd(sceneWidth)}  ${String(scene.start).padStart(6)}  ${String(scene.frames).padStart(6)}  ${(scene.frames / FPS).toFixed(2).padStart(8)}`,
  );
}

const lineWidth = Math.max(...outLines.map((line) => line.id.length), 4);
console.log(`\n  ${'line'.padEnd(lineWidth)}  ${'scene'.padEnd(9)}  ${'start'.padStart(6)}  ${'frames'.padStart(6)}`);
for (const line of outLines) {
  console.log(
    `  ${line.id.padEnd(lineWidth)}  ${line.scene.padEnd(9)}  ${String(line.start).padStart(6)}  ${String(line.frames).padStart(6)}`,
  );
}

if (spec) {
  const [min, max] = spec.durationRange;
  if (cursor / FPS < min || cursor / FPS > max) {
    warn(`thời lượng ${totalSeconds}s ngoài khoảng ${min}–${max}s của format ${video.format} — verify.mjs sẽ báo lỗi`);
  }
}
