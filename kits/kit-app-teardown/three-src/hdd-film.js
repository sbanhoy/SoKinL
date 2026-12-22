// Ổ cứng 3,5 inch: mô hình và nhịp anh Long duyệt 22/12/2026 (hero v2), trải trên 5 cảnh của kit.
import {ARM_OUT, armFor, armY, discAngle, discY, headXZ, SPIN} from './kin.js';
import {blend, cl, DEG, ease, fit, mix, REGION} from './film.js';
import {buildHdd} from './hdd.js';
import {hddSlot, kindOf} from './kinds.js';

export function buildHddFilm({look, layers, cuts, T, label}) {
  const hdd = buildHdd(look, label);
  const G = hdd.G;
  const slots = layers.map((L) => hddSlot(kindOf(L)));
  const want = [0, 1].map((i) => hddSlot(kindOf({short: cuts[i]?.title, label: cuts[i]?.desc})) || ['disc', 'arm'][i]);
  const cutAt = [T.m, T.m2];
  const armCut = want.indexOf('arm');
  const seek = armCut < 0 ? [1e6, 1e6] : [cutAt[armCut] + 0.3, cutAt[armCut] + 0.78];
  const radius = (t) => {
    let r = mix(27, 38, ease(t, 0, 0.35));
    r = mix(r, 36, ease(t, T.u + 0.7, T.u + 1.2));
    r = mix(r, 26, ease(t, T.u + 1.6, T.u + 1.84));
    r = mix(r, 38, ease(t, T.u + 2.3, T.u + 2.54));
    r = mix(r, 24, ease(t, seek[0], seek[0] + 0.24));
    return mix(r, 33, ease(t, seek[1], seek[1] + 0.22));
  };
  const c = T.u - 0.25;
  const state = (t) => {
    const span = (a, da, b, db) => ease(t, a, a + da) * (1 - ease(t, b, b + db));
    const o = T.x - 0.3;
    const lidUp = ease(t, o - 0.2, o + 1.5);
    const kBase = span(o, 1.0, c + 0.35, 0.95);
    const kAct = span(o + 0.1, 1.05, c + 0.2, 0.95);
    const kFan = span(o + 0.75, 0.9, c, 0.8);
    const swing = span(o + 0.55, 0.55, c + 0.62, 0.45);
    const kPcb = span(o, 1.05, c + 0.3, 0.95);
    const turn = span(o + 0.3, 0.9, c + 0.05, 0.8);
    const gone = ease(t, c, c + 0.75);
    const base = 104 * kBase;
    const act = base + 58 * kAct;
    const disc0 = act + 38 * kFan;
    const discs = [0, 1, 2, 3].map((i) => disc0 + i * 11 * kFan);
    const lid = mix(46, 300, lidUp) + 420 * gone;
    const r = radius(t);
    const run = ease(t, T.u + 0.75, T.u + 1.15);
    const moving = seek.reduce((m, s) => Math.max(m, ease(t, s - 0.06, s + 0.02) * (1 - ease(t, s + 0.22, s + 0.36))), 0);
    return {
      th: discAngle(t), r, arm: mix(armFor(r), ARM_OUT, swing), pcbTurn: turn, lidOn: t < c + 0.8 ? 1 : 0,
      read: run * (1 - moving * 0.85), arrows: run,
      off: {lid, screws: [0, 1, 2, 3, 4, 5].map((i) => lid + 11 + 4 * Math.sin(t * 1.3 + i)), clamp: discs[3] + 10 * kFan, hub: disc0 - 14 * kFan, discs, act, vcm: act + 15 * kAct, base, pcb: 44 * kPcb + 12 * Math.sin(Math.PI * cl(turn)) * kPcb},
    };
  };

  const [bx, bz] = [50.8, 73.5];
  const box = (a, b) => [-bx, bx, a, b, -bz, bz];
  const camHero = fit(box(0, 76), 33 * DEG, 33 * DEG, REGION.hero);
  const camOpen = fit(box(40, 336), 27 * DEG, 24 * DEG, REGION.open);
  const camHud = fit(box(0, 24), 30 * DEG, 42 * DEG, REGION.hud);
  const camEnd = fit(box(0, 24), 30 * DEG, 40 * DEG, REGION.outro);
  const [hx, hz] = headXZ(armFor(33));
  const macro = {
    arm: {x: hx - 8, y: discY(3), z: hz + 2, az: 31 * DEG, el: 40 * DEG, d: 350, sx: 0, sy: 375},
    disc: {x: SPIN.x + 6, y: discY(3), z: SPIN.z, az: 20 * DEG, el: 34 * DEG, d: 345, sx: 0, sy: 270},
    pcb: fit([-47, 47, -2, 4, 6, 67], 28 * DEG, 42 * DEG, REGION.macro),
    base: {x: SPIN.x, y: 9, z: SPIN.z + 6, az: 32 * DEG, el: 44 * DEG, d: 330, sx: 0, sy: 270},
    lid: fit([-bx, bx, 22, 34, -bz, bz], 30 * DEG, 44 * DEG, REGION.macro),
  };
  const all = Object.entries({lid: G.lid, clamp: G.clamp, hub: G.hub, act: G.act, vcm: G.vcm, base: G.base, pcb: G.pcb});
  const SHOW = {pcb: ['pcb'], base: ['base'], lid: ['lid']};
  let last;
  const pose = (t) => {
    last = state(t);
    const cut = t >= T.m && t < T.o ? want[t < T.m2 ? 0 : 1] : null;
    const only = cut && SHOW[cut];
    if (cut === 'pcb') Object.assign(last, {pcbTurn: 1});
    if (cut === 'lid') Object.assign(last, {lidOn: 1, off: {...last.off, lid: 0, screws: last.off.screws.map((_, i) => 5 + Math.sin(t * 1.3 + i))}});
    hdd.pose(last);
    for (const [k, g] of all) if (k !== 'lid' || only) g.visible = !only || only.includes(k);
    G.discs.forEach((g) => (g.visible = !only));
    if (only) G.red.visible = G.spin.visible = false;
    else G.red.visible = true;
    if (only && cut !== 'lid') G.screws.forEach((g) => (g.visible = false));
  };
  const camera = (t) => {
    const drift = (t - 4) * 1.5 * DEG;
    if (t >= T.m - 0.3 && t < T.o + 0.9) {
      // lao từ toàn cảnh vào cận cảnh, chuyển sang bộ phận thứ hai, rồi lùi ra
      const solo = want.some((w) => SHOW[w]);
      const a = macro[want[0]];
      const b = macro[want[1]];
      let k;
      if (solo) k = t < T.m ? {...camHud, az: camHud.az + 20 * DEG} : t < T.m2 ? {...a, d: a.d * (1 + 0.25 * Math.exp(-(t - T.m) * 7))} : t < T.o ? {...b, d: b.d * (1 + 0.25 * Math.exp(-(t - T.m2) * 7))} : camEnd;
      else {
        k = blend({...camHud, az: camHud.az + 20 * DEG}, a, ease(t, T.m - 0.3, T.m + 0.4));
        k = blend(k, b, ease(t, T.m2 - 0.25, T.m2 + 0.4));
        k = blend(k, camEnd, ease(t, T.o - 0.25, T.o + 0.7));
      }
      return {...k, az: k.az + drift};
    }
    if (t >= T.o) return {...camEnd, az: camEnd.az + drift};
    let k = blend(camHero, camOpen, ease(t, T.x - 0.5, T.x + 0.95));
    k = blend(k, camHud, ease(t, c + 0.1, T.u + 1.0));
    return {...k, az: k.az + drift + ease(t, T.u + 0.4, T.m) * 20 * DEG};
  };
  const anchors = () => {
    const o = last.off;
    const at = {
      lid: [44, 24.5 + o.lid, 34],
      disc: [SPIN.x + 43, discY(2) + o.discs[2], SPIN.z + 14],
      arm: [headXZ(last.arm)[0] - 14, armY(4) + o.act, headXZ(last.arm)[1] + 11],
      base: [50.8, 14 + o.base, 30],
      pcb: [45, 2 + o.pcb, 44],
    };
    return slots.map((s) => at[s]);
  };
  pose(0);
  return {root: hdd.root, pose, camera, anchors, noAO: [G.red, G.spin, G.spin2], illustrative: false, kinds: slots};
}
