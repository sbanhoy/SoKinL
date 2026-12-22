// Hình, vật liệu và hoa văn dùng chung cho ổ cứng (hdd.js) và thư viện bộ phận (parts.js). Đơn vị mm.
import * as THREE from 'three';
import {RD} from './kin.js';

const PI = Math.PI;

// ---- hình phẳng XZ rồi đùn theo Y (shape dùng x, -z)
export const flat = (sh, h, bevel = 0.35, cs = 48) => {
  const g = new THREE.ExtrudeGeometry(sh, {depth: Math.max(0.01, h - bevel * 2), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: cs});
  g.rotateX(-PI / 2);
  g.translate(0, bevel, 0);
  return g;
};
export const rr = (P, x0, z0, x1, z1, r) => {
  const p = new P();
  const [a, b, c, d] = [x0, -z1, x1, -z0];
  p.moveTo(a + r, b);
  p.lineTo(c - r, b);
  p.absarc(c - r, b + r, r, -PI / 2, 0, false);
  p.lineTo(c, d - r);
  p.absarc(c - r, d - r, r, 0, PI / 2, false);
  p.lineTo(a + r, d);
  p.absarc(a + r, d - r, r, PI / 2, PI, false);
  p.lineTo(a, b + r);
  p.absarc(a + r, b + r, r, PI, PI * 1.5, false);
  return p;
};
export const ring = (R, r) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, R, 0, PI * 2, false);
  if (r) {
    const h = new THREE.Path();
    h.absarc(0, 0, r, 0, PI * 2, true);
    s.holes.push(h);
  }
  return s;
};
export const hole = (x, y, r) => {
  const h = new THREE.Path();
  h.absarc(x, y, r, 0, PI * 2, true);
  return h;
};
export const sector = (r0, r1, a0, a1) => {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, a0, a1, false);
  s.absarc(0, 0, r0, a1, a0, true);
  s.closePath();
  return s;
};

// nhãn dán: chữ vẽ lại được khi font nạp xong (canvas không tự vẽ lại như DOM)
export function labelTexture(look, title, lines = []) {
  const c = document.createElement('canvas');
  c.width = 620;
  c.height = 900;
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  const g = c.getContext('2d');
  const draw = () => {
    g.fillStyle = '#f4f3ef';
    g.fillRect(0, 0, 620, 900);
    g.fillStyle = '#17191c';
    let size = 112;
    let rows;
    for (; size > 48; size -= 6) { // chữ dài thì hạ cỡ tới khi gói trong 3 dòng
      g.font = `700 ${size}px "Be Vietnam Pro"`;
      rows = [''];
      for (const w of String(title).split(/\s+/)) {
        const s = `${rows.at(-1)} ${w}`.trim();
        if (g.measureText(s).width <= 524 || !rows.at(-1)) rows[rows.length - 1] = s;
        else rows.push(w);
      }
      if (rows.length <= 3 && rows.every((r) => g.measureText(r).width <= 524)) break;
    }
    rows.forEach((r, i) => g.fillText(r, 48, 60 + size * (0.95 + i * 1.12)));
    const y = 60 + size * (0.95 + (rows.length - 1) * 1.12) + 70;
    g.fillStyle = look.accent;
    g.fillRect(48, y, 120, 12);
    g.fillStyle = '#33373c';
    g.font = '600 46px "Be Vietnam Pro"';
    lines.forEach((s, i) => g.fillText(s, 48, y + 112 + i * 78));
    g.strokeStyle = '#c9c8c3';
    g.lineWidth = 4;
    g.strokeRect(16, 16, 588, 868);
    texture.needsUpdate = true;
  };
  draw();
  return {texture, draw};
}

