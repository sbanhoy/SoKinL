// Shared render plumbing: data staging, single-process lock, Remotion invocation, ffprobe.
import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

export const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const DIRS = {
  render: path.join(PROJECT, 'render'),
  raw: path.join(PROJECT, 'render/raw'),
  logs: path.join(PROJECT, 'render/logs'),
  metrics: path.join(PROJECT, 'render/metrics'),
  stills: path.join(PROJECT, 'render/stills'),
  placeholder: path.join(PROJECT, 'render/placeholder'),
  data: path.join(PROJECT, 'data'),
  publicData: path.join(PROJECT, 'public/data'),
  out: path.join(PROJECT, 'out'),
  outStills: path.join(PROJECT, 'out/stills'),
};

export const DATA_FILES = ['script', 'timeline', 'captions', 'assets'];
const LOCK_FILE = path.join(DIRS.render, '.lock');
const REMOTION_BIN = path.join(PROJECT, 'node_modules/.bin/remotion');
const FFPROBE = process.env.FFPROBE || 'ffprobe';
const FFMPEG = process.env.FFMPEG || 'ffmpeg';

export const ensureDirs = () => {
  for (const dir of Object.values(DIRS)) {
    if (dir === DIRS.data) continue;
    fs.mkdirSync(dir, {recursive: true});
  }
};

export const exists = (file) => fs.existsSync(file);
export const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
export const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
};

export const parseArgs = (argv) => {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next == null || next.startsWith('--')) {
      out[key] = true;
    } else {
      out[key] = next;
      i += 1;
    }
  }
  return out;
};

export const rel = (file) => path.relative(PROJECT, file);

// ---------------------------------------------------------------------------------------------
// Image pre-bake (performance): real Commons files are up to 1920x2880. Resizing to max side 1920
// and baking the cinema grade with ffmpeg keeps the look identical while cutting browser decode
// cost and removing the per-frame CSS filter. Output lives in public/data/images/ (render staging,
// never touches media-scout's public/images/). assets.json gets rewritten + "baked": true.
// ---------------------------------------------------------------------------------------------
const BAKE_FILTER =
  'scale=min(1920\\,iw):min(1920\\,ih):force_original_aspect_ratio=decrease,eq=saturation=0.82:contrast=1.07:brightness=-0.035';
