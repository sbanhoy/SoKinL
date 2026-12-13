/* tb-calc.js: pure helpers of the tech-brief theme (no DOM, no GSAP): number format, caption chunking, keyword matching,
 * row layout, count-up steps. Loaded in the browser as window.TB_CALC and by node tests via require(). */
(function () {
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const norm = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, "");

  /** 1234567.8 -> "1.234.567,8" (vi) | "1,234,567.8" (en); dec = fixed decimals */
  function fmtNum(n, lang = "vi", dec = 0) {
    if (!Number.isFinite(n)) throw new Error(`fmtNum: ${n} is not a finite number`);
    const [int, frac] = Math.abs(n).toFixed(dec).split(".");
    const [group, point] = lang === "en" ? [",", "."] : [".", ","];
    const body = int.replace(/\B(?=(\d{3})+(?!\d))/g, group) + (frac ? point + frac : "");
    return (n < 0 && Number(`${int}.${frac || 0}`) !== 0 ? "-" : "") + body;
  }

  const charsOf = (c) => c.words.reduce((n, w) => n + w[0].length + 1, -1);

  /**
   * Caption chunks of the voice ({start, end, words:[[shown, onset]]}) -> chunks of minWords..maxWords words (<= maxChars):
   * a chunk shorter than minWords joins its neighbour when the pair still fits and the gap between them is < maxGap seconds.
   */
  function mergeChunks(chunks, { minWords = 3, maxWords = 6, maxChars = 28, maxGap = 0.6 } = {}) {
    const out = [];
    for (const c of chunks) {
      const prev = out[out.length - 1];
      const fits = (a, b) => a.words.length + b.words.length <= maxWords && charsOf(a) + 1 + charsOf(b) <= maxChars;
      if (prev && (prev.words.length < minWords || c.words.length < minWords) && fits(prev, c) && c.start - prev.end < maxGap) {
        prev.words = prev.words.concat(c.words);
        prev.end = c.end;
      } else out.push({ start: c.start, end: c.end, words: c.words.map((w) => [...w]) });
    }
    return out;
  }

  /** font size that keeps `chars` characters of the caption on one line of `width` px (Be Vietnam Pro 800 ~0.6 em per char) */
  const capSize = (chars, { max = 54, width = 860, em = 0.6, min = 34 } = {}) => clamp(Math.floor(width / (Math.max(1, chars) * em)), min, max);

  /** indexes of caption words that belong to a keyword phrase (longest phrase wins, whole words, case/punctuation-insensitive) */
  function keywordIndexes(words, keywords) {
    const kws = keywords.map((k) => String(k).split(/\s+/).map(norm).filter(Boolean)).filter((k) => k.length).sort((a, b) => b.length - a.length);
    const hit = new Set();
    for (let i = 0; i < words.length; i++) {
      if (hit.has(i)) continue;
      const k = kws.find((t) => t.every((tok, j) => i + j < words.length && norm(words[i + j][0]) === tok));
      if (k) k.forEach((_, j) => hit.add(i + j));
    }
    return hit;
  }

  /** n equal cards of at most maxW px in `width` px with `gap`: -> { w, xs } (left edges, row centred) */
  function rowLayout(n, width, gap, maxW = 1e9) {
    if (!(n > 0)) throw new Error("rowLayout: n must be > 0");
    const w = Math.min(maxW, Math.floor((width - gap * (n - 1)) / n));
    const total = w * n + gap * (n - 1);
    const x0 = Math.round((width - total) / 2);
    return { w, xs: Array.from({ length: n }, (_, i) => x0 + i * (w + gap)) };
  }

  /** bar widths (0..1) proportional to value, longest = 1; zeros stay 0 */
  function barFractions(values) {
    if (values.some((v) => !(v >= 0))) throw new Error("barFractions: values must be numbers >= 0");
    const max = Math.max(...values, 0);
    return values.map((v) => (max > 0 ? v / max : 0));
  }

  const easeOut = (p) => 1 - (1 - clamp(p, 0, 1)) ** 3;

  /** count-up as timeline steps: [{ t, v }] every 1/hz s from t0 for dur s, eased, ending exactly at `to` */
  function countSteps(from, to, t0, dur, hz = 20) {
    const n = Math.max(1, Math.round(dur * hz));
    return Array.from({ length: n + 1 }, (_, i) => ({ t: t0 + (dur * i) / n, v: i === n ? to : from + (to - from) * easeOut(i / n) }));
  }

  /**
   * `segments` scene: font size (px) that keeps an ID of parts (strings) on one line of `width` px in a monospace font
   * (0.6 em per char + a dash gap of 1.4 em between parts), clamped to min..max.
   */
  function segSize(parts, width = 880, { max = 60, min = 22 } = {}) {
    if (!Array.isArray(parts) || !parts.length) throw new Error("segSize: parts must be a non-empty array");
    const chars = parts.reduce((n, p) => n + String(p).length, 0);
    return clamp(Math.floor(width / (chars * 0.6 + (parts.length - 1) * 1.4)), min, max);
  }

  /** x/y/w/h in % of an image box -> CSS percent strings */
  function pctRect([x, y, w, h]) {
    if ([x, y, w, h].some((v) => !Number.isFinite(v)) || w <= 0 || h <= 0 || x < 0 || y < 0 || x + w > 100.01 || y + h > 100.01) throw new Error(`pctRect: [${x},${y},${w},${h}] is not inside 0..100 %`);
    return { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` };
  }

  const api = { clamp, norm, fmtNum, mergeChunks, capSize, keywordIndexes, rowLayout, barFractions, segSize, countSteps, easeOut, pctRect };
  if (typeof window !== "undefined") window.TB_CALC = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
