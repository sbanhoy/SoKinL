// Ví dụ đã duyệt: CiiN nhảy "Bắc Bling" (27,3 s) — bản dancer full khung, không cam mặt, không khung video gốc.
// Mỗi cue: {t, end, fx, ...tuỳ chọn, sfx:'tên âm' (tuỳ chọn, dfx.py mix sẽ đặt âm này đúng t)}.
// Toạ độ khung 1080×1920. Chữ đặt trong vùng an toàn: y 230–1459, x 59–940.
window.CFG = {
  title: 'Bắc Bling · dancer chèn chữ',
  duration: 27.27,
  freezeAt: 26.4,          // dừng hình ở cú kết (iris khép quanh mặt)
  pump: 0.012,             // khung nhún nhẹ theo phách
  scenes: [
    {a: 0, b: 5.3, title: 'Cửa đình mở + miếng trầu', desc: 'Cửa gỗ mở · "trầu" lá trầu bay vào · "sầu" hình ngả lạnh'},
    {a: 5.2, b: 8.75, title: 'BẮC ×3 · BẮC NINH · nón quai thao', desc: '3 cú đập chữ · rung khung · nón bay lên đầu · nền đình làng'},
    {a: 8.7, b: 12.25, title: 'ĐỈNH · DÂN CHƠI · BLING', desc: 'lấp lánh · chữ dọc · viền cầu vồng quanh người'},
    {a: 12.2, b: 17.35, title: 'SON SẮT · QUAN HỌ · con đò · LOCO', desc: 'khói · nền đen chữ HỌ khổng lồ · đò trôi · đổi màu điên'},
    {a: 17.3, b: 27.27, title: "LET'S GO · lướt trên mây · kết", desc: 'lóe sáng · tia xoay · bầu trời mây → hoàng hôn · tim · iris + logo'},
  ],
};
window.CUES = [
  // ===== CẢNH 1
  {t: 0, end: 1.2, fx: 'doors', sfx: 'creak-thud'},
  {t: 2.6, end: 4.55, fx: 'script', text: 'miếng trầu', size: 150, y: 1240, sfx: 'whoosh-soft'},
  {t: 2.85, end: 4.4, fx: 'prop', art: 'la-trau', x: 760, y: 1040, w: 215, enter: 'right', sway: 10, rot: -30, bob: 18},
  {t: 4.62, end: 5.3, fx: 'script', text: 'miếng sầu', size: 150, y: 1240, color: '#cfe3ff', fi: 0.1, fo: 0.06},
  {t: 4.6, end: 5.32, fx: 'look', preset: 'cold'},
  // ===== CẢNH 2
  {t: 5.31, end: 5.97, fx: 'slam', text: 'BẮC', size: 270, x: 59, y: 560, color: '#c4a3ff', stroke: '5px #a855f7', from: 1.8, pop: 0.15, sfx: 'stamp'},
  {t: 5.55, end: 5.97, fx: 'slam', text: 'BẮC', size: 270, x: 690, y: 760, color: '#c4a3ff', stroke: '5px #a855f7', from: 1.8, pop: 0.15, sfx: 'stamp'},
  {t: 5.73, end: 5.97, fx: 'slam', text: 'BẮC', size: 330, y: 1000, layer: 'front', from: 1.8, pop: 0.15, sfx: 'stamp'},
  {t: 5.97, end: 7.02, fx: 'slam', text: 'BẮC NINH', size: 265, y: 270, glow: '#a855f7', depth: '#4c1d95', shake: 32, fi: 0.05, sfx: 'impact'},
  {t: 6.5, end: 7.02, fx: 'script', text: 'chữ tình', size: 130, y: 1240},
  {t: 7.05, end: 8.72, fx: 'headprop', art: 'non-quai-thao', strap: true, sfx: 'whoosh'},
  {t: 7.35, end: 8.72, fx: 'script', text: 'quai thao', size: 125, y: 1120},
  {t: 7.83, end: 8.72, fx: 'bg', art: 'dinh-lang', fi: 0.15, fo: 0.08, sfx: 'chime'},
  {t: 8.2, end: 8.72, fx: 'script', text: 'sân đình', size: 125, y: 1300, fi: 0.08},
  // ===== CẢNH 3
  {t: 8.79, end: 9.98, fx: 'outline', text: 'MẤY ANH', size: 160, y: 300},
  {t: 9.99, end: 10.73, fx: 'slam', text: 'ĐỈNH', size: 460, y: 900, layer: 'front', color: '#a855f7', glow: '#a855f7aa', from: 1.6, pop: 0.22, sfx: 'impact'},
  {t: 9.99, end: 10.73, fx: 'sparks', n: 7, area: [100, 800, 880, 600], sfx: 'shimmer'},
  {t: 10.77, end: 11.4, fx: 'vertical', text: 'DÂN CHƠI', x: 760, y: 260, glow: '#a855f7', glowSize: 24, sfx: 'whoosh'},
  {t: 11.42, end: 12.22, fx: 'slam', text: 'BLING<br>BLING', size: 300, y: 860, layer: 'front', lh: 0.95, glow: '#fff', glowSize: 30, from: 1.3, wobble: 2, sfx: 'shimmer'},
  {t: 11.42, end: 12.22, fx: 'look', preset: 'rainbow', target: 'cut'},
  {t: 11.42, end: 12.22, fx: 'sparks', n: 7, mode: 'twinkle'},
  // ===== CẢNH 4
  {t: 12.57, end: 13.43, fx: 'slam', text: 'SON SẮT', size: 300, y: 1000, layer: 'front', color: '#ffd6e6', glow: '#ff4d8d', glowSize: 30, from: 1.3, sfx: 'impact'},
  {t: 12.6, end: 13.43, fx: 'smoke', y: 900},
  {t: 13.47, end: 14.0, fx: 'bg', kind: 'black', fi: 0, fo: 0, zoom: false, shadow: false, sfx: 'low-boom'},
  {t: 13.47, end: 14.0, fx: 'slam', text: 'QUAN', size: 195, y: 260, spacing: '.2em', from: 1, fi: 0, fo: 0},
  {t: 13.65, end: 14.0, fx: 'slam', text: 'HỌ', size: 930, y: 420, from: 1.4, fi: 0, fo: 0},
  {t: 13.47, end: 14.0, fx: 'look', preset: 'shadow', target: 'cut'},
  {t: 14.0, end: 15.5, fx: 'prop', art: 'song-nuoc', x: -70, y: 1640, w: 1250, h: 160, drift: [0, 0], sway: 0, shadow: false, fi: 0.2},
  {t: 14.0, end: 15.5, fx: 'prop', art: 'con-do', x: -300, y: 1400, w: 540, drift: [1000, 0], bob: 14, sway: 3, sfx: 'droplet'},
  {t: 14.75, end: 15.5, fx: 'tag', text: '⛵ bến đỗ con đò', x: 70, y: 280, bg: '#0ea5e9'},
  {t: 15.57, end: 16.88, fx: 'script', text: 'tinh hoa', size: 190, y: 1200, color: '#e8c04a'},
  {t: 15.55, end: 16.9, fx: 'look', preset: 'glow', target: 'cut'},
  {t: 16.95, end: 17.4, fx: 'slam', text: 'LOCO', size: 410, y: 1000, rot: -8, shadow: '14px 14px 0 #ff2d8a,-14px -14px 0 #00e5ff', from: 1.4, pop: 0.15, layer: 'front', sfx: 'glitch'},
  {t: 16.95, end: 17.4, fx: 'look', preset: 'loco'},
  // ===== CẢNH 5
  {t: 18.2, end: 19.0, fx: 'tag', text: 'anh em cùng lên đồ 🔥', x: 70, y: 280},
  {t: 18.27, end: 18.6, fx: 'flash', sfx: 'whoosh'},
  {t: 19.02, end: 19.64, fx: 'rays'},
  {t: 19.05, end: 19.64, fx: 'slam', text: "LET'S GO", size: 265, y: 1000, layer: 'front', glow: '#a855f7', depth: '#4c1d95', from: 1.6, pop: 0.18, fi: 0, sfx: 'impact'},
  {t: 19.05, end: 19.5, fx: 'zoom', amount: 0.14},
  {t: 19.62, end: 26.45, fx: 'bg', kind: 'sky', warmAt: 23.0, fi: 0.3, fo: 0.2, sfx: 'whoosh-soft'},
  {t: 19.65, end: 22.95, fx: 'script', text: 'lướt trên mây', size: 150, y: 1240, shadow: '0 4px 20px #1e5fa8', sway: 36},
  {t: 23.07, end: 26.4, fx: 'hearts', n: 6},
  {t: 24.9, end: 26.45, fx: 'script', text: 'trao duyên', size: 175, y: 1220, shadow: '0 4px 20px #b8325f'},
  {t: 26.45, end: 27.27, fx: 'iris', x: '44%', y: '29%', sfx: 'whoosh'},
  {t: 26.9, end: 27.27, fx: 'logo', text: 'REEL<span style="color:#e8c04a">CREW</span>', y: 1180, sfx: 'ding'},
];
