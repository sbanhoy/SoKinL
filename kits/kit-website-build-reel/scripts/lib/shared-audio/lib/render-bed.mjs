// Renders a validated score to stereo float buffers, plus the exact beat grid.
// Time grid: one step = 15/tempo seconds (16 steps per bar), so bar/beat times are exact multiples.
import { SR, makeRng, seedWithTag, addInto, zeros, dbToLin, peakOf } from './dsp.mjs';
import { PATTERNS, hatVelocity } from './patterns.mjs';
import { parseChord } from './score.mjs';
import * as inst from './instruments.mjs';
import { riser, impact } from './sfx-voices.mjs';
import { sidechainCurve, room, dcFilter, limiter, integratedLufs } from './master.mjs';

export const TARGET_LUFS = -16;
export const CEILING_DB = -1;

// base level of each voice before energy scaling
const BASE = { kick: 1, clap: 0.45, hat: 0.16, openhat: 0.14, bass: 0.8, pluck: 0.22 };
const RISER_GAIN = 0.3, IMPACT_GAIN = 0.8;

/** Exact beat grid: beats[i] = i*60/tempo, downbeats every 4th beat, sections and drops in seconds. */
export function buildBeats(score) {
  const beatCount = score.bars * 4, barSec = (4 * 60) / score.tempo;
  const beats = Array.from({ length: beatCount }, (_, i) => (i * 60) / score.tempo);
  return {
    tempo: score.tempo,
    bars: score.bars,
    duration: (beatCount * 60) / score.tempo,
    beats,
    downbeats: beats.filter((_, i) => i % 4 === 0),
    sections: score.sections.map((s) => ({ name: s.name, bar: s.bar, start: s.bar * barSec, end: (s.bar + s.bars) * barSec })),
    drops: (score.drops || []).map((d) => d * barSec),
  };
}

function bassMidi(pc) { const m = 36 + pc; return m > 42 ? m - 12 : m; }

