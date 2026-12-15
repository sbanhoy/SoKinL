// Short synthesised one-shots (stereo {l, r}), written from scratch. Used by the bed (riser, impact)
// and by sfx.mjs for kit cues. Fixed noise seeds, so a given sfx is always the same bytes.
import { SR, makeRng, svfSweep, biquad, midiToHz } from './dsp.mjs';

const TAU = Math.PI * 2;
const mk = (n) => ({ l: new Float32Array(n), r: new Float32Array(n) });

function normalise(s, peak) {
  let p = 0;
  for (let i = 0; i < s.l.length; i++) p = Math.max(p, Math.abs(s.l[i]), Math.abs(s.r[i]));
  if (p > 0) for (let i = 0; i < s.l.length; i++) { s.l[i] *= peak / p; s.r[i] *= peak / p; }
  return s;
}
const noise = (n, seed) => { const rng = makeRng(seed), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = rng() * 2 - 1; return x; };

/** Filtered-noise sweep that swells and fades: passes from one side to the other. */
export function whoosh(dur = 0.7) {
  const n = Math.round(dur * SR), s = mk(n);
  const lo = 300, hi = 3800;
  const sweep = (seed) => svfSweep(noise(n, seed), (i) => { const t = i / n; return lo + (hi - lo) * Math.sin(Math.PI * t) ** 1.5; }, 1.6, 'band');
  const a = sweep(11), b = sweep(12);
  for (let i = 0; i < n; i++) {
    const t = i / n, env = Math.sin(Math.PI * t) ** 2, pan = -0.6 + 1.2 * t;
    s.l[i] = a[i] * env * (1 - pan) / 2; s.r[i] = b[i] * env * (1 + pan) / 2;
  }
  return normalise(s, 0.8);
}

/** Rising noise + glide that peaks at the very end (the sample right before a drop). */
export function riser(dur = 4) {
  const n = Math.round(dur * SR), s = mk(n);
  const a = svfSweep(noise(n, 21), (i) => 400 + 5600 * (i / n) ** 2, 1.2, 'high');
  const b = svfSweep(noise(n, 22), (i) => 400 + 5600 * (i / n) ** 2, 1.2, 'high');
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, env = t * t;
    ph += (TAU * (150 + 1050 * t * t)) / SR;
    const tone = Math.sin(ph) * 0.35;
    s.l[i] = (a[i] * 0.6 + tone) * env; s.r[i] = (b[i] * 0.6 + tone) * env;
  }
  const fade = Math.round(0.004 * SR);
  for (let i = 0; i < fade; i++) { const g = i / fade; s.l[i] *= g; s.r[i] *= g; }
  return normalise(s, 0.8);
}

/** Sub boom + noise burst + tiny click. */
export function impact(dur = 1.4) {
  const n = Math.round(dur * SR), s = mk(n);
  const burst = biquad(noise(n, 31), 'lowpass', 1100), burstR = biquad(noise(n, 32), 'lowpass', 1100);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (TAU * (28 + 40 * Math.exp(-t / 0.12))) / SR;
    const sub = Math.sin(ph) * Math.exp(-t / 0.55);
    const click = t < 0.004 ? (1 - t / 0.004) * 0.5 : 0;
    const env = Math.exp(-t / 0.18) * 0.6;
    s.l[i] = sub + burst[i] * env + click; s.r[i] = sub + burstR[i] * env + click;
  }
  return normalise(s, 0.9);
}

function toneEnv(s, freq, start, len, decay, wave = 'sine', amp = 1) {
  const off = Math.round(start * SR), m = Math.round(len * SR);
  for (let i = 0; i < m && off + i < s.l.length; i++) {
    const t = i / SR, ph = TAU * freq * t;
    const base = wave === 'square' ? Math.tanh(Math.sin(ph) * 4) : wave === 'bell' ? Math.sin(ph) + 0.3 * Math.sin(ph * 2.76) : Math.sin(ph);
    const v = base * Math.exp(-t / decay) * Math.min(1, t / 0.003) * amp;
    s.l[off + i] += v; s.r[off + i] += v;
  }
}

export function pop() {
  const n = Math.round(0.12 * SR), s = mk(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (TAU * (250 + 700 * Math.exp(-t / 0.012))) / SR;
    s.l[i] = s.r[i] = Math.sin(ph) * Math.exp(-t / 0.03) * Math.min(1, t / 0.001);
  }
  return normalise(s, 0.7);
}

export function tick() {
  const n = Math.round(0.04 * SR), s = mk(n);
  const nz = biquad(noise(n, 41), 'highpass', 3000);
  for (let i = 0; i < n; i++) { const t = i / SR; s.l[i] = s.r[i] = (nz[i] * Math.exp(-t / 0.004) + Math.sin(TAU * 2600 * t) * Math.exp(-t / 0.006) * 0.6); }
  return normalise(s, 0.6);
}

export function success() {
  const n = Math.round(0.9 * SR), s = mk(n);
  [523.25, 659.25, 783.99].forEach((f, i) => toneEnv(s, f, i * 0.08, 0.8, 0.22, 'bell', 0.6));
  return normalise(s, 0.7);
}

export function error() {
  const n = Math.round(0.5 * SR), s = mk(n);
  toneEnv(s, 196, 0, 0.18, 0.12, 'square', 0.6);
  toneEnv(s, 165, 0.2, 0.28, 0.16, 'square', 0.6);
  const l = biquad(s.l, 'lowpass', 1400);
  return normalise({ l, r: Float32Array.from(l) }, 0.65);
}

export const SFX = { whoosh, riser, impact, pop, tick, success, error };
export const SFX_NAMES = Object.keys(SFX);
