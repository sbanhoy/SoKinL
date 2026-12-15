// No Batidão (ZXKAI & slxughter) · dancer clip from Bao Bao Studios · 15.57 s · 130 bpm · drop 11.01
// Portuguese slams + Vietnamese script meaning. Head y ~340–480, legs narrow → behind-text sits at leg height.
window.CFG = {
  title: 'No Batidão · dancer chèn chữ',
  duration: 15.57,
  freezeAt: 14.9,
  pump: 0.015,
  scenes: [
    {a: 0, b: 3.3, title: 'CORAÇÃO · tim nảy theo phách', desc: 'Coração vai quicando, vai jogando'},
    {a: 3.3, b: 6.65, title: 'BATIDÃO ×2', desc: 'não perde a razão no batidão, no batidão'},
    {a: 6.6, b: 8.55, title: 'TENTAÇÃO · nền đen đỏ neon', desc: 'só pura tentação'},
    {a: 8.5, b: 12.35, title: 'ELA DANÇA · bom · DROP nổ', desc: 'Ela dança, ela sobe, bomba aí, tentação'},
    {a: 12.3, b: 15.57, title: 'LINDA · PERIGOSA · tim bị cướp · kết', desc: 'linda linda, perigosa, rouba meu coração'},
  ],
};
const RED = '#ff2d55', VIO = '#a855f7';
window.CUES = [
  // credit suốt video
  {t: 0.2, end: 14.9, fx: 'tag', text: 'Nhảy: Bao Bao Studios (YouTube)', size: 28, x: 59, y: 1400, bg: '#00000088', fi: 0.3, fo: 0.2, z: 9},

  // ===== CẢNH 1 · 0–3.3
  {t: 0.39, end: 3.25, fx: 'slam', text: 'CORAÇÃO', size: 250, y: 960, color: '#fff', glow: RED, glowSize: 36, from: 1.6, layer: 'front', sfx: 'impact'},
  {t: 0.39, end: 0.8, fx: 'shake', amp: 26},
  {t: 0.9, end: 3.25, fx: 'prop', art: 'trai-tim', x: 760, y: 1180, w: 170, enter: 'pop', beat: 70, sway: 8, sfx: 'tim-dap'},
  {t: 1.35, end: 3.25, fx: 'script', text: 'trái tim nảy tưng tưng', size: 92, y: 1250},

  // ===== CẢNH 2 · 3.3–6.6
  {t: 3.33, end: 4.8, fx: 'script', text: 'không mất lý trí…', size: 92, y: 1250},
  {t: 4.83, end: 5.7, fx: 'slam', text: 'BATIDÃO', size: 240, y: 300, color: '#c4a3ff', stroke: '5px ' + VIO, from: 1.8, layer: 'front', pop: 0.15, sfx: 'stamp'},
  {t: 4.83, end: 5.2, fx: 'shake', amp: 34},
  {t: 4.83, end: 6.6, fx: 'rays', color: VIO + '55'},
  {t: 5.73, end: 6.6, fx: 'slam', text: 'BATIDÃO', size: 290, y: 960, layer: 'front', color: '#fff', glow: VIO, depth: '#4c1d95', from: 1.8, pop: 0.15, sfx: 'impact'},
  {t: 5.73, end: 6.1, fx: 'punch', amount: 0.1},
  {t: 5.73, end: 6.6, fx: 'tag', text: '🔊 batidão = nhịp beat cực căng', size: 40, x: 59, y: 1250, bg: VIO},

  // ===== CẢNH 3 · 6.7–8.5
  {t: 6.69, end: 8.52, fx: 'bg', kind: 'color', color: 'radial-gradient(90% 60% at 50% 35%,#5a0016 0%,#1a0008 55%,#000 100%)', fi: 0.08, fo: 0.1, sfx: 'low-boom'},
  {t: 6.69, end: 8.52, fx: 'look', preset: 'glow', target: 'cut', color: RED + 'cc', size: 26},
  {t: 7.65, end: 8.52, fx: 'slam', text: 'TENTA<br>ÇÃO', size: 400, y: 330, lh: 0.95, color: RED, glow: RED, glowSize: 50, from: 1.4, sfx: 'impact'},
  {t: 7.23, end: 8.52, fx: 'script', text: 'toàn là cám dỗ', size: 100, y: 1250, color: '#ffd6de'},

  // ===== CẢNH 4 · 8.5–12.3
  {t: 9.15, end: 10.5, fx: 'vertical', text: 'ELA DANÇA', x: 790, y: 260, size: 190, color: '#fff', glow: VIO, glowSize: 26, sfx: 'whoosh'},
  {t: 9.15, end: 10.5, fx: 'script', text: 'cô ấy nhảy, cô ấy lên', size: 90, y: 1250},
  {t: 9.93, end: 10.35, fx: 'zoom', amount: 0.12, blur: false},
  {t: 10.4, end: 11.01, fx: 'prop', art: 'bom', x: 60, y: 980, w: 260, enter: 'left', in: 0.3, sway: 6, flicker: true, fo: 0.02, sfx: 'whoosh'},
  {t: 10.53, end: 11.01, fx: 'tag', text: '💣 bomba aí!', size: 44, x: 59, y: 260, bg: '#ff7a1a'},
  // DROP 11.01
  {t: 11.01, end: 11.4, fx: 'flash', strength: 0.9, sfx: 'boom'},
  {t: 11.01, end: 11.6, fx: 'shake', amp: 55},
  {t: 11.01, end: 11.7, fx: 'sparks', n: 12, area: [40, 800, 600, 500]},
  {t: 11.01, end: 11.37, fx: 'look', preset: 'loco'},
  {t: 11.37, end: 12.36, fx: 'slam', text: 'TENTAÇÃO', size: 230, y: 1000, rot: -6, shadow: '12px 12px 0 ' + RED + ',-12px -12px 0 #00e5ff', from: 1.4, pop: 0.15, layer: 'front', sfx: 'glitch'},
  {t: 11.37, end: 12.36, fx: 'script', text: 'cám dỗ!', size: 100, y: 1250},

  // ===== CẢNH 5 · 12.4–15.57
  {t: 12.36, end: 14.95, fx: 'bg', kind: 'sky', warmAt: 12.36, clouds: 4, fi: 0.25, fo: 0.1, sfx: 'whoosh-soft'},
  {t: 12.4, end: 14.9, fx: 'hearts', n: 6},
  {t: 12.39, end: 13.25, fx: 'script', text: 'linda', size: 150, y: 930, x: 70, color: '#fff', shadow: '0 4px 20px #b8325f', sfx: 'shimmer'},
  {t: 12.75, end: 13.25, fx: 'script', text: 'linda', size: 150, y: 1060, x: 600, color: '#fff', shadow: '0 4px 20px #b8325f'},
  {t: 12.39, end: 13.25, fx: 'script', text: 'xinh, xinh quá', size: 90, y: 1250},
  {t: 13.29, end: 14.1, fx: 'slam', text: 'PERIGOSA', size: 230, y: 1000, color: RED, stroke: '6px #000', from: 1.5, layer: 'front', sfx: 'stamp'},
  {t: 13.29, end: 13.6, fx: 'shake', amp: 24},
  {t: 13.4, end: 14.1, fx: 'tag', text: '⚠ nguy hiểm', size: 44, x: 59, y: 260, bg: RED},
  {t: 14.13, end: 14.95, fx: 'prop', art: 'trai-tim', x: 470, y: 760, w: 150, enter: 'pop', drift: [520, -620], sway: 30, sfx: 'whoosh'},
  {t: 14.13, end: 14.95, fx: 'script', text: 'cướp mất tim anh rồi', size: 92, y: 1250},
  // kết
  {t: 14.95, end: 15.57, fx: 'iris', x: '50%', y: '22%', dur: 0.45, sfx: 'whoosh'},
  {t: 15.2, end: 15.57, fx: 'logo', text: 'REEL<span style="color:#e8c04a">CREW</span>', y: 1000, sfx: 'ding'},
];