export function pcbTexture() {
  // đường mạch in mảnh, tất định
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#1b4a39';
  g.fillRect(0, 0, 1024, 1024);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.strokeStyle = 'rgba(120,190,150,.5)';
  g.lineWidth = 3;
  for (let i = 0; i < 150; i++) {
    let x = Math.round(rnd() * 64) * 16;
    let y = Math.round(rnd() * 64) * 16;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      const len = (2 + Math.floor(rnd() * 7)) * 16;
      const d = Math.floor(rnd() * 8) * (PI / 4);
      x += Math.round(Math.cos(d)) * len;
      y += Math.round(Math.sin(d)) * len;
      g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = '#d9b36a';
    g.beginPath();
    g.arc(x, y, 6, 0, 7);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}


// hướng xước của mặt đĩa: vòng tròn quanh trục, cho dải sáng toả nan quạt như đĩa thật dưới đèn
function radialMap() {
  const N = 512;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  const im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = Math.atan2(-(y - N / 2), x - N / 2) + PI / 2;
    im.data.set([127.5 + 127.5 * Math.cos(a), 127.5 + 127.5 * Math.sin(a), 255, 255], (y * N + x) * 4);
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.repeat.set(1 / (2 * RD), 1 / (2 * RD));
  t.offset.set(0.5, 0.5);
  t.anisotropy = 8;
  return t;
}

export function materials(look) {
  const M = {
    black: new THREE.MeshPhysicalMaterial({color: '#17181b', roughness: 0.36, metalness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.22}),
    matte: new THREE.MeshPhysicalMaterial({color: '#202226', roughness: 0.6, metalness: 0.1, clearcoat: 0.15}),
    steel: new THREE.MeshStandardMaterial({color: '#cfd2d6', roughness: 0.22, metalness: 1}),
    mirror: new THREE.MeshPhysicalMaterial({color: '#dcdad5', roughness: 0.17, metalness: 1, anisotropy: 0.4, anisotropyMap: radialMap()}),
    spring: new THREE.MeshStandardMaterial({color: '#6f747b', roughness: 0.35, metalness: 0.9}),
    alu: new THREE.MeshStandardMaterial({color: '#d4d6da', roughness: 0.32, metalness: 0.9}),
    lid: new THREE.MeshStandardMaterial({color: '#b9bcc1', roughness: 0.42, metalness: 0.95}),
    nickel: new THREE.MeshStandardMaterial({color: '#c9c5ba', roughness: 0.3, metalness: 0.95}),
    copper: new THREE.MeshStandardMaterial({color: '#c4703a', roughness: 0.34, metalness: 0.9}),
    gold: new THREE.MeshStandardMaterial({color: '#d8ae5c', roughness: 0.3, metalness: 0.95}),
    flex: new THREE.MeshPhysicalMaterial({color: '#b5601f', roughness: 0.4, metalness: 0.1, clearcoat: 0.6, side: THREE.DoubleSide}),
    red: new THREE.MeshBasicMaterial({color: look.accent, transparent: true, opacity: 0.95, depthWrite: false}),
  };
  if (look.dark) { // nền tối: vỏ đen chìm mất, đổi sang nhôm sáng
    M.black.color.set('#aeb4bc');
    M.black.metalness = 0.75;
    M.matte.color.set('#4a5059');
  }
  return M;
}

export const arcArrow = (M, R, a0, a1, w) => {
  const g = new THREE.Group();
  const s = sector(R - w / 2, R + w / 2, Math.min(a0, a1), Math.max(a0, a1));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 64).rotateX(-PI / 2), M.red.clone());
  const d = Math.sign(a1 - a0);
  const t = new THREE.Shape();
  t.moveTo(R - w * 1.7, 0);
  t.lineTo(R + w * 1.7, 0);
  t.lineTo(R, d * w * 3.4);
  t.closePath();
  const h = new THREE.Mesh(new THREE.ShapeGeometry(t).rotateX(-PI / 2), m.material);
  h.rotation.y = a1;
  m.material.side = THREE.DoubleSide;
  g.add(m, h);
  g.userData.mat = m.material;
  return g;
};
