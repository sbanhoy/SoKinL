// Shared helpers for sokinl-custom-formats scripts (Node ESM, no external deps).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const FPS = 30;
export const DEFAULT_CHAIN_GAP_FRAMES = 14; // style-03B gap between chained criteria lines (~0.47s)
export const MIN_SCENE_FRAMES = 60; // every scene lasts at least 2s
export const COMPOSITION_IDS = {faceoff: 'FaceOff', mythfact: 'MythFact'};

// Fixed format contract: scene ids, line ids, duration target, poster frame, bed track.
export const FORMATS = {
  faceoff: {
    key: 'faceoff',
    label: 'Face-off',
    scenes: ['hook', 'five', 'six', 'criteria', 'insight', 'cta'],
    lineIds: [
      'face-hook',
      'face-5g',
      'face-6g',
      'face-crit-intro',
      'face-crit-1',
      'face-crit-2',
      'face-crit-3',
      'face-insight',
      'face-cta',
    ],
    durationRange: [30, 50],
    posterFrame: 90,
    bed: 'audio/bed-face.m4a',
  },
  mythfact: {
    key: 'mythfact',
    label: 'Myth vs Fact',
    scenes: ['myth1', 'fact1', 'myth2', 'fact2', 'cta'],
    lineIds: ['myth-1', 'myth-fact-1', 'myth-2', 'myth-fact-2', 'myth-cta'],
    durationRange: [18, 32],
    posterFrame: 60,
    bed: 'audio/bed-myth.m4a',
  },
};

export const COLOR_NAMES = ['paper', 'paper2', 'ink', 'teal', 'mint', 'amber', 'soft'];

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const isStrArray = (v, min = 1) => Array.isArray(v) && v.length >= min && v.every(isStr);
const isHttpUrl = (v) => typeof v === 'string' && /^https?:\/\/\S+$/i.test(v.trim());
const isLevel = (v) => Number.isInteger(v) && v >= 0 && v <= 10;

export function expandHome(p) {
  if (!p) return p;
  if (p === '~') return os.homedir();
  if (p.startsWith('~/')) return path.join(os.homedir(), p.slice(2));
  return p;
}

export function resolveDir(p, fallback = process.cwd()) {
  return path.resolve(expandHome(p || fallback));
}

export function die(message, code = 1) {
  console.error(`\n✗ ${message}\n`);
  process.exit(code);
}

export function ok(message) {
  console.log(`✓ ${message}`);
}

export function warn(message) {
  console.log(`! ${message}`);
}

export function readJson(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') die(`${label ?? file}: không tìm thấy file.\n  → ${file}`);
    die(`${label ?? file}: JSON không hợp lệ.\n  → ${file}\n  ${err.message}`);
  }
}

export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export function paths(projectDir) {
  return {
    project: projectDir,
    video: path.join(projectDir, 'data', 'video.json'),
    voTiming: path.join(projectDir, 'data', 'vo-timing.json'),
    voJobs: path.join(projectDir, 'data', 'vo-jobs.json'),
    timeline: path.join(projectDir, 'data', 'timeline.json'),
    voDir: path.join(projectDir, 'public', 'audio', 'vo'),
    out: path.join(projectDir, 'out'),
    srt: path.join(projectDir, 'out', 'captions.srt'),
  };
}

export function skillRoot() {
  const here = path.dirname(fs.realpathSync(new URL(import.meta.url)));
  return path.dirname(here); // scripts/ -> skill root
}

export function frameOf(seconds) {
  return Math.round(seconds * FPS);
}

export function lineMap(video) {
  const map = new Map();
  for (const line of video.lines ?? []) map.set(line.id, line);
  return map;
}

export function sceneMap(video) {
  const map = new Map();
  for (const scene of video.scenes ?? []) map.set(scene.id, scene);
  return map;
}

