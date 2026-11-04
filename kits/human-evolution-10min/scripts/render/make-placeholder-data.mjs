#!/usr/bin/env node
// Generates the Milestone-1 placeholder dataset used to prove the Discovery look before real
// content/audio/images exist. Writes render/placeholder/{script,timeline,captions,assets}.json.
// 100 % deterministic: re-running produces identical JSON.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(PROJECT, 'render/placeholder');
const FPS = 30;

const round3 = (value) => Math.round(value * 1000) / 1000;

const placeholderAsset = (shotId, index) => ({
  shotId,
  status: 'ok',
  file: `public/fx/placeholders/p${index}.jpg`,
  commonsTitle: 'PLACEHOLDER',
  width: 1600,
  height: 1200,
  license: 'PLACEHOLDER',
  licenseUrl: '',
  artist: 'PLACEHOLDER',
  sourcePage: '',
  query: 'placeholder',
  sourceLabel: 'Ảnh mẫu · không dùng trong phim',
});

// ---------------------------------------------------------------------------------------------
// Demo timeline: 600 frames = 20 s. Every scene type appears once.
//   0-167    title (168 f)   montage + kinetic type
//   168-287  ch1 (120 f)     42 f chapter card + 2 Ken Burns shots   (window 72 f)
//   288-443  ch2 (156 f)     42 f card + map shot + timeline shot     (window 108 f)
//   444-539  ch3 (96 f)      compare shot                             (window 96 f)
//   540-599  credits (60 f)  end card
// ---------------------------------------------------------------------------------------------
const SEGMENTS = [
  {id: 'title', kind: 'title', startFrame: 0, durationFrames: 168, cardFrames: 0, leadFrames: 0, tailFrames: 0},
  {id: 'ch1', kind: 'chapter', startFrame: 168, durationFrames: 120, cardFrames: 42, leadFrames: 0, tailFrames: 6},
  {id: 'ch2', kind: 'chapter', startFrame: 288, durationFrames: 156, cardFrames: 42, leadFrames: 0, tailFrames: 6},
  {id: 'ch3', kind: 'chapter', startFrame: 444, durationFrames: 96, cardFrames: 0, leadFrames: 0, tailFrames: 0},
  {id: 'credits', kind: 'credits', startFrame: 540, durationFrames: 60, cardFrames: 0, leadFrames: 0, tailFrames: 0},
];

const TITLE_SHOTS = Array.from({length: 8}, (_, index) => ({
  id: `title-s${String(index + 1).padStart(2, '0')}`,
  kind: 'kenburns',
  imageQuery: `placeholder archival ${index + 1}`,
  camera: ['push-in', 'pan-right', 'pull-out', 'pan-left', 'tilt-up', 'push-in-diagonal', 'tilt-down', 'push-out'][index % 8],
  focus: [[0.5, 0.45], [0.42, 0.5], [0.58, 0.48], [0.5, 0.52], [0.5, 0.42], [0.46, 0.5], [0.54, 0.54], [0.5, 0.5]][index % 8],
  durationSec: 0.7,
}));

