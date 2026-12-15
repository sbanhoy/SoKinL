#!/usr/bin/env node
// synth-bed: score.json -> bgm.wav (+ m4a/mp3) and beats.json. Deterministic, no npm deps.
// usage: node synth-bed.mjs <score.json> --out <dir> [--format wav|m4a|mp3]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateScore } from './lib/score.mjs';
import { renderBed, buildBeats } from './lib/render-bed.mjs';
import { writeWav, encodeWith, linToDb } from './lib/dsp.mjs';

/** Render a score object into <outDir>: bgm.wav, beats.json and an encoded copy. Returns the summary. */
export function writeBed(score, outDir, format = 'wav') {
  mkdirSync(outDir, { recursive: true });
  const bed = renderBed(score), beats = buildBeats(score), files = [];
  const wav = join(outDir, 'bgm.wav');
  writeWav(wav, bed.l, bed.r, bed.sr);
  files.push(wav);
  if (format !== 'wav') files.push(encodeWith(wav, join(outDir, `bgm.${format}`), format));
  writeFileSync(join(outDir, 'beats.json'), JSON.stringify(beats, null, 2) + '\n');
  files.push(join(outDir, 'beats.json'));
  return { files, lufs: bed.lufs, peakDb: linToDb(bed.peak), duration: beats.duration, renderMs: bed.renderMs };
}

function main(argv) {
  const args = argv.slice(2), pos = [], opt = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') opt.out = args[++i];
    else if (args[i] === '--format') opt.format = args[++i];
    else pos.push(args[i]);
  }
  if (pos.length !== 1 || !opt.out) { console.error('usage: node synth-bed.mjs <score.json> --out <dir> [--format wav|m4a|mp3]'); return 2; }
  const format = opt.format || 'wav';
  if (!['wav', 'm4a', 'mp3'].includes(format)) { console.error(`--format: unknown "${format}" (wav, m4a, mp3)`); return 2; }
  let score;
  try { score = JSON.parse(readFileSync(resolve(pos[0]), 'utf8')); } catch (e) { console.error(`cannot read score: ${e.message}`); return 2; }
  const faults = validateScore(score);
  if (faults.length) { faults.forEach((f) => console.error(f)); return 1; }
  const r = writeBed(score, resolve(opt.out), format);
  console.log(`${r.files.join(', ')}\n${r.duration.toFixed(2)} s, ${r.lufs.toFixed(2)} LUFS (internal), peak ${r.peakDb.toFixed(2)} dBFS, rendered in ${(r.renderMs / 1000).toFixed(1)} s`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv);
