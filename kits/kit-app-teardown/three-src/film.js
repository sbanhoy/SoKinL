// Nhịp phim và máy quay. Mọi thứ là hàm thuần của t, mốc lấy từ TIMING của kit (5 cảnh).
export const cl = (x) => Math.min(1, Math.max(0, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const ease = (t, a, b) => {
  const u = cl((t - a) / (b - a));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
export const out = (t, a, d) => {
  const u = cl((t - a) / d);
  return u >= 1 ? 1 : 1 - Math.pow(1 - u, 4);
};
const D = Math.PI / 180;

/** Mốc: x bung, u thông số, m cận cảnh, m2 cận cảnh thứ hai, o kết, end hết phim. */
export function beats(timing, scenes) {
  const at = (type, d) => {
    const s = scenes.find((q) => q.type === type);
    return s ? timing.scenes?.[s.id]?.start ?? s.at : d;
  };
  const end = timing.duration;
  const x = at('at-exploded', end * 0.167);
  const u = at('at-hud', end * 0.433);
  const m = at('at-detail', end * 0.633);
  const o = at('at-outro', end * 0.8);
  return {x, u, m, m2: (m + o) / 2, o, end};
}

const F = 960 / Math.tan(13 * D); // tiêu cự theo px của khung 1080x1920, góc mở 26°
/** Tìm khoảng cách + độ dời để hộp [x0,x1,y0,y1,z0,z1] (mm) nằm gọn trong vùng px [l,t,r,b]. */
export function fit(box, az, el, region) {
  const [x0, x1, y0, y1, z0, z1] = box;
  const c = {x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2};
  const [sa, ca, se, ce] = [Math.sin(az), Math.cos(az), Math.sin(el), Math.cos(el)];
  const bounds = (d) => {
    const b = [1e9, 1e9, -1e9, -1e9];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) {
      const [p, q, r] = [x - c.x, y - c.y, z - c.z];
      const depth = d - (p * ce * sa + q * se + r * ce * ca);
      const u = (F * (p * ca - r * sa)) / depth;
      const v = (-F * (-p * se * sa + q * ce - r * se * ca)) / depth;
      b[0] = Math.min(b[0], u);
      b[1] = Math.min(b[1], v);
      b[2] = Math.max(b[2], u);
      b[3] = Math.max(b[3], v);
    }
    return b;
  };
  let [lo, hi] = [150, 6000];
  for (let i = 0; i < 40; i++) {
    const d = (lo + hi) / 2;
    const b = bounds(d);
    if (b[2] - b[0] > region[2] - region[0] || b[3] - b[1] > region[3] - region[1]) lo = d;
    else hi = d;
  }
  const b = bounds(hi);
  return {...c, az, el, d: hi, sx: (region[0] + region[2]) / 2 - 540 - (b[0] + b[2]) / 2, sy: (region[1] + region[3]) / 2 - 960 - (b[1] + b[3]) / 2};
}
export const blend = (p, q, k) => Object.fromEntries(Object.keys(p).map((n) => [n, mix(p[n], q[n], k)]));

// vùng máy trong từng cảnh (px); chữ nằm ngoài các vùng này
export const REGION = {
  hero: [110, 800, 970, 1600],
  open: [56, 560, 556, 1650],
  openNote: [56, 560, 556, 1555],
  hud: [130, 560, 950, 1130],
  macro: [110, 830, 970, 1640],
  outro: [190, 860, 890, 1440],
};
export const DEG = D;
