#!/usr/bin/env node
// Verify a custom-format project: schema, format contract, voice timing, duration, placeholders, sources.
// Usage:
//   node scripts/verify.mjs [projectDir] [--strict]
//
// Default mode: timing checks run when data/timeline.json exists; missing timeline/voice is a warning
// (allows verifying a content draft). --strict (used before render) makes those errors.
import fs from 'node:fs';
import path from 'node:path';
import {FPS, FORMATS, resolveDir, readJson, die, paths, validateVideoData} from './lib.mjs';

const HELP = `
Dùng: node scripts/verify.mjs [projectDir] [--strict]

  --strict   thiếu data/timeline.json, data/vo-timing.json hoặc wav voice = lỗi (dùng trước khi render)

Exit code 0 = PASS, 1 = có lỗi.
`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}
const strict = args.includes('--strict');
const positional = args.filter((arg) => !arg.startsWith('-'));
if (positional.length > 1) die(`quá nhiều tham số.\n${HELP}`);

const projectDir = resolveDir(positional[0], process.cwd());
const p = paths(projectDir);
if (!fs.existsSync(p.video)) die(`không tìm thấy data/video.json trong project: ${projectDir}`);

const video = readJson(p.video, 'data/video.json');
const {errors, warnings} = validateVideoData(video);
const spec = FORMATS[video.format];

const isInt = (value) => Number.isInteger(value);
const pushMissing = (message) => (strict ? errors : warnings).push(message);

// ---------- 1) timeline (timing / frame contract) ----------
let timeline = null;
if (!fs.existsSync(p.timeline)) {
  pushMissing('data/timeline.json: chưa có — chạy: node scripts/build-timeline.mjs <project>');
} else {
  timeline = readJson(p.timeline, 'data/timeline.json');
  if (timeline.fps !== FPS) errors.push(`timeline.fps: phải là ${FPS} (đang là ${JSON.stringify(timeline.fps)})`);
  if (!Array.isArray(timeline.scenes) || !Array.isArray(timeline.lines) || !isInt(timeline.totalFrames)) {
    errors.push('data/timeline.json: sai cấu trúc (cần {fps, scenes[], lines[], totalFrames}) — chạy lại build-timeline.mjs');
  } else if (spec) {
    if (timeline.scenes.length !== spec.scenes.length) {
      errors.push(`timeline.scenes: ${spec.label} cần đúng ${spec.scenes.length} scene`);
    } else {
      let cursor = 0;
      spec.scenes.forEach((id, i) => {
        const scene = timeline.scenes[i];
        if (!scene || scene.id !== id) {
          errors.push(`timeline.scenes[${i}].id: phải là "${id}" (đang là ${JSON.stringify(scene?.id)})`);
          return;
        }
        if (!isInt(scene.start) || !isInt(scene.frames) || scene.start < 0 || scene.frames < 60) {
          errors.push(`timeline scene "${id}": start/frames không hợp lệ hoặc < 2s — chạy lại build-timeline.mjs`);
        }
        if (scene.start !== cursor) errors.push(`timeline scene "${id}": start ${scene.start} ≠ ${cursor} (timeline không liền mạch)`);
        cursor = scene.start + (isInt(scene.frames) ? scene.frames : 0);
      });
      if (cursor !== timeline.totalFrames) {
        errors.push(`timeline.totalFrames: ${timeline.totalFrames} ≠ tổng scene ${cursor} — chạy lại build-timeline.mjs`);
      }
    }

    if (timeline.lines.length !== spec.lineIds.length) {
      errors.push(`timeline.lines: ${spec.label} cần đúng ${spec.lineIds.length} line`);
    } else {
      const sceneById = new Map(timeline.scenes.map((scene) => [scene.id, scene]));
      const videoLineById = new Map((video.lines ?? []).map((line) => [line.id, line]));
      spec.lineIds.forEach((id, i) => {
        const line = timeline.lines[i];
        if (!line || line.id !== id) {
          errors.push(`timeline.lines[${i}].id: phải là "${id}" (đang là ${JSON.stringify(line?.id)})`);
          return;
        }
        const scene = sceneById.get(line.scene);
        const sourceLine = videoLineById.get(id);
        if (!scene) errors.push(`timeline line "${id}": scene "${line.scene}" không tồn tại`);
        if (sourceLine && sourceLine.scene !== line.scene) {
          errors.push(`timeline line "${id}": scene "${line.scene}" ≠ video.json (${sourceLine.scene}) — chạy lại build-timeline.mjs`);
        }
        if (!isInt(line.start) || !isInt(line.frames) || line.start < 0 || line.frames <= 0) {
          errors.push(`timeline line "${id}": start/frames không hợp lệ — chạy lại build-timeline.mjs`);
          return;
        }
        if (scene && (line.start < scene.start || line.start + line.frames > scene.start + scene.frames)) {
          errors.push(`timeline line "${id}": vượt ra ngoài scene "${line.scene}"`);
        }
      });
    }
  }
}

