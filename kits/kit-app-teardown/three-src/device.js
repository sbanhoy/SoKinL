// Thiết bị bất kỳ: xếp các bộ phận theo thứ tự lớp trong dữ liệu, tự tính độ dày, bung không xuyên nhau.
import * as THREE from 'three';
import {arcArrow} from './geo.js';
import {blend, DEG, ease, fit, mix, REGION} from './film.js';
import {bodyOf, kindOf} from './kinds.js';
import {createParts} from './parts.js';

export function buildDevice({look, M, name, layers, cuts, T, label}) {
  const body = bodyOf(name);
  const lib = createParts(look, M);
  const inner = {...body, w: body.w - 9, d: body.d - 9, r: Math.max(2, body.r - 4)};
  if (body.round) inner.r = inner.w / 2;
  const kinds = layers.map(kindOf);
  const n = layers.length;
  const topIsLid = ['cover', 'screen', 'base'].includes(kinds[0]);
  const lastIsTray = n > 1 && ['base', 'cover'].includes(kinds[n - 1]);
  const root = new THREE.Group();
  const add = (p) => {
    root.add(p.g);
    return p;
  };

  // lòng máy trước, vỏ sau: chiều cao vỏ bằng đúng tổng các lớp bên trong
  const mid = kinds.map((k, i) => ((i === 0 && topIsLid) || (i === n - 1 && lastIsTray) ? null : lib[k === 'cover' || k === 'base' ? 'part' : k](inner, body.thick)));
  const slim = body.slim || 1;
  const pad = 1.2 * slim;
  const inH = mid.reduce((s, p) => s + (p ? p.h * slim + pad : 0), 0);
  const tall = body.front === 'panel';
  const wall = tall ? 9 : inH + 0.6;
  const tray = add(lib.base(body, body.thick, {wall, bare: !lastIsTray && n > 1}));
  const lid = add(topIsLid && kinds[0] === 'screen' ? lib.screen(body, body.thick) : lib.cover(body, body.thick, {skirt: tall ? inH - wall + 1.6 : 0, front: body.front, label: tall || body.r > 10 ? null : label}));
  const parts = kinds.map((k, i) => (mid[i] ? add(mid[i]) : i === 0 && topIsLid ? lid : tray));

  // vị trí lắp (đáy từng lớp)
  const y0 = parts.map(() => 0);
  let y = 2.6;
  for (let i = n - 1; i >= 0; i--) if (mid[i]) {
    y0[i] = y;
    y += mid[i].h * slim + pad;
  }
  const lidY = wall + 2;
  if (topIsLid) y0[0] = lidY;

  // khe bung: tổng chiều cao gần bằng nhau cho mọi thiết bị để nhãn luôn đủ chỗ
  const tiers = parts.map((p, i) => i).filter((i) => parts[i] !== tray || lastIsTray);
  const solid = tiers.reduce((s, i) => s + parts[i].h, 0);
  const gap = Math.max(12, (285 - solid) / Math.max(1, tiers.length - 1));
  const target = parts.map(() => 0); // độ nâng khi bung hết
  let top = 0;
  for (let i = n - 1; i >= 0; i--) {
    if (parts[i] === tray) {
      top = Math.min(wall, 12) + 2;
      continue;
    }
    const want = top + (i === n - 1 ? 0 : gap);
    target[i] = Math.max(0, want - y0[i]);
    top = y0[i] + target[i] + parts[i].h;
  }
  const trayDrop = lastIsTray ? 0 : -1; // đáy không có nhãn thì ẩn khi đã bung
  const spanTop = top;
  const HUD = tall ? 0.24 : 0.38;
  const openAt = (t, i) => ease(t, T.x - 0.35 + i * 0.07, T.x + 0.95 + i * 0.07);
  const closeAt = (t, i) => ease(t, T.u - 0.25 + (n - i) * 0.03, T.u + 0.65 + (n - i) * 0.03);
  const shut = (t) => ease(t, T.o + 0.05, T.o + 1.15);

  const R = Math.max(body.w, body.d) / 2;
  const [hx, hz] = [body.w / 2, body.d / 2];
  const boxAll = (a, b) => [-hx, hx, a, b, -hz, hz];
  const lift = 9; // nắp hé khi mở đầu
  const camHero = fit(boxAll(0, lidY + lid.h + lift), 33 * DEG, 30 * DEG, REGION.hero);
  const camOpen = fit(boxAll(trayDrop ? y0[n - 1] : 0, spanTop), 27 * DEG, 22 * DEG, REGION.openNote);
  const hudTop = Math.max(...parts.map((p, i) => (i === 0 && topIsLid ? 0 : y0[i] + target[i] * HUD + p.h)));
  const camHud = fit(boxAll(0, hudTop), 34 * DEG, 24 * DEG, REGION.hud);
  const camEnd = fit(boxAll(0, lidY + lid.h), 33 * DEG, 30 * DEG, REGION.outro);

  // cận cảnh: bộ phận nào khớp tên thì đứng riêng một mình
  const focus = [0, 1].map((c) => {
    const k = cuts[c] ? kindOf({short: cuts[c].title, label: cuts[c].desc}) : 'part';
    let i = kinds.indexOf(k);
    if (i < 0) i = Math.min(n - 1, 1 + c * 2);
    const b = new THREE.Box3().setFromObject(parts[i].g);
    const r = [b.min.x, b.max.x, b.min.y - parts[i].g.position.y, b.max.y - parts[i].g.position.y, b.min.z, b.max.z];
    r[2] += 5;
    r[3] += 5;
    return {i, cam: fit(r, 34 * DEG, 36 * DEG, REGION.macro), r};
  });

  const arrows = parts.map((p) => {
    if (!p.spin) return null;
    const a = arcArrow(M, p.spin.r, 0.5, 1.95, Math.max(1.6, p.spin.r * 0.045));
    a.userData.mat.depthTest = false;
    a.position.y = p.spin.y;
    p.g.add(a);
    return a;
  });

  const state = {solo: -1};
  const pose = (t) => {
    const solo = t >= T.m && t < T.o ? focus[t < T.m2 ? 0 : 1].i : -1;
    state.solo = solo;
    const s = shut(t);
    parts.forEach((p, i) => {
      const k = mix(openAt(t, i), HUD, closeAt(t, i)) * (1 - s);
      const isLid = p === lid;
      let up = target[i] * k;
      if (isLid) up += lift * (1 - ease(t, T.x - 0.3, T.x + 0.4)) + 520 * ease(t, T.u - 0.3, T.u + 0.5) * (1 - s) + (Math.sin(t * 1.3) * 0.8 + 0.8) * (1 - s);
      p.g.position.y = p === tray ? 0 : y0[i] + up;
      if (mid[i]) p.g.scale.y = solo === i ? 1 : mix(slim, 1, Math.min(1, k * 3));
      p.g.visible = solo < 0 ? !(isLid && t > T.u + 0.5 && t < T.o) : solo === i;
      if (solo === i) p.g.position.y = 5; // nhấc khỏi sàn cho bóng mềm, không răng cưa mép
      p.tick?.(t);
      if (arrows[i]) {
        const a = solo === i ? 1 : 0;
        arrows[i].visible = a > 0;
        arrows[i].userData.mat.opacity = 0.95 * a;
      }
    });
    if (!topIsLid) { // nắp không có nhãn: bay hẳn lên rồi quay lại lúc đóng máy
      const g = ease(t, T.x - 0.35, T.x + 0.75) * (1 - s);
      lid.g.position.y = lidY + lift * (1 - ease(t, T.o, T.o + 1)) + 620 * g;
      lid.g.visible = solo < 0 && (t < T.x + 0.8 || t >= T.o);
    }
    if (!lastIsTray) tray.g.visible = solo < 0 && (t < T.x + 0.35 || t >= T.u + 0.3);
  };

  const camera = (t) => {
    if (t >= T.m && t < T.o) {
      const c = t < T.m2 ? 0 : 1;
      const u = t - (c ? T.m2 : T.m);
      const f = focus[c].cam;
      return {...f, az: f.az + (c ? -1 : 1) * (0.3 - 0.3 * (1 - Math.exp(-u * 5))) + u * 0.09, d: f.d * (1 + 0.28 * Math.exp(-u * 7) - 0.03 * u)};
    }
    if (t >= T.o) {
      const u = t - T.o;
      return {...camEnd, az: camEnd.az - 0.16 + u * 0.06, d: camEnd.d * (1 + 0.1 * Math.exp(-u * 3))};
    }
    let c = blend(camHero, camOpen, ease(t, T.x - 0.45, T.x + 0.95));
    c = blend(c, camHud, ease(t, T.u - 0.15, T.u + 0.85));
    c.az += t * 1.6 * DEG - 4 * DEG + ease(t, T.u + 0.3, T.m + 0.6) * 24 * DEG;
    return c;
  };
  const anchors = () => layers.map((L, i) => {
    const p = parts[i];
    const x = Math.min(R, hx) * (body.round ? 0.8 : 0.96) * (mid[i] ? 0.78 : 1);
    return [x, p.g.position.y + Math.min(p.h * 0.6, p === tray ? wall * 0.6 : 99), hz * 0.3];
  });
  pose(0);
  return {root, pose, camera, anchors, noAO: arrows.filter(Boolean), illustrative: true, kinds};
}
