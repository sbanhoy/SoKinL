// Score parsing + validation. validateScore returns one human-readable line per fault.
import { PATTERNS, VOICES } from './patterns.mjs';

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const QUALITY = {
  '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11],
  sus2: [0, 2, 7], sus4: [0, 5, 7], dim: [0, 3, 6], m9: [0, 3, 7, 10, 14], add9: [0, 4, 7, 14],
};

/** "Am7" -> { root: 9, intervals: [0,3,7,10] } or null. */
export function parseChord(name) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(String(name).trim());
  if (!m || !(m[3] in QUALITY)) return null;
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  return { root, intervals: QUALITY[m[3]] };
}

/** Key may be "Am", "C", "F#m" ... (same grammar as a chord, minor/major only). */
export const parseKey = (key) => { const c = parseChord(key); return c && (c.intervals.length === 3) ? c : null; };

export function validateScore(s) {
  const f = [];
  if (!s || typeof s !== 'object') return ['score: must be a JSON object'];
  const isInt = (v) => Number.isInteger(v);
  if (typeof s.tempo !== 'number' || !(s.tempo >= 40 && s.tempo <= 220)) f.push('tempo: number 40..220 required');
  if (!isInt(s.bars) || s.bars < 1) f.push('bars: positive integer required');
  if (!isInt(s.seed)) f.push('seed: integer required');
  if (!parseKey(s.key)) f.push(`key: unknown key "${s.key}" (use e.g. Am, C, F#m)`);
  if (!Array.isArray(s.chords) || s.chords.length === 0) f.push('chords: non-empty array required');
  else s.chords.forEach((c, i) => { if (!parseChord(c)) f.push(`chords[${i}]: unknown chord "${c}"`); });
  if (s.chordBars !== undefined && (!isInt(s.chordBars) || s.chordBars < 1)) f.push('chordBars: positive integer required');
  if (!Array.isArray(s.sections) || s.sections.length === 0) { f.push('sections: non-empty array required'); return f; }

  let expected = 0, sum = 0;
  s.sections.forEach((sec, i) => {
    const tag = `sections[${i}]${sec && sec.name ? ` (${sec.name})` : ''}`;
    if (!sec || typeof sec.name !== 'string' || !sec.name) f.push(`${tag}: name required`);
    if (!isInt(sec.bar) || !isInt(sec.bars) || sec.bars < 1) { f.push(`${tag}: integer bar and positive integer bars required`); return; }
    if (!(sec.pattern in PATTERNS)) f.push(`${tag}: unknown pattern "${sec.pattern}" (${Object.keys(PATTERNS).join(', ')})`);
    if (typeof sec.energy !== 'number' || sec.energy < 0 || sec.energy > 1) f.push(`${tag}: energy must be a number 0..1`);
    if (sec.voices !== undefined) {
      if (!Array.isArray(sec.voices)) f.push(`${tag}: voices must be an array`);
      else sec.voices.forEach((v) => { if (!VOICES.includes(v)) f.push(`${tag}: unknown voice "${v}" (${VOICES.join(', ')})`); });
    }
    if (sec.bar > expected) f.push(`${tag}: gap of ${sec.bar - expected} bar(s), starts at bar ${sec.bar}, expected ${expected}`);
    else if (sec.bar < expected) f.push(`${tag}: overlaps previous section, starts at bar ${sec.bar}, expected ${expected}`);
    expected = sec.bar + sec.bars;
    sum += sec.bars;
  });
  if (isInt(s.bars) && sum !== s.bars) f.push(`sections: bars sum to ${sum}, score bars is ${s.bars}`);
  if (s.drops !== undefined) {
    if (!Array.isArray(s.drops)) f.push('drops: must be an array of bar numbers');
    else s.drops.forEach((d, i) => { if (!isInt(d) || d < 0 || d >= s.bars) f.push(`drops[${i}]: ${d} is not a bar in 0..${s.bars - 1}`); });
  }
  if (s.fadeOutBeats !== undefined && !(typeof s.fadeOutBeats === 'number' && s.fadeOutBeats >= 0 && s.fadeOutBeats <= s.bars * 4)) f.push('fadeOutBeats: number 0..bars*4 required');
  return f;
}