const CHAPTERS = [
  {
    id: 'title',
    kind: 'title',
    title: 'TỪ VƯỢN ĐẾN NGƯỜI',
    era: '7.000.000 NĂM',
    location: 'HÀNH TRÌNH CỦA LOÀI NGƯỜI',
    narration: '',
    shots: TITLE_SHOTS,
  },
  {
    id: 'ch1',
    kind: 'chapter',
    number: 1,
    title: 'ĐỨNG DẬY',
    era: '≈ 7 TRIỆU NĂM TRƯỚC',
    location: 'CHAD · TRUNG PHI',
    narration: 'Bảy triệu năm trước, ở một vùng đất châu Phi.',
    shots: [
      {
        id: 'ch1-s01',
        kind: 'kenburns',
        imageQuery: 'placeholder skull',
        camera: 'push-in',
        focus: [0.52, 0.45],
        durationSec: 1.2,
        anchor: 'Bảy triệu năm trước',
        caption: 'Sahelanthropus tchadensis',
      },
      {
        id: 'ch1-s02',
        kind: 'kenburns',
        imageQuery: 'placeholder landscape',
        camera: 'pan-right',
        focus: [0.48, 0.5],
        durationSec: 1.2,
        anchor: 'một vùng đất châu Phi',
        caption: 'Chad · Trung Phi · ~7 triệu năm trước',
      },
    ],
  },
  {
    id: 'ch2',
    kind: 'chapter',
    number: 2,
    title: 'ĐI KHẮP HÀNH TINH',
    era: '≈ 1,8 TRIỆU NĂM TRƯỚC',
    location: 'ĐÔNG PHI · TÂY Á',
    narration: 'Ra khỏi châu Phi lần đầu tiên, họ đi về phía đông.',
    shots: [
      {
        id: 'ch2-s01',
        kind: 'map',
        durationSec: 1.8,
        anchor: 'Ra khỏi châu Phi',
        sceneData: {
          title: 'Ra khỏi châu Phi lần đầu',
          routes: [
            {from: 'Đông Phi', to: 'Dmanisi, Georgia', year: '1,8 triệu năm trước'},
            {from: 'Dmanisi, Georgia', to: 'Đông Á', year: '1,7 triệu năm trước'},
          ],
        },
      },
      {
        id: 'ch2-s02',
        kind: 'timeline',
        durationSec: 1.8,
        anchor: 'họ đi về phía đông',
        sceneData: {
          title: 'Trước khi có loài người hiện đại',
          markers: [
            {label: 'Sahelanthropus', year: '≈ 7 Ma'},
            {label: 'Orrorin', year: '≈ 6 Ma'},
            {label: 'Ardipithecus', year: '≈ 4,4 Ma'},
            {label: 'Lucy', year: '≈ 3,2 Ma'},
            {label: 'Oldowan', year: '≈ 2,6 Ma'},
            {label: 'Homo erectus', year: '≈ 1,9 Ma'},
          ],
        },
      },
    ],
  },
  {
    id: 'ch3',
    kind: 'chapter',
    number: 5,
    title: 'TRÍ TƯỞNG TƯỢNG',
    era: '≈ 300.000 NĂM TRƯỚC',
    location: 'JEBEL IRHOUD · MAROC',
    narration: 'Hộp sọ của họ khác chúng ta.',
    shots: [
      {
        id: 'ch3-s01',
        kind: 'compare',
        durationSec: 3.2,
        anchor: 'Hộp sọ của họ',
        sceneData: {
          title: 'Hai hộp sọ, hai thời đại',
          left: {label: 'Jebel Irhoud', sub: '~315.000 năm trước'},
          right: {label: 'Người hiện đại', sub: 'Homo sapiens · ~300.000 năm trước'},
        },
      },
    ],
  },
  {
    id: 'credits',
    kind: 'credits',
    title: 'Credit',
    narration: '',
    shots: [
      {id: 'credits-s01', kind: 'card', cardTitle: 'SoKinL AI', durationSec: 1},
      {id: 'credits-s02', kind: 'card', cardTitle: '2026', durationSec: 1},
    ],
  },
];

