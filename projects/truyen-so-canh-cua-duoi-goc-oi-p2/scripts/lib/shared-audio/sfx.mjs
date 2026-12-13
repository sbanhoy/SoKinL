#!/usr/bin/env node
// sfx: render one synthesised one-shot. usage: node sfx.mjs <name> --out <file.wav|m4a|mp3> [--dur <sec>]
// names: whoosh riser impact pop tick success error (--dur applies to whoosh and riser)
import { mkdirSync, rmSync } from 'node:fs';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SFX, SFX_NAMES } from './lib/sfx-voices.mjs';
import { writeWav, encodeWith } from './lib/dsp.mjs';

export function writeSfx(name, file, dur) {
  const s = dur ? SFX[name](dur) : SFX[name]();
  mkdirSync(dirname(file), { recursive: true });
  const ext = extname(file).slice(1).toLowerCase();
  if (ext === 'wav') writeWav(file, s.l, s.r);
  else if (ext === 'm4a' || ext === 'mp3') {
    const tmp = file + '.tmp.wav';
    writeWav(tmp, s.l, s.r);
    try { encodeWith(tmp, file, ext); } finally { rmSync(tmp, { force: true }); }
  } else throw new Error(`unsupported extension ".${ext}" (wav, m4a, mp3)`);
  return s.l.length;
}

function main(argv) {
  const args = argv.slice(2), pos = [], opt = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') opt.out = args[++i];
    else if (args[i] === '--dur') opt.dur = Number(args[++i]);
    else pos.push(args[i]);
  }
  if (pos.length !== 1 || !opt.out || !SFX_NAMES.includes(pos[0])) { console.error(`usage: node sfx.mjs <${SFX_NAMES.join('|')}> --out <file.wav|m4a|mp3> [--dur sec]`); return 2; }
  try { const n = writeSfx(pos[0], resolve(opt.out), opt.dur); console.log(`${opt.out} (${(n / 44100).toFixed(2)} s)`); return 0; }
  catch (e) { console.error(e.message); return 1; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv);
