// Ổ cứng 3,5 inch dựng bằng mã, đơn vị mm, theo ảnh vật thật trong ref/. pose(state) đặt mọi bộ phận.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {arcArrow, flat, hole, materials, pcbTexture, ring, rr, sector} from './geo.js';
import {armY, DIM, discY, LA, PIV, RD, RH, SPIN} from './kin.js';

const {L, W} = DIM;
const PI = Math.PI;

const SCREWS = [[-46, -68.5], [46, -68.5], [-46.4, 8], [46.4, 8], [-46, 68.5], [46, 68.5]];

export function buildHdd(look, plate0) {
  const M = materials(look);
  const root = new THREE.Group();
  const add = (g, geo, mat, x = 0, y = 0, z = 0, sh = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = sh;
    g.add(m);
    return m;
  };
  const G = {};
  for (const k of ['lid', 'clamp', 'hub', 'act', 'vcm', 'base', 'pcb']) root.add((G[k] = new THREE.Group()));
  G.screws = SCREWS.map(() => new THREE.Group());
  G.screws.forEach((s) => root.add(s));

  // ---- khung đế: vành có khoang, đáy, mô-tơ, nam châm dưới
  {
    const g = G.base;
    const sh = rr(THREE.Shape, -W / 2, -L / 2, W / 2, L / 2, 3.2);
    const cav = new THREE.Path();
    const R = RD + 1.15;
    const zc = -SPIN.z;
    const ang = Math.asin((-10 - zc) / R); // giao với đường z = 10
    cav.absarc(0, zc, R, ang, PI - ang, false);
    cav.lineTo(-45.6, -15);
    cav.lineTo(-45.6, -60);
    cav.lineTo(-39, -69.6);
    cav.lineTo(39, -69.6);
    cav.lineTo(45.6, -60);
    cav.lineTo(45.6, -15);
    cav.closePath();
    sh.holes.push(cav);
    add(g, flat(sh, 17.6, 0.5, 96), M.black, 0, 5.4, 0);
    add(g, flat(rr(THREE.Shape, -W / 2, -L / 2, W / 2, L / 2, 3.2), 2.6, 0.4), M.black, 0, 3, 0);
    // bệ tròn dưới đĩa
    add(g, flat(ring(19, 0), 0.7, 0.2), M.steel, SPIN.x, 5.5, SPIN.z);
    // stato: 9 cuộn đồng quanh trục
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * PI * 2;
      const c = add(g, new RoundedBoxGeometry(4.6, 5, 3, 3, 1.1), M.copper, SPIN.x + Math.cos(a) * 7.7, 9, SPIN.z + Math.sin(a) * 7.7);
      c.rotation.y = -a;
    }
    add(g, new THREE.CylinderGeometry(4.2, 4.2, 5.4, 40), M.gold, SPIN.x, 8.8, SPIN.z);
    add(g, new THREE.CylinderGeometry(2.1, 2.1, 12, 32), M.steel, SPIN.x, 11.6, SPIN.z);
    // trụ cần đọc
    add(g, new THREE.CylinderGeometry(3.1, 3.1, 15, 32), M.steel, PIV.x, 13, PIV.z);
    // lỗ ren trên vành + lỗ bắt vít hông
    SCREWS.forEach(([x, z]) => {
      add(g, flat(ring(2.7, 1.3), 0.35, 0.1, 24), M.alu, x, 22.9, z);
      add(g, new THREE.CircleGeometry(1.3, 24).rotateX(-PI / 2), M.matte, x, 23.05, z, false);
    });
    for (const sx of [-1, 1]) for (const z of [L / 2 - DIM.SIDE1, L / 2 - DIM.SIDE1 - DIM.SIDEGAP]) {
      const b = add(g, new THREE.TorusGeometry(2, 0.55, 12, 32), M.alu, sx * (W / 2 + 0.02), 9.35, z);
      b.rotation.y = PI / 2;
      const d = add(g, new THREE.CircleGeometry(1.7, 24), M.matte, sx * (W / 2 + 0.05), 9.35, z, false);
      d.rotation.y = (sx * PI) / 2;
    }
    // khối giắc mềm ở góc khoang
    add(g, new RoundedBoxGeometry(22, 8, 13, 3, 1), M.matte, -29, 9.4, 56);
    for (let i = 0; i < 9; i++) add(g, new THREE.BoxGeometry(1.1, 0.5, 7), M.gold, -37 + i * 2, 13.5, 56);
    // túi hút ẩm trắng như ảnh
    add(g, new RoundedBoxGeometry(5, 7, 15, 3, 1), new THREE.MeshStandardMaterial({color: '#efeee9', roughness: 0.8}), -41.4, 9.2, 32);
  }
  // nam châm quanh cuộn dây cần: hai bản hình quạt, tâm là trục cần
  const V0 = -PI / 2 - 1.1;
  const V1 = -PI / 2 + 0.36;
  const plate = () => {
    const s = sector(13.5, 34, V0, V1);
    for (const a of [V0 + 0.16, V1 - 0.16]) s.holes.push(hole(Math.cos(a) * 30.5, Math.sin(a) * 30.5, 1.5));
    return flat(s, 2.4, 0.35, 64);
  };
  add(G.base, plate(), M.nickel, PIV.x, 5.9, PIV.z);
  {
    add(G.vcm, plate(), M.nickel, PIV.x, 19.4, PIV.z);
    for (const a of [V0 + 0.16, V1 - 0.16]) {
      const x = PIV.x + Math.cos(a) * 30.5;
      const z = PIV.z - Math.sin(a) * 30.5;
      add(G.vcm, new THREE.CylinderGeometry(2.4, 2.6, 1.1, 32), M.steel, x, 22.2, z);
      add(G.vcm, new THREE.CylinderGeometry(1.4, 1.4, 11.4, 24), M.steel, x, 13.9, z);
    }
  }

  // ---- đĩa: 4 tấm gương + trục + vòng kẹp
  G.discs = [];
  for (let i = 0; i < DIM.DISCS; i++) {
    const g = new THREE.Group();
    root.add(g);
    add(g, flat(ring(RD, RH), 1.27, 0.18, 160), M.mirror, 0, discY(i) - 0.63, 0);
    G.discs.push(g);
  }
  {
    const g = G.hub;
    const pts = [[4.6, 6.6], [15.6, 6.6], [15.6, 7.3], [12.3, 7.3], [12.3, 20.4], [3, 20.4], [3, 18.6], [10.8, 18.6], [10.8, 7.2], [4.6, 7.2]].map(([a, b]) => new THREE.Vector2(a, b));
    const m = add(g, new THREE.LatheGeometry(pts, 96), M.alu);
    m.material = M.alu.clone();
    m.material.side = THREE.DoubleSide;
    const s = ring(16.4, 2.3);
    for (let i = 0; i < 6; i++) s.holes.push(hole(Math.cos((i / 6) * PI * 2) * 9.2, Math.sin((i / 6) * PI * 2) * 9.2, 1.7));
    for (let i = 0; i < 6; i++) s.holes.push(hole(Math.cos(((i + 0.5) / 6) * PI * 2) * 9.2, Math.sin(((i + 0.5) / 6) * PI * 2) * 9.2, 1.1));
    add(G.clamp, flat(s, 1.3, 0.3, 96), M.alu, 0, 20.45, 0);
    add(G.clamp, flat(ring(16.4, 13.6), 0.5, 0.2, 96), M.steel, 0, 21.6, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      add(G.clamp, new THREE.CylinderGeometry(1.75, 1.75, 0.9, 6), M.steel, Math.cos(a) * 9.2, 21.8, Math.sin(a) * 9.2);
    }
  }

  // ---- cụm cần đọc: 5 tay đòn, 8 đầu đọc, cuộn dây; gốc toạ độ tại trục, -z là hướng đầu đọc
  {
    const g = G.act;
    const arm = () => {
      const o = new THREE.Shape();
      o.moveTo(-8.2, 0);
      o.lineTo(-2.7, 33);
      o.lineTo(2.7, 33);
      o.lineTo(8.2, 0);
      o.absarc(0, 0, 8.2, 0, -PI, true);
      o.holes.push(hole(0, 14, 2.9), hole(0, 21.4, 2.1), hole(0, 27.4, 1.5));
      return o;
    };
    const aGeo = flat(arm(), 1.0, 0.18, 40);
    const susp = new THREE.Shape();
    susp.moveTo(-2.5, 28);
    susp.lineTo(-0.9, LA + 0.4);
    susp.lineTo(0.9, LA + 0.4);
    susp.lineTo(2.5, 28);
    susp.closePath();
    susp.holes.push(hole(0, 34.5, 0.9), hole(0, 39.4, 0.6));
    const sGeo = flat(susp, 0.22, 0.05, 16);
    const slider = new RoundedBoxGeometry(1.5, 0.5, 1.8, 2, 0.12);
    G.heads = [];
    for (let i = 0; i <= DIM.DISCS; i++) {
      add(g, aGeo, M.alu, 0, armY(i) - 0.5, 0);
      const up = i < DIM.DISCS; // có đĩa phía trên
      const dn = i > 0; // có đĩa phía dưới
      for (const s of [up && 1, dn && -1].filter(Boolean)) {
        const m = add(g, sGeo, M.spring, 0, armY(i) + s * 0.55 - 0.11, 0);
        m.rotation.x = 0.0125 * s; // hơi chúi về mặt đĩa
        const h = add(g, slider, M.matte, 0, armY(i) + s * 1.0, -LA);
        G.heads.push(h);
      }
    }
    // thân trục và vòng bi
    add(g, flat(ring(8.2, 4.7), 16.6, 0.4, 64), M.alu, 0, 5.55, 0);
    add(g, flat(ring(4.7, 3.2), 16.9, 0.25, 48), M.steel, 0, 5.6, 0);
    add(g, flat(ring(6.4, 5.5), 0.25, 0.08, 48), M.steel, 0, 22.1, 0);
    // càng giữ cuộn dây phía sau + cuộn đồng hình quạt
    const yoke = new THREE.Shape();
    yoke.moveTo(-7.4, -3);
    yoke.lineTo(-13.4, -27.5);
    yoke.absarc(0, 0, 30.6, -PI / 2 - 0.453, -PI / 2 + 0.453, false);
    yoke.lineTo(7.4, -3);
    yoke.closePath();
    const inner = new THREE.Path();
    inner.moveTo(-7.4, -10.6);
    inner.lineTo(7.4, -10.6);
    inner.lineTo(11.4, -25.8);
    inner.absarc(0, 0, 28.2, -PI / 2 + 0.415, -PI / 2 - 0.415, true);
    inner.closePath();
    yoke.holes.push(inner);
    add(g, flat(yoke, 3.4, 0.3, 40), M.matte, 0, 12.2, 0);
    for (let k = 0; k < 7; k++) {
      const q = k * 0.62;
      const pts = [];
      const aa = 0.4 - q * 0.02;
      const ro = 27.6 - q;
      const ri = 11.4 + q;
      for (let i = 0; i <= 12; i++) {
        const a = -PI / 2 - aa + (2 * aa * i) / 12;
        pts.push(new THREE.Vector3(Math.cos(a) * ro, 0, -Math.sin(a) * ro));
      }
      for (let i = 0; i <= 5; i++) {
        const a = -PI / 2 + aa * 1.2 - (2.4 * aa * i) / 5;
        pts.push(new THREE.Vector3(Math.cos(a) * ri, 0, -Math.sin(a) * ri));
      }
      const crv = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.2);
      for (const y of [12.7, 13.5, 14.3, 15.1]) add(g, new THREE.TubeGeometry(crv, 120, 0.36, 8, true), M.copper, 0, y, 0);
    }
    // cáp mềm màu hổ phách bên hông cần
    const crv = new THREE.CatmullRomCurve3([[-7.2, 0, -8], [-9.6, 0, -1], [-13.5, 0, 5], [-20, 0, 7.5], [-26, 0, 12]].map((p) => new THREE.Vector3(...p)));
    const n = 48;
    const v = [];
    const ix = [];
    for (let i = 0; i <= n; i++) {
      const p = crv.getPoint(i / n);
      v.push(p.x, 9.6, p.z, p.x, 17.4, p.z);
      if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    fg.setIndex(ix);
    fg.computeVertexNormals();
    add(g, fg, M.flex);
  }

  // ---- nắp: tấm nhôm dập, gờ nổi theo viền như ảnh, nhãn trắng
  {
    const g = G.lid;
    const s = rr(THREE.Shape, -W / 2 + 0.3, -L / 2 + 0.3, W / 2 - 0.3, L / 2 - 0.3, 3);
    SCREWS.forEach(([x, z]) => s.holes.push(hole(x, -z, 1.5)));
    add(g, flat(s, 1.1, 0.25, 48), M.lid, 0, 23.25, 0);
    const e = new THREE.Shape();
    const P = [[-36, -69], [36, -69], [47, -58], [47, -4], [41, 2], [41, 14], [47, 20], [47, 58], [36, 69], [-36, 69], [-47, 58], [-47, 20], [-41, 14], [-41, 2], [-47, -4], [-47, -58]];
    P.forEach(([x, z], i) => (i ? e.lineTo(x, -z) : e.moveTo(x, -z)));
    e.closePath();
    add(g, flat(e, 1.5, 0.7, 12), M.lid, 0, 24.2, 0);
    const lb = add(g, new THREE.PlaneGeometry(62, 90).rotateX(-PI / 2), new THREE.MeshStandardMaterial({map: plate0.texture, roughness: 0.55, metalness: 0}), 0, 25.76, 0, false);
    lb.receiveShadow = true;
    // mặt dưới nắp: gioăng đen
    const gk = rr(THREE.Shape, -47.6, -70, 47.6, 70, 6);
    gk.holes.push(rr(THREE.Path, -45.4, -67.8, 45.4, 67.8, 5));
    add(g, flat(gk, 0.6, 0.1, 24), M.matte, 0, 22.75, 0);
  }
  // vít nắp
  G.screws.forEach((s) => {
    add(s, new THREE.CylinderGeometry(2.3, 2.5, 1.1, 32), M.steel, 0, 24.9, 0);
    add(s, new THREE.CylinderGeometry(0.95, 0.95, 0.3, 6), M.matte, 0, 25.4, 0, false);
    add(s, new THREE.CylinderGeometry(1.1, 1.0, 7, 16), M.steel, 0, 21, 0);
  });

  // ---- bo mạch: mặt linh kiện quay xuống khi lắp (như ảnh), lật lên khi bung. Gốc xoay ở giữa tấm.
  {
    const g = G.pcb;
    const z0 = 6;
    const z1 = L / 2 - 6;
    const c = (z0 + z1) / 2;
    const h = (z1 - z0) / 2;
    G.pcbC = new THREE.Vector3(0, 1.9, c);
    const s = rr(THREE.Shape, -47, -h, 47, h, 2.5);
    for (const [x, y] of [[-43, -h + 4], [43, -h + 4], [-43, h - 4], [43, h - 4]]) s.holes.push(hole(x, y, 1.6));
    const tex = pcbTexture();
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1 / 96, 1 / 96);
    add(g, flat(s, 1.4, 0.12, 24), new THREE.MeshPhysicalMaterial({map: tex, roughness: 0.45, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.3}), 0, -0.7, 0);
    // linh kiện nằm phía -y
    const chip = (x, z, w, d, rot = 0, t = 1.1) => {
      const m = add(g, new RoundedBoxGeometry(w, t, d, 2, 0.18), M.matte, x, -0.7 - t / 2, z);
      m.rotation.y = rot;
      const n = Math.floor(w / 1.3);
      for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
        const a = -w / 2 + 0.9 + (i * (w - 1.8)) / Math.max(1, n - 1);
        for (const [px, pz, bw, bd] of [[a, q * (d / 2 + 0.55), 0.45, 1.1], ...(w === d ? [[q * (w / 2 + 0.55), a, 1.1, 0.45]] : [])]) {
          const k = add(m, new THREE.BoxGeometry(bw, 0.2, bd), M.alu, px, t / 2 - 0.15, pz, false);
          k.receiveShadow = true;
        }
      }
    };
    chip(2, 2, 20, 20, PI / 4, 1.3);
    chip(-24, -13, 11, 11);
    chip(28, -12, 13, 8);
    chip(-30, 12, 8, 6);
    chip(31, 14, 7, 5);
    let sd = 11;
    const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) {
      const x = -43 + rnd() * 86;
      const z = -h + 5 + rnd() * (2 * h - 14);
      if (Math.hypot(x - 2, z - 2) < 17 || (Math.abs(x + 24) < 8 && Math.abs(z + 13) < 8) || (Math.abs(x - 28) < 9 && Math.abs(z + 12) < 7) || (Math.abs(x + 30) < 7 && Math.abs(z - 12) < 6) || (Math.abs(x - 31) < 6 && Math.abs(z - 14) < 5)) continue;
      const r = rnd() > 0.5;
      const m = add(g, new THREE.BoxGeometry(1.7, 0.7, 0.9), rnd() > 0.45 ? M.copper : M.matte, x, -1.05, z);
      if (r) m.rotation.y = PI / 2;
      for (const q of [-1, 1]) add(m, new THREE.BoxGeometry(0.4, 0.74, 0.94), M.alu, q * 0.8, 0, 0, false);
    }
    // cổng cắm ở mép ngoài
    add(g, new RoundedBoxGeometry(46, 4.6, 9, 3, 0.6), M.matte, -14, -0.9, h - 0.5);
    for (let i = 0; i < 22; i++) add(g, new THREE.BoxGeometry(0.9, 0.35, 5), M.gold, -34.5 + i * 1.95, -3.3, h + 0.4);
  }

  // ---- lớp nhấn đỏ: vạch dữ liệu đang đọc, mũi tên quay, mũi tên cần quét
  const NB = 96;
  const bits = [];
  G.red = new THREE.Group();
  root.add(G.red);
  for (let i = 0; i < NB; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({color: look.accent, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4}));
    G.red.add(m);
    bits.push(m);
  }
  G.spin = arcArrow(M, 43, 0.95, 2.1, 1.5);
  G.spin2 = arcArrow(M, 43, 0.95 + PI * 0.85, 2.1 + PI * 0.85, 1.5);
  G.spin.position.set(SPIN.x, discY(3) + 0.9, SPIN.z);
  G.spin2.position.copy(G.spin.position);
  root.add(G.spin);

  /** s: off{lid,clamp,hub,discs[4],act,vcm,base,pcb,screws[6]} (mm), pcbTurn 0..1, arm (rad), th (rad), r (mm),
   *  read 0..1 (vạch dữ liệu), arrows 0..1, lid (0..1 hiện) */
  const pose = (s) => {
    const o = s.off;
    G.lid.position.y = o.lid;
    G.lid.visible = s.lidOn > 0;
    G.screws.forEach((g, i) => {
      g.position.set(SCREWS[i][0], o.screws[i], SCREWS[i][1]);
      g.rotation.y = -o.screws[i] * 0.25;
      g.visible = s.lidOn > 0;
    });
    for (const [k, y] of [['clamp', o.clamp], ['hub', o.hub]]) {
      G[k].position.set(SPIN.x, y, SPIN.z);
      G[k].rotation.y = s.th;
    }
    G.discs.forEach((g, i) => {
      g.position.set(SPIN.x, o.discs[i], SPIN.z); // gương tròn xoay, dải sáng đứng yên theo đèn
    });
    G.act.position.set(PIV.x, o.act, PIV.z);
    G.act.rotation.y = -s.arm;
    G.vcm.position.y = o.vcm;
    G.base.position.y = o.base;
    G.pcb.position.set(G.pcbC.x, G.pcbC.y + o.pcb, G.pcbC.z);
    G.pcb.rotation.z = PI * s.pcbTurn;
    // vạch dữ liệu gắn vào đĩa trên cùng; vạch vừa qua đầu đọc đỏ đậm rồi nhạt dần theo chiều quay
    const [hx, hz] = [PIV.x + LA * Math.sin(s.arm) - SPIN.x, PIV.z - LA * Math.cos(s.arm) - SPIN.z];
    const ha = Math.atan2(-hz, hx);
    const y = discY(3) + 0.68 + o.discs[3];
    bits.forEach((m, i) => {
      const a = (i / NB) * PI * 2 + s.th;
      let d = (a - ha) % (PI * 2);
      if (d < 0) d += PI * 2; // góc đã đi qua đầu đọc (đĩa quay theo chiều a tăng)
      const len = ((i * 7919) % 3) / 3; // vạch dài ngắn như bit 0/1
      m.position.set(SPIN.x + Math.cos(a) * s.r, y, SPIN.z - Math.sin(a) * s.r);
      m.rotation.y = a;
      m.scale.set(1.7, 1, ((PI * 2 * s.r) / NB) * (0.35 + 0.45 * len));
      m.material.opacity = s.read * Math.max(0, 1 - d / 4.2);
      m.visible = m.material.opacity > 0.01;
    });
    for (const g of [G.spin, G.spin2]) {
      g.visible = s.arrows > 0.01;
      g.userData.mat.opacity = 0.95 * s.arrows;
      g.position.y = discY(3) + 0.9 + o.discs[3];
    }
  };
  return {root, G, M, pose};
}
