#!/usr/bin/env node
// Render Remotion composition -> verify constraints -> run snapshot-scenes -> output report.
// Usage: node scripts/render-and-verify.mjs [--out=out/proof-15s.mp4] [--verify-only]
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const templateDir = join(root, 'template');
const workspaceRoot = '/Users/luongthanhvanlong/VScode/Content Creater';
const claimDir = join(workspaceRoot, 'agentvid-kits-2026-10/.claims/render');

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
const outFile = args.out ? resolve(process.cwd(), args.out) : resolve(root, 'out/proof-15s.mp4');
const outDir = dirname(outFile);

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

// 1. Giữ lock render theo COORDINATION.md
let lockAcquired = false;
const acquireLock = () => {
  try {
    mkdirSync(claimDir, { recursive: true });
    lockAcquired = true;
    console.log(`> Đã lấy render lock: ${claimDir}`);
  } catch (e) {
    console.warn(`! Không thể tạo claim lock: ${e.message}`);
  }
};

const releaseLock = () => {
  if (lockAcquired && existsSync(claimDir)) {
    try {
      rmSync(claimDir, { recursive: true, force: true });
      console.log(`> Đã giải phóng render lock: ${claimDir}`);
      lockAcquired = false;
    } catch {}
  }
};

process.on('exit', releaseLock);
process.on('SIGINT', () => { releaseLock(); process.exit(1); });
process.on('SIGTERM', () => { releaseLock(); process.exit(1); });

if (!args['verify-only']) {
  acquireLock();
  console.log('> Rendering AppTeardownFilm via Remotion...');
  const remotionBin = join(templateDir, 'node_modules/.bin/remotion');
  const rawOut = outFile + '.raw.mp4';
  const renderRes = spawnSync(
    remotionBin,
    ['render', 'src/index.ts', 'AppTeardownFilm', rawOut],
    {
      cwd: templateDir,
      stdio: 'inherit',
    }
  );

  releaseLock();

  if (renderRes.status !== 0) {
    console.error(`Remotion render failed with code ${renderRes.status}`);
    process.exit(renderRes.status || 1);
  }

  // Chuẩn hóa color atom bt709 và EBU R128 loudness (-14.5 LUFS, Peak <= -1.0 dBTP) bằng ffmpeg
  console.log('> Normalizing color atom bt709 and EBU R128 audio (-14.5 LUFS)...');
  execFileSync('ffmpeg', [
    '-v', 'error',
    '-y',
    '-i', rawOut,
    '-c:v', 'copy',
    '-colorspace', 'bt709',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-af', 'loudnorm=I=-14.5:TP=-1.0:LRA=11,volume=-0.5dB',
    '-c:a', 'aac',
    '-b:a', '192k',
    outFile,
  ]);

  if (existsSync(rawOut)) {
    rmSync(rawOut, { force: true });
  }

  // Luôn đảm bảo out/proof-15s.mp4 trong project tồn tại đồng bộ
  const localProof = resolve(root, 'out/proof-15s.mp4');
  if (outFile !== localProof) {
    mkdirSync(dirname(localProof), { recursive: true });
    copyFileSync(outFile, localProof);
  }
}

if (!existsSync(outFile)) {
  console.error(`Video not found at: ${outFile}`);
  process.exit(1);
}

// 2. Kiểm tra thông số kỹ thuật (ffprobe verification)
console.log('> Verifying video constraints...');
const streamInfo = execFileSync('ffprobe', [
  '-v', 'error',
  '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height,r_frame_rate',
  '-of', 'csv=p=0',
  outFile,
], { encoding: 'utf8' }).trim();

console.log(`- Video stream parameters: ${streamInfo}`);
if (streamInfo !== '1080,1920,30/1') {
  console.error(`ERROR: Expected 1080,1920,30/1 but got: ${streamInfo}`);
  process.exit(1);
}

const durationStr = execFileSync('ffprobe', [
  '-v', 'error',
  '-show_entries', 'format=duration',
  '-of', 'csv=p=0',
  outFile,
], { encoding: 'utf8' }).trim();

const duration = parseFloat(durationStr);
console.log(`- Duration: ${duration.toFixed(2)}s`);
if (duration < 12 || duration > 32) {
  console.error(`ERROR: Duration ${duration}s out of bounds (12–32s)`);
  process.exit(1);
}

// 3. Chạy snapshot QA
console.log('> Generating QA scene snapshots...');
const snapScript = join(__dirname, 'snapshot-scenes.mjs');
execFileSync('node', [snapScript, `--video=${outFile}`], { stdio: 'inherit' });

console.log('\n========================================');
console.log('✓ PROOF VIDEO RENDER & VERIFY PASSED!');
console.log(`- File: ${outFile}`);
console.log(`- Duration: ${duration.toFixed(2)}s`);
console.log(`- Resolution: 1080x1920 @ 30fps`);
console.log('========================================\n');
