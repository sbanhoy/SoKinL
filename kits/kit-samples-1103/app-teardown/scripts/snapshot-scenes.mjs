// Snapshot scenes from the rendered proof video into out/qa/ for quality review.
// Usage: node scripts/snapshot-scenes.mjs [--video=out/proof-15s.mp4] [--out-dir=out/qa]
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
const videoFile = args.video ? resolve(process.cwd(), args.video) : resolve(root, 'out/proof-15s.mp4');
const outDir = resolve(root, args['out-dir'] || 'out/qa');

if (!existsSync(videoFile)) {
  console.error(`Video file not found: ${videoFile}`);
  process.exit(1);
}

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

// 6 snapshot scenes across the 15-second teardown video:
// 1. Hero macro establishing: 1.5s
// 2. Exploded view opening: 3.2s
// 3. Exploded view full hold: 4.5s
// 4. HUD Telemetry & specs slam: 6.8s
// 5. Macro detail inspection: 9.5s
// 6. Outro brand signature hold: 13.5s
const scenes = [
  { name: '01-hero-macro.jpg', time: '1.5' },
  { name: '02-exploded-separation.jpg', time: '3.2' },
  { name: '02-exploded-hold.jpg', time: '4.5' },
  { name: '03-hud-specs.jpg', time: '6.8' },
  { name: '04-detail-cut.jpg', time: '9.5' },
  { name: '05-outro-logo.jpg', time: '13.5' },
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
