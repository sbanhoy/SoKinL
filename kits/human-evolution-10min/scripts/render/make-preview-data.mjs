#!/usr/bin/env node
// Dry-run dataset for look-dev BEFORE audio-dev delivers data/timeline.json:
// synthesises a 18000-frame timeline from data/script.json shot durations (no word align, no audio),
// copies the real script/assets so real Commons images + compare slots + fallback cards can be reviewed.
// Output: render/preview/{script,timeline,captions,assets}.json — never writes data/.
//
//   node scripts/render/make-preview-data.mjs
//   node scripts/render/stills.mjs --mode preview --composition Longform --frames 240,300,2000
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(__dirname, '../..');
const FPS = 30;
const TOTAL_FRAMES = 18000;

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const exists = (file) => fs.existsSync(file);

const scriptFile = path.join(PROJECT, 'data/script.json');
if (!exists(scriptFile)) {
  console.error('Chưa có data/script.json — không tạo được preview.');
  process.exit(2);
}
const script = readJson(scriptFile);
const assets = exists(path.join(PROJECT, 'data/assets.json'))
  ? readJson(path.join(PROJECT, 'data/assets.json'))
  : {shots: []};

const secondsToFrames = (seconds) => Math.max(12, Math.round(Number(seconds || 0) * FPS));

const raw = [];
let rawTotal = 0;
for (const chapter of script.chapters || []) {
  const shots = chapter.shots || [];
  const kind = chapter.kind || 'chapter';
  const cardFrames = kind === 'chapter' ? 42 : 0;
  const leadFrames = kind === 'intro' || kind === 'outro' ? 30 : 0;
  const tailFrames = kind === 'credits' || kind === 'title' ? 0 : 18;
  let shotFrames;
  if (kind === 'title') shotFrames = 840; // 28 s
  else if (kind === 'credits') shotFrames = 960; // 32 s
  else {
    shotFrames = shots.reduce((sum, shot) => sum + secondsToFrames(shot.durationSec), 0);
    if (!shotFrames) shotFrames = 4 * FPS;
  }
  const durationFrames = cardFrames + leadFrames + shotFrames + tailFrames;
  raw.push({chapter, kind, cardFrames, leadFrames, tailFrames, shotFrames, durationFrames});
  rawTotal += durationFrames;
}

// scale so the synthetic film is exactly 18000 frames (keeps the Longform composition honest)
const scale = TOTAL_FRAMES / rawTotal;
let startFrame = 0;
const segments = raw.map((entry, index) => {
  const isLast = index === raw.length - 1;
  const durationFrames = isLast
    ? TOTAL_FRAMES - startFrame
    : Math.max(entry.cardFrames + entry.leadFrames + entry.tailFrames + 12, Math.round(entry.durationFrames * scale));
  const segment = {
    id: entry.chapter.id,
    kind: entry.kind,
    startFrame,
    durationFrames,
    cardFrames: entry.cardFrames,
    leadFrames: entry.leadFrames,
    tailFrames: entry.tailFrames,
    audioFile: null,
    audioStartSec: 0,
    audioDurationSec: null,
    // look-dev only: keep shotSec proportions inside the scaled segment
    shotScale: durationFrames / entry.durationFrames,
  };
  startFrame += durationFrames;
  return segment;
});

const timeline = {
  fps: FPS,
  width: 1920,
  height: 1080,
  totalSeconds: 600,
  totalFrames: TOTAL_FRAMES,
  segments,
  music: null,
  sfx: [],
  note: 'PREVIEW dry-run — synthetic timings from script.json durationSec (no audio/word align)',
};

const captions = {words: [], lines: []};
const outDir = path.join(PROJECT, 'render/preview');
fs.mkdirSync(outDir, {recursive: true});
const write = (name, value) => {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
  return file;
};

write('script.json', script);
write('assets.json', assets);
write('timeline.json', timeline);
write('captions.json', captions);

const shotsTotal = (script.chapters || []).reduce((sum, chapter) => sum + (chapter.shots || []).length, 0);
const assetShots = assets.shots || [];
const byStatus = assetShots.reduce((map, entry) => {
  map[entry.status] = (map[entry.status] || 0) + 1;
  return map;
}, {});
console.log(`preview data → ${path.relative(PROJECT, outDir)}`);
console.log(`  segments=${segments.length} shots=${shotsTotal} totalFrames=${timeline.totalFrames} (scale ${scale.toFixed(3)} from script durations)`);
console.log(`  assets=${assetShots.length} status=${JSON.stringify(byStatus)}`);
console.log('  next: node scripts/render/stills.mjs --mode preview --composition Longform --frames <a,b,c>');
