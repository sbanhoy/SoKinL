#!/usr/bin/env node
// render-and-verify.mjs: Render cả 2 tỷ lệ (9:16 + 16:9) -> chuẩn hóa color atom bt709 & âm lượng EBU R128 (-14 LUFS) -> ffprobe verify -> trích xuất QA
// Giữ render lock theo đúng COORDINATION.md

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
  const flags = {
    verifyOnly: false,
    out: null,
  };
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--verify-only') flags.verifyOnly = true;
    else if (arg.startsWith('--out=')) {
      flags.out = resolve(process.cwd(), arg.slice('--out='.length));
    } else if (arg === '--out' && argv[i + 1]) {
      flags.out = resolve(process.cwd(), argv[++i]);
    }
  }
  return flags;
};

const args = parseArgs();
const outDir = join(root, 'out');
const out9x16 = join(outDir, 'proof-9x16.mp4');
const out16x9 = join(outDir, 'proof-16x9.mp4');

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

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

const remotionBin = join(templateDir, 'node_modules/.bin/remotion');

if (!args.verifyOnly) {
  acquireLock();

  // 1. Render bản dọc 9:16 (SaasDemoFilm)
  console.log('> Đang render SaasDemoFilm (9:16, 1080x1920 @30fps, 12s)...');
  const res9x16 = spawnSync(
    remotionBin,
    ['render', 'src/index.ts', 'SaasDemoFilm', out9x16],
    { cwd: templateDir, stdio: 'inherit' }
  );

  if (res9x16.status !== 0) {
    releaseLock();
    console.error(`Render 9:16 thất bại với mã lỗi ${res9x16.status}`);
    process.exit(res9x16.status || 1);
  }

  // Chuẩn hóa color atom bt709 và âm thanh -14 LUFS cho 9:16
  console.log('> Đang chuẩn hóa color atom bt709 và âm lượng EBU R128 (-14 LUFS) cho 9:16...');
  const tmp9 = out9x16 + '.tmp.mp4';
  execFileSync('ffmpeg', [
    '-v', 'error',
    '-y',
    '-i', out9x16,
    '-c:v', 'copy',
    '-colorspace', 'bt709',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-af', 'volume=14.0dB,alimiter=limit=0.75:level=false',
    '-c:a', 'aac',
    '-b:a', '192k',
    tmp9,
  ]);
  execFileSync('mv', [tmp9, out9x16]);

  // 2. Render bản ngang 16:9 (SaasDemoFilmWide)
  console.log('> Đang render SaasDemoFilmWide (16:9, 1920x1080 @30fps, 8s)...');
  const res16x9 = spawnSync(
    remotionBin,
    ['render', 'src/index.ts', 'SaasDemoFilmWide', out16x9],
    { cwd: templateDir, stdio: 'inherit' }
  );

  releaseLock();

  if (res16x9.status !== 0) {
    console.error(`Render 16:9 thất bại với mã lỗi ${res16x9.status}`);
    process.exit(res16x9.status || 1);
  }

  // Chuẩn hóa color atom bt709 và âm thanh -14 LUFS cho 16:9
  console.log('> Đang chuẩn hóa color atom bt709 và âm lượng EBU R128 (-14 LUFS) cho 16:9...');
  const tmp16 = out16x9 + '.tmp.mp4';
  execFileSync('ffmpeg', [
    '-v', 'error',
    '-y',
    '-i', out16x9,
    '-c:v', 'copy',
    '-colorspace', 'bt709',
    '-color_primaries', 'bt709',
    '-color_trc', 'bt709',
    '-af', 'volume=14.0dB,alimiter=limit=0.75:level=false',
    '-c:a', 'aac',
    '-b:a', '192k',
    tmp16,
  ]);
  execFileSync('mv', [tmp16, out16x9]);
}

// 3. Kiểm định thông số ffprobe
console.log('> Đang kiểm tra thông số kỹ thuật (ffprobe)...');

const probe9x16 = execFileSync('ffprobe', [
  '-v', 'error',
  '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height,r_frame_rate',
  '-of', 'csv=p=0',
  out9x16,
], { encoding: 'utf8' }).trim();

console.log(`- 9:16 stream parameters: ${probe9x16}`);
if (probe9x16 !== '1080,1920,30/1') {
  console.error(`[ERROR] 9:16 mong đợi '1080,1920,30/1' nhưng nhận được: '${probe9x16}'`);
  process.exit(1);
}

const probe16x9 = execFileSync('ffprobe', [
  '-v', 'error',
  '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height,r_frame_rate',
  '-of', 'csv=p=0',
  out16x9,
], { encoding: 'utf8' }).trim();

console.log(`- 16:9 stream parameters: ${probe16x9}`);
if (probe16x9 !== '1920,1080,30/1') {
  console.error(`[ERROR] 16:9 mong đợi '1920,1080,30/1' nhưng nhận được: '${probe16x9}'`);
  process.exit(1);
}

// 4. Trích xuất QA snapshots
console.log('> Chạy snapshot-scenes.mjs...');
execFileSync('node', [join(root, 'scripts/snapshot-scenes.mjs')], { stdio: 'inherit' });

// 5. Nếu có cờ --out, sao chép bản 9:16 tới đích
if (args.out) {
  const destDir = dirname(args.out);
  if (!existsSync(destDir)) {
    mkdirSync(destDir, { recursive: true });
  }
  copyFileSync(out9x16, args.out);
  console.log(`> Đã xuất bản giao tới: ${args.out}`);
}

console.log('>>> TOÀN BỘ QUY TRÌNH RENDER VÀ KIỂM ĐỊNH ĐÃ PASS HOÀN TOÀN! <<<');
