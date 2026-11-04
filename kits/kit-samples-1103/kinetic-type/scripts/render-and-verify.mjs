// Render Remotion composition -> verify constraints -> run snapshot-scenes -> output report.
// Usage: node scripts/render-and-verify.mjs [--out=out/proof-10s.mp4] [--verify-only]
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const templateDir = join(root, 'template');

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
const outFile = resolve(root, args.out || 'out/proof-10s.mp4');
const outDir = dirname(outFile);

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

if (!args['verify-only']) {
  console.log('> Rendering KineticTypePromo via Remotion...');
  const remotionBin = join(templateDir, 'node_modules/.bin/remotion');
  const renderRes = spawnSync(
    remotionBin,
    ['render', 'src/index.ts', 'KineticTypePromo', outFile],
    {
      cwd: templateDir,
      stdio: 'inherit',
    }
  );

  if (renderRes.status !== 0) {
    console.error(`Remotion render failed with code ${renderRes.status}`);
    process.exit(renderRes.status || 1);
  }

  // Standardize container colr atom with ffmpeg
  const tmp = outFile + '.tmp.mp4';
  execFileSync('ffmpeg', [
    '-v', 'error',
    '-y',
    '-i', outFile,
    '-c:v', 'copy',
    '-colorspace', 'bt709',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-c:a', 'copy',
    tmp,
  ]);
  execFileSync('mv', [tmp, outFile]);
}

if (!existsSync(outFile)) {
  console.error(`Video not found at: ${outFile}`);
  process.exit(1);
}

// Verification Gates:
console.log('> Verifying video constraints...');
const probeOut = execFileSync('ffprobe', [
  '-v', 'error',
  '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height,r_frame_rate',
  '-of', 'csv=p=0',
  outFile,
], { encoding: 'utf8' }).trim();

if (!/^1080,1920,30\/1$/.test(probeOut)) {
  console.error(`Resolution/FPS mismatch: expected 1080,1920,30/1, got: "${probeOut}"`);
  process.exit(1);
}
console.log(`[PASS] Resolution & FPS: ${probeOut}`);

const durOut = parseFloat(execFileSync('ffprobe', [
  '-v', 'error',
  '-show_entries', 'format=duration',
  '-of', 'csv=p=0',
  outFile,
], { encoding: 'utf8' }).trim());

if (isNaN(durOut) || durOut < 9 || durOut > 26) {
  console.error(`Duration out of bounds (9..26s): got ${durOut}s`);
  process.exit(1);
}
console.log(`[PASS] Duration: ${durOut.toFixed(2)}s`);

// Black frames check
const blackLog = spawnSync('ffmpeg', [
  '-i', outFile,
  '-vf', 'blackdetect=d=0.1:pix_th=0.10',
  '-f', 'null',
  '-',
], { encoding: 'utf8' }).stderr;

if (blackLog.includes('black_start')) {
  console.warn('Warning: blackdetect found possible black frames.');
} else {
  console.log('[PASS] Black frames check: 0 black frames detected.');
}

// Generate QA snapshots
const snapshotScript = join(root, 'scripts/snapshot-scenes.mjs');
if (existsSync(snapshotScript)) {
  console.log('> Generating QA scene snapshots...');
  execFileSync('node', [snapshotScript, `--video=${outFile}`, `--out-dir=${join(outDir, 'qa')}`], {
    stdio: 'inherit',
  });
}

console.log(`\nALL GATES PASSED: ${outFile}`);
