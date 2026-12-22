// Timing fixes for the motion pipeline (studio side — the kit tier stays frozen).
// Two bugs this closes, both seen on ban-kho-muc-duc-loi-960 (2026-10-31):
//   1. the kit stretches the LAST scene to `timeline-config.duration`, and the audio-first sync pads
//      (sceneCount × 0.5 + 2.5s outro) on top of gaps the scheduler already inserts → a multi-second
//      silent tail with no new content (17.0s video, voice ended at 12.1s).
//   2. captions were chunked purely by `maxWords=5 / maxChars=30`, so a chunk could end on "phơi"
//      or start on "nhậu." — a sentence cut in half on screen.
// `ensureCaptionProfile` widens the chunk budget before the timeline is built; `clampTimelineDuration`
// runs after it and trims the timeline to the real end of the spoken content.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const readJson = (p, fallback = null) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};
const writeJson = (p, v) => writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`);
const round1 = (n) => Math.round(n * 10) / 10;

/** Caption budget that keeps a clause whole: 30 chars broke "phơi | thiếu nắng" on 1080×1920. */
export function ensureCaptionProfile(dir) {
  const file = path.join(dir, "data", "aspect.json");
  const aspect = readJson(file);
  if (!aspect || !aspect.captions) return { changed: false };
  const before = JSON.stringify(aspect.captions);
  const maxChars = Math.max(Number(aspect.captions.maxChars) || 0, 36);
  const maxWords = Math.max(Number(aspect.captions.maxWords) || 0, 5);
  aspect.captions = { ...aspect.captions, maxChars, maxWords, noOrphan: true };
  if (JSON.stringify(aspect.captions) === before) return { changed: false, maxChars, maxWords };
  writeJson(file, aspect);
  return { changed: true, maxChars, maxWords };
}

/** Beat ranges longer than the trimmed timeline make build-timeline throw "anchor time … exceeds duration". */
function clampBeatRanges(cfg) {
  const duration = Number(cfg.duration) || 0;
  const bpm = Number(cfg.bpm) || 120;
  const beatLen = 60 / bpm;
  const beat0 = Number(cfg.beat0) || 0;
  const maxBeat = Math.max(0, Math.floor((duration - 0.2 - beat0) / beatLen));
  if (Array.isArray(cfg.kick)) {
    cfg.kick = cfg.kick
      .filter((r) => Array.isArray(r))
      .map((r) => [Math.min(r[0], maxBeat), Math.min(r[1], maxBeat)])
      .filter((r) => r[1] > r[0]);
  }
  if (Array.isArray(cfg.drops)) cfg.drops = cfg.drops.filter((n) => Number(n) >= 0 && Number(n) <= maxBeat);
  if (cfg.outroBed != null && Number(cfg.outroBed) > duration) cfg.outroBed = Math.max(0, duration - 1);
  if (cfg.fadeOut != null && Number(cfg.fadeOut) > duration) cfg.fadeOut = Math.max(0, duration - 0.5);
}

/**
 * `data/music-arrangement.json` carries its own beat grid (`fadeOut.beat`, `segments[].beat`).
 * build-timeline prefers that grid over timeline-config, so a trimmed duration leaves the outro
 * beat past the end and the whole build dies with
 * "anchor time 69.375 exceeds duration 66.3" (kids-story, 2026-11-05).
 * Clamp the arrangement in the same pass that changes the duration.
 */
export function clampArrangementBeats(dir, duration) {
  const file = path.join(dir, "data", "music-arrangement.json");
  const arr = readJson(file);
  if (!arr || typeof arr !== "object" || !Number.isFinite(Number(duration))) return { changed: false };
  const bpm = Number(arr.bpm) || 120;
  const beatLen = 60 / bpm;
  const beat0 = Number.isFinite(Number(arr.beat0)) ? Number(arr.beat0) : 0;
  const maxBeat = Math.max(0, Math.floor((Number(duration) - 0.2 - beat0) / beatLen));
  let changed = false;
  if (arr.fadeOut && Number(arr.fadeOut.beat) > maxBeat) {
    const fadeSeconds = Number(arr.fadeOut.seconds) || 3;
    arr.fadeOut.beat = Math.max(0, maxBeat - Math.ceil(fadeSeconds / beatLen));
    changed = true;
  }
  if (Array.isArray(arr.segments)) {
    for (const seg of arr.segments) {
      if (seg && Number(seg.beat) > maxBeat) { seg.beat = maxBeat; changed = true; }
    }
  }
  if (changed) writeJson(file, arr);
  return { changed, maxBeat };
}

/**
 * Trim `timeline-config.duration` to the last spoken word + a short hold.
 * Returns { changed, from, to, contentEnd }; the caller re-runs build-timeline when changed.
 */
export function clampTimelineDuration(dir, { hold = 0.45, minTrim = 0.5 } = {}) {
  const timeline = readJson(path.join(dir, "data", "timeline.json"));
  const cfgFile = path.join(dir, "data", "timeline-config.json");
  const cfg = readJson(cfgFile);
  if (!timeline || !cfg || !timeline.scenes) return { changed: false };

  let contentEnd = 0;
  for (const scene of Object.values(timeline.scenes)) {
    for (const line of scene.lines || []) contentEnd = Math.max(contentEnd, Number(line.off) || 0);
  }
  if (!contentEnd) return { changed: false };

  const want = round1(contentEnd + hold);
  const have = Number(cfg.duration) || 0;
  if (!(have - want > minTrim) || want <= 0) return { changed: false, from: have, to: have, contentEnd };

  cfg.duration = want;
  clampBeatRanges(cfg);
  writeJson(cfgFile, cfg);
  clampArrangementBeats(dir, want);
  return { changed: true, from: have, to: want, contentEnd: round1(contentEnd) };
}

/* ---------------------------------------------------------------- captions */

// Words a chunk must never end on: the next chunk would open mid-phrase ("…cho bàn" | "nhậu.").
const FUNCTION_WORDS = new Set(
  "của cho với và là thì mà như ở từ đến trong ngoài trên dưới này đó những các một rất quá cũng đã sẽ vẫn còn để nên nếu khi vì do bởi tới về bằng tại hay hoặc nhưng cả cùng theo sang phải được bị có không chưa đang mỗi từng".split(" "),
);

const bareWord = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Sentence-aware chunking: break at punctuation first, else at the last safe word inside the box. */
const NUMBER_WORD = /^(không|một|hai|ba|bốn|bốn|năm|sáu|bảy|tám|chín|mười|mươi|lăm|tư|trăm|nghìn|triệu|tỷ|linh|rưỡi)$/i;
const UNIT_WORD = /^(đồng|kg|ký|ki|gam|lít|hộp|gói|chai|con|cái|chiếc|miếng|lạng)$/i;

/** Spans that must stay whole on screen: "chín trăm sáu mươi nghìn đồng một kg". */
function moneyRuns(words) {
  const runs = [];
  let start = -1;
  for (let i = 0; i < words.length; i++) {
    const w = bareWord(words[i][0]);
    const numeric = NUMBER_WORD.test(w) || /^\d+$/.test(w);
    if (numeric && start < 0) start = i;
    if (start >= 0 && !numeric && !UNIT_WORD.test(w)) {
      runs.push([start, i - 1]);
      start = -1;
    }
  }
  if (start >= 0) runs.push([start, words.length - 1]);
  return runs.filter(([a, b]) => b > a); // a lone number can split freely
}

export function chunkCaptionWords(words, { maxWords = 6, maxChars = 38, minWords = 3 } = {}) {
  const out = [];
  const runs = moneyRuns(words);
  let i = 0;
  while (i < words.length) {
    const left = words.length - i;
    let j = i;
    let chars = 0;
    let lastPunct = -1;
    while (j < words.length) {
      const add = (j === i ? 0 : 1) + words[j][0].length;
      if (j > i && (chars + add > maxChars || j - i >= maxWords)) {
        // Cho phép vượt 1 từ khi từ đó đóng cụm bằng dấu câu (",", ".", "!") và vẫn vừa khung:
        // "Khô mực Đức Lợi chuẩn dày" | "mình, thơm lừng." -> "…chuẩn dày mình," | "thơm lừng."
        const closes = /[,.;:!?…]$/.test(words[j][0]);
        const oneMoreWord = j - i === maxWords && chars + add <= maxChars + 4;
        if (!(closes && oneMoreWord)) break;
      }
      chars += add;
      if (/[.!?…,;:]$/.test(words[j][0])) lastPunct = j;
      j++;
    }
    let end = j - 1;
    // a punctuation mark late in the window is a better cut than an arbitrary word
    if (lastPunct >= i + Math.min(minWords, left) - 1) end = lastPunct;
    // never end a chunk on a function word ("…đồng một" | "kg"): hand it back to the next chunk
    while (end > i + minWords - 1 && FUNCTION_WORDS.has(bareWord(words[end][0]))) end--;
    // a price must not be cut in half ("…giá chín" | "trăm sáu mươi nghìn"): move the cut to the
    // start of the money run, or take the whole run when it still fits the box
    for (const [a, b] of runs) {
      if (end >= a && end < b) {
        if (a - 1 >= i + minWords - 1) end = a - 1;
        else if (i + (b - a + 1) <= maxWords + 3) end = b;
      }
    }
    // never leave a 1–2 word orphan behind
    const rest = words.length - (end + 1);
    if (rest > 0 && rest < minWords) end = words.length - 1;
    out.push(words.slice(i, end + 1));
    i = end + 1;
  }
  return out;
}

export function applyCaptionFix(dir, { maxWords = 6, maxChars = 38 } = {}) {
  const timelineFile = path.join(dir, "data", "timeline.json");
  const htmlFile = path.join(dir, "index.html");
  const timeline = readJson(timelineFile);
  if (!timeline || !timeline.scenes || !Array.isArray(timeline.captions) || !timeline.captions.length) return { changed: false };

  // Captions carry the shown text; scene lines carry the spoken windows. Chunking per line is what
  // stops a chunk from swallowing the start of the next sentence ("một kg Gọi 0933…").
  const allWords = timeline.captions.flatMap((c) => c.words).filter((w) => Array.isArray(w) && w[0]);
  if (!allWords.length) return { changed: false };
  allWords.sort((a, b) => Number(a[1]) - Number(b[1]));
  const lines = Object.values(timeline.scenes)
    .flatMap((s) => s.lines || [])
    .map((l) => ({ on: Number(l.on), off: Number(l.off) }))
    .sort((a, b) => a.on - b.on);

  // Mỗi chữ thuộc ĐÚNG MỘT câu: câu mở gần nhất không muộn hơn nó. Hai câu nối liền mà lọc theo cửa sổ ±0,06 s
  // thì chữ đầu câu sau bị in thêm ở cuối câu trước (22/12/2026).
  const lineOf = (t) => {
    let at = lines.findLastIndex((l) => l.on <= t + 0.005);
    if (at < 0 || t > lines[at].off + 0.06) at = lines.findIndex((l) => t >= l.on - 0.06 && t <= l.off + 0.06);
    return at;
  };
  const owner = allWords.map((w) => lineOf(Number(w[1])));

  const captions = [];
  lines.forEach((line, idx) => {
    const words = allWords.filter((_, i) => owner[i] === idx);
    if (!words.length) return;
    const nextLine = lines[idx + 1];
    const chunks = chunkCaptionWords(words, { maxWords, maxChars });
    chunks.forEach((chunk, k) => {
      const next = chunks[k + 1];
      const start = Math.round(Math.max(0, Number(chunk[0][1]) - 0.12) * 1000) / 1000;
      const end = next
        ? Math.round((Number(next[0][1]) - 0.04) * 1000) / 1000
        : Math.round(Math.min(line.off + 0.4, nextLine ? nextLine.on - 0.08 : Infinity) * 1000) / 1000;
      captions.push({ start, end, words: chunk.map(([t, on]) => [t, on]) });
    });
  });
  if (!captions.length) return { changed: false };

  const before = timeline.captions.map((c) => c.words.map((w) => w[0]).join(" ")).join(" | ");
  const after = captions.map((c) => c.words.map((w) => w[0]).join(" ")).join(" | ");
  if (before === after) return { changed: false, chunks: captions.length };

  timeline.captions = captions;
  writeJson(timelineFile, timeline);
  try {
    const html = readFileSync(htmlFile, "utf8");
    const next = html.replace(/(\/\*TIMING:BEGIN\*\/)[\s\S]*?(\/\*TIMING:END\*\/)/, `$1window.TIMING=${JSON.stringify(timeline)};$2`);
    if (next !== html) writeFileSync(htmlFile, next);
  } catch {
    return { changed: false, error: "index.html injection failed" };
  }
  return { changed: true, chunks: captions.length };
}