const bakedName = (file) =>
  String(file)
    .replace(/^\.?\//, '')
    .replace(/^public\//, '')
    .replace(/[\\/]/g, '__');

export const bakeImages = async ({assetsPath, outDir}) => {
  if (!exists(assetsPath)) return {baked: 0, cached: 0, skipped: 0, failed: 0};
  const assets = readJson(assetsPath);
  fs.mkdirSync(outDir, {recursive: true});
  const stats = {baked: 0, cached: 0, skipped: 0, failed: 0};

  const bakeEntry = async (entry) => {
    if (!entry || !entry.file) return entry;
    const absSrc = path.resolve(PROJECT, entry.file);
    if (!exists(absSrc)) {
      stats.skipped += 1;
      return entry;
    }
    const name = bakedName(entry.file);
    const dest = path.join(outDir, name);
    const sourceStat = fs.statSync(absSrc);
    if (exists(dest) && fs.statSync(dest).mtimeMs >= sourceStat.mtimeMs) {
      stats.cached += 1;
    } else {
      try {
        await runCapture(FFMPEG, [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-i',
          absSrc,
          '-vf',
          BAKE_FILTER,
          '-q:v',
          '3',
          dest,
        ]);
        stats.baked += 1;
      } catch (error) {
        stats.failed += 1;
        console.warn(`WARN bake ảnh lỗi (${entry.file}): ${error.message.split('\n')[0]}`);
        return entry;
      }
    }
    return {...entry, sourceFile: entry.file, file: `data/images/${name}`, baked: true};
  };

  const shots = [];
  for (const shot of assets.shots || []) {
    if (Array.isArray(shot.files)) {
      const files = [];
      for (const file of shot.files) files.push(await bakeEntry(file));
      shots.push({...shot, files});
    } else {
      shots.push({...shot, ...(await bakeEntry(shot))});
    }
  }
  writeJson(assetsPath, {...assets, baked: true, bakedAt: new Date().toISOString(), shots});
  return stats;
};

// ---------------------------------------------------------------------------------------------
// Data staging: copy the chosen dataset into public/data so Remotion can fetch staticFile().
// ---------------------------------------------------------------------------------------------
const DEFAULT_CAPTIONS = {words: [], lines: []};
const DEFAULT_ASSETS = {shots: [], generatedAt: null};

export const prepareData = async (requestedMode = 'real', options = {}) => {
  ensureDirs();
  const warnings = [];
  let mode = requestedMode;

  if (mode === 'preview' && !exists(path.join(DIRS.render, 'preview/timeline.json'))) {
    throw new Error('Chưa có render/preview/timeline.json — chạy scripts/render/make-preview-data.mjs trước.');
  }
  if (mode === 'real' && !exists(path.join(DIRS.data, 'timeline.json'))) {
    warnings.push('data/timeline.json chưa có → dùng placeholder (Milestone 1)');
    mode = 'placeholder';
  }

  const sourceDir =
    mode === 'real' ? DIRS.data : mode === 'preview' ? path.join(DIRS.render, 'preview') : DIRS.placeholder;
  if (!exists(sourceDir)) {
    throw new Error(`Không thấy thư mục data: ${rel(sourceDir)} — chạy scripts/render/make-placeholder-data.mjs trước.`);
  }

  const defaults = {captions: DEFAULT_CAPTIONS, assets: DEFAULT_ASSETS};
  fs.mkdirSync(DIRS.publicData, {recursive: true});
  const copied = [];
  for (const name of DATA_FILES) {
    const source = path.join(sourceDir, `${name}.json`);
    const target = path.join(DIRS.publicData, `${name}.json`);
    if (exists(source)) {
      fs.copyFileSync(source, target);
      copied.push(`${name}.json`);
    } else if (mode === 'real' && defaults[name]) {
      fs.writeFileSync(target, JSON.stringify(defaults[name], null, 2));
      copied.push(`${name}.json (default)`);
      warnings.push(`${name}.json chưa có → dùng giá trị rỗng`);
    } else {
      warnings.push(`thiếu ${rel(source)}`);
    }
  }

  const shouldBake = options.bake ?? (mode === 'real' || mode === 'preview');
  if (shouldBake) {
    const assetsPath = path.join(DIRS.publicData, 'assets.json');
    if (exists(assetsPath)) {
      const baked = await bakeImages({assetsPath, outDir: path.join(DIRS.publicData, 'images')});
      warnings.push(`pre-bake ảnh: ${baked.baked} mới · ${baked.cached} cache · ${baked.failed} lỗi`);
    }
  }

  const timeline = readJson(path.join(DIRS.publicData, 'timeline.json'));
  if (warnings.length) {
    for (const warning of warnings) console.warn(`WARN ${warning}`);
  }
  return {mode, sourceDir, timeline, copied, warnings};
};

// ---------------------------------------------------------------------------------------------
// Single-render lock: never run two Remotion processes at once (CONTRACTS §4).
// ---------------------------------------------------------------------------------------------
const isAlive = (pid) => {
  if (!Number.isFinite(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return false;
  }
};

export const acquireLock = (label) => {
  ensureDirs();
  if (exists(LOCK_FILE)) {
    let info = {};
    try {
      info = readJson(LOCK_FILE);
    } catch (error) {
      info = {};
    }
    if (isAlive(Number(info.pid))) {
      throw new Error(
        `Render lock đang bị giữ bởi pid ${info.pid} (${info.label}, từ ${info.startedAt}). ` +
          'KHÔNG chạy 2 process Remotion cùng lúc — chờ process kia xong hoặc kill nó.',
      );
    }
    console.warn('WARN lock cũ đã chết (pid không tồn tại) → dọn lock');
    fs.rmSync(LOCK_FILE, {force: true});
  }
  writeJson(LOCK_FILE, {pid: process.pid, label, startedAt: new Date().toISOString()});
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    try {
      const info = readJson(LOCK_FILE);
      if (Number(info.pid) === process.pid) fs.rmSync(LOCK_FILE, {force: true});
    } catch (error) {
      /* ignore */
    }
  };
  process.on('exit', release);
  process.on('SIGINT', () => {
    release();
    process.exit(130);
  });
  return release;
};

// ---------------------------------------------------------------------------------------------
// ffprobe
// ---------------------------------------------------------------------------------------------
const runCapture = (bin, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(bin, args, {cwd: PROJECT});
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`${bin} ${args.join(' ')} thất bại (${code}): ${stderr.slice(-1200)}`));
      } else {
        resolve({stdout, stderr});
      }
    });
  });

const evalFraction = (value) => {
  if (!value) return null;
  if (typeof value === 'number') return value;
  const parts = String(value).split('/');
  if (parts.length === 2) {
    const numerator = Number(parts[0]);
    const denominator = Number(parts[1]);
    if (denominator) return numerator / denominator;
  }
  return Number(value);
};

export const probeVideo = async (file) => {
  if (!exists(file)) return null;
  const {stdout} = await runCapture(FFPROBE, [
    '-v',
    'error',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    file,
  ]);
  const info = JSON.parse(stdout);
  const stream = (info.streams || []).find((candidate) => candidate.codec_type === 'video');
  if (!stream) return null;
  let frames = Number(stream.nb_frames);
  if (!Number.isFinite(frames) || frames <= 0) {
    const counted = await runCapture(FFPROBE, [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-count_frames',
      '-show_entries',
      'stream=nb_read_frames',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      file,
    ]);
    frames = Number(String(counted.stdout).trim());
  }
  return {
    file: rel(file),
    width: Number(stream.width),
    height: Number(stream.height),
    fps: evalFraction(stream.avg_frame_rate || stream.r_frame_rate),
    frames,
    durationSec: Number(stream.duration || info.format?.duration || 0),
    codec: stream.codec_name,
    sizeBytes: Number(info.format?.size || 0),
  };
};

