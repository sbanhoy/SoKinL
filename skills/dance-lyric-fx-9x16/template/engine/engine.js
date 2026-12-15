// Dance lyric FX engine — dancer full khung 9:16, chữ + hình minh hoạ bật đúng giây của lời bài.
// Dữ liệu: data/auto.js (window.AUTO: beats, duration), data/heads.js (window.HEADS, tuỳ chọn), data/cues.js (window.CFG, window.CUES).
// Toạ độ tính theo khung 1080×1920. render(T) là hàm thuần của T → preview và render cho ra cùng một hình.
(() => {
const W = 1080, H = 1920;
const CFG = Object.assign({duration: (window.AUTO||{}).duration || 30, freezeAt: null, pump: 0.012, beats: (window.AUTO||{}).beats || [],
  base: 'media/base.mp4', cut: (window.AUTO || {}).hasCut === false ? null : 'media/cut.webm', song: 'media/song.m4a', bgColor: '#000', scenes: []}, window.CFG || {});
if ((window.AUTO || {}).hasCut === false) CFG.cut = null; // chưa tách người: không có lớp người, bỏ đổi nền
const CUES = (window.CUES || []).map((c, i) => Object.assign({id: i}, c));
const HEADS = window.HEADS || [];
const $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const win = (T, a, b, fi = 0.12, fo = 0.12) => T < a || T > b ? 0 : Math.min(fi > 0 ? clamp((T - a) / fi) : 1, fo > 0 ? clamp((b - T) / fo) : 1);
const pulse = T => { let p = 0; for (const b of CFG.beats) { const d = T - b; if (d >= 0 && d < 0.3) p = Math.max(p, 1 - d / 0.3); } return p; };
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function mixHex(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }
function head(T) { // [x, y, top] in 1080×1920 px; top = đỉnh đầu (tin cậy nhất)
  const L = HEADS; if (!L.length) return [540, 600, 420];
  if (T <= L[0][0]) return L[0].slice(1);
  for (let i = 1; i < L.length; i++) if (T <= L[i][0]) { const a = L[i - 1], b = L[i], f = (T - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * f); }
  return L[L.length - 1].slice(1);
}
function el(parent, cls, html = '', css = {}) { const e = document.createElement('div'); e.className = 'e ' + (cls || ''); e.innerHTML = html; Object.assign(e.style, css); parent.appendChild(e); return e; }
function art(c) { // html of a prop: c.src (ảnh) hoặc c.art (thư viện PROPS)
  if (c.src) return `<img src="${c.src}" style="width:100%;height:100%;object-fit:contain;display:block">`;
  const p = (window.PROPS || {})[c.art]; if (!p) { console.warn('thiếu hình', c.art); return ''; } return p.html;
}
function ratio(c) { return c.ratio || ((window.PROPS || {})[c.art] || {}).ratio || 1; }

// ---------- text presets ----------
const TEXT = {
  slam:     {font: 'Anton', size: 230, color: '#fff', from: 1.5, pop: 0.2, fi: 0.04, fo: 0.08},
  outline:  {font: 'Anton', size: 160, color: 'transparent', stroke: '5px #fff', from: 0.9, pop: 0.3, fi: 0.1, fo: 0.06},
  script:   {font: 'Playfair', size: 120, color: '#fff6dc', shadow: '0 3px 16px #000c', enter: 'up', fi: 0.12, fo: 0.12},
  vertical: {font: 'Anton', size: 210, color: '#a855f7', vertical: true, enter: 'drop', fi: 0.06, fo: 0.12},
  tag:      {font: 'Tag', size: 52, color: '#fff', bg: '#a855f7', enter: 'pop', fi: 0.06, fo: 0.06},
  logo:     {font: 'Anton', size: 128, color: '#fff', from: 1.25, pop: 0.25, fi: 0.2, fo: 0},
};
function buildText(c) {
  const p = Object.assign({}, TEXT[c.fx], c);
  const css = {fontSize: p.size + 'px', color: p.color, whiteSpace: 'nowrap', lineHeight: p.lh || 1, textAlign: 'center'};
  if (p.font === 'Anton') css.fontFamily = 'Anton';
  if (p.font === 'Playfair') css.font = `italic 700 ${p.size}px 'Playfair Display'`;
  if (p.font === 'Tag') Object.assign(css, {font: `800 ${p.size}px 'Be Vietnam Pro'`, padding: '16px 38px', borderRadius: '999px', background: p.bg});
  if (p.stroke) css.webkitTextStroke = p.stroke;
  const sh = []; if (p.glow) sh.push(`0 0 ${p.glowSize || 40}px ${p.glow}`); if (p.depth) sh.push(`0 12px 0 ${p.depth}`); if (p.shadow) sh.push(p.shadow);
  if (sh.length) css.textShadow = sh.join(',');
  if (p.vertical) css.writingMode = 'vertical-rl';
  if (p.spacing) css.letterSpacing = p.spacing;
  if (p.x == null && !p.vertical && p.font !== 'Tag') Object.assign(css, {left: '0', width: W + 'px'}); else css.left = (p.x ?? 60) + 'px';
  css.top = (p.y ?? 300) + 'px';
  c._p = p; c._e = el(c._layer, '', p.text, css);
}
function drawText(c, T) {
  const p = c._p, d = T - c.t, e = c._e;
  e.style.opacity = win(T, c.t, c.end, p.fi, p.fo);
  let tf = '';
  if (p.from) tf = `scale(${p.from - (p.from - 1) * back(d / (p.pop || 0.2))})`;
  if (p.enter === 'up') tf = `translateY(${(1 - ease(d / 0.4)) * 60}px)`;
  if (p.enter === 'drop') tf = `translateY(${(1 - ease(d / 0.3)) * -500}px)`;
  if (p.enter === 'pop') tf = `scale(${0.6 + 0.4 * back(d / 0.25)})`;
  if (p.wobble) tf += ` rotate(${Math.sin(d * 30) * p.wobble}deg)`;
  if (p.rot) tf += ` rotate(${p.rot}deg)`;
  if (p.sway) tf += ` translateX(${Math.sin(T * 1.5) * p.sway}px)`;
  e.style.transform = tf;
  if (p.shake) FRAME.shake(d, p.shake);
}

// ---------- FX table: build(c) once, draw(c,T) while c.t ≤ T ≤ c.end ----------
const FX = {
  slam: {build: buildText, draw: drawText}, outline: {build: buildText, draw: drawText}, script: {build: buildText, draw: drawText},
  vertical: {build: buildText, draw: drawText}, tag: {build: buildText, draw: drawText}, logo: {build: buildText, draw: drawText},

  // nền thay sau lưng người (cần cut.webm): kind black|color|sky|image|art
  bg: {build(c) {
      const css = {inset: '0'}; let html = '';
      if (c.kind === 'black') css.background = '#000';
      if (c.kind === 'color') css.background = c.color;
      if (c.kind === 'sky') css.background = 'linear-gradient(#5fb2ff,#bfe3ff 60%,#fff2e0)';
      if (c.kind === 'image') html = `<img src="${c.src}" style="width:100%;height:100%;object-fit:cover">`;
      if (c.art) html = art(c);
      c._e = el(c._layer, '', html, css);
      if (c.kind === 'sky' && c.clouds !== 0) c._clouds = [...Array(c.clouds || 5)].map((_, i) => el(c._layer, '', art({art: 'may'}), {width: '600px', height: '210px', top: (110 + i * 270) + 'px', left: '0'}));
    },
    draw(c, T) {
      const o = win(T, c.t, c.end, c.fi ?? 0.25, c.fo ?? 0.15); c._e.style.opacity = o;
      if (c.zoom !== false) c._e.style.transform = `scale(${1.06 - 0.06 * ease((T - c.t) / 0.6)})`;
      if (c.kind === 'sky' && c.warmAt) { const w = clamp((T - c.warmAt) / 0.8); c._e.style.background = `linear-gradient(${mixHex('#5fb2ff', '#ff9a6b', w)},${mixHex('#bfe3ff', '#ffd3a8', w)} 60%,${mixHex('#fff2e0', '#ffe9d1', w)})`; }
      (c._clouds || []).forEach((k, i) => { k.style.opacity = o * 0.95; const x = ((T * 107 * (1 + i * 0.25) + i * 465) % 1790) - 540; k.style.transform = `translateX(${x}px) scale(${0.7 + (i % 3) * 0.25})`; });
      if (c.shadow !== false) FRAME.cutF = FRAME.cutF || 'drop-shadow(0 14px 30px #0007)';
    }},

  // hình minh hoạ bay vào / trôi qua. enter: left|right|top|bottom|pop|spin|fade · drift:[dx,dy] trôi suốt thời gian · bob/sway
  prop: {build(c) { const w = c.w || 300, h = c.h || w / ratio(c);
      c._e = el(c._layer, '', art(c), {left: (c.x ?? (W - w) / 2) + 'px', top: (c.y ?? 400) + 'px', width: w + 'px', height: h + 'px', filter: c.shadow === false ? '' : 'drop-shadow(0 14px 18px #0006)'}); },
    draw(c, T) {
      const d = T - c.t, dur = c.end - c.t, k = ease(d / (c.in || 0.4)); let tx = 0, ty = 0, r = c.rot || 0, s = 1;
      const off = c.dist || 700;
      if (c.enter === 'left') tx = -(1 - k) * off; if (c.enter === 'right') tx = (1 - k) * off;
      if (c.enter === 'top') ty = -(1 - k) * off; if (c.enter === 'bottom') ty = (1 - k) * off;
      if (c.enter === 'pop') s = 0.3 + 0.7 * back(d / 0.3);
      if (c.enter === 'spin') { r += (1 - k) * -260; s = 0.6 + 0.4 * k; }
      if (c.drift) { const f = clamp(d / dur); tx += c.drift[0] * f; ty += (c.drift[1] || 0) * f; }
      if (c.bob) ty += Math.sin(T * 4) * c.bob; if (c.beat) { const pb = pulse(T); ty -= pb * c.beat; s *= 1 + pb * 0.12; }
      if (c.flicker) c._e.style.filter = `drop-shadow(0 0 ${12 + 10 * Math.abs(Math.sin(T * 37))}px #ff9a1a)`; if (c.sway) r += Math.sin(T * (c.swaySpeed || 2)) * c.sway;
      c._e.style.opacity = win(T, c.t, c.end, c.fi ?? 0.12, c.fo ?? 0.15);
      c._e.style.transform = `translate(${tx}px,${ty}px) rotate(${r}deg) scale(${s * (c.scale || 1)})`;
    }},

  // hình bám đầu (nón, vương miện, kính…): cần data/heads.js. headH = đỉnh đầu→cằm (px khung 1080), mặc định 355.
  headprop: {build(c) { c.headH = c.headH || window.HEAD_H || 355; c._w = c.w || 1.77 * c.headH; c._h = c._w / ratio(c);
      c._e = el(c._layer, '', art(c), {left: '0', top: '0', width: c._w + 'px', height: c._h + 'px', transformOrigin: '50% 70%', filter: 'drop-shadow(0 14px 10px #0005)'});
      if (c.strap) c._s = el(c._layer, '', `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="position:absolute;left:0;top:0;overflow:visible"><path class="q1" fill="none" stroke="${c.strap === true ? '#1d1515' : c.strap}" stroke-width="18" stroke-linecap="round"/><path class="q2" fill="none" stroke="#ffffff30" stroke-width="5"/>${c.tassel === false ? '' : '<g class="tua"><rect x="-10" y="-4" width="20" height="9" rx="3" fill="#e8c04a"/><path d="M-9 4 h18 l7 64 h-32z" fill="#c8102e"/><g stroke="#ff5a74" stroke-width="2"><line x1="-7" y1="8" x2="-12" y2="66"/><line x1="0" y1="8" x2="0" y2="68"/><line x1="7" y1="8" x2="12" y2="66"/></g></g>'}</svg>`, {inset: '0'}); },
    draw(c, T) {
      const d = T - c.t, k = ease(d / 0.45), Hd = head(T), fh = c.headH;
      const hx = Hd[0] + (c.dx || 0), top = Hd[2] + (c.dy || 0), rimY = top + 0.2 * fh, chin = top + fh, hw = 0.4 * fh;
      const tilt = (Hd[0] - head(T - 0.1)[0]) * 0.25;
      c._e.style.opacity = win(T, c.t, c.end, 0.08, 0.05);
      c._e.style.transform = `translate(${hx - c._w / 2 + (1 - k) * 680}px,${rimY - c._h * 0.76 + (1 - k) * -570}px) rotate(${(1 - k) * -260 + tilt - 4}deg) scale(${0.7 + 0.3 * k})`;
      if (c._s) { c._s.style.opacity = win(T, c.t + 0.4, c.end, 0.12, 0.05);
        const q = `M${hx - hw} ${rimY - 6} Q${hx - hw * 1.08} ${chin + 60} ${hx} ${chin + 40} Q${hx + hw * 1.08} ${chin + 60} ${hx + hw} ${rimY - 6}`;
        c._s.querySelector('.q1').setAttribute('d', q); c._s.querySelector('.q2').setAttribute('d', q);
        const tu = c._s.querySelector('.tua'); if (tu) tu.setAttribute('transform', `translate(${hx} ${chin + 42}) rotate(${Math.sin(T * 6) * 8}) scale(1.8)`); }
    }},

  // 2 cánh cửa gỗ mở ra (mở đầu video)
  doors: {build(c) { const mk = side => el(c._layer, 'door ' + side); c._l = mk('dl'); c._r = mk('dr'); },
    draw(c, T) { const k = ease((T - c.t - 0.35) / 0.6), o = 1 - clamp((T - c.end + 0.25) / 0.2);
      c._l.style.opacity = c._r.style.opacity = o;
      c._l.style.transform = `perspective(1600px) rotateY(${-100 * k}deg)`; c._r.style.transform = `perspective(1600px) rotateY(${100 * k}deg)`;
      FRAME.camT = FRAME.camT || `scale(${1.04 - 0.04 * k})`; }},

  // màu/hiệu ứng cho video: preset cold|mono|warm|loco|rainbow|glow|shadow|blur ; target base|cut|both
  look: {build() {}, draw(c, T) {
      const d = T - c.t, tg = c.target || 'both'; let f = '';
      if (!CFG.cut && tg === 'cut') return;
      if (c.preset === 'cold') f = 'saturate(.45) hue-rotate(15deg) brightness(.9)';
      if (c.preset === 'mono') f = 'grayscale(1) contrast(1.25)';
      if (c.preset === 'warm') f = 'sepia(.35) saturate(1.3) brightness(1.05)';
      if (c.preset === 'loco') { f = `hue-rotate(${(T * 1400) % 360}deg) saturate(2)`; FRAME.innerT = `scale(${1 + 0.1 * Math.exp(-Math.max(0, d) * 10)})`; }
      if (c.preset === 'rainbow') f = `drop-shadow(0 0 4px #fff) drop-shadow(0 0 14px hsl(${(T * 600) % 360} 100% 60%)) drop-shadow(0 0 28px hsl(${(T * 600 + 120) % 360} 100% 60%))`;
      if (c.preset === 'glow') f = `drop-shadow(0 0 ${c.size || 22}px ${c.color || '#e8c04a99'})`;
      if (c.preset === 'shadow') f = 'drop-shadow(0 0 20px #0009)';
      if (c.preset === 'blur') f = `blur(${c.amount || 4}px)`;
      if (c.filter) f = c.filter;
      if (tg === 'base' || tg === 'both') FRAME.baseF = f; if (tg === 'cut' || tg === 'both') FRAME.cutF = f;
    }},

  // máy quay: shake (rung tắt dần) · punch (zoom giật) · zoom (phồng rồi về, kèm mờ nền)
  shake: {build() {}, draw(c, T) { FRAME.shake(T - c.t, c.amp || 32); }},
  punch: {build() {}, draw(c, T) { const d = T - c.t; FRAME.innerT = `scale(${1 + (c.amount || 0.1) * Math.exp(-Math.max(0, d) * 10)})`; }},
  zoom: {build() {}, draw(c, T) { const d = T - c.t, z = Math.sin(clamp(d / (c.dur || 0.35)) * Math.PI); FRAME.innerT = `scale(${1 + (c.amount || 0.14) * z})`; if (c.blur !== false) FRAME.baseF = `blur(${z * 6}px)`; }},

  flash: {build(c) { c._e = el(c._layer, '', '', {inset: '0', background: c.color || '#fff'}); }, draw(c, T) { c._e.style.opacity = Math.max(0, (c.strength || 0.7) - (T - c.t) * 3); }},
  rays: {build(c) { c._e = el(c._layer, '', '', {left: '-720px', top: '-200px', width: '2520px', height: '2520px', borderRadius: '50%', background: `repeating-conic-gradient(${c.color || '#a855f755'} 0 8deg,#0000 8deg 20deg)`}); },
    draw(c, T) { c._e.style.opacity = win(T, c.t, c.end, 0.05, 0.08); c._e.style.transform = `rotate(${T * 120}deg)`; }},

  // hạt: sparks (burst|twinkle) · smoke · hearts · notes
  sparks: {build(c) { const a = c.area || [100, 260, 880, 700]; c._e = [...Array(c.n || 7)].map((_, i) => el(c._layer, 'spark', '', {left: (a[0] + hash(i + c.id) * a[2]) + 'px', top: (a[1] + hash(i * 7 + c.id) * a[3]) + 'px'})); },
    draw(c, T) { const d = T - c.t; c._e.forEach((s, i) => {
      if (c.mode === 'twinkle') { const ph = (d * 2 + i * 0.37) % 1; s.style.opacity = Math.sin(ph * Math.PI); s.style.transform = `scale(${0.6 + ph * 1.2})`; }
      else { const dd = d - i * 0.05; if (dd < 0) return; s.style.opacity = Math.max(0, 1 - dd / 0.6); s.style.transform = `scale(${0.5 + dd * 3.6}) rotate(${dd * 200}deg)`; } }); }},
  smoke: {build(c) { c._e = [...Array(c.n || 4)].map((_, i) => el(c._layer, 'smoke', '', {left: (i * 270 - 100) + 'px', top: ((c.y ?? 300) + (i % 2) * 140) + 'px'})); },
    draw(c, T) { c._e.forEach((s, i) => { s.style.opacity = 0.8 * win(T, c.t + i * 0.08, c.end, 0.2, 0.1); const d = T - c.t; s.style.transform = `translate(${d * 70 * (i % 2 ? 1 : -1)}px,${-d * 160}px) scale(${1 + d})`; }); }},
  hearts: {build(c) { c._e = [...Array(c.n || 6)].map((_, i) => el(c._layer, '', art({art: c.art || 'trai-tim'}), {width: '110px', height: '100px', left: (90 + i * (900 / (c.n || 6))) + 'px'})); },
    draw(c, T) { c._e.forEach((h, i) => { const ph = ((T - c.t) * 0.45 + i * 0.17) % 1; h.style.opacity = win(T, c.t, c.end, 0.3, 0.2) * Math.sin(ph * Math.PI); h.style.top = (1780 - ph * 1600) + 'px'; h.style.transform = `scale(${0.6 + 0.3 * Math.sin(i)}) rotate(${Math.sin(T * 2 + i) * 15}deg)`; }); }},

  // kết: vòng tròn khép quanh mặt (x,y theo %) — dùng chung với freezeAt trong CFG
  iris: {build(c) { c._e = el(c._layer, '', '', {inset: '0'}); },
    draw(c, T) { const k = ease((T - c.t) / (c.dur || 0.6)), r = 1600 - (1600 - (c.r || 230)) * k;
      c._e.style.opacity = 1; c._e.style.background = `radial-gradient(circle at ${c.x || '50%'} ${c.y || '25%'},#0000 0 ${r}px,${c.color || '#000'} ${r + 3}px)`; }},
};

// ---------- per-frame accumulators ----------
const FRAME = {reset() { this.camT = ''; this.innerT = ''; this.baseF = ''; this.cutF = ''; },
  shake(d, amp) { const s = Math.exp(-Math.max(0, d) * 8) * amp; this.camT = `translate(${Math.sin(d * 90) * s}px,${Math.cos(d * 70) * s}px)`; }};

let vb, vc, cam, inner, back_, front_, all;
function build() {
  const st = $('stage'); st.style.background = CFG.bgColor;
  st.innerHTML = `<div id="cam"><div id="inner"><video id="vbase" muted playsinline preload="auto"></video><div class="layer" id="back"></div><video id="vcut" muted playsinline preload="auto"></video></div><div class="layer" id="front"></div><div class="layer" id="top"></div></div>`;
  vb = $('vbase'); vc = $('vcut'); vb.src = CFG.base; if (CFG.cut) vc.src = CFG.cut; else vc.remove();
  cam = $('cam'); inner = $('inner'); back_ = $('back'); front_ = $('front');
  const LAY = {back: back_, front: front_, top: $('top')};
  const defLayer = {bg: 'back', slam: 'back', outline: 'back', script: 'front', vertical: 'back', rays: 'back', smoke: 'back', tag: 'front', prop: 'front', headprop: 'front', doors: 'front', flash: 'front', sparks: 'front', hearts: 'front', iris: 'top', logo: 'top'};
  CUES.sort((a, b) => (a.z || 0) - (b.z || 0) || a.t - b.t);
  CUES.forEach(c => { if (!FX[c.fx]) { console.warn('fx lạ', c.fx); c._skip = true; return; }
    if (!CFG.cut && c.fx === 'bg') { c._skip = true; return; } // nền thay sẽ che mất người khi chưa có cut.webm
    if (c.end == null) c.end = c.t + (c.dur || 0.8);
    c._layer = LAY[c.layer || defLayer[c.fx] || 'front'] || front_; FX[c.fx].build(c);
  });
  if (!CFG.cut) console.warn('chưa có cut.webm: chữ lớp back hiện đè lên video (không nằm sau người), cue bg bị bỏ qua');
  all = [...document.querySelectorAll('#stage .e')];
}
function render(T) {
  all.forEach(e => e.style.opacity = 0); FRAME.reset();
  for (const c of CUES) if (!c._skip && T >= c.t && T <= c.end) FX[c.fx].draw(c, T);
  const pb = pulse(T); if (!FRAME.camT && pb > 0 && CFG.pump) FRAME.camT = `scale(${1 + pb * CFG.pump})`;
  cam.style.transform = FRAME.camT; inner.style.transform = FRAME.innerT; back_.style.transform = '';
  vb.style.filter = FRAME.baseF || 'none'; if (CFG.cut) vc.style.filter = FRAME.cutF || 'none';
}
const vidT = T => CFG.freezeAt != null ? Math.min(T, CFG.freezeAt) : T;

// ---------- preview UI / render hooks ----------
window.DFX = {CFG, CUES, render};
function fit() { const ph = $('phone'); $('stage').style.transform = `scale(${ph.clientWidth / W})`; }
(async () => {
  build(); addEventListener('resize', fit); fit();
  const song = $('song'); song.src = CFG.song;
  const q = new URLSearchParams(location.search);
  if (location.protocol !== 'file:') { // http.server không hỗ trợ Range → nạp blob để tua được
    await Promise.all([song, vb, vc].filter(e => e.isConnected || e === song).map(async e => { try { const r = await fetch(e.getAttribute('src')); e.src = URL.createObjectURL(await r.blob()); } catch (_) {} }));
  }
  if (q.has('render')) {
    document.body.classList.add('render'); fit();
    const seekTo = (v, t) => new Promise(r => { if (!v.isConnected) return r(); t = Math.max(0, Math.min(t, (v.duration || 999) - 0.001)); if (Math.abs(v.currentTime - t) < 1e-4 && !v.seeking) return r(); const done = () => { v.removeEventListener('seeked', done); r(); }; v.addEventListener('seeked', done); v.currentTime = t; });
    const raf = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    await Promise.all([vb, vc].filter(v => v.isConnected).map(v => v.readyState >= 1 ? 0 : new Promise(r => v.addEventListener('loadedmetadata', r, {once: true}))));
    window.renderAt = async T => { await Promise.all([seekTo(vb, vidT(T)), seekTo(vc, vidT(T))]); render(T); await raf(); return true; };
    await document.fonts.ready; await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    window.__ready = true; return;
  }
  // danh sách cảnh
  const list = $('list'); let loop = null;
  const scenes = CFG.scenes.length ? CFG.scenes : [{a: 0, b: CFG.duration, title: 'Cả video'}];
  scenes.forEach((s, i) => { const b = document.createElement('button'); b.className = 'sc';
    b.innerHTML = `<div class="n">CẢNH ${i + 1} · ${s.a.toFixed(1)}–${s.b.toFixed(1)} s</div><div class="t">${s.title || ''}</div><div class="d">${s.desc || ''}</div>`;
    b.onclick = () => { document.querySelectorAll('.sc').forEach(x => x.classList.toggle('on', x === b)); loop = {a: s.a, b: s.b}; song.currentTime = s.a; song.play(); };
    list.appendChild(b); });
  $('all').onclick = () => { loop = {a: 0, b: CFG.duration}; song.currentTime = 0; song.play(); };
  $('pause').onclick = () => song.paused ? song.play() : song.pause();
  const sl = $('scrub'); sl.max = CFG.duration; sl.oninput = () => { song.pause(); song.currentTime = +sl.value; };
  if (q.get('t') !== null) { song.currentTime = +q.get('t'); document.body.classList.add('shot'); fit(); }
  // chấm giờ bằng phím T (trừ 0,1 s thời gian phản xạ)
  const taps = []; const showTaps = () => { $('taplist').textContent = taps.map(t => t.toFixed(2)).join(', '); };
  addEventListener('keydown', e => { if ((e.key === 't' || e.key === 'T') && !song.paused) { taps.push(Math.max(0, song.currentTime - 0.1)); showTaps(); } });
  if ($('tapcopy')) { $('tapcopy').onclick = () => navigator.clipboard && navigator.clipboard.writeText($('taplist').textContent); $('tapclear').onclick = () => { taps.length = 0; showTaps(); }; }
  const seek = (v, t) => { if (v.isConnected && v.readyState >= 1 && Math.abs(v.currentTime - t) > 0.03 && !v.seeking) v.currentTime = t; };
  (function tick() {
    let T = song.currentTime; if (loop && !song.paused && T >= loop.b) { song.currentTime = loop.a; T = loop.a; }
    seek(vb, vidT(T)); seek(vc, vidT(T)); render(T); $('clock').textContent = `t = ${T.toFixed(2)} s`; if (document.activeElement !== sl) sl.value = T;
    requestAnimationFrame(tick);
  })();
})();
})();
