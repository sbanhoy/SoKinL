// Bed instruments. Each returns a Float32Array (mono) unless noted; velocity scales the result.
import { SR, biquad, onePole, midiToHz } from './dsp.mjs';

const TAU = Math.PI * 2;

/** Sine kick with a falling pitch. soft = rounder and quieter (calm patterns). First half-cycle is the biggest lobe, so the peak lands within ~2 ms of the beat. */
export function kick(soft, vel = 1) {
  const n = Math.round((soft ? 0.38 : 0.32) * SR), x = new Float32Array(n);
  const [f0, fd, tauF, tauA] = soft ? [44, 60, 0.05, 0.14] : [46, 120, 0.032, 0.11];
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (TAU * (f0 + fd * Math.exp(-t / tauF))) / SR;
    const click = soft ? 0 : Math.exp(-t / 0.002) * 0.25;
    x[i] = (Math.sin(ph) * Math.exp(-t / tauA) + click) * Math.min(1, t / 0.0004) * vel;
  }
  return x;
}

/** Three tiny noise bursts + a tail, band-passed around 1.4 kHz. */
export function clap(rng, vel = 1) {
  const n = Math.round(0.26 * SR), raw = new Float32Array(n);
  const bursts = [0, 0.011, 0.022].map((s) => Math.round(s * SR));
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let env = t >= 0.033 ? Math.exp(-(t - 0.033) / 0.07) : 0;
    for (const b of bursts) { const d = (i - b) / SR; if (d >= 0) env += Math.exp(-d / 0.004) * 0.9; }
    raw[i] = (rng() * 2 - 1) * env;
  }
  const y = biquad(raw, 'bandpass', 1400, 0.9);
  for (let i = 0; i < n; i++) y[i] *= 2.2 * vel;
  return y;
}

/** Closed (70 ms) or open (300 ms) hat: high-passed noise. */
export function hat(rng, open, vel = 1) {
  const n = Math.round((open ? 0.3 : 0.07) * SR), raw = new Float32Array(n), tau = open ? 0.07 : 0.012;
  for (let i = 0; i < n; i++) raw[i] = (rng() * 2 - 1) * Math.exp(-(i / SR) / tau);
  const y = biquad(raw, 'highpass', 7000, 0.8);
  const g = vel * (open ? 0.8 : 1);
  for (let i = 0; i < n; i++) y[i] *= g;
  return y;
}

/** Sine bass with a touch of 2nd harmonic. lenSec is the held length; a short release follows it. */
export function bassNote(midi, lenSec, vel = 1) {
  const rel = 0.03, n = Math.round((lenSec + rel) * SR), x = new Float32Array(n), f = midiToHz(midi);
  const hold = Math.round(lenSec * SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR, ph = TAU * f * t;
    const attack = Math.min(1, t / 0.006);
    const release = i < hold ? 1 : Math.max(0, 1 - (i - hold) / (rel * SR));
    const body = Math.sin(ph) + 0.28 * Math.sin(2 * ph + 0.6);
    x[i] = Math.tanh(body * 1.3) * attack * release * (0.55 + 0.45 * Math.exp(-t / 0.5)) * vel;
  }
  return x;
}

/** Short plucked note (a few sine partials, quick decay). */
export function pluckNote(midi, vel = 1) {
  const n = Math.round(0.45 * SR), x = new Float32Array(n), f = midiToHz(midi);
  for (let i = 0; i < n; i++) {
    const t = i / SR, ph = TAU * f * t;
    x[i] = (Math.sin(ph) + 0.35 * Math.sin(2 * ph) * Math.exp(-t / 0.08) + 0.12 * Math.sin(3 * ph)) * Math.exp(-t / 0.13) * Math.min(1, t / 0.002) * vel;
  }
  return x;
}

/**
 * One chord held for lenSec: detuned additive saw-ish voices (left slightly sharp, right slightly flat),
 * slow attack, release tail of 0.5 s so the next chord crossfades in. Returns {l, r}.
 */
export function padChord(midis, lenSec, cutoff, vel = 1) {
  const atk = 0.4, rel = 0.5, n = Math.round((lenSec + rel) * SR), hold = Math.round(lenSec * SR);
  const l = new Float32Array(n), r = new Float32Array(n);
  const env = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    env[i] = Math.min(1, t / atk) * (i < hold ? 1 : Math.max(0, 1 - (i - hold) / (rel * SR)));
  }
  for (const m of midis) {
    const f = midiToHz(m);
    for (const [out, det] of [[l, 1.0025], [r, 0.9975]]) {
      let ph = 0;
      const step = (TAU * f * det) / SR;
      for (let i = 0; i < n; i++) {
        ph += step;
        // harmonics 1..5 with 1/k weights: warm, not buzzy
        out[i] += Math.sin(ph) + Math.sin(2 * ph) / 2 + Math.sin(3 * ph) / 3 + Math.sin(4 * ph) / 4 + Math.sin(5 * ph) / 5;
      }
    }
  }
  const g = (0.22 * vel) / Math.sqrt(midis.length);
  const fl = onePole(l, cutoff), fr = onePole(r, cutoff);
  for (let i = 0; i < n; i++) { fl[i] *= env[i] * g; fr[i] *= env[i] * g; }
  return { l: fl, r: fr };
}