// ---------------------------------------------------------------------------------------------
// captions: word timings spread evenly over the narration window of each segment
// ---------------------------------------------------------------------------------------------
const PUNCT = /[.,;:!?…“”"'’()[\]{}–—]/g;

const buildCaptions = () => {
  const words = [];
  const lines = [];
  for (const segment of SEGMENTS) {
    const chapter = CHAPTERS.find((candidate) => candidate.id === segment.id);
    const narration = (chapter?.narration || '').trim();
    if (!narration) continue;
    const windowStartFrame = segment.startFrame + segment.cardFrames + segment.leadFrames;
    const windowEndFrame = segment.startFrame + segment.durationFrames - segment.tailFrames;
    const windowSec = (windowEndFrame - windowStartFrame) / FPS;
    const rawTokens = narration.split(/\s+/);
    const step = windowSec / rawTokens.length;
    const segWords = rawTokens.map((token, index) => {
      const clean = token.toLowerCase().replace(PUNCT, '').trim();
      const start = windowStartFrame / FPS + index * step;
      return {
        w: clean,
        s: round3(start),
        e: round3(start + step * 0.92),
        seg: segment.id,
        text: token,
      };
    });
    let current = [];
    let currentLength = 0;
    const flush = () => {
      if (!current.length) return;
      lines.push({
        s: current[0].s,
        e: current[current.length - 1].e,
        seg: segment.id,
        text: current.map((word) => word.text).join(' '),
        words: current.map(({w, s, e}) => ({w, s, e})),
      });
      current = [];
      currentLength = 0;
    };
    for (const word of segWords) {
      const addition = (current.length ? 1 : 0) + word.text.length;
      if (current.length && currentLength + addition > 44) flush();
      current.push(word);
      currentLength += (current.length > 1 ? 1 : 0) + word.text.length;
      if (/[.,;:!?]$/.test(word.text) && currentLength > 24) flush();
    }
    flush();
    words.push(...segWords.map(({w, s, e, seg}) => ({w, s, e, seg})));
  }
  return {words, lines};
};

// ---------------------------------------------------------------------------------------------
const ASSETS = [
  ...TITLE_SHOTS.map((shot, index) => placeholderAsset(shot.id, (index % 8) + 1)),
  placeholderAsset('ch1-s01', 3),
  placeholderAsset('ch1-s02', 6),
  {
    shotId: 'ch3-s01',
    status: 'ok',
    files: [
      {...placeholderAsset('ch3-s01', 5), slot: 'left', sourceLabel: 'Ảnh mẫu · không dùng trong phim'},
      {...placeholderAsset('ch3-s01', 7), slot: 'right', sourceLabel: 'Ảnh mẫu · không dùng trong phim'},
    ],
  },
];

const script = {
  meta: {
    title: 'TỪ VƯỢN ĐẾN NGƯỜI',
    subtitle: 'Bảy triệu năm tiến hoá',
    language: 'vi',
    fps: FPS,
    width: 1920,
    height: 1080,
    targetSeconds: 20,
    mode: 'PLACEHOLDER — Milestone 1 look-dev only',
  },
  voice: {engine: 'placeholder', name: 'none'},
  pronounce: {},
  chapters: CHAPTERS,
};

const timeline = {
  fps: FPS,
  width: 1920,
  height: 1080,
  totalSeconds: 20,
  totalFrames: SEGMENTS.reduce((max, segment) => Math.max(max, segment.startFrame + segment.durationFrames), 0),
  segments: SEGMENTS.map((segment) => ({
    ...segment,
    audioFile: null,
    audioStartSec: 0,
    audioDurationSec: null,
  })),
  music: null,
  sfx: [],
};

const captions = buildCaptions();
const assets = {generatedAt: new Date().toISOString(), note: 'PLACEHOLDER assets', shots: ASSETS};

fs.mkdirSync(OUT_DIR, {recursive: true});
const write = (name, value) => {
  const file = path.join(OUT_DIR, name);
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
  return file;
};

const files = [
  write('script.json', script),
  write('timeline.json', timeline),
  write('captions.json', captions),
  write('assets.json', assets),
];

const missingImages = ASSETS.flatMap((entry) => (entry.files ? entry.files : [entry]))
  .map((entry) => entry.file)
  .filter((file) => !fs.existsSync(path.join(PROJECT, file)));

console.log(`placeholder data written → ${OUT_DIR}`);
for (const file of files) console.log('  ' + path.relative(PROJECT, file));
console.log(`  segments=${timeline.segments.length} totalFrames=${timeline.totalFrames} words=${captions.words.length} lines=${captions.lines.length}`);
if (missingImages.length) {
  console.warn(`WARN missing placeholder images (${missingImages.length}): ${missingImages.join(', ')}`);
  console.warn('Generate them with ffmpeg into public/fx/placeholders/ (see report/render notes).');
}
