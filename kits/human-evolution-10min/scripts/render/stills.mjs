#!/usr/bin/env node
// Render look-dev stills with `remotion still` (data staged into public/data first).
//
//   node scripts/render/stills.mjs --frames 10,160,300                       # demo (placeholder data)
//   node scripts/render/stills.mjs --mode real --composition Longform --frames 240,1200,3000
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {DIRS, PROJECT, ensureDirs, parseArgs, prepareData, rel} from './lib/renderer.mjs';

const args = parseArgs(process.argv.slice(2));
const concurrency = Number(args.concurrency || 1);
const composition = args.composition || 'Demo';
const mode = args.mode || (composition === 'Demo' ? 'placeholder' : 'real');
const frames = String(args.frames || '10,160,300')
  .split(',')
  .map((value) => Number(value.trim()))
  .filter((value) => Number.isFinite(value) && value >= 0);

if (!frames.length) {
  console.error('--frames rỗng');
  process.exit(2);
}

ensureDirs();
const prepared = await prepareData(mode, {bake: args['no-bake'] ? false : undefined});
const outDir = args.out ? path.resolve(PROJECT, args.out) : path.join(DIRS.stills, mode === 'placeholder' ? 'demo' : composition.toLowerCase());
fs.mkdirSync(outDir, {recursive: true});

const remotionBin = path.join(PROJECT, 'node_modules/.bin/remotion');
const written = [];
for (const frame of frames) {
  const file = path.join(outDir, `f${String(frame).padStart(5, '0')}.jpg`);
  const cmdArgs = [
    'still',
    'src/index.jsx',
    composition,
    file,
    `--frame=${frame}`,
    '--image-format=jpeg',
    '--overwrite',
    `--concurrency=${concurrency}`,
  ];
  console.log(`▶ still ${composition} frame ${frame} → ${rel(file)}`);
  const code = await new Promise((resolve, reject) => {
    const child = spawn(remotionBin, cmdArgs, {cwd: PROJECT, stdio: 'inherit', env: {...process.env, FORCE_COLOR: '0'}});
    child.on('error', reject);
    child.on('close', resolve);
  });
  if (code !== 0) {
    console.error(`✖ still frame ${frame} thất bại (exit ${code})`);
    process.exitCode = 1;
    continue;
  }
  written.push(rel(file));
}
console.log(`\n✔ ${written.length}/${frames.length} stills → ${rel(outDir)}`);
for (const file of written) console.log('  ' + file);
