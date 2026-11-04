// Timeline builder: turns data/{script,timeline,captions,assets}.json into a frame-accurate
// list of segments → shots. Shot starts are derived from caption word timings using each shot's
// `anchor` (CONTRACTS §2.1), with a proportional durationSec fallback when captions are missing.
import {normalizeAssets, pickAsset} from './static';

const PUNCT = /[.,;:!?…“”"'’()\[\]{}–—/\\|]/g;

export const normalizeWord = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(PUNCT, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const tokenize = (text) => normalizeWord(text).split(' ').filter(Boolean);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const roundFrame = (seconds, fps) => Math.round(Number(seconds || 0) * fps);

// Flatten captions.words into single-token entries with absolute timings.
const flattenCaptionWords = (captions) => {
  const flat = [];
  for (const word of captions?.words ?? []) {
    if (!word || typeof word.s !== 'number') continue;
    const tokens = tokenize(word.w);
    if (!tokens.length) continue;
    const step = (word.e - word.s) / tokens.length;
    tokens.forEach((token, index) => {
      flat.push({
        token,
        s: word.s + step * index,
        e: word.s + step * (index + 1),
        seg: word.seg,
      });
    });
  }
  return flat;
};

// Find the first occurrence (>= searchFrom) of the anchor token sequence inside the segment.
const findAnchorFrame = (flatWords, anchor, {segId, searchFrom, fps}) => {
  const target = tokenize(anchor);
  if (!target.length) return null;
  for (let i = searchFrom; i <= flatWords.length - target.length; i += 1) {
    const candidate = flatWords[i];
    if (segId && candidate.seg && candidate.seg !== segId) continue;
    let matched = true;
    for (let k = 0; k < target.length; k += 1) {
      if (flatWords[i + k].token !== target[k]) {
        matched = false;
        break;
      }
    }
    if (matched) {
      if (segId) {
        // keep scanning: first match might belong to another segment
        let belongs = !flatWords[i].seg || flatWords[i].seg === segId;
        if (!belongs) continue;
      }
      return {frame: roundFrame(candidate.s, fps), index: i};
    }
  }
  return null;
};

const proportionalStarts = (shots, windowStart, windowEnd) => {
  const weights = shots.map((shot) => {
    const seconds = Number(shot?.durationSec);
    return Number.isFinite(seconds) && seconds > 0 ? seconds : 4;
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const span = Math.max(shots.length, windowEnd - windowStart);
  let acc = 0;
  return shots.map((_, index) => {
    const start = windowStart + Math.round((acc / total) * span);
    acc += weights[index];
    return start;
  });
};

// Fill null anchors by interpolating between the nearest known ones.
const fillMissingStarts = (starts, shots, windowStart, windowEnd) => {
  const filled = starts.slice();
  const known = filled
    .map((frame, index) => (frame == null ? null : {index, frame}))
    .filter(Boolean);
  if (!known.length) return proportionalStarts(shots, windowStart, windowEnd);
  // leading nulls
  for (let i = 0; i < known[0].index; i += 1) {
    filled[i] = windowStart + Math.round(((known[0].frame - windowStart) * i) / Math.max(1, known[0].index));
  }
  // between known points
  for (let k = 0; k < known.length - 1; k += 1) {
    const a = known[k];
    const b = known[k + 1];
    for (let i = a.index + 1; i < b.index; i += 1) {
      const ratio = (i - a.index) / (b.index - a.index);
      filled[i] = Math.round(a.frame + (b.frame - a.frame) * ratio);
    }
  }
  // trailing nulls
  const last = known[known.length - 1];
  const remaining = shots.length - 1 - last.index;
  for (let i = last.index + 1; i < shots.length; i += 1) {
    const ratio = (i - last.index) / Math.max(1, remaining + 1);
    filled[i] = Math.round(last.frame + (windowEnd - last.frame) * ratio);
  }
  filled[0] = windowStart;
  return filled;
};

const usableAsset = (entry) => (entry && entry.file ? entry : null);

const buildShotList = ({segment, chapter, flatWords, fps, assetMap}) => {
  const shots = Array.isArray(chapter?.shots) ? chapter.shots : [];
  // Lead frames (intro/outro) and tail frames belong to the picture: a black gap at segment edges
  // reads as a dropped frame, so shots always fill the whole segment except the chapter card.
  const windowStart = segment.startFrame + (segment.cardFrames || 0);
  const windowEnd = Math.max(windowStart + shots.length * 10, segment.startFrame + segment.durationFrames);

  if (!shots.length) {
    return {
      windowStart,
      windowEnd,
      shots: [
        {
          id: `${segment.id}-fallback`,
          startFrame: windowStart,
          durationFrames: Math.max(1, windowEnd - windowStart),
          scene: 'card',
          shot: {kind: 'card', cardTitle: chapter?.title || segment.id},
          asset: null,
          leftAsset: null,
          rightAsset: null,
        },
      ],
    };
  }

  // 1) find anchors for every shot after the first
  let searchFrom = 0;
  const starts = shots.map((shot, index) => {
    if (index === 0) {
      searchFrom = 0;
      return windowStart;
    }
    const found = findAnchorFrame(flatWords, shot.anchor, {
      segId: segment.id,
      searchFrom,
      fps,
    });
    if (found) searchFrom = found.index + 1;
    return found ? found.frame : null;
  });

  // With no usable anchors (no captions yet, or all anchors mismatched) fall back to the
  // durationSec proportions instead of spacing all shots evenly.
  const knownCount = starts.filter((value) => value != null).length;
  const resolvedStarts =
    knownCount <= 1 ? proportionalStarts(shots, windowStart, windowEnd) : fillMissingStarts(starts, shots, windowStart, windowEnd);

  // 2) enforce monotonic, min duration 10 frames, clamp to window
  const minDur = 10;
  for (let i = 0; i < resolvedStarts.length; i += 1) {
    const min = i === 0 ? windowStart : resolvedStarts[i - 1] + minDur;
    const max = windowEnd - (resolvedStarts.length - i) * minDur;
    resolvedStarts[i] = clamp(Math.round(resolvedStarts[i]), min, Math.max(min, max));
  }
  resolvedStarts[0] = windowStart;

  const timed = shots.map((shot, index) => {
    const startFrame = resolvedStarts[index];
    const endFrame = index + 1 < resolvedStarts.length ? resolvedStarts[index + 1] : windowEnd;
    const durationFrames = Math.max(1, endFrame - startFrame);
    const mainAsset = usableAsset(pickAsset(assetMap, shot.id, 'main'));
    const leftAsset = usableAsset(pickAsset(assetMap, shot.id, 'left'));
    const rightAsset = usableAsset(pickAsset(assetMap, shot.id, 'right'));
    let scene = shot.kind || 'kenburns';
    if (scene === 'collage') scene = mainAsset ? 'collage' : 'card';
    if (scene === 'kenburns' || scene === 'image') scene = mainAsset ? 'kenburns' : 'card';
    if (scene === 'compare' && !leftAsset && !rightAsset) scene = 'card';
    return {
      id: shot.id || `${segment.id}-s${index}`,
      index,
      startFrame,
      durationFrames,
      scene,
      shot,
      asset: mainAsset || leftAsset || rightAsset || null,
      leftAsset,
      rightAsset,
    };
  });

  return {windowStart, windowEnd, shots: timed};
};

/**
 * @returns {{segments: Array, captions: {lines: Array, words: Array}, totalFrames: number, meta: object}}
 */
export const buildTimeline = ({script, timeline, captions, assets}, fps) => {
  const assetMap = normalizeAssets(assets);
  const chapters = script?.chapters ?? [];
  const chapterById = new Map(chapters.map((chapter) => [chapter.id, chapter]));
  const flatWords = flattenCaptionWords(captions);
  const segmentsIn = timeline?.segments ?? [];

  const segments = segmentsIn.map((segment) => {
    const chapter = chapterById.get(segment.id) || null;
    const kind = segment.kind || chapter?.kind || 'chapter';
    const base = {
      ...segment,
      kind,
      chapter,
      cardFrames: segment.cardFrames || 0,
      leadFrames: segment.leadFrames || 0,
      tailFrames: segment.tailFrames || 0,
      startFrame: segment.startFrame || 0,
      durationFrames: segment.durationFrames || 0,
    };
    if (kind === 'title' || kind === 'credits') {
      const shots = (chapter?.shots ?? []).map((shot) => ({
        id: shot.id,
        shot,
        asset: usableAsset(pickAsset(assetMap, shot.id, 'main')),
        leftAsset: usableAsset(pickAsset(assetMap, shot.id, 'left')),
        rightAsset: usableAsset(pickAsset(assetMap, shot.id, 'right')),
      }));
      return {...base, shots, windowStart: base.startFrame, windowEnd: base.startFrame + base.durationFrames};
    }
    const built = buildShotList({segment: base, chapter, flatWords, fps, assetMap});
    return {...base, ...built};
  });

  return {
    segments,
    captions: {
      lines: Array.isArray(captions?.lines) ? captions.lines : [],
      words: Array.isArray(captions?.words) ? captions.words : [],
    },
    totalFrames: timeline?.totalFrames || segments.reduce((max, s) => Math.max(max, s.startFrame + s.durationFrames), 0),
    meta: {...(script?.meta || {}), ...(timeline ? {fps: timeline.fps, width: timeline.width, height: timeline.height} : {})},
  };
};
