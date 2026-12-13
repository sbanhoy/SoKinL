// Master chain pieces: kick sidechain, small stereo room, DC filter, look-ahead limiter, BS.1770 loudness.
import { SR } from './dsp.mjs';

/** Gain curve that dips after each kick and recovers: [{at, depth}] -> Float32Array multiplier per sample. */
export function sidechainCurve(len, kicks, tauSec = 0.13, attackSec = 0.004) {
  const g = new Float32Array(len).fill(1);
  const tau = tauSec * SR, att = attackSec * SR;
  let k = -1;
  for (let i = 0; i < len; i++) {
    while (k + 1 < kicks.length && kicks[k + 1].at <= i) k++;
    if (k < 0) continue;
    const dt = i - kicks[k].at;
    g[i] = 1 - kicks[k].depth * Math.exp(-dt / tau) * Math.min(1, (dt + 1) / att);
  }
  return g;
}

/** Schroeder room: 4 damped combs + 2 allpasses per side, right side detuned. Returns {l, r} wet signal. */
export function room(inL, inR) {
  const out = [];
  [[inL, 0], [inR, 23]].forEach(([x, spread]) => {
    const n = x.length, y = new Float32Array(n);
    for (const ms of [29.7, 37.1, 41.1, 43.7]) {
      const d = Math.round((ms * SR) / 1000) + spread, buf = new Float32Array(d);
      let p = 0, damp = 0;
      for (let i = 0; i < n; i++) {
        const o = buf[p];
        damp += 0.35 * (o - damp);
        buf[p] = x[i] + damp * 0.82;
        p = (p + 1) % d;
        y[i] += o * 0.25;
      }
    }
    for (const [ms, gn] of [[5, 0.6], [1.7, 0.6]]) {
      const d = Math.round((ms * SR) / 1000) + (spread ? 3 : 0), buf = new Float32Array(d);
      let p = 0;
      for (let i = 0; i < n; i++) {
        const b = buf[p], v = y[i] - gn * b;
        buf[p] = v; p = (p + 1) % d;
        y[i] = b + gn * v;
      }
    }
    out.push(y);
  });
  return { l: out[0], r: out[1] };
}

/** One-pole DC blocker (about 20 Hz), in place. */
export function dcFilter(x) {
  const a = 1 - (2 * Math.PI * 20) / SR;
  let px = 0, py = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i] - px + a * py; px = x[i]; py = v; x[i] = v; }
}

/**
 * Look-ahead limiter shared by both channels. The required gain per sample is min-filtered over the look-ahead,
 * then averaged over the same length, so the reduction starts before the peak and never falls short of it.
 */
export function limiter(l, r, ceiling, lookSec = 0.005) {
  const n = l.length, L = Math.max(2, Math.round(lookSec * SR));
  const need = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(l[i]), Math.abs(r[i])); need[i] = p > ceiling ? ceiling / p : 1; }
  // sliding minimum of need[i .. i+L] (deque of indices, scanning backwards)
  const mn = new Float32Array(n), dq = new Int32Array(n + L + 2);
  let head = 0, tail = 0;
  for (let i = n - 1; i >= 0; i--) {
    while (tail > head && need[dq[tail - 1]] >= need[i]) tail--;
    dq[tail++] = i;
    while (dq[head] > i + L) head++;
    mn[i] = need[dq[head]];
  }
  const ol = new Float32Array(n), or = new Float32Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += mn[i];
    if (i > L) acc -= mn[i - L - 1];
    const g = acc / (Math.min(i, L) + 1);
    ol[i] = l[i] * g; or[i] = r[i] * g;
  }
  return { l: ol, r: or };
}

function kWeigh(x) {
  const f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196;
  let K = Math.tan((Math.PI * f0) / SR);
  const Vh = 10 ** (G / 20), Vb = Vh ** 0.4996667741545416;
  let a0 = 1 + K / Q + K * K;
  const hs = { b: [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0], a: [(2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0] };
  const Q2 = 0.5003270373238773;
  K = Math.tan((Math.PI * 38.13547087602444) / SR);
  a0 = 1 + K / Q2 + K * K;
  const hp = { b: [1, -2, 1], a: [(2 * (K * K - 1)) / a0, (1 - K / Q2 + K * K) / a0] };
  let y = x;
  for (const f of [hs, hp]) {
    const o = new Float64Array(y.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < y.length; i++) {
      const v = f.b[0] * y[i] + f.b[1] * x1 + f.b[2] * x2 - f.a[0] * y1 - f.a[1] * y2;
      x2 = x1; x1 = y[i]; y2 = y1; y1 = v; o[i] = v;
    }
    y = o;
  }
  return y;
}

/** Integrated loudness (ITU-R BS.1770 / EBU R128 gating) of a stereo signal, in LUFS. */
export function integratedLufs(l, r) {
  const kl = kWeigh(l), kr = kWeigh(r), n = l.length;
  const block = Math.round(0.4 * SR), hop = Math.round(0.1 * SR), energies = [];
  for (let s = 0; s + block <= n; s += hop) {
    let a = 0, b = 0;
    for (let i = s; i < s + block; i++) { a += kl[i] * kl[i]; b += kr[i] * kr[i]; }
    energies.push((a + b) / block);
  }
  const lu = (e) => -0.691 + 10 * Math.log10(e);
  const abs = energies.filter((e) => lu(e) > -70);
  if (!abs.length) return -Infinity;
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const rel = lu(mean(abs)) - 10, gated = abs.filter((e) => lu(e) > rel);
  return gated.length ? lu(mean(gated)) : -Infinity;
}