export const probeFailure = (probe, expected) => {
  const issues = [];
  if (!probe) {
    issues.push('file không tồn tại');
    return issues;
  }
  if (probe.width !== expected.width || probe.height !== expected.height) {
    issues.push(`kích thước ${probe.width}x${probe.height} != ${expected.width}x${expected.height}`);
  }
  if (Math.abs((probe.fps ?? 0) - expected.fps) > 0.02) {
    issues.push(`fps ${probe.fps} != ${expected.fps}`);
  }
  if (expected.frames != null && Math.abs(probe.frames - expected.frames) > 1) {
    issues.push(`số frame ${probe.frames} != ${expected.frames} (±1)`);
  }
  return issues;
};

// ---------------------------------------------------------------------------------------------
// Remotion render
// ---------------------------------------------------------------------------------------------
export const runRender = async ({
  composition,
  startFrame = null,
  endFrame = null,
  outFile,
  concurrency = 6,
  logFile,
}) => {
  const args = [
    'render',
    'src/index.jsx',
    composition,
    outFile,
    `--concurrency=${concurrency}`,
    '--codec=h264',
    '--crf=18',
    '--pixel-format=yuv420p',
    '--image-format=jpeg',
    '--overwrite',
    '--log=info',
  ];
  if (startFrame != null && endFrame != null) {
    args.push(`--frames=${startFrame}-${endFrame}`);
  }

  fs.mkdirSync(path.dirname(outFile), {recursive: true});
  fs.mkdirSync(path.dirname(logFile), {recursive: true});
  const logStream = fs.createWriteStream(logFile, {flags: 'w'});
  logStream.write(`$ remotion ${args.join(' ')}\n`);

  const startedAt = Date.now();
  const child = spawn(REMOTION_BIN, args, {
    cwd: PROJECT,
    env: {...process.env, FORCE_COLOR: '0', NO_COLOR: '1'},
  });
  const echo = (chunk) => {
    const text = chunk.toString();
    logStream.write(text);
    // keep the terminal readable: only show milestone lines
    for (const line of text.split('\n')) {
      if (/Encoded|Rendered|error|Error|failed|Downloading|Bundl/i.test(line)) {
        process.stdout.write(line.trimEnd() + '\n');
      }
    }
  };
  child.stdout.on('data', echo);
  child.stderr.on('data', echo);

  const exitCode = await new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('close', resolve);
  });
  logStream.end();
  const elapsedSec = (Date.now() - startedAt) / 1000;
  if (exitCode !== 0) {
    throw new Error(`Remotion render thất bại (exit ${exitCode}) — xem log ${rel(logFile)}`);
  }
  const frames = startFrame != null && endFrame != null ? endFrame - startFrame + 1 : null;
  return {
    composition,
    output: rel(outFile),
    frames,
    startFrame,
    endFrame,
    elapsedSec: Number(elapsedSec.toFixed(2)),
    fps: frames ? Number((frames / elapsedSec).toFixed(3)) : null,
    log: rel(logFile),
  };
};

export const writeMetrics = (name, payload) => {
  const file = path.join(DIRS.metrics, `${name}.json`);
  writeJson(file, payload);
  return file;
};

export const appendRenderLog = (line) => {
  fs.mkdirSync(DIRS.render, {recursive: true});
  fs.appendFileSync(path.join(DIRS.render, 'render.log'), line + '\n');
};

export const stamp = () => new Date().toISOString().replace('T', ' ').slice(0, 19);

// ---------------------------------------------------------------------------------------------
// ffmpeg stills / concat
// ---------------------------------------------------------------------------------------------
export const extractStills = async ({videoFile, timesSec, outDir, prefix = 'still'}) => {
  fs.mkdirSync(outDir, {recursive: true});
  const written = [];
  for (let index = 0; index < timesSec.length; index += 1) {
    const target = path.join(outDir, `${prefix}-${String(index + 1).padStart(2, '0')}.jpg`);
    await runCapture(FFMPEG, [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-ss',
      timesSec[index].toFixed(3),
      '-i',
      videoFile,
      '-frames:v',
      '1',
      '-q:v',
      '2',
      target,
    ]);
    written.push(rel(target));
  }
  return written;
};

export const concatVideos = async ({inputs, outputFile}) => {
  const listFile = path.join(DIRS.render, 'concat-list.txt');
  const list = inputs
    .map((file) => `file '${path.resolve(PROJECT, file).replace(/'/g, "'\\''")}'`)
    .join('\n');
  fs.writeFileSync(listFile, list + '\n');
  await runCapture(FFMPEG, [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    listFile,
    '-c',
    'copy',
    outputFile,
  ]);
  return {output: rel(outputFile), list: rel(listFile)};
};

export const FFPROBE_BIN = FFPROBE;
export const FFMPEG_BIN = FFMPEG;
