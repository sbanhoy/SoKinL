// Thư viện bộ phận 3D cho thiết bị bất kỳ. Mỗi hàm nhận khung F {w,d,r,round} (mm, lòng máy) và T (độ dày),
// trả {g, h, tick?(t), spin?} với đáy ở y = 0, tâm ở gốc. Hình chuẩn của loại linh kiện, không phải của hãng nào.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {flat, hole, pcbTexture, ring, rr, sector} from './geo.js';

const PI = Math.PI;
const TAU = PI * 2;

export function createParts(look, M) {
  const mesh = (g, geo, mat, x = 0, y = 0, z = 0, sh = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = sh;
    g.add(m);
    return m;
  };
  const rbox = (w, h, d, r = 0.8) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const cyl = (r, h, n = 48, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
  const outline = (P, F, i = 0) => {
    if (!F.round) return rr(P, -F.w / 2 + i, -F.d / 2 + i, F.w / 2 - i, F.d / 2 - i, Math.max(0.8, F.r - i));
    const p = new P();
    p.absarc(0, 0, F.w / 2 - i, 0, TAU, false);
    return p;
  };
  const tube = (pts, r, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.25), 160, r, 14, closed);
  const bolts = (F, i) => {
    const x = F.round ? (F.w / 2 - i) * Math.SQRT1_2 : F.w / 2 - i;
    const z = F.round ? x : F.d / 2 - i;
    return [[-x, -z], [x, -z], [-x, z], [x, z]];
  };
  const screw = (g, x, y, z, r = 1.9) => {
    mesh(g, cyl(r, 0.9, 28), M.steel, x, y + 0.45, z);
    mesh(g, cyl(r * 0.45, 0.2, 6), M.matte, x, y + 0.92, z, false);
  };
  const lathe = (pts, mat, n = 96) => {
    const m = mat.clone();
    m.side = THREE.DoubleSide;
    return [new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n), m];
  };
  const minOf = (F) => Math.min(F.w, F.d);
  const tex = pcbTexture();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1 / 96, 1 / 96);
  const board = new THREE.MeshPhysicalMaterial({map: tex, roughness: 0.45, metalness: 0.05, clearcoat: 0.5, clearcoatRoughness: 0.3});
  const white = new THREE.MeshStandardMaterial({color: '#efeee9', roughness: 0.75});
  const rubber = new THREE.MeshStandardMaterial({color: '#26282c', roughness: 0.85});
  const glass = new THREE.MeshPhysicalMaterial({color: '#0b0d11', roughness: 0.08, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04});
  const clear = new THREE.MeshPhysicalMaterial({color: '#dfe9ef', roughness: 0.08, transparent: true, opacity: 0.32, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false});
  const water = new THREE.MeshPhysicalMaterial({color: '#7fb4d6', roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1, depthWrite: false});
  const accent = new THREE.MeshBasicMaterial({color: look.accent});

  // ---- hạt dùng lại
  const plate = (g, F, y, h, mat, i = 0) => mesh(g, flat(outline(THREE.Shape, F, i), h, Math.min(0.35, h / 3), 64), mat, 0, y, 0);
  const ic = (g, x, y, z, w, d, h = 1.3, mat = M.matte) => {
    mesh(g, rbox(w, h, d, 0.2), mat, x, y + h / 2, z);
    const n = Math.max(2, Math.floor(w / 1.5));
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.5, 0.22, 1.2), M.alu, x - w / 2 + 0.9 + (i * (w - 1.8)) / (n - 1), y + 0.12, z + q * (d / 2 + 0.5), false);
  };
  const smd = (g, F, y, count, seed, avoid) => {
    let s = seed;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      const x = (rnd() - 0.5) * (F.w - 12);
      const z = (rnd() - 0.5) * (F.d - 12);
      const turn = rnd() > 0.5;
      const mat = rnd() > 0.45 ? M.copper : M.matte;
      if (F.round && Math.hypot(x, z) > F.w / 2 - 6) continue;
      if (avoid.some(([ax, az, aw, ad]) => Math.abs(x - ax) < aw / 2 + 2.6 && Math.abs(z - az) < ad / 2 + 2.6)) continue;
      const m = mesh(g, new THREE.BoxGeometry(1.8, 0.8, 1), mat, x, y + 0.4, z);
      if (turn) m.rotation.y = PI / 2;
    }
  };
  const blades = (g, n, r0, r1, y, tall, mat, lean = 0.55) => {
    for (let i = 0; i < n; i++) {
      const s = new THREE.Shape();
      const a = 0.62 * (TAU / n) * 1.25;
      s.moveTo(r0, 0);
      s.absarc(0, 0, r1, 0.25, 0.25 + a, false);
      s.lineTo(r0 * Math.cos(a * 0.8), r0 * Math.sin(a * 0.8));
      s.closePath();
      const m = mesh(g, flat(s, 0.9, 0.2, 24), mat, 0, y, 0);
      const p = new THREE.Group();
      p.rotation.y = (i / n) * TAU;
      p.position.y = y + tall / 2;
      m.position.set(0, 0, 0);
      // nghiêng cánh quanh đường tâm của nó
      const mid = 0.25 + a / 2;
      const ax = new THREE.Vector3(Math.cos(mid), 0, -Math.sin(mid));
      m.quaternion.setFromAxisAngle(ax, lean);
      g.remove(m);
      p.add(m);
      g.add(p);
    }
  };
  const toothed = (R, n, h) => {
    const s = new THREE.Shape();
    const t = TAU / n;
    for (let i = 0; i < n; i++) for (const [f, r] of [[0, R - 1.6], [0.22, R - 1.6], [0.34, R + 1.4], [0.6, R + 1.4], [0.74, R - 1.6]]) {
      const a = (i + f) * t;
      s[i === 0 && f === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    s.holes.push(hole(0, 0, 2.4));
    if (R > 14) for (let i = 0; i < 5; i++) s.holes.push(hole(Math.cos((i / 5) * TAU) * R * 0.58, Math.sin((i / 5) * TAU) * R * 0.58, R * 0.17));
    return flat(s, h, 0.3, 24);
  };
  // giá đỡ mỏng cho bộ phận nhỏ hơn lòng máy: khung chữ nhật rỗng có tai bắt vít
  const carrier = (g, F, h = 1.6) => {
    const s = outline(THREE.Shape, F, 0);
    s.holes.push(outline(THREE.Path, F, 7));
    mesh(g, flat(s, h, 0.3, 64), M.alu);
    bolts(F, 3.6).forEach(([x, z]) => screw(g, x, h - 0.1, z, 1.7));
  };

  const B = {
    // ---- vỏ ngoài phía trên: tấm phẳng (máy mỏng) hoặc chụp hộp (máy cao)
    cover(F, T, o = {}) {
      const g = new THREE.Group();
      const skirt = o.skirt || 0;
      if (skirt) {
        const s = outline(THREE.Shape, F);
        s.holes.push(outline(THREE.Path, F, 2.4));
        mesh(g, flat(s, skirt, 0.3, 96), M.lid);
      }
      plate(g, F, skirt, 2.4, M.lid);
      plate(g, F, skirt + 2.2, 1, M.lid, 5);
      const y = skirt + 3.2;
      if (o.label) {
        const w = Math.min(F.w * 0.6, (F.d * 0.62) * 0.69);
        const m = mesh(g, new THREE.PlaneGeometry(w, w / 0.689).rotateX(-PI / 2), new THREE.MeshStandardMaterial({map: o.label, roughness: 0.55}), 0, y + 0.04, 0, false);
        m.receiveShadow = true;
      }
      if (!skirt) bolts(F, F.round ? 6 : 4.6).forEach(([x, z]) => screw(g, x, 2.3, z));
      if (o.front === 'panel') { // mặt trước: màn nhỏ, hai núm, khe thoáng
        const z = F.d / 2;
        const y0 = skirt * 0.68;
        mesh(g, rbox(F.w * 0.4, skirt * 0.24, 1.4, 1), glass, -F.w * 0.2, y0, z + 0.2);
        mesh(g, rbox(F.w * 0.16, 1.1, 0.4, 0.2), accent, -F.w * 0.27, y0, z + 1, false);
        for (const x of [0.14, 0.33]) {
          mesh(g, cyl(6.4, 5, 48).rotateX(PI / 2), M.steel, F.w * x, y0, z + 2.4);
          mesh(g, rbox(1, 4.6, 0.5, 0.2), M.matte, F.w * x, y0 + 2.4, z + 5, false);
        }
        for (let i = 0; i < 5; i++) mesh(g, rbox(F.w * 0.7, 1.6, 0.7, 0.3), M.matte, 0, skirt * 0.16 + i * 3.6, z + 0.05, false);
      }
      return {g, h: skirt + 3.3};
    },
    screen(F, T) {
      const g = new THREE.Group();
      plate(g, F, 0, 1.4, M.alu);
      plate(g, F, 1.3, 1.8, glass, 0.6);
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = Math.round((512 * F.d) / F.w);
      const q = c.getContext('2d');
      const gr = q.createLinearGradient(0, 0, 512, c.height);
      gr.addColorStop(0, look.accent);
      gr.addColorStop(1, '#0d1420');
      q.fillStyle = gr;
      q.fillRect(0, 0, 512, c.height);
      q.fillStyle = 'rgba(255,255,255,.88)';
      q.fillRect(48, c.height * 0.12, 210, 30);
      q.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 3; i++) q.fillRect(48, c.height * 0.12 + 62 + i * 38, 330 - i * 60, 16);
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      const s = outline(THREE.Shape, F, 4.5);
      const geo = new THREE.ShapeGeometry(s, 48);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / F.w + 0.5, uv.getY(i) / F.d + 0.5);
      mesh(g, geo.rotateX(-PI / 2), new THREE.MeshBasicMaterial({map}), 0, 3.13, 0, false);
      return {g, h: 3.2};
    },
    base(F, T, o = {}) {
      const g = new THREE.Group();
      const wall = o.wall || 7 * T;
      const s = outline(THREE.Shape, F);
      s.holes.push(outline(THREE.Path, F, 3.2));
      mesh(g, flat(s, wall, 0.5, 96), M.black, 0, 2, 0);
      plate(g, F, 0, 2.4, M.black);
      bolts(F, F.round ? 10 : 7.4).forEach(([x, z]) => {
        mesh(g, cyl(3, wall - 1.4, 32), M.black, x, 2 + (wall - 1.4) / 2, z);
        mesh(g, flat(ring(2.2, 1.1), 0.4, 0.1, 24), M.alu, x, 0.7 + wall, z);
      });
      if (!o.bare) { // gân tăng cứng và khoang lắp trong lòng đáy
        for (const k of [-0.22, 0.22]) mesh(g, rbox(F.w * 0.62, 1.6, 1.6, 0.3), M.black, 0, 2.9, F.d * k);
        for (const k of [-0.2, 0.2]) mesh(g, rbox(1.6, 1.6, F.d * 0.42, 0.3), M.black, F.w * k, 2.9, 0);
        mesh(g, flat(ring(minOf(F) * 0.15, minOf(F) * 0.11), 2.2, 0.3, 64), M.alu, 0, 2.3, 0);
      }
      return {g, h: wall + 2, inner: 2.4};
    },
    pcb(F, T) {
      const g = new THREE.Group();
      plate(g, F, 0, 1.6, board, 1);
      const a = minOf(F);
      const list = [[0, F.d * 0.06, a * 0.24, a * 0.24], [-F.w * 0.28, -F.d * 0.24, a * 0.15, a * 0.11], [F.w * 0.25, -F.d * 0.22, a * 0.17, a * 0.1], [-F.w * 0.3, F.d * 0.26, a * 0.12, a * 0.09]];
      list.forEach(([x, z, w, d]) => ic(g, x, 1.55, z, w, d));
      for (const [x, z] of [[F.w * 0.3, F.d * 0.12], [F.w * 0.3, F.d * 0.21]]) { // tụ hoá
        mesh(g, cyl(a * 0.036, 5 * T, 32), M.alu, x, 1.6 + 2.5 * T, z);
        mesh(g, cyl(a * 0.038, 0.8, 32), M.matte, x, 2, z);
      }
      const z = F.d / 2 - (F.round ? F.w * 0.16 : 5);
      mesh(g, rbox(F.w * 0.36, 3.4, 6, 0.5), M.matte, -F.w * 0.06, 3.2, z);
      for (let i = 0; i < 14; i++) mesh(g, new THREE.BoxGeometry(0.8, 0.4, 3), M.gold, -F.w * 0.06 - F.w * 0.15 + (i * F.w * 0.3) / 13, 5, z, false);
      smd(g, F, 1.6, 110, 11, [...list, [F.w * 0.3, F.d * 0.165, a * 0.1, F.d * 0.18], [-F.w * 0.06, z, F.w * 0.4, 9]]);
      return {g, h: 1.6 + 5 * T};
    },
    chip(F, T) {
      const g = new THREE.Group();
      const a = minOf(F);
      const Q = {w: a * 0.86, d: a * 0.86, r: 3};
      plate(g, Q, 0, 1.8, board);
      mesh(g, rbox(a * 0.62, 1.2, a * 0.62, 0.4), M.matte, 0, 2.3, 0);
      mesh(g, rbox(a * 0.46, 2.2, a * 0.46, 1.1), M.nickel, 0, 3.9, 0);
      mesh(g, rbox(a * 0.3, 0.3, a * 0.3, 0.1), M.steel, 0, 5.05, 0);
      for (let i = 0; i < 18; i++) for (const q of [-1, 1]) {
        const p = -a * 0.36 + (i * a * 0.72) / 17;
        mesh(g, new THREE.BoxGeometry(1.3, 0.35, 3.2), M.gold, p, 1.9, q * a * 0.385, false);
        mesh(g, new THREE.BoxGeometry(3.2, 0.35, 1.3), M.gold, q * a * 0.385, 1.9, p, false);
      }
      return {g, h: 5.3};
    },
    battery(F, T) {
      const g = new THREE.Group();
      if (T > 1.3 || F.round) { // máy cao: khối cell trụ
        const r = 8.4;
        const n = F.round ? 3 : 4;
        const len = minOf(F) * (F.round ? 0.62 : 0.74);
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * (r * 2 + 1.2);
          mesh(g, cyl(r, len, 48).rotateX(PI / 2), new THREE.MeshPhysicalMaterial({color: '#33383f', roughness: 0.4, clearcoat: 0.7}), x, r + 1.2, 0);
          mesh(g, cyl(r * 1.005, len * 0.16, 48).rotateX(PI / 2), accent, x, r + 1.2, len * 0.28, false);
          mesh(g, cyl(r * 0.42, 1.8, 32).rotateX(PI / 2), M.steel, x, r + 1.2, len / 2 + 0.6);
        }
        mesh(g, rbox(n * 18, 1.6, len * 0.9, 0.6), M.matte, 0, 0.8, 0);
        for (const q of [-1, 1]) mesh(g, rbox(n * 17.4, 1.4, 5, 0.5), M.nickel, 0, r * 2 + 1.6, q * len * 0.4);
        return {g, h: r * 2 + 2.6};
      }
      const h = 5.4;
      const foil = new THREE.MeshPhysicalMaterial({color: '#2b2f35', roughness: 0.42, metalness: 0.25, clearcoat: 0.5});
      for (const [x, w] of [[-F.w * 0.235, F.w * 0.43], [F.w * 0.235, F.w * 0.43]]) {
        mesh(g, rbox(w, h, F.d * 0.8, 2), foil, x, h / 2, 0);
        mesh(g, rbox(w * 0.7, 0.2, F.d * 0.34, 0.1), white, x, h + 0.02, -F.d * 0.1, false);
        mesh(g, rbox(w * 0.4, 0.24, 2, 0.1), accent, x - w * 0.1, h + 0.06, -F.d * 0.2, false);
        for (let i = 0; i < 3; i++) mesh(g, rbox(w * (0.5 - i * 0.09), 0.24, 1.1, 0.1), M.matte, x - w * (0.05 + i * 0.045), h + 0.06, -F.d * (0.13 - i * 0.045), false);
      }
      mesh(g, rbox(F.w * 0.5, 1.6, 7, 0.5), board, 0, 2, F.d * 0.43);
      mesh(g, rbox(12, 2.6, 5, 0.5), M.matte, 0, 3.4, F.d * 0.43);
      return {g, h};
    },
    cooling(F, T) {
      const g = new THREE.Group();
      const Q = {w: F.w * (F.round ? 0.68 : 0.9), d: F.d * (F.round ? 0.62 : 0.84), r: 3};
      plate(g, Q, 0, 2, M.copper);
      const n = 26;
      const hf = 7 * T;
      const fin = new THREE.BoxGeometry(0.7, hf, Q.d * 0.66);
      for (let i = 0; i < n; i++) mesh(g, fin, M.alu, -Q.w * 0.46 + (i * Q.w * 0.92) / (n - 1), 2 + hf / 2, -Q.d * 0.12);
      for (const k of [-0.2, 0, 0.2]) mesh(g, tube([[Q.w * k, 3.6, Q.d * 0.46], [Q.w * k, 3.6, Q.d * 0.26], [Q.w * k * 1.5, 2 + hf * 0.6, Q.d * 0.1], [Q.w * k * 1.7, 2 + hf * 0.6, -Q.d * 0.47]], 1.9), M.copper);
      mesh(g, rbox(Q.w * 0.62, 2, Q.d * 0.14, 0.6), M.nickel, 0, 5.2, Q.d * 0.38);
      return {g, h: 2 + hf};
    },
    fan(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.43;
      const h = 9 * T;
      const s = F.round ? ring(F.w / 2 - 1, R + 0.8) : rr(THREE.Shape, -R - 5, -R - 5, R + 5, R + 5, 5);
      if (!F.round) s.holes.push(hole(0, 0, R + 0.8));
      mesh(g, flat(s, h, 0.5, 96), M.matte);
      for (let i = 0; i < 3; i++) {
        const b = mesh(g, rbox(R * 2, 1.2, 3, 0.4), M.matte, 0, 0.8, 0);
        b.rotation.y = (i / 3) * PI + 0.3;
      }
      const rot = new THREE.Group();
      g.add(rot);
      blades(rot, 9, R * 0.33, R * 0.96, h * 0.34, 1, M.alu, 0.5);
      mesh(rot, cyl(R * 0.36, h * 0.7, 64), M.black, 0, h * 0.52, 0);
      mesh(rot, flat(ring(R * 0.3, R * 0.22), 0.5, 0.15, 64), accent, 0, h * 0.87, 0, false);
      return {g, h, tick: (t) => (rot.rotation.y = t * 3.4), spin: {r: R * 0.74, y: h + 1.4}};
    },
    motor(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.37;
      const h = 9 * T;
      carrier(g, F);
      mesh(g, flat(ring(R + 2, 0), 2.2, 0.4, 96), M.alu, 0, 0, 0);
      for (const k of [0, 1]) { // thanh bắt mô-tơ vào khung
        const b = mesh(g, rbox(F.round ? F.w * 0.9 : Math.hypot(F.w, F.w) * 0.66, 1.6, 7, 0.5), M.alu, 0, 0.8, 0);
        b.rotation.y = PI / 4 + (k * PI) / 2;
      }
      for (let i = 0; i < 12; i++) { // răng stato quấn dây đồng
        const p = new THREE.Group();
        p.rotation.y = (i / 12) * TAU;
        g.add(p);
        mesh(p, rbox(R * 0.36, h * 0.78, R * 0.25, 1.4), M.copper, R * 0.62, 2 + h * 0.42, 0);
        mesh(p, rbox(R * 0.08, h * 0.86, R * 0.42, 0.5), M.steel, R * 0.84, 2 + h * 0.43, 0);
      }
      const rot = new THREE.Group();
      g.add(rot);
      const can = ring(R, R * 0.9);
      mesh(rot, flat(can, h, 0.4, 128), M.black, 0, 2.6, 0);
      const cap = ring(R, 0);
      for (let i = 0; i < 6; i++) { // nắp rô-to khoét cửa để thấy cuộn dây
        const a = (i / 6) * TAU;
        const p = new THREE.Path();
        p.absarc(0, 0, R * 0.86, a + 0.12, a + 0.92, false);
        p.absarc(0, 0, R * 0.38, a + 0.86, a + 0.18, true);
        p.closePath();
        cap.holes.push(p);
      }
      mesh(rot, flat(cap, 1.6, 0.35, 96), M.black, 0, 2.6 + h, 0);
      mesh(rot, cyl(R * 0.17, h * 0.45, 48), M.steel, 0, 4 + h * 1.12, 0);
      mesh(rot, flat(ring(R * 0.3, R * 0.2), 0.8, 0.2, 64), M.gold, 0, 4.2 + h, 0);
      return {g, h: 4.2 + h * 1.34, tick: (t) => (rot.rotation.y = t * 2.6), spin: {r: R * 0.94, y: h + 5}};
    },
    speaker(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.42;
      const h = 8 * T;
      const s = F.round ? ring(F.w / 2 - 1, R * 0.98) : rr(THREE.Shape, -R - 4, -R - 4, R + 4, R + 4, 6);
      if (!F.round) s.holes.push(hole(0, 0, R * 0.98));
      mesh(g, flat(s, 2, 0.4, 96), M.alu, 0, h - 2, 0);
      mesh(g, ...lathe([[R * 0.98, h - 1.6], [R * 0.62, h * 0.3], [R * 0.5, 0.2], [0, 0.2]], M.matte), 0, 0, 0);
      mesh(g, cyl(R * 0.52, h * 0.4, 64), M.nickel, 0, h * 0.2, 0);
      const cone = new THREE.Group();
      g.add(cone);
      mesh(cone, new THREE.TorusGeometry(R * 0.88, R * 0.075, 20, 128).rotateX(PI / 2), rubber, 0, h + 0.2, 0);
      mesh(cone, ...lathe([[R * 0.82, h], [R * 0.5, h * 0.62], [R * 0.27, h * 0.42]], new THREE.MeshPhysicalMaterial({color: look.dark ? '#7d858f' : '#3b4048', roughness: 0.55, clearcoat: 0.3}), 128));
      const dome = mesh(cone, new THREE.SphereGeometry(R * 0.3, 48, 24, 0, TAU, 0, PI / 2), M.alu, 0, h * 0.4, 0);
      dome.scale.y = 0.55;
      bolts({w: (F.round ? F.w * 0.94 : R * 2 + 8), d: (F.round ? F.w * 0.94 : R * 2 + 8), round: F.round}, 4).forEach(([x, z]) => screw(g, x, h - 0.2, z, 1.6));
      return {g, h: h + R * 0.09, tick: (t) => (cone.position.y = Math.sin(t * 21) * 0.55 * T)};
    },
    // lòng nồi: chậu kim loại hở miệng, vành loe
    pot(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.44;
      const h = 17 * T;
      const [m, shell] = [[R * 0.98, h], M.alu];
      mesh(g, ...lathe([[0, 0], [R * 0.72, 0], [R * 0.86, h * 0.1], [R * 0.9, h * 0.3], [R * 0.9, h * 0.94], m, [R * 0.98, h * 1.03], [R * 0.86, h * 1.0]], shell, 128));
      mesh(g, ...lathe([[R * 0.86, h], [R * 0.86, h * 0.3], [R * 0.8, h * 0.14], [R * 0.66, h * 0.08], [0, h * 0.08]], M.matte, 128));
      return {g, h: h * 1.04};
    },
    // vành đệm mềm (đệm tai nghe, đệm cao su)
    cushion(F, T) {
      const g = new THREE.Group();
      const h = 13 * T;
      const leather = new THREE.MeshPhysicalMaterial({color: look.dark ? '#5b6470' : '#2b2f36', roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5});
      const Q = F.round ? F : {w: F.w * 0.86, d: F.d * 0.8, r: Math.min(F.w, F.d) * 0.3};
      const wide = minOf(Q) * 0.19;
      if (F.round) {
        const torus = mesh(g, new THREE.TorusGeometry(Q.w / 2 - wide / 2, wide / 2, 32, 160).rotateX(PI / 2), leather, 0, h / 2, 0);
        torus.scale.y = h / wide;
        mesh(g, new THREE.TorusGeometry(Q.w / 2 - 0.6, 0.5, 10, 160).rotateX(PI / 2), M.matte, 0, h * 0.5, 0); // đường may
      } else {
        const s = outline(THREE.Shape, Q);
        s.holes.push(rr(THREE.Path, -Q.w / 2 + wide, -Q.d / 2 + wide, Q.w / 2 - wide, Q.d / 2 - wide, Math.max(1, Q.r - wide)));
        mesh(g, flat(s, h, h * 0.42, 64), leather);
      }
      if (F.round) mesh(g, cyl(Q.w / 2 - wide * 0.8, 0.8, 96), new THREE.MeshStandardMaterial({color: '#4a5059', roughness: 1}), 0, 1, 0); // lưới vải
      return {g, h};
    },
    // màng loa: màng mỏng có gân toả, vòng dây đồng ở giữa
    cone(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.42;
      const film = new THREE.MeshPhysicalMaterial({color: look.dark ? '#e2d3b0' : '#d9c79c', roughness: 0.3, clearcoat: 0.7, side: THREE.DoubleSide});
      mesh(g, flat(ring(R, R * 0.93), 2, 0.4, 128), M.alu);
      const live = new THREE.Group();
      g.add(live);
      mesh(live, ...lathe([[R * 0.94, 1.6], [R * 0.84, 3.4 * T + 1.6], [R * 0.7, 2.2], [R * 0.4, 2.6]], film, 128));
      const dome = mesh(live, new THREE.SphereGeometry(R * 0.4, 64, 24, 0, TAU, 0, PI / 2), film, 0, 2.6, 0);
      dome.scale.y = 0.42;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * TAU;
        const rib = mesh(live, rbox(R * 0.2, 0.6, 0.9, 0.25), film, Math.cos(a) * R * 0.56, 3, Math.sin(a) * R * 0.56);
        rib.rotation.y = -a + 0.5;
      }
      mesh(live, new THREE.TorusGeometry(R * 0.41, 1.3, 14, 96).rotateX(PI / 2), M.copper || M.flex, 0, 3, 0);
      return {g, h: 2.6 + R * 0.17, tick: (t) => (live.position.y = Math.sin(t * 21) * 0.5 * T)};
    },
    camera(F, T) {
      const g = new THREE.Group();
      const a = minOf(F);
      const Q = {w: a * 0.8, d: a * 0.8, r: a * 0.16};
      plate(g, Q, 0, 3, M.alu);
      plate(g, Q, 2.8, 1.2, glass, 2);
      for (const [x, z, r] of [[-0.19, -0.19, 0.15], [-0.19, 0.19, 0.15], [0.19, 0, 0.15]]) {
        const R = a * r;
        mesh(g, flat(ring(R, R * 0.82), 5 * T, 0.5, 96), M.steel, a * x, 3.6, a * z);
        mesh(g, cyl(R * 0.82, 3.4 * T, 64), M.matte, a * x, 3.6 + 1.7 * T, a * z);
        for (const k of [0.68, 0.52]) mesh(g, flat(ring(R * k, R * (k - 0.05)), 0.4, 0.1, 64), M.spring, a * x, 3.7 + 3.4 * T, a * z);
        const l = mesh(g, new THREE.SphereGeometry(R * 0.46, 48, 24, 0, TAU, 0, PI / 2), new THREE.MeshPhysicalMaterial({color: '#1a2a55', roughness: 0.04, metalness: 0.3, clearcoat: 1}), a * x, 3.4 + 3.4 * T, a * z);
        l.scale.y = 0.5;
      }
      mesh(g, cyl(a * 0.045, 0.6, 32), white, a * 0.22, 4.2, -a * 0.27, false);
      return {g, h: 3.6 + 5 * T};
    },
    tank(F, T) {
      const g = new THREE.Group();
      const Q = {w: F.w * 0.82, d: F.d * 0.78, r: F.round ? F.r : 9, round: F.round};
      if (F.round) Q.d = Q.w;
      const h = 17 * T;
      const s = outline(THREE.Shape, Q);
      s.holes.push(outline(THREE.Path, Q, 1.8));
      const wa = mesh(g, flat(outline(THREE.Shape, Q, 2.2), h * 0.62, 0.4, 64), water, 0, 1.4, 0, false);
      wa.renderOrder = 1;
      const w = mesh(g, flat(s, h, 0.4, 64), clear, 0, 0, 0, false);
      w.renderOrder = 2;
      plate(g, Q, -0.2, 1.4, M.alu);
      plate(g, Q, h, 2.4, M.black, -0.8);
      mesh(g, cyl(8, 2.4, 48), M.matte, 0, h + 3.2, 0);
      for (let i = 0; i < 4; i++) mesh(g, rbox(i % 2 ? 5 : 8, 0.6, 0.4, 0.15), M.matte, Q.w * 0.3, h * (0.2 + i * 0.18), Q.d / 2 + 0.1, false);
      return {g, h: h + 4.4, tick: (t) => (wa.scale.y = 1 + 0.035 * Math.sin(t * 2.2))};
    },
    pump(F, T) {
      const g = new THREE.Group();
      const L = F.w * 0.42;
      const r = 6.6 * T;
      carrier(g, F);
      mesh(g, rbox(F.w * 0.9, 1.6, F.d * 0.3, 0.5), M.alu, 0, 0.9, 0);
      const y = r + 3;
      const ax = (R, len, mat, x, n = 64) => mesh(g, cyl(R, len, n).rotateZ(PI / 2), mat, x, y, 0);
      ax(r, L * 0.62, M.black, 0);
      for (let i = 0; i < 9; i++) mesh(g, new THREE.TorusGeometry(r * 0.99, 0.75, 12, 72).rotateY(PI / 2), M.copper, -L * 0.24 + i * L * 0.06, y, 0);
      for (const q of [-1, 1]) {
        ax(r * 1.12, 2.6, M.steel, q * L * 0.33);
        ax(r * 0.6, L * 0.34, M.nickel, q * L * 0.5);
        ax(r * 0.34, L * 0.3, M.gold, q * L * 0.74);
        for (let i = 0; i < 3; i++) ax(r * 0.4, 0.9, M.gold, q * L * (0.7 + i * 0.05));
        mesh(g, rbox(5, y - 1, r * 1.7, 0.8), M.alu, q * L * 0.33, (y - 1) / 2 + 0.8, 0);
      }
      const pis = ax(r * 0.2, L * 1.85, M.steel, 0);
      return {g, h: y + r * 1.12, tick: (t) => (pis.position.x = Math.sin(t * 16) * 1.6)};
    },
    boiler(F, T) {
      const g = new THREE.Group();
      const Q = {w: F.w * (F.round ? 0.66 : 0.8), d: F.d * (F.round ? 0.6 : 0.7), r: 6};
      const h = 9 * T;
      plate(g, Q, 0, h, M.alu);
      const [x, z] = [Q.w * 0.36, Q.d * 0.34];
      const pts = [];
      for (let i = 0; i < 5; i++) {
        const zz = -z + (i * 2 * z) / 4;
        pts.push(...(i % 2 ? [[x, h + 0.6, zz], [0, h + 0.6, zz], [-x, h + 0.6, zz]] : [[-x, h + 0.6, zz], [0, h + 0.6, zz], [x, h + 0.6, zz]]));
      }
      mesh(g, tube(pts, 2.3), M.copper);
      for (const q of [-1, 1]) {
        mesh(g, cyl(2.6, 9, 32).rotateX(PI / 2), M.steel, q * Q.w * 0.3, h * 0.5, Q.d / 2 + 3.4);
        mesh(g, rbox(5, 0.8, 7, 0.2), M.gold, q * Q.w * 0.3, h * 0.5, Q.d / 2 + 9);
        mesh(g, rbox(8, h * 0.5, 9, 1), M.black, q * Q.w * 0.52, h * 0.4, 0);
      }
      bolts(Q, 4.4).forEach(([a, b]) => screw(g, a, h - 0.1, b, 2.3));
      return {g, h: h + 3};
    },
    group(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.38;
      const h = 9 * T;
      carrier(g, F);
      mesh(g, rbox(F.w * 0.92, 1.8, F.d * 0.24, 0.5), M.alu, 0, 0.9, 0);
      mesh(g, flat(ring(R, R * 0.8), h, 0.8, 96), M.steel, 0, 1.4, 0);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.4;
        mesh(g, rbox(8, 3, 6, 0.8), M.steel, Math.cos(a) * R * 1.04, h * 0.7, Math.sin(a) * R * 1.04).rotation.y = -a;
      }
      const s = ring(R * 0.8, 1.6);
      for (const [n, k] of [[8, 0.2], [14, 0.38], [20, 0.55]]) for (let i = 0; i < n; i++) s.holes.push(hole(Math.cos((i / n) * TAU) * R * k * 1.25, Math.sin((i / n) * TAU) * R * k * 1.25, 1.15));
      mesh(g, flat(s, 1.2, 0.2, 48), M.nickel, 0, h - 1.2, 0);
      mesh(g, new THREE.TorusGeometry(R * 0.86, 1.3, 16, 96).rotateX(PI / 2), rubber, 0, h + 1.6, 0);
      return {g, h: h + 2.8};
    },
    portafilter(F, T) {
      const g = new THREE.Group();
      const R = F.w * 0.27;
      const h = 11 * T;
      const x = -F.w * 0.16;
      mesh(g, ...lathe([[0, h * 0.3], [R * 0.84, h * 0.3], [R * 0.9, h], [R, h], [R, h * 0.72], [R * 0.95, h * 0.2], [R * 0.4, 0.6], [0, 0.6]], M.steel), x, 0, 0);
      mesh(g, cyl(R * 0.83, 1, 64), new THREE.MeshStandardMaterial({color: '#4a2f1f', roughness: 0.95}), x, h * 0.78, 0);
      for (const q of [-1, 1]) mesh(g, rbox(7, 2.4, 6, 0.8), M.steel, x, h * 0.86, q * R * 1.05);
      mesh(g, cyl(3.4, F.w * 0.14, 32).rotateZ(PI / 2), M.steel, x + R + F.w * 0.05, h * 0.62, 0);
      mesh(g, new THREE.CapsuleGeometry(5.2, F.w * 0.27, 12, 32).rotateZ(PI / 2), M.black, x + R + F.w * 0.27, h * 0.62, 0);
      return {g, h};
    },
    wand(F, T) {
      const g = new THREE.Group();
      carrier(g, F);
      const y = 7 * T;
      mesh(g, rbox(16, y, 16, 2), M.nickel, -F.w * 0.3, y / 2 + 0.6, 0);
      mesh(g, cyl(9, 7, 48).rotateX(PI / 2), M.black, -F.w * 0.3, y * 0.6, 12);
      mesh(g, tube([[-F.w * 0.26, y * 0.7, 0], [0, y * 0.75, 0], [F.w * 0.22, y * 0.78, 0], [F.w * 0.33, y * 0.72, F.d * 0.08], [F.w * 0.36, y * 0.6, F.d * 0.3]], 2.3), M.steel);
      mesh(g, cyl(3.4, 6, 32).rotateX(PI / 2), M.gold, F.w * 0.36, y * 0.59, F.d * 0.32);
      return {g, h: y + 1.6};
    },
    drip(F, T) {
      const g = new THREE.Group();
      const h = 6 * T;
      const s = outline(THREE.Shape, F, 1);
      s.holes.push(outline(THREE.Path, F, 3.4));
      mesh(g, flat(s, h, 0.4, 64), M.black);
      plate(g, F, 0, 1.4, M.black, 1);
      const n = 13;
      for (let i = 0; i < n; i++) {
        const z = -F.d * 0.42 + (i * F.d * 0.84) / (n - 1);
        const w = F.round ? 2 * Math.sqrt(Math.max(0, (F.w / 2 - 4) ** 2 - z * z)) : F.w - 7;
        mesh(g, rbox(w, 1.6, 2.6, 0.6), M.steel, 0, h - 0.8, z);
      }
      return {g, h: h + 0.2};
    },
    coil(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.4;
      mesh(g, flat(ring(R + 3, 0), 1.8, 0.4, 128), M.matte);
      for (let i = 0; i < 12; i++) mesh(g, new THREE.TorusGeometry(R - i * R * 0.052, R * 0.024, 12, 128).rotateX(PI / 2), M.copper, 0, 2.4, 0);
      for (let i = 0; i < 16; i++) { // vòng nam châm
        const a = (i / 16) * TAU;
        mesh(g, rbox(R * 0.2, 1.6, R * 0.1, 0.3), M.nickel, Math.cos(a) * R * 0.27, 2.4, Math.sin(a) * R * 0.27).rotation.y = -a + PI / 2;
      }
      if (!F.round) mesh(g, rbox(6, 1, R * 0.5, 0.3), M.flex, R * 0.2, 2.2, R * 1.06);
      return {g, h: 3.6};
    },
    disc(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.46;
      carrier(g, F);
      const rot = new THREE.Group();
      const k = R / 47.5;
      const m = mesh(g, flat(ring(47.5, 9), 1.3, 0.18, 160), M.mirror, 0, 4, 0);
      m.scale.set(k, 1, k);
      g.add(rot);
      mesh(rot, cyl(R * 0.24, 4, 64), M.alu, 0, 5, 0);
      for (let i = 0; i < 6; i++) mesh(rot, cyl(1.7, 0.9, 6), M.steel, Math.cos((i / 6) * TAU) * R * 0.17, 7.3, Math.sin((i / 6) * TAU) * R * 0.17);
      return {g, h: 7.8, tick: (t) => (rot.rotation.y = t * 3), spin: {r: R * 0.86, y: 6}};
    },
    gear(F, T) {
      const g = new THREE.Group();
      const a = minOf(F);
      carrier(g, F);
      plate(g, {...F, w: F.w, d: F.d}, -0.2, 1, M.alu, 6);
      const h = 5 * T;
      const list = [[-a * 0.16, a * 0.1, a * 0.25, 28, M.gold], [a * 0.215, -a * 0.02, a * 0.143, 16, M.steel], [a * 0.03, -a * 0.27, a * 0.143, 16, M.nickel]];
      const rots = list.map(([x, z, R, n, mat]) => {
        const p = new THREE.Group();
        p.position.set(x, 1.4, z);
        mesh(p, toothed(R, n, h), mat);
        mesh(p, cyl(2.4, h + 4, 24), M.steel, 0, h / 2 + 0.6, 0);
        g.add(p);
        return [p, n];
      });
      return {g, h: h + 4, tick: (t) => rots.forEach(([p, n], i) => (p.rotation.y = ((i ? -1 : 1) * t * 1.2 * 28) / n + (i ? 0.1 : 0)))};
    },
    filter(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.4;
      const h = 14 * T;
      const s = new THREE.Shape();
      const n = 56;
      for (let i = 0; i < n * 2; i++) {
        const a = (i / (n * 2)) * TAU;
        const r = i % 2 ? R : R * 0.88;
        s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      s.closePath();
      s.holes.push(hole(0, 0, R * 0.42));
      mesh(g, flat(s, h, 0, 8), white, 0, 1.6, 0);
      for (const y of [0, h + 0.8]) mesh(g, flat(ring(R * 1.06, R * 0.4), 2.4, 0.6, 96), M.matte, 0, y, 0);
      mesh(g, flat(ring(R * 0.62, R * 0.5), 0.5, 0.15, 64), accent, 0, h + 3.1, 0, false);
      return {g, h: h + 3.4};
    },
    blade(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.4;
      carrier(g, F);
      mesh(g, flat(ring(R * 0.5, 0), 3, 0.5, 64), M.black);
      for (const k of [0, 1]) mesh(g, rbox(F.w * 0.94, 1.6, 6, 0.5), M.alu, 0, 0.8, 0).rotation.y = k * PI / 2;
      const rot = new THREE.Group();
      g.add(rot);
      for (let i = 0; i < 4; i++) {
        const s = new THREE.Shape();
        s.moveTo(2, -R * 0.13);
        s.quadraticCurveTo(R * 0.7, -R * 0.2, R, R * 0.12);
        s.quadraticCurveTo(R * 0.6, R * 0.1, 2, R * 0.13);
        s.closePath();
        const m = mesh(rot, flat(s, 1.1, 0.4, 32), M.steel, 0, 6, 0);
        m.rotation.set(0, (i / 4) * TAU, i % 2 ? 0.2 : -0.06);
      }
      mesh(rot, cyl(R * 0.15, 8, 48), M.nickel, 0, 6, 0);
      mesh(rot, cyl(R * 0.09, 2.4, 6), M.steel, 0, 11, 0);
      return {g, h: 12.4, tick: (t) => (rot.rotation.y = t * 3.6), spin: {r: R * 0.92, y: 11}};
    },
    // cụm nút: tấm mặt nhỏ, ba nút tròn và một núm xoay
    panel(F, T) {
      const g = new THREE.Group();
      const Q = {w: F.w * (F.round ? 0.8 : 0.9), d: F.d * (F.round ? 0.4 : 0.46), r: 6};
      plate(g, Q, 0, 3, M.matte);
      const r = Math.min(Q.d * 0.24, Q.w * 0.09);
      [-0.36, -0.13, 0.1].forEach((k, i) => {
        mesh(g, flat(ring(r * 1.22, r), 1.6, 0.3, 64), M.steel, Q.w * k, 2.8, 0);
        mesh(g, cyl(r * 0.94, 4 * T, 64), M.alu, Q.w * k, 3 + T * 1.6, 0);
        if (!i) mesh(g, flat(ring(r * 0.62, r * 0.46), 0.4, 0.1, 64), accent, Q.w * k, 3 + T * 3.6, 0, false);
      });
      mesh(g, cyl(r * 1.5, 8 * T, 72, r * 1.6), M.alu, Q.w * 0.35, 3 + 4 * T, 0);
      mesh(g, rbox(1.4, 0.6, r * 1.1, 0.2), M.black, Q.w * 0.35, 3 + 8 * T, -r * 0.7, false);
      bolts(Q, 5).forEach(([x, z]) => screw(g, x, 2.9, z, 1.6));
      return {g, h: 3 + 8 * T};
    },
    keys(F, T) {
      const g = new THREE.Group();
      plate(g, F, 0, 1.8, M.alu);
      const nx = Math.max(3, Math.round(F.w / 15));
      const nz = Math.max(3, Math.round(F.d / 15));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const [x, z] = [(i - (nx - 1) / 2) * 14.4, (j - (nz - 1) / 2) * 14.4];
        if (Math.abs(x) + 7 > F.w / 2 || Math.abs(z) + 7 > F.d / 2 || (F.round && Math.hypot(x, z) > F.w / 2 - 9)) continue;
        mesh(g, rbox(12.4, 5, 12.4, 1.6), i === 0 && j === 0 ? new THREE.MeshStandardMaterial({color: look.accent, roughness: 0.5}) : M.matte, x, 4.2, z);
        mesh(g, rbox(9.6, 0.5, 9.6, 0.2), rubber, x, 6.7, z, false);
      }
      return {g, h: 7};
    },
    sensor(F, T) {
      const g = new THREE.Group();
      const a = minOf(F);
      const Q = {w: a * 0.8, d: a * 0.56, r: 3};
      plate(g, Q, 0, 1.6, board);
      mesh(g, cyl(a * 0.17, 4 * T, 64), M.black, 0, 1.6 + 2 * T, 0);
      mesh(g, flat(ring(a * 0.15, a * 0.12), 0.6, 0.15, 64), M.steel, 0, 1.6 + 4 * T, 0);
      const d = mesh(g, new THREE.SphereGeometry(a * 0.12, 48, 24, 0, TAU, 0, PI / 2), glass, 0, 1.6 + 4 * T, 0);
      d.scale.y = 0.6;
      ic(g, -a * 0.28, 1.55, -a * 0.1, a * 0.12, a * 0.1);
      ic(g, a * 0.28, 1.55, a * 0.08, a * 0.12, a * 0.1);
      for (let i = 0; i < 6; i++) mesh(g, cyl(0.7, 7, 12).rotateX(PI / 2), M.gold, -a * 0.15 + i * a * 0.06, 2, a * 0.31);
      smd(g, Q, 1.6, 46, 5, [[0, 0, a * 0.38, a * 0.38], [-a * 0.28, -a * 0.1, a * 0.14, a * 0.13], [a * 0.28, a * 0.08, a * 0.14, a * 0.13]]);
      return {g, h: 1.6 + 4 * T + a * 0.08};
    },
    light(F, T) {
      const g = new THREE.Group();
      const R = minOf(F) * 0.43;
      mesh(g, flat(ring(R, R * 0.6), 2, 0.3, 128), M.alu);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU;
        mesh(g, rbox(6, 1.4, 6, 0.4), white, Math.cos(a) * R * 0.8, 2.5, Math.sin(a) * R * 0.8).rotation.y = -a;
        mesh(g, cyl(1.9, 0.4, 24), new THREE.MeshBasicMaterial({color: '#fff3c4'}), Math.cos(a) * R * 0.8, 3.3, Math.sin(a) * R * 0.8, false);
      }
      mesh(g, flat(ring(R * 0.56, R * 0.2), 1.6, 0.3, 96), board);
      ic(g, 0, 1.5, -R * 0.38, R * 0.2, R * 0.14);
      return {g, h: 3.6};
    },
    port(F, T) {
      const g = new THREE.Group();
      const Q = {w: F.w * (F.round ? 0.66 : 0.9), d: F.d * 0.42, r: 3};
      plate(g, Q, 0, 1.6, board);
      [0.26, 0.26, 0.34].forEach((k, i) => {
        const w = Q.w * k * 0.8;
        const x = [-0.33, -0.02, 0.31][i] * Q.w;
        const s = rr(THREE.Shape, -w / 2, -3.4 * T, w / 2, 3.4 * T, 2.2);
        s.holes.push(rr(THREE.Path, -w / 2 + 1, -3.4 * T + 1, w / 2 - 1, 3.4 * T - 1, 1.6));
        const m = mesh(g, flat(s, Q.d * 0.6, 0.2, 24), M.steel, x, 1.6 + 3.4 * T, Q.d * 0.56);
        m.rotation.x = -PI / 2;
        mesh(g, rbox(w * 0.66, 1.4, Q.d * 0.5, 0.3), M.matte, x, 1.6 + 3.4 * T, Q.d * 0.26);
        for (let j = 0; j < 6; j++) mesh(g, new THREE.BoxGeometry(0.8, 0.3, Q.d * 0.3), M.gold, x - w * 0.27 + (j * w * 0.54) / 5, 2.4 + 3.4 * T, Q.d * 0.34, false);
      });
      smd(g, {w: Q.w, d: Q.d * 0.5, r: 2}, 1.6, 20, 9, []);
      return {g, h: 1.6 + 6.8 * T};
    },
    // bộ phận chưa có hình riêng: khối gá phay có gân và vít, không giả làm linh kiện nào
    part(F, T) {
      const g = new THREE.Group();
      if (F.round) { // vỏ tròn thì khối cũng tròn, không để góc vuông chọc ra ngoài
        const R = F.w / 2 - 1;
        const H = 7 * T;
        mesh(g, flat(ring(R, R * 0.84), H, 0.7, 128), M.alu);
        plate(g, {...F, w: R * 2, d: R * 2}, 0, 2, M.alu, 1);
        for (let i = 0; i < 3; i++) mesh(g, rbox(R * 1.7, H * 0.7, 2.4, 0.5), M.alu, 0, H * 0.45, 0).rotation.y = (i * PI) / 3;
        mesh(g, flat(ring(R * 0.24, R * 0.12), H, 0.4, 64), M.nickel, 0, 1.4, 0);
        bolts({...F, w: R * 2}, R * 0.08).forEach(([x, z]) => screw(g, x, H - 0.1, z, 2));
        return {g, h: H + 1.4};
      }
      const Q = {w: F.w * (F.round ? 0.7 : 0.82), d: F.d * (F.round ? 0.7 : 0.72), r: 7};
      const h = 7 * T;
      const s = outline(THREE.Shape, Q);
      s.holes.push(rr(THREE.Path, -Q.w * 0.36, -Q.d * 0.34, Q.w * 0.36, Q.d * 0.34, 5));
      mesh(g, flat(s, h, 0.7, 64), M.alu);
      plate(g, Q, 0, 2, M.alu, 1);
      for (const k of [-1, 1]) mesh(g, rbox(Q.w * 0.74, h * 0.7, 2.4, 0.5), M.alu, 0, h * 0.45, k * Q.d * 0.12);
      mesh(g, flat(ring(Q.d * 0.1, Q.d * 0.05), h, 0.4, 64), M.nickel, 0, 1.4, 0);
      bolts(Q, 5.6).forEach(([x, z]) => screw(g, x, h - 0.1, z, 2.4));
      return {g, h: h + 1.4};
    },
  };
  B.arm = B.part;
  return B;
}
void sector;
