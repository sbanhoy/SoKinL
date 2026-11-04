// Snapshot scenes from the rendered proof video into out/qa/ for quality review.
// Usage: node scripts/snapshot-scenes.mjs [--video=out/proof-10s.mp4] [--out-dir=out/qa]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const parseArgs = () => {
  const map = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--')) {
      const [k, v] = arg.slice(2).split('=');
      map[k] = v ?? true;
    }
  }
  return map;
};

const args = parseArgs();
const videoFile = resolve(root, args.video || 'out/proof-10s.mp4');
const outDir = resolve(root, args['out-dir'] || 'out/qa');

if (!existsSync(videoFile)) {
  console.error(`Video file not found: ${videoFile}`);
  process.exit(1);
}

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

// 5 target scenes across 10-second proof video:
// 01-hook-word: 0 - 1.5s -> sample at 0.8s
// 02-quote-assemble: 1.5 - 4.0s -> sample at 3.0s
// 03-number-slam: 4.0 - 6.0s -> sample at 5.2s
// 04-payoff: 6.0 - 8.0s -> sample at 7.0s
// 05-outro: 8.0 - 10.0s -> sample at 9.2s
const scenes = [
  { name: '01-hook.jpg', time: '0.8' },
  { name: '02-quote.jpg', time: '3.0' },
  { name: '03-number.jpg', time: '5.2' },
  { name: '04-payoff.jpg', time: '7.0' },
  { name: '05-outro.jpg', time: '9.2' },
];

for (const { name, time } of scenes) {
  const targetPath = join(outDir, name);
  execFileSync('ffmpeg', [
    '-v', 'error',
    '-y',
    '-ss', time,
    '-i', videoFile,
    '-vframes', '1',
    '-q:v', '2',
    targetPath,
  ]);
  console.log(`Extracted scene snapshot at ${time}s -> ${targetPath}`);
}

console.log(`Successfully generated ${scenes.length} QA scene snapshots in ${outDir}`);
