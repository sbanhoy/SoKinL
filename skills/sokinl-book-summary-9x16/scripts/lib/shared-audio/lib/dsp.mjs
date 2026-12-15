// Small DSP toolbox for the synth bed: seeded noise, filters, WAV writer, ffmpeg encode.
// Everything here is deterministic: no Math.random, no Date.
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

export const SR = 44100;

/** mulberry32 PRNG: same seed -> same sequence. Returns floats in [0,1). */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mix a numeric seed with a string tag so every voice gets its own noise stream. */
export function seedWithTag(seed, tag) {
  let h = (seed >>> 0) ^ 0x9e3779b9;
  for (let i = 0; i < tag.length; i++) h = Math.imul(h ^ tag.charCodeAt(i), 0x01000193) >>> 0;
  return h >>> 0;
}

export const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const dbToLin = (db) => Math.pow(10, db / 20);
export const linToDb = (x) => 20 * Math.log10(Math.max(x, 1e-12));

export function zeros(n) { return new Float32Array(n); }

/** RBJ biquad (lowpass | highpass | bandpass), returns a new array. */
export function biquad(x, type, f, q = 0.7071, sr = SR) {
  const w = (2 * Math.PI * f) / sr, cw = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2;
  if (type === 'lowpass') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; }
  else if (type === 'highpass') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/** One-pole lowpass, returns a new array. */
export function onePole(x, fc, sr = SR) {
  const a = 1 - Math.exp((-2 * Math.PI * fc) / sr);
  const y = new Float32Array(x.length);
  let s = 0;
  for (let i = 0; i < x.length; i++) { s += a * (x[i] - s); y[i] = s; }
  return y;
}

/** State-variable filter with a per-sample cutoff (used for sweeps). mode: 'band' | 'high' | 'low'. */
export function svfSweep(x, cutoffAt, q, mode, sr = SR) {
  const y = new Float32Array(x.length), damp = 1 / q;
  let low = 0, band = 0;
  for (let i = 0; i < x.length; i++) {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoffAt(i), 7000)) / sr);
    low += f * band;
    const high = x[i] - low - damp * band;
    band += f * high;
    y[i] = mode === 'high' ? high : mode === 'low' ? low : band;
  }
  return y;
}

/** Add `src` into `dst` at sample `at` (clipped to dst), with per-channel gains for stereo targets. */
export function addInto(dst, src, at, gain = 1) {
  const start = Math.max(0, at);
  const end = Math.min(dst.length, at + src.length);
  for (let i = start; i < end; i++) dst[i] += src[i - at] * gain;
}

export function peakOf(l, r) {
  let p = 0;
  for (let i = 0; i < l.length; i++) { const a = Math.abs(l[i]), b = Math.abs(r[i]); if (a > p) p = a; if (b > p) p = b; }
  return p;
}

/** 16-bit PCM stereo WAV file. */
export function writeWav(file, l, r, sr = SR) {
  const n = l.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  const q = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < n; i++) { buf.writeInt16LE(q(l[i]), 44 + i * 4); buf.writeInt16LE(q(r[i]), 46 + i * 4); }
  writeFileSync(file, buf);
}

/** Encode a wav with ffmpeg to m4a or mp3 (bit-exact flags so reruns match). Returns the output path. */
export function encodeWith(ffmpegWav, outFile, format) {
  const codec = format === 'mp3' ? ['-c:a', 'libmp3lame', '-b:a', '192k'] : ['-c:a', 'aac', '-b:a', '192k'];
  const res = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', ffmpegWav, '-map_metadata', '-1',
    '-fflags', '+bitexact', '-flags:a', '+bitexact', ...codec, outFile], { encoding: 'utf8' });
  if (res.status !== 0) throw new Error(`ffmpeg encode failed: ${res.stderr || res.error}`);
  return outFile;
}