// Mirrors `chunkWords` in template/src/ui.jsx so out/captions.srt matches on-screen captions.
export function chunkText(text) {
  const clean = String(text).trim();
  if (!clean) return [];
  const MAX = 9;
  const chunks = [];
  const pushSegment = (segment) => {
    const words = segment.split(/\s+/);
    if (words.length <= MAX) {
      chunks.push(segment);
      return;
    }
    const commaParts = segment.split(/(?<=[,—–])\s+/u).map((s) => s.trim()).filter(Boolean);
    if (commaParts.length > 1) {
      let buf = '';
      for (const part of commaParts) {
        const candidate = buf ? `${buf} ${part}` : part;
        if (candidate.split(/\s+/).length <= MAX) buf = candidate;
        else { if (buf) chunks.push(buf); buf = part; }
      }
      if (buf) chunks.push(buf);
      return;
    }
    const connectorParts = segment
      .split(/(?<=(?:và|nhưng|nên|thì|với|để|khi|vì|nếu))\s+/u)
      .map((s) => s.trim())
      .filter(Boolean);
    if (connectorParts.length > 1) {
      let buf = '';
      for (const part of connectorParts) {
        const candidate = buf ? `${buf} ${part}` : part;
        if (candidate.split(/\s+/).length <= MAX) buf = candidate;
        else { if (buf) chunks.push(buf); buf = part; }
      }
      if (buf) chunks.push(buf);
      return;
    }
    for (let i = 0; i < words.length; i += MAX) {
      const part = words.slice(i, i + MAX);
      if (part.length < 3 && chunks.length) chunks[chunks.length - 1] += ' ' + part.join(' ');
      else chunks.push(part.join(' '));
    }
  };
  for (const clause of clean.split(/(?<=[.!?…;])\s+/u)) {
    const trimmed = clause.trim();
    if (trimmed) pushSegment(trimmed);
  }
  return chunks.length ? chunks : [clean];
}

const PLACEHOLDER_RE = /<[^<>]*>|\b(TODO|TBD|FIXME|PLACEHOLDER|LOREM IPSUM)\b/i;

function walkStrings(node, visit, at = '$') {
  if (typeof node === 'string') {
    visit(node, at);
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((item, i) => walkStrings(item, visit, `${at}[${i}]`));
    return;
  }
  if (isObj(node)) {
    for (const [key, value] of Object.entries(node)) walkStrings(value, visit, at ? `${at}.${key}` : key);
  }
}