export function renderBed(score) {
  const t0 = Date.now(); // timing report only, never feeds the audio
  const { tempo, bars, seed } = score;
  const chordBars = score.chordBars || 1, chords = score.chords.map(parseChord);
  const stepSec = 15 / tempo, total = Math.round(((bars * 4 * 60) / tempo) * SR);
  const at = (bar, step) => Math.round((bar * 16 + step) * stepSec * SR);
  const chordAt = (bar) => chords[Math.floor(bar / chordBars) % chords.length];

  // buses (dry) and the room send
  const mono = { kick: zeros(total), drums: [zeros(total), zeros(total)], bass: zeros(total), pad: [zeros(total), zeros(total)], pluck: zeros(total), fx: [zeros(total), zeros(total)] };
  const send = [zeros(total), zeros(total)];
  const put = (bus, src, pos, gain, sendGain = 0, pan = 0) => {
    if (Array.isArray(bus)) {
      const gl = gain * (1 - pan) / (1 + Math.abs(pan)), gr = gain * (1 + pan) / (1 + Math.abs(pan));
      addInto(bus[0], src, pos, gl); addInto(bus[1], src, pos, gr);
      if (sendGain) { addInto(send[0], src, pos, gl * sendGain); addInto(send[1], src, pos, gr * sendGain); }
    } else {
      addInto(bus, src, pos, gain);
      if (sendGain) { addInto(send[0], src, pos, gain * sendGain); addInto(send[1], src, pos, gain * sendGain); }
    }
  };

  const rngs = {};
  const rng = (v) => (rngs[v] ||= makeRng(seedWithTag(seed, v)));
  const kicks = [], plucks = [];
  const secOfBar = [];
  score.sections.forEach((s, i) => { for (let b = s.bar; b < s.bar + s.bars; b++) secOfBar[b] = i; });

  // drums, bass, pluck: bar by bar
  for (let bar = 0; bar < bars; bar++) {
    const sec = score.sections[secOfBar[bar]], pat = PATTERNS[sec.pattern];
    const active = new Set(sec.voices || pat.voices);
    const e = 0.55 + 0.45 * sec.energy, secEnd = at(sec.bar + sec.bars, 0), chord = chordAt(bar);
    const jitter = (v) => 0.92 + 0.16 * rng(v)();
    if (active.has('kick')) for (const s of pat.steps.kick) {
      const pos = at(bar, s);
      put(mono.kick, inst.kick(pat.soft, e * jitter('kick')), pos, BASE.kick);
      kicks.push({ at: pos, depth: pat.duck });
    }
    if (active.has('clap')) for (const s of pat.steps.clap) put(mono.drums, inst.clap(rng('clap'), e * jitter('clap')), at(bar, s), BASE.clap, 0.4, 0.1);
    if (active.has('hat')) pat.steps.hat.forEach((s, i) => put(mono.drums, inst.hat(rng('hat'), false, e * hatVelocity(s) * jitter('hat')), at(bar, s), BASE.hat, 0.2, i % 2 ? 0.25 : -0.25));
    if (active.has('openhat')) pat.steps.openhat.forEach((s) => put(mono.drums, inst.hat(rng('openhat'), true, e * jitter('openhat')), at(bar, s), BASE.openhat, 0.25, 0.3));
    if (active.has('bass')) for (const [s, len, oct] of pat.steps.bass) {
      const pos = at(bar, s), sec1 = Math.min(len * stepSec, (secEnd - pos) / SR - 0.03);
      if (sec1 > 0.02) put(mono.bass, inst.bassNote(bassMidi(chord.root) + 12 * oct, sec1, e * jitter('bass')), pos, BASE.bass);
    }
    if (active.has('pluck')) pat.steps.pluck.forEach((s, i) => {
      const tones = chord.intervals, midi = 60 + chord.root + tones[(i + bar) % tones.length];
      put(mono.pluck, inst.pluckNote(midi, e * jitter('pluck')), at(bar, s), BASE.pluck, 0.3);
    });
  }

  // pads: one note-set per run of bars that share a section and a chord
  for (let bar = 0; bar < bars;) {
    const si = secOfBar[bar], ci = Math.floor(bar / chordBars);
    let end = bar + 1;
    while (end < bars && secOfBar[end] === si && Math.floor(end / chordBars) === ci) end++;
    const sec = score.sections[si], pat = PATTERNS[sec.pattern];
    if ((sec.voices || pat.voices).includes('pad')) {
      const chord = chordAt(bar), root = 48 + chord.root;
      const pad = inst.padChord(chord.intervals.map((i) => root + i), (end - bar) * 4 * 60 / tempo, 700 + 2300 * sec.energy, 0.7 + 0.3 * sec.energy);
      put(mono.pad, pad.l, at(bar, 0), 1, 0.3, -1); put(mono.pad, pad.r, at(bar, 0), 1, 0.3, 1);
    }
    bar = end;
  }

  // risers (1-2 bars before each drop) and impacts on the drop
  for (const d of score.drops || []) {
    const riseBars = Math.min(2, d);
    if (riseBars > 0) { const r = riser(riseBars * 4 * 60 / tempo); put(mono.fx, r.l, at(d - riseBars, 0), RISER_GAIN, 0.1, -0.01); put(mono.fx, r.r, at(d - riseBars, 0), RISER_GAIN, 0.1, 0.01); }
    const im = impact(); put(mono.fx, im.l, at(d, 0), IMPACT_GAIN, 0, -0.01); put(mono.fx, im.r, at(d, 0), IMPACT_GAIN, 0, 0.01);
  }

  // mix: bass/pad/pluck pump under the kick
  const duck = sidechainCurve(total, kicks), duckLight = sidechainCurve(total, kicks.map((k) => ({ at: k.at, depth: k.depth * 0.5 })));
  const L = zeros(total), R = zeros(total);
  for (let i = 0; i < total; i++) {
    const k = mono.kick[i], b = mono.bass[i] * duck[i], pl = mono.pluck[i] * duckLight[i];
    L[i] = k + b + pl + mono.drums[0][i] + mono.pad[0][i] * duck[i] + mono.fx[0][i];
    R[i] = k + b + pl + mono.drums[1][i] + mono.pad[1][i] * duck[i] + mono.fx[1][i];
  }
  const wet = room(send[0], send[1]);
  for (let i = 0; i < total; i++) { L[i] += wet.l[i] * 0.55; R[i] += wet.r[i] * 0.55; }
  dcFilter(L); dcFilter(R);

  // fades: 1 ms fade-in, cosine fade-out over the last fadeOutBeats beats
  const fin = Math.round(0.001 * SR), fout = Math.round((score.fadeOutBeats || 0) * (60 / tempo) * SR);
  for (let i = 0; i < Math.min(fin, total); i++) { const g = i / fin; L[i] *= g; R[i] *= g; }
  for (let i = 0; i < fout; i++) { const g = 0.5 + 0.5 * Math.cos((Math.PI * i) / fout), p = total - fout + i; if (p >= 0) { L[p] *= g; R[p] *= g; } }

  // level: about -16 LUFS integrated after the limiter (a few correction passes)
  const ceiling = dbToLin(CEILING_DB);
  let gain = 1, out = null, lufs = -Infinity;
  for (let pass = 0; pass < 4; pass++) {
    const sl = new Float32Array(total), sr = new Float32Array(total);
    for (let i = 0; i < total; i++) { sl[i] = L[i] * gain; sr[i] = R[i] * gain; }
    out = limiter(sl, sr, ceiling);
    lufs = integratedLufs(out.l, out.r);
    if (!isFinite(lufs) || Math.abs(lufs - TARGET_LUFS) < 0.05) break;
    gain *= dbToLin(TARGET_LUFS - lufs);
  }
  return { l: out.l, r: out.r, sr: SR, lufs, peak: peakOf(out.l, out.r), renderMs: Date.now() - t0 };
}