// ---------- 2) voice timing + audio files ----------
if (!fs.existsSync(p.voTiming)) {
  pushMissing('data/vo-timing.json: chưa có — chạy: node scripts/make-voice.mjs <project>');
} else {
  const voTiming = readJson(p.voTiming, 'data/vo-timing.json');
  let measured = 0;
  for (const line of video.lines ?? []) {
    const seconds = voTiming[line.id];
    if (typeof seconds !== 'number' || !(seconds > 0)) {
      errors.push(`data/vo-timing.json: thiếu duration cho line "${line.id}" — chạy lại make-voice.mjs`);
      continue;
    }
    measured += 1;
    const wav = path.join(p.voDir, `${line.id}.wav`);
    if (!fs.existsSync(wav)) {
      pushMissing(`public/audio/vo/${line.id}.wav: thiếu file voice — chạy make-voice.mjs`);
      continue;
    }
    const expectedFrames = Math.round(seconds * FPS);
    if (timeline) {
      const timelineLine = timeline.lines?.find((entry) => entry.id === line.id);
      if (timelineLine && timelineLine.frames !== expectedFrames) {
        errors.push(
          `timeline: line "${line.id}" ${timelineLine.frames}f ≠ vo-timing ${expectedFrames}f — chạy lại build-timeline.mjs`,
        );
      }
    }
  }
  if (measured !== (video.lines ?? []).length) {
    errors.push(`data/vo-timing.json: chỉ có ${measured}/${video.lines.length} line — chạy lại make-voice.mjs`);
  }
}

// ---------- 3) total duration per format ----------
let totalSeconds = null;
if (timeline && spec) {
  totalSeconds = timeline.totalFrames / FPS;
  const [min, max] = spec.durationRange;
  if (totalSeconds < min || totalSeconds > max) {
    errors.push(
      `thời lượng ${totalSeconds.toFixed(2)}s ngoài khoảng ${min}–${max}s của format ${video.format} — chỉnh pad/scenes`,
    );
  }
}

// ---------- report ----------
const line = '─'.repeat(64);
console.log(`\nverify — ${projectDir}`);
console.log(line);
if (spec) {
  console.log(`format:      ${video.format} (${spec.label}) — composition ${video.format === 'faceoff' ? 'FaceOff' : 'MythFact'}`);
  console.log(`scenes:      ${(video.scenes ?? []).map((scene) => scene.id).join(' → ')}`);
  console.log(`lines:       ${(video.lines ?? []).length}`);
}
if (timeline) {
  console.log(`timeline:    ${timeline.totalFrames} frames @${timeline.fps}fps = ${(timeline.totalFrames / FPS).toFixed(2)}s`);
} else {
  console.log('timeline:    (chưa có)');
}
if (fs.existsSync(p.voTiming)) {
  const voTiming = readJson(p.voTiming, 'data/vo-timing.json');
  const wavs = (video.lines ?? []).filter((entry) => fs.existsSync(path.join(p.voDir, `${entry.id}.wav`))).length;
  console.log(`voice:       ${Object.keys(voTiming).length} timing · ${wavs}/${(video.lines ?? []).length} wav`);
}
console.log(`sources:     ${(video.sources ?? []).length} (URL hợp lệ)`);
if (typeof totalSeconds === 'number' && spec) {
  console.log(`duration:    ${totalSeconds.toFixed(2)}s (target ${spec.durationRange[0]}–${spec.durationRange[1]}s)`);
}

if (warnings.length) {
  console.log(`\nWARN (${warnings.length}):`);
  warnings.forEach((message) => console.log(`  ! ${message}`));
}
if (errors.length) {
  console.log(`\nFAIL (${errors.length} lỗi):`);
  errors.forEach((message) => console.log(`  ✗ ${message}`));
  console.log(`\n✗ verify FAIL — ${errors.length} lỗi\n`);
  process.exit(1);
}
console.log(`\n✓ verify PASS${warnings.length ? ` (${warnings.length} cảnh báo)` : ''}\n`);
process.exit(0);
