#!/usr/bin/env node
// snapshot-scenes.mjs: Trích xuất các khung hình QA kiểm tra chất lượng 5 màn cho cả 9:16 và 16:9

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const outDir = join(root, 'out/qa');

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

const v9x16 = join(root, 'out/proof-9x16.mp4');
const v16x9 = join(root, 'out/proof-16x9.mp4');

const snapshots = [
  // 9:16 vertical
  { file: v9x16, time: '00:00:01.000', name: '01-hook-9x16.jpg' },
  { file: v9x16, time: '00:00:03.300', name: '02-tour-9x16.jpg' },
  { file: v9x16, time: '00:00:06.000', name: '03-features-9x16.jpg' },
  { file: v9x16, time: '00:00:08.500', name: '04-proof-9x16.jpg' },
  { file: v9x16, time: '00:00:11.000', name: '05-outro-9x16.jpg' },
  // 16:9 widescreen
  { file: v16x9, time: '00:00:00.800', name: '01-hook-16x9.jpg' },
  { file: v16x9, time: '00:00:02.300', name: '02-tour-16x9.jpg' },
  { file: v16x9, time: '00:00:04.100', name: '03-features-16x9.jpg' },
  { file: v16x9, time: '00:00:05.800', name: '04-proof-16x9.jpg' },
  { file: v16x9, time: '00:00:07.300', name: '05-outro-16x9.jpg' },
];

console.log(`> Bắt đầu trích xuất ${snapshots.length} ảnh QA vào: ${outDir}`);

for (const s of snapshots) {
  if (!existsSync(s.file)) {
    console.warn(`! Video không tồn tại: ${s.file}, bỏ qua snapshot ${s.name}`);
    continue;
  }
  const dest = join(outDir, s.name);
  execFileSync('ffmpeg', [
    '-v', 'error',
    '-y',
    '-ss', s.time,
    '-i', s.file,
    '-frames:v', '1',
    '-q:v', '2',
    dest,
  ]);
  console.log(`- Đã xuất: ${s.name}`);
}

console.log('> Trích xuất QA hoàn tất!');
