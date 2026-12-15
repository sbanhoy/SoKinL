#!/usr/bin/env node
// Generate out/captions.srt from data/timeline.json + data/video.json.
// Usage:
//   node scripts/make-srt.mjs [projectDir]
//
// The chunker is the same one used by the on-screen captions (template/src/ui.jsx:chunkWords),
// so the SRT matches what viewers see: split on punctuation, merge short chunks, cap at 7 words.
import fs from 'node:fs';
import path from 'node:path';
import {FPS, chunkText, resolveDir, readJson, die, ok, paths} from './lib.mjs';

const HELP = `
Dùng: node scripts/make-srt.mjs [projectDir]

Đọc   <project>/data/video.json + <project>/data/timeline.json
Ghi   <project>/out/captions.srt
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
if (!fs.existsSync(p.timeline)) {
  die(`chưa có data/timeline.json.\n  → chạy: node scripts/build-timeline.mjs "${projectDir}"`);
}
const timeline = readJson(p.timeline, 'data/timeline.json');

const textById = new Map((video.lines ?? []).map((line) => [line.id, line.text]));
const entries = [];
for (const line of timeline.lines) {
  const text = textById.get(line.id);
  if (!text) {
    die(`line "${line.id}" có trong timeline nhưng không có text trong data/video.json — chạy lại build-timeline.mjs`);
  }
  const chunks = chunkText(text);
  const totalChars = chunks.reduce((sum, chunk) => sum + chunk.length, 0) || 1;
  let cursor = line.start;
  for (const chunk of chunks) {
    const duration = Math.max(10, Math.round((line.frames * chunk.length) / totalChars));
    entries.push({start: cursor, end: cursor + duration, text: chunk});
    cursor += duration;
  }
}

entries.sort((a, b) => a.start - b.start || a.end - b.end);

const timestamp = (frames) => {
  const ms = Math.round((frames / FPS) * 1000);
  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis = ms % 1000;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')},${String(millis).padStart(3, '0')}`;
};

const srt = entries
  .map((entry, i) => `${i + 1}\n${timestamp(entry.start)} --> ${timestamp(entry.end)}\n${entry.text}\n`)
  .join('\n');


fs.mkdirSync(path.dirname(p.srt), {recursive: true});
fs.writeFileSync(p.srt, `${srt}\n`, 'utf8');

const lastEnd = entries.length ? entries[entries.length - 1].end : 0;
ok(`out/captions.srt — ${entries.length} cues, hết ở ${(lastEnd / FPS).toFixed(2)}s`);