// Static schema/contract validation (no timeline needed). Returns {errors, warnings}.
export function validateVideoData(video) {
  const errors = [];
  const warnings = [];
  const add = (msg) => errors.push(msg);
  const note = (msg) => warnings.push(msg);

  if (!isObj(video)) {
    add('data/video.json: root phải là object JSON');
    return {errors, warnings};
  }

  const spec = FORMATS[video.format];
  if (!spec) {
    add(`format: phải là "faceoff" hoặc "mythfact" (đang là ${JSON.stringify(video.format)})`);
  }

  // --- meta / brand / ticker / sources / voice ---
  if (!isStr(video.slug)) add('slug: thiếu hoặc rỗng (kebab-case, vd "faceoff-5g-vs-6g")');
  else if (!/^[a-z0-9][a-z0-9-]*$/.test(video.slug)) note(`slug: "${video.slug}" nên là kebab-case (a-z0-9-)`);

  if (!isObj(video.meta)) add('meta: thiếu object {title, sub}');
  else {
    if (!isStr(video.meta.title)) add('meta.title: thiếu text (header hook)');
    if (!isStr(video.meta.sub)) add('meta.sub: thiếu text (header hook)');
    if (video.meta.hookQuestion != null && !isStr(video.meta.hookQuestion)) add('meta.hookQuestion: nếu có phải là text');
  }

  if (!isObj(video.brand)) add('brand: thiếu object {name, url}');
  else {
    if (!isStr(video.brand.name)) add('brand.name: thiếu text');
    if (!isStr(video.brand.url)) add('brand.url: thiếu text');
  }

  if (!isStrArray(video.ticker, 1)) add('ticker: cần mảng ≥1 text (chèn "·" giữa các mục)');

  if (!Array.isArray(video.sources) || video.sources.length === 0) {
    add('sources: cần ≥1 nguồn {label, url}');
  } else {
    video.sources.forEach((source, i) => {
      if (!isObj(source) || !isStr(source.label)) add(`sources[${i}].label: thiếu text`);
      if (!isObj(source) || !isHttpUrl(source.url)) add(`sources[${i}].url: phải là URL http(s) thật`);
    });
  }

  if (!isObj(video.voice)) add('voice: thiếu object {engine, voice}');
  else {
    if (!isStr(video.voice.engine)) add('voice.engine: thiếu text (vd "vieneu")');
    if (!isStr(video.voice.voice)) add('voice.voice: thiếu tên giọng (vd "Hải Đăng")');
  }

  if (video.highlights != null && !isStrArray(video.highlights, 0)) add('highlights: nếu có phải là mảng text');
  else if (Array.isArray(video.highlights) && new Set(video.highlights).size !== video.highlights.length) note('highlights: có từ khoá trùng');

  // --- scenes ---
  if (!spec) return {errors, warnings}; // format-specific checks need a valid format

  if (!Array.isArray(video.scenes) || video.scenes.length !== spec.scenes.length) {
    add(`scenes: ${spec.label} cần đúng ${spec.scenes.length} scene theo thứ tự: ${spec.scenes.join(', ')}`);
  } else {
    spec.scenes.forEach((id, i) => {
      const scene = video.scenes[i];
      if (!isObj(scene) || scene.id !== id) add(`scenes[${i}].id: phải là "${id}"`);
      else if (typeof scene.pad !== 'number' || !Number.isFinite(scene.pad) || scene.pad < 0) {
        add(`scenes[${i}] (${id}).pad: phải là số giây ≥ 0`);
      }
    });
  }

  // --- lines ---
  const linesById = lineMap(video);
  if (!Array.isArray(video.lines) || video.lines.length !== spec.lineIds.length) {
    add(`lines: ${spec.label} cần đúng ${spec.lineIds.length} line theo thứ tự: ${spec.lineIds.join(', ')}`);
  } else {
    spec.lineIds.forEach((id, i) => {
      const line = video.lines[i];
      if (!isObj(line) || line.id !== id) {
        add(`lines[${i}].id: phải là "${id}"`);
        return;
      }
      if (!isStr(line.text)) add(`lines[${i}] (${id}).text: thiếu câu voice`);
      if (!spec.scenes.includes(line.scene)) add(`lines[${i}] (${id}).scene: phải thuộc ${spec.scenes.join(' | ')}`);
      if (line.offset != null && (typeof line.offset !== 'number' || !Number.isFinite(line.offset) || line.offset < 0)) {
        add(`lines[${i}] (${id}).offset: nếu có phải là số giây ≥ 0`);
      }
      if (line.gap != null && (typeof line.gap !== 'number' || !Number.isFinite(line.gap) || line.gap < 0)) {
        add(`lines[${i}] (${id}).gap: nếu có phải là số giây ≥ 0`);
      }
    });
  }
  if (Array.isArray(video.lines) && Array.isArray(video.scenes)) {
    for (const scene of video.scenes) {
      if (!video.lines.some((line) => line?.scene === scene?.id)) add(`scene "${scene?.id}": chưa có line voice nào`);
    }
  }

  const requireLine = (lineId, where, expectedScene) => {
    if (!isStr(lineId)) {
      add(`${where}: thiếu lineId`);
      return;
    }
    const line = linesById.get(lineId);
    if (!line) {
      add(`${where}: lineId "${lineId}" không có trong lines`);
      return;
    }
    if (expectedScene && line.scene !== expectedScene) {
      add(`${where}: lineId "${lineId}" phải thuộc scene "${expectedScene}" (đang là "${line.scene}")`);
    }
  };

  // --- format-specific content ---
  const content = isObj(video.content) ? video.content : null;
  if (!content) add('content: thiếu object nội dung theo format');

  if (video.format === 'faceoff') {
    const face = content?.faceoff;
    if (!isObj(face)) {
      add('content.faceoff: thiếu object nội dung Face-off');
    } else {
      const hook = face.hook;
      if (!isObj(hook)) add('content.faceoff.hook: thiếu object');
      else {
        if (!isStr(hook.caption)) add('content.faceoff.hook.caption: thiếu text');
        if (!isStrArray(hook.questionLines, 1)) add('content.faceoff.hook.questionLines: cần ≥1 dòng chữ');
        if (!Array.isArray(hook.plates) || hook.plates.length !== 2) {
          add('content.faceoff.hook.plates: cần đúng 2 plate');
        } else {
          hook.plates.forEach((plate, i) => {
            if (!isObj(plate)) return add(`content.faceoff.hook.plates[${i}]: phải là object`);
            if (!isStr(plate.name)) add(`content.faceoff.hook.plates[${i}].name: thiếu text`);
            if (!isStr(plate.tag)) add(`content.faceoff.hook.plates[${i}].tag: thiếu text`);
            if (!COLOR_NAMES.includes(plate.color)) {
              add(`content.faceoff.hook.plates[${i}].color: phải là ${COLOR_NAMES.join(' | ')}`);
            }
          });
        }
      }

      const defs = face.definitions;
      if (!Array.isArray(defs) || defs.length !== 2) {
        add('content.faceoff.definitions: cần đúng 2 định nghĩa (side a, side b)');
      } else {
        const sides = defs.map((def) => def?.side);
        if (!(sides.includes('a') && sides.includes('b'))) add('content.faceoff.definitions: phải có side "a" và side "b"');
        defs.forEach((def, i) => {
          const where = `content.faceoff.definitions[${i}]`;
          if (!isObj(def)) return add(`${where}: phải là object`);
          if (!['a', 'b'].includes(def.side)) add(`${where}.side: phải là "a" hoặc "b"`);
          if (!isStr(def.name)) add(`${where}.name: thiếu text`);
          if (!COLOR_NAMES.includes(def.color)) add(`${where}.color: phải là ${COLOR_NAMES.join(' | ')}`);
          if (!isStr(def.label)) add(`${where}.label: thiếu text`);
          if (!isStr(def.body)) add(`${where}.body: thiếu text`);
          if (!isStrArray(def.chips, 1)) add(`${where}.chips: cần ≥1 chip text`);
          if (!isStr(def.source)) add(`${where}.source: thiếu text nguồn`);
          requireLine(def.lineId, `${where}.lineId`, def.side === 'a' ? 'five' : 'six');
        });
      }

      const criteria = face.criteria;
      if (!isObj(criteria)) add('content.faceoff.criteria: thiếu object');
      else {
        if (!isStr(criteria.title)) add('content.faceoff.criteria.title: thiếu text');
        if (criteria.titleAccent != null && !isStr(criteria.titleAccent)) add('content.faceoff.criteria.titleAccent: nếu có phải là text');
        if (!isStr(criteria.source)) add('content.faceoff.criteria.source: thiếu text nguồn');
        if (!isStr(criteria.footnote)) add('content.faceoff.criteria.footnote: thiếu text chú thích');
        if (!Array.isArray(criteria.rows) || criteria.rows.length !== 3) {
          add('content.faceoff.criteria.rows: cần đúng 3 hàng');
        } else {
          criteria.rows.forEach((row, i) => {
            const where = `content.faceoff.criteria.rows[${i}]`;
            if (!isObj(row)) return add(`${where}: phải là object`);
            if (!isStr(row.label)) add(`${where}.label: thiếu text`);
            if (!isStr(row.note)) add(`${where}.note: thiếu text`);
            for (const side of ['a', 'b']) {
              const cell = row[side];
              if (!isObj(cell)) {
                add(`${where}.${side}: thiếu {value, level}`);
                continue;
              }
              if (!isStr(cell.value)) add(`${where}.${side}.value: thiếu text`);
              if (!isLevel(cell.level)) add(`${where}.${side}.level: phải là số nguyên 0..10`);
              if (cell.dashed != null && typeof cell.dashed !== 'boolean') add(`${where}.${side}.dashed: nếu có phải là boolean`);
            }
          });
        }
      }

      const insight = face.insight;
      if (!isObj(insight)) add('content.faceoff.insight: thiếu object');
      else {
        if (!isStrArray(insight.lines, 2) || insight.lines.length !== 2) add('content.faceoff.insight.lines: cần đúng 2 dòng statement');
        if (!Array.isArray(insight.timeline) || insight.timeline.length !== 3) {
          add('content.faceoff.insight.timeline: cần đúng 3 mốc {t, l}');
        } else {
          insight.timeline.forEach((mark, i) => {
            if (!isObj(mark)) return add(`content.faceoff.insight.timeline[${i}]: phải là object`);
            if (!isStr(mark.t)) add(`content.faceoff.insight.timeline[${i}].t: thiếu text mốc`);
            if (!isStr(mark.l)) add(`content.faceoff.insight.timeline[${i}].l: thiếu text`);
          });
        }
        if (insight.source != null && !isStr(insight.source)) add('content.faceoff.insight.source: nếu có phải là text');
      }

      const cta = face.cta;
      if (!isObj(cta)) add('content.faceoff.cta: thiếu object');
      else {
        if (!isStrArray(cta.lines, 2) || cta.lines.length !== 2) add('content.faceoff.cta.lines: cần đúng 2 dòng CTA');
        if (!isStr(cta.source)) add('content.faceoff.cta.source: thiếu text nguồn');
      }
    }
  }

  if (video.format === 'mythfact') {
    const myth = content?.mythfact;
    if (!isObj(myth)) {
      add('content.mythfact: thiếu object nội dung Myth vs Fact');
    } else {
      const pairs = myth.pairs;
      if (!Array.isArray(pairs) || pairs.length !== 2) {
        add('content.mythfact.pairs: cần đúng 2 cặp myth → fact');
      } else {
        pairs.forEach((pair, i) => {
          const where = `content.mythfact.pairs[${i}]`;
          if (!isObj(pair)) return add(`${where}: phải là object`);
          if (pair.n !== i + 1) add(`${where}.n: phải là ${i + 1}`);
          if (!isStr(pair.myth)) add(`${where}.myth: thiếu text`);
          if (!isStr(pair.fact)) add(`${where}.fact: thiếu text`);
          if (!isStr(pair.sourceLine)) add(`${where}.sourceLine: thiếu text nguồn dưới fact card`);
          if (!['date', 'chips'].includes(pair.factType)) {
            add(`${where}.factType: phải là "date" hoặc "chips"`);
          } else if (pair.factType === 'date') {
            if (!isStr(pair.date)) add(`${where}.date: factType="date" cần text mốc (vd "12/2028")`);
            if (!isStr(pair.dateLabel)) add(`${where}.dateLabel: factType="date" cần text nhãn`);
          } else {
            if (!isStrArray(pair.chips, 1)) add(`${where}.chips: factType="chips" cần ≥1 chip`);
          }
          requireLine(pair.mythLineId, `${where}.mythLineId`, `myth${i + 1}`);
          requireLine(pair.factLineId, `${where}.factLineId`, `fact${i + 1}`);
        });
      }
      const cta = myth.cta;
      if (!isObj(cta)) add('content.mythfact.cta: thiếu object');
      else {
        if (!isStrArray(cta.lines, 2) || cta.lines.length !== 2) add('content.mythfact.cta.lines: cần đúng 2 dòng CTA');
        if (!isStr(cta.source)) add('content.mythfact.cta.source: thiếu text nguồn');
      }
    }
  }

  // --- placeholders anywhere in the data file ---
  walkStrings(video, (value, at) => {
    if (PLACEHOLDER_RE.test(value)) add(`${at}: còn placeholder ("${value.slice(0, 60)}")`);
  });

  return {errors, warnings};
}
