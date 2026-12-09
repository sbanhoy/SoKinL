#!/usr/bin/env node
// Generate voice lines for a project + measure durations.
// Usage:
//   node scripts/make-voice.mjs [projectDir] [--measure-only]
//
// Reads   <project>/data/video.json  (lines[] + voice.voice)
// Writes  <project>/data/vo-jobs.json
//         <project>/public/audio/vo/<lineId>.wav   (48 kHz mono, via VieNeu-TTS)
//         <project>/data/vo-timing.json            ({ "<lineId>": seconds })
//
// --measure-only skips TTS and only re-measures existing wav files (used when the
// voice audio was produced elsewhere / retry timing without paying TTS twice).
// Path overrides for non-default installs: VIENEU_PYTHON, VIENEU_TTS_SCRIPT.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync, spawnSync} from 'node:child_process';
import {FPS, expandHome, resolveDir, readJson, writeJson, die, ok, warn, paths, skillRoot} from './lib.mjs';

const HELP = `
Dùng: node scripts/make-voice.mjs [projectDir] [--measure-only]

  projectDir       thư mục project (mặc định: thư mục hiện tại)
  --measure-only   chỉ đo lại wav có sẵn, không gọi VieNeu

Đọc voice từ data/video.json (voice.voice) — không truyền giọng qua CLI.
`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}
const measureOnly = args.includes('--measure-only');
const positional = args.filter((arg) => !arg.startsWith('-'));
if (positional.length > 1) die(`quá nhiều tham số.\n${HELP}`);

const projectDir = resolveDir(positional[0], process.cwd());
const p = paths(projectDir);
const video = readJson(p.video, 'data/video.json');
const lines = video.lines;
if (!Array.isArray(lines) || lines.length === 0) die('data/video.json: thiếu mảng lines[] (câu voice)');
const voice = video.voice?.voice;
if (!voice || !String(voice).trim()) die('data/video.json: thiếu voice.voice (vd "Hải Đăng")');
for (const [i, line] of lines.entries()) {
  if (!line?.id || !line?.text || !String(line.text).trim()) die(`data/video.json: lines[${i}] thiếu id hoặc text`);
}

const TTS_PYTHON = expandHome(process.env.VIENEU_PYTHON || '~/.agentvid/vieneu-env/bin/python');
const TTS_SCRIPT = expandHome(
  process.env.VIENEU_TTS_SCRIPT || '~/.claude/skills/agentvid-motion-option-compare-basic-9x16/scripts/tts-vieneu-batch.py',
);

// 1) jobs JSON — the one contract with tts-vieneu-batch.py: [{text, out}]
fs.mkdirSync(p.voDir, {recursive: true});
const jobs = lines.map((line) => ({text: line.text, out: path.join(p.voDir, `${line.id}.wav`)}));
writeJson(p.voJobs, jobs);

// 2) synthesise (one python process = model loads once)
if (!measureOnly) {
  if (!fs.existsSync(TTS_PYTHON)) {
    die(`không thấy python VieNeu: ${TTS_PYTHON}\n  → chạy lại với --measure-only nếu wav đã có trong public/audio/vo/`);
  }
  if (!fs.existsSync(TTS_SCRIPT)) die(`không thấy script TTS: ${TTS_SCRIPT}\n  → set env VIENEU_TTS_SCRIPT=<path tts-vieneu-batch.py>`);
  ok(`VieNeu: ${lines.length} dòng, giọng "${voice}" (48 kHz mono)`);
  const result = spawnSync(TTS_PYTHON, [TTS_SCRIPT, p.voJobs, '--voice', voice], {stdio: 'inherit'});
  if (result.error) die(`không chạy được TTS: ${result.error.message}`);
  if (result.status !== 0) die(`TTS exit ${result.status} — xem log phía trên`);
} else {
  warn('--measure-only: bỏ qua TTS, chỉ đo duration các wav có sẵn');
}

// 3) measure + vo-timing.json
const timing = {};
const rows = [];
for (const line of lines) {
  const wav = path.join(p.voDir, `${line.id}.wav`);
  if (!fs.existsSync(wav)) {
    die(`thiếu file voice: ${wav}\n  → ${measureOnly ? 'copy wav vào đúng tên <lineId>.wav' : 'xem log TTS phía trên'}`);
  }
  let raw;
  try {
    raw = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], {
      encoding: 'utf8',
    }).trim();
  } catch (err) {
    die(`ffprobe lỗi với ${wav}: ${err.message}`);
  }
  const seconds = Number.parseFloat(raw);
  if (!Number.isFinite(seconds) || seconds <= 0) die(`không đo được duration: ${wav} ("${raw}")`);
  const rounded = Math.round(seconds * 1000) / 1000;
  timing[line.id] = rounded;
  rows.push({id: line.id, seconds: rounded, frames: Math.round(rounded * FPS)});
}
writeJson(p.voTiming, timing);

const totalSeconds = rows.reduce((sum, row) => sum + row.seconds, 0);
ok(`data/vo-timing.json — ${rows.length} dòng (tổng voice ${totalSeconds.toFixed(2)}s)`);
const idWidth = Math.max(...rows.map((row) => row.id.length), 4);
for (const row of rows) {
  console.log(`  ${row.id.padEnd(idWidth)}  ${row.seconds.toFixed(3).padStart(7)}s  ${String(row.frames).padStart(4)}f`);
}
console.log(`\nTiếp: node "${path.join(skillRoot(), 'scripts', 'build-timeline.mjs')}" "${projectDir}"`);
