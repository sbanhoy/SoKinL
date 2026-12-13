/* app.js — deterministic frame renderer cho kit "Giải thích vấn đề cuộc sống" (9:16).
 * Nguyên tắc: KHÔNG dùng CSS transition/animation. Mọi thứ là hàm của thời gian T
 * để mỗi frame chụp ra đều tái lập được (Playwright seek → screenshot).
 */
const D = window.__DATA__;
const TH = D.theme || {};
const W = 1080, H = 1920;
const NS = "http://www.w3.org/2000/svg";
const C = Object.assign({
  bg: "#060B12", land: "#0C151E", block: "#152230", blockEdge: "#1E2E3D", street: "#22323E",
  water: "#05202F", waterHi: "#0A3348", ink: "#0A0C10", cream: "#F5F0E4",
  accent: "#FF6A1A", accent2: "#2FA8E0", warn: "#FFC21A", paper: "#E9E3D4", dim: "#5A6672", white: "#FFFFFF"
}, (TH.palette || {}));

/* ---------------- helpers ---------------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, p) => a + (b - a) * p;
const easeOut = (p) => 1 - Math.pow(1 - clamp(p), 3);
const easeInOut = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const backOut = (p) => { p = clamp(p); const c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

function E(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
function txt(parent, x, y, s, o = {}) {
  const n = E("text", {
    x, y,
    fill: o.fill || C.cream,
    "font-size": o.size || 34,
    "font-weight": o.weight || 800,
    "text-anchor": o.anchor || "start",
    "letter-spacing": o.ls ?? 0,
    "dominant-baseline": o.base || "middle",
    "font-family": o.mono ? "JBM, monospace" : '"BVP", sans-serif',
    opacity: o.opacity ?? 1
  }, parent);
  n.textContent = s;
  return n;
}

/* ---------------- defs ---------------- */
const defs = document.getElementById("defs");
defs.innerHTML = `
  <radialGradient id="gWater" cx="72%" cy="30%" r="95%">
    <stop offset="0%" stop-color="#136F8A"/>
    <stop offset="100%" stop-color="#0A3242"/>
  </radialGradient>
  <linearGradient id="gLand" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0E1A24"/>
    <stop offset="100%" stop-color="#0A141D"/>
  </linearGradient>
  <linearGradient id="gRoute" x1="0" y1="1" x2="1" y2="0">
    <stop offset="0%" stop-color="${C.accent}"/>
    <stop offset="100%" stop-color="${C.warn}"/>
  </linearGradient>
  <linearGradient id="gFadeBot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#060B12" stop-opacity="0"/>
    <stop offset="100%" stop-color="#060B12" stop-opacity="0.92"/>
  </linearGradient>
  <filter id="fGlow" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="11" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="fSoft" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity="0.55"/>
  </filter>
  <filter id="fShadowSm" x="-40%" y="-40%" width="180%" height="180%">
    <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity="0.6"/>
  </filter>
`;

/* ---------------- geography ---------------- */
const worldMap = document.getElementById("world");
const gWater = document.getElementById("water");
const gBlocks = document.getElementById("blocks");
const gStreets = document.getElementById("streets");
const gRoute = document.getElementById("route");
const gStations = document.getElementById("stations");
const gAnno = document.getElementById("annotations");
const gCut = document.getElementById("cutaway");
const gUI = document.getElementById("screen-ui");

const WATER_PATH = "M 690,0 C 748,150 706,300 760,430 C 826,580 752,700 806,830 C 872,990 968,1090 1008,1300 C 1034,1450 1050,1640 1050,1920 L 1080,1920 L 1080,0 Z";

const landBase = E("rect", { x: 0, y: 0, width: W, height: H, fill: "url(#gLand)" });
worldMap.insertBefore(landBase, gWater);
const waterEl = E("path", { d: WATER_PATH, fill: "url(#gWater)" }, gWater);
const waterEdgeEl = E("path", { d: WATER_PATH, fill: "#000", opacity: 0 }, gWater);

// đường bờ sáng nhẹ
const shore = E("path", { d: WATER_PATH, fill: "none", stroke: "#2E8FB0", "stroke-width": 4, opacity: 0.9 }, gWater);
const shoreGlow = E("path", { d: WATER_PATH, fill: "none", stroke: "#1E6E8C", "stroke-width": 16, opacity: 0.35, filter: "url(#fGlow)" }, gWater);

function inWater(x, y) {
  try { return waterEdgeEl.isPointInFill(new DOMPoint(x, y)); } catch (e) { return false; }
}

/* blocks: dải nhà phố so le (không lưới đều), cull phần nằm trên sông */
(function buildBlocks() {
  const g = E("g", { transform: "rotate(-9 540 960)" }, gBlocks);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const rad = (-9 * Math.PI) / 180;
  const toScreen = (cx, cy) => [
    (cx - 540) * Math.cos(rad) - (cy - 960) * Math.sin(rad) + 540,
    (cx - 540) * Math.sin(rad) + (cy - 960) * Math.cos(rad) + 960
  ];
  const rowH = 84;
  for (let gy = -180; gy < H + 240; gy += rowH + 26) {
    let gx = -200 - rnd() * 120;
    while (gx < W + 160) {
      const w = 34 + rnd() * rnd() * 230;
      const h = rowH - 8 + rnd() * 22;
      const x = gx, y = gy + rnd() * 10;
      const cx = x + w / 2, cy = y + h / 2;
      const [sx, sy] = toScreen(cx, cy);
      gx += w + 12 + rnd() * 26;
      if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) continue;
      if (inWater(sx, sy) || inWater(sx + w / 2, sy + h / 2) || inWater(sx + 30, sy + h + 20)) continue;
      const dCenter = Math.hypot(sx - 300, sy - 1400) / 1400;
      const tone = clamp(1 - dCenter * 0.8, 0.3, 1);
      const isPark = rnd() > 0.93;
      const fill = isPark
        ? `rgba(${Math.round(20 + 22 * tone)},${Math.round(48 + 40 * tone)},${Math.round(34 + 22 * tone)},0.95)`
        : `rgba(${Math.round(24 + 36 * tone)},${Math.round(38 + 44 * tone)},${Math.round(52 + 46 * tone)},0.97)`;
      E("rect", { x: x + 4, y: y + 10, width: w, height: h, rx: 6, fill: "#04080D", opacity: 0.75 }, g);
      E("rect", { x, y, width: w, height: h, rx: 4, fill, stroke: "#40607A", "stroke-width": 1.1, "stroke-opacity": 0.5 }, g);
      if (tone > 0.72 && rnd() > 0.6) {
        E("rect", { x: x + w * 0.18, y: y + 6, width: w * 0.26, height: 5, rx: 2, fill: "#7FA6BE", opacity: 0.22 }, g);
      }
    }
  }
  // landmark cao tầng gần trung tâm
  [[236, 1466, 46], [300, 1372, 34], [176, 1386, 28]].forEach(([x, y, sz]) => {
    E("rect", { x: x + 6, y: y - sz * 1.6 + 12, width: sz * 1.6, height: sz * 1.6, rx: 5, fill: "#04080D", opacity: 0.7 }, g);
    E("rect", { x, y: y - sz * 1.6, width: sz * 1.6, height: sz * 1.6, rx: 5, fill: "#33506A" }, g);
    E("rect", { x, y: y - sz * 1.6, width: sz * 1.6, height: sz * 1.6, rx: 5, fill: "none", stroke: "#6E93AD", "stroke-width": 1.6, opacity: 0.8 }, g);
  });

  // đường phố chính + phụ (có đường chéo cắt qua để phá lưới)
  const gs = E("g", { transform: "rotate(-9 540 960)" }, gStreets);
  const roads = [
    { d: "M -200,40 L 1300,1500", w: 14, o: 0.5 },
    { d: "M 1400,-100 L 200,1700", w: 11, o: 0.42 },
    { d: "M -100,760 Q 500,700 1200,880", w: 13, o: 0.5 },
    { d: "M -100,1180 Q 520,1120 1200,1290", w: 10, o: 0.4 },
    { d: "M -100,420 Q 480,380 1200,520", w: 9, o: 0.36 }
  ];
  roads.forEach((r) => E("path", { d: r.d, fill: "none", stroke: "#2F4759", "stroke-width": r.w, opacity: r.o, "stroke-linecap": "round" }, gs));
  // lưới đường giữa các dãy nhà
  for (let y = -180; y < H + 240; y += 100) E("line", { x1: -240, y1: y, x2: W + 220, y2: y, stroke: "#2B4256", "stroke-width": 9, opacity: 0.55 }, gs);
  for (let x = -200; x < W + 220; x += 168) E("line", { x1: x, y1: -240, x2: x, y2: H + 240, stroke: "#283D50", "stroke-width": 7, opacity: 0.5 }, gs);
  // đại lộ dọc tuyến
  E("path", { d: "M 120,1620 C 380,1400 560,1180 700,880 C 780,700 830,520 880,300", fill: "none", stroke: "#3A5468", "stroke-width": 20, "stroke-linecap": "round", opacity: 0.55 }, gs);
})();

/* ---------------- route ---------------- */
const ROUTE = (D.route && D.route.points) || [];
const routePathD = (() => {
  if (!ROUTE.length) return "M 214,1520 L 846,392";
  let d = `M ${ROUTE[0][0]},${ROUTE[0][1]}`;
  for (let i = 1; i < ROUTE.length; i++) {
    const [x0, y0] = ROUTE[i - 1], [x1, y1] = ROUTE[i];
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    d += ` Q ${mx + (y1 - y0) * 0.16},${my - (x1 - x0) * 0.16} ${x1},${y1}`;
  }
  return d;
})();

const routeGlow = E("path", { d: routePathD, fill: "none", stroke: C.accent, "stroke-width": 26, "stroke-linecap": "round", opacity: 0.16, filter: "url(#fGlow)" }, gRoute);
const routeLine = E("path", { d: routePathD, fill: "none", stroke: "url(#gRoute)", "stroke-width": 12, "stroke-linecap": "round", filter: "url(#fGlow)" }, gRoute);
const routeCase = E("path", { d: routePathD, fill: "none", stroke: "#0A1119", "stroke-width": 18, "stroke-linecap": "round", opacity: 0.65 }, gRoute);
routeCase.parentNode.insertBefore(routeCase, routeGlow);

const routeLen = routeLine.getTotalLength();
[routeGlow, routeLine, routeCase].forEach((p) => {
  p.style.strokeDasharray = `${routeLen}`;
  p.style.strokeDashoffset = `${routeLen}`;
});

const STATIONS = (D.route && D.route.stations) || [];
const stationEls = STATIONS.map((s, i) => {
  const pt = routeLine.getPointAtLength(routeLen * clamp(s.at));
  const g = E("g", { transform: `translate(${pt.x},${pt.y})` }, gStations);
  const halo = E("circle", { r: 26, fill: C.accent, opacity: 0.18 }, g);
  const ring = E("circle", { r: 15, fill: C.bg, stroke: C.cream, "stroke-width": 4.5 }, g);
  const core = E("circle", { r: 7, fill: C.accent }, g);
  const lab = null;
  return { g, halo, ring, core, def: s, x: pt.x, y: pt.y };
});

/* ---------------- annotations: dựng sẵn theo beat ---------------- */
const annoGroups = (D.beats || []).map((b, i) => {
  const g = E("g", { opacity: 0 }, gAnno);
  const items = [];
  (b.annotations || []).forEach((a, k) => {
    const delay = a.delay ?? 0.18 + k * 0.16;
    const node = drawAnnotation(a, g);
    if (node) items.push({ node, delay, a });
  });
  return { g, items };
});

function pillWidth(text, size, sub) {
  const longest = Math.max(String(text).length, sub ? String(sub).length * 0.62 : 0);
  return Math.max(120, longest * size * 0.6 + 56);
}

function drawAnnotation(a, parent) {
  const g = E("g", {}, parent);
  if (a.type === "pill") {
    const size = a.size || 40;
    const w = pillWidth(a.text, size, a.sub);
    const h = a.sub ? size * 2.5 : size * 1.9;
    const tone = a.tone || "cream";
    const bg = tone === "accent" ? C.accent : tone === "blue" ? C.accent2 : tone === "ink" ? "#101820" : C.cream;
    const fg = tone === "cream" || tone === "warn" ? C.ink : "#FFFFFF";
    const x = a.x - w / 2, y = a.y - h / 2;
    E("rect", { x, y, width: w, height: h, rx: h / 2.1, fill: bg, stroke: "rgba(255,255,255,0.85)", "stroke-width": 2.5, filter: "url(#fShadowSm)" }, g);
    if (a.sub) {
      txt(g, a.x, y + size * 0.82, a.sub, { size: size * 0.62, weight: 600, anchor: "middle", fill: fg, opacity: 0.72, ls: 2 });
      txt(g, a.x, y + h - size * 0.8, a.text, { size, anchor: "middle", fill: fg, ls: -0.5 });
    } else {
      txt(g, a.x, a.y + 2, a.text, { size, anchor: "middle", fill: fg, ls: -0.5 });
    }
    g._base = { x: a.x, y: a.y };
    g.setAttribute("transform", `translate(0,0)`);
    return g;
  }
  if (a.type === "stat") {
    const size = a.size || 118;
    txt(g, a.x, a.y, a.value, { size, anchor: a.anchor || "middle", fill: a.color || C.cream, ls: -3, filter: "url(#fShadowSm)" });
    if (a.label) txt(g, a.x, a.y + size * 0.82, a.label, { size: size * 0.28, anchor: a.anchor || "middle", fill: "rgba(245,240,228,0.78)", weight: 600, ls: 2.4 });
    return g;
  }
  if (a.type === "callout") {
    const lx = a.tx ?? a.x, ly = a.ty ?? a.y - 90;
    E("path", {
      d: `M ${a.x},${a.y} L ${lx},${ly}`, stroke: C.cream, "stroke-width": 3, opacity: 0.65, fill: "none"
    }, g);
    E("circle", { cx: a.x, cy: a.y, r: 8, fill: C.cream }, g);
    const w = pillWidth(a.text, 30);
    const bx = lx - (a.align === "right" ? w : a.align === "center" ? w / 2 : 0) - 8;
    const by = ly - 30;
    E("rect", { x: bx, y: by, width: w, height: 60, rx: 14, fill: C.cream, filter: "url(#fShadowSm)" }, g);
    txt(g, bx + 26, ly + 1, a.text, { size: 30, fill: C.ink });
    return g;
  }
  if (a.type === "label") {
    txt(g, a.x, a.y, a.text, { size: a.size || 30, anchor: a.anchor || "middle", fill: a.color || "rgba(245,240,228,0.8)", weight: 600, ls: 2 });
    return g;
  }
  if (a.type === "zone") {
    E("rect", { x: a.x, y: a.y, width: a.w, height: a.h, rx: 22, fill: "rgba(6,11,18,0.55)", stroke: "rgba(245,240,228,0.25)", "stroke-width": 2, "stroke-dasharray": "12 10" }, g);
    if (a.text) txt(g, a.x + a.w / 2, a.y + a.h / 2, a.text, { size: 32, anchor: "middle", fill: "rgba(245,240,228,0.72)", weight: 600 });
    return g;
  }
  if (a.type === "arrow") {
    E("path", { d: `M ${a.x1},${a.y1} L ${a.x2},${a.y2}`, stroke: a.color || C.warn, "stroke-width": 6, "stroke-linecap": "round", "stroke-dasharray": "18 14" }, g);
    const ang = Math.atan2(a.y2 - a.y1, a.x2 - a.x1);
    const hx = a.x2, hy = a.y2;
    E("path", {
      d: `M ${hx},${hy} L ${hx - 26 * Math.cos(ang - 0.42)},${hy - 26 * Math.sin(ang - 0.42)} L ${hx - 26 * Math.cos(ang + 0.42)},${hy - 26 * Math.sin(ang + 0.42)} Z`,
      fill: a.color || C.warn
    }, g);
    return g;
  }
  if (a.type === "ruler") {
    E("line", { x1: a.x1, y1: a.y1, x2: a.x2, y2: a.y2, stroke: C.warn, "stroke-width": 4 }, g);
    const n = a.ticks || 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = lerp(a.x1, a.x2, t), y = lerp(a.y1, a.y2, t);
      E("line", { x1: x - 12, y1: y, x2: x + 12, y2: y, stroke: C.warn, "stroke-width": 3, opacity: 0.8 }, g);
    }
    if (a.text) txt(g, (a.x1 + a.x2) / 2 + (a.dx || 0), (a.y1 + a.y2) / 2 + (a.dy || -26), a.text, { size: 30, anchor: "middle", fill: C.warn, mono: true });
    return g;
  }
  if (a.type === "station") {
    const s = stationEls[a.index];
    if (!s) return null;
    const lx = s.x + (a.dx || 170), ly = s.y + (a.dy || -80);
    E("path", { d: `M ${s.x},${s.y} L ${lx},${ly}`, stroke: C.cream, "stroke-width": 3, opacity: 0.7, fill: "none" }, g);
    E("circle", { cx: s.x, cy: s.y, r: 9, fill: C.cream }, g);
    const w = pillWidth(a.text, 30) + 8;
    const right = (a.dx || 0) >= 0;
    const bx = right ? lx + 6 : lx - w - 6;
    E("rect", { x: bx, y: ly - 30, width: w, height: 60, rx: 14, fill: C.cream, filter: "url(#fShadowSm)" }, g);
    txt(g, bx + w / 2, ly + 1, a.text, { size: 30, anchor: "middle", fill: C.ink });
    return g;
  }
  if (a.type === "svg") {
    g.innerHTML = a.html || "";
    return g;
  }
  return null;
}

/* ---------------- cutaway (mặt cắt cơ chế) ---------------- */
function buildCutaway(group) {
  const g = E("g", { opacity: 0 }, group);
  const baseY = 620;            // mặt đất
  const earthH = 900;
  const scale = 10;             // 1 m = 10 px (thước chỉ để đọc tỷ lệ, không phải số đo dự án)

  // --- khối đất (không viền card, tràn ngang) ---
  const earth = E("g", {}, g);
  E("rect", { x: -40, y: baseY, width: W + 80, height: earthH, fill: "#0B1219" }, earth);
  const bands = [
    { y: 0, h: 74, fill: "#2A3644", label: "ĐẤT ĐẮP" },
    { y: 74, h: 150, fill: "#26302C", label: "SÉT" },
    { y: 224, h: 180, fill: "#1D2B26", label: "CÁT" },
    { y: 404, h: 216, fill: "#16211E", label: "SỎI — NƯỚC NGẦM" },
    { y: 620, h: 240, fill: "#101A19", label: "" }
  ];
  bands.forEach((L) => E("rect", { x: -40, y: baseY + L.y, width: W + 80, height: L.h, fill: L.fill, opacity: 0.95 }, earth));
  bands.forEach((L, i) => {
    if (i === 0) return;
    E("line", { x1: -40, y1: baseY + L.y, x2: W + 40, y2: baseY + L.y, stroke: "rgba(255,255,255,0.10)", "stroke-width": 2 }, earth);
  });
  // texture chấm cho đất
  for (let i = 0; i < 220; i++) {
    const x = Math.sin(i * 12.9898) * 43758.5453 % 1;
    const y = Math.sin(i * 78.233) * 12345.6789 % 1;
    const px = ((x + 1) % 1) * W, py = baseY + ((y + 1) % 1) * earthH;
    E("circle", { cx: px, cy: py, r: 1.6, fill: "#FFFFFF", opacity: 0.07 }, earth);
  }

  // --- mặt đường ---
  const road = E("g", {}, g);
  E("rect", { x: -40, y: baseY - 52, width: W + 80, height: 52, fill: "#1B2836" }, road);
  E("line", { x1: -40, y1: baseY + 1, x2: W + 40, y2: baseY + 1, stroke: "#3D5468", "stroke-width": 4 }, road);
  for (let x = 0; x < W; x += 92) E("rect", { x, y: baseY - 26, width: 46, height: 5, rx: 2, fill: "#4A6376", opacity: 0.8 }, road);
  // xe + cây
  [[120, "#FF6A1A"], [620, "#E9E3D4"], [840, "#2FA8E0"]].forEach(([x, col]) => {
    E("rect", { x, y: baseY - 44, width: 54, height: 24, rx: 8, fill: col, opacity: 0.95 }, road);
    E("rect", { x: x + 10, y: baseY - 54, width: 32, height: 12, rx: 6, fill: col, opacity: 0.8 }, road);
  });
  [[300, 1], [520, 0.85], [960, 0.9]].forEach(([x, o]) => {
    E("rect", { x: x - 4, y: baseY - 82, width: 8, height: 34, fill: "#2E4234", opacity: o }, road);
    E("circle", { cx: x, cy: baseY - 96, r: 24, fill: "#2F6B4F", opacity: o }, road);
  });

  // --- nhà ga ngầm 3 tầng ---
  const st = E("g", {}, g);
  const boxW = 520, boxX = 300, boxY = baseY + 130, boxH = 330;
  E("rect", { x: boxX, y: boxY, width: boxW, height: boxH, rx: 10, fill: "#0D1620", stroke: C.accent, "stroke-width": 4 }, st);
  const floors = [
    { label: "SẢNH VÉ", h: 110 },
    { label: "KỸ THUẬT", h: 100 },
    { label: "KE GA", h: 120 }
  ];
  let fy = boxY;
  floors.forEach((f, i) => {
    if (i > 0) E("line", { x1: boxX, y1: fy, x2: boxX + boxW, y2: fy, stroke: C.accent, "stroke-width": 3, opacity: 0.7 }, st);
    txt(st, boxX + 26, fy + f.h / 2 + 2, f.label, { size: 27, fill: "rgba(245,240,228,0.82)", ls: 2, weight: 600 });
    fy += f.h;
  });
  // cột + ke tàu
  for (let i = 1; i <= 4; i++) {
    const cx = boxX + (boxW / 5) * i;
    E("line", { x1: cx, y1: boxY + 6, x2: cx, y2: boxY + boxH - 26, stroke: "rgba(255,255,255,0.14)", "stroke-width": 3 }, st);
  }
  // ke ga + đoàn tàu
  E("rect", { x: boxX + 96, y: boxY + 296, width: 320, height: 12, rx: 4, fill: "#5D7C92", opacity: 0.9 }, st);
  E("rect", { x: boxX + 150, y: boxY + 262, width: 210, height: 34, rx: 12, fill: "#E9E3D4", opacity: 0.95 }, st);
  E("rect", { x: boxX + 168, y: boxY + 272, width: 44, height: 14, rx: 4, fill: "#1B2836" }, st);
  E("rect", { x: boxX + 226, y: boxY + 272, width: 44, height: 14, rx: 4, fill: "#1B2836" }, st);
  E("rect", { x: boxX + 284, y: boxY + 272, width: 44, height: 14, rx: 4, fill: "#1B2836" }, st);
  txt(st, boxX + boxW / 2, boxY - 26, "GA NGẦM", { size: 30, anchor: "middle", fill: C.accent, ls: 5 });

  // --- đường dóng độ sâu ---
  const guides = E("g", {}, g);
  E("line", { x1: boxX - 60, y1: baseY, x2: boxX - 60, y2: boxY + boxH, stroke: "rgba(255,194,26,0.45)", "stroke-width": 3, "stroke-dasharray": "10 10" }, guides);
  E("line", { x1: boxX - 60, y1: boxY + boxH, x2: boxX, y2: boxY + boxH, stroke: "rgba(255,194,26,0.45)", "stroke-width": 3, "stroke-dasharray": "10 10" }, guides);

  // --- thước đo có số ---
  const ruler = E("g", {}, g);
  const rx = 132;
  E("line", { x1: rx, y1: baseY, x2: rx, y2: baseY + 340, stroke: C.warn, "stroke-width": 4 }, ruler);
  for (let m = 0; m <= 34; m += 2) {
    const y = baseY + m * scale;
    const major = m % 10 === 0;
    E("line", { x1: rx - (major ? 20 : 10), y1: y, x2: rx + (major ? 20 : 10), y2: y, stroke: C.warn, "stroke-width": major ? 4 : 2, opacity: major ? 1 : 0.6 }, ruler);
    if (major) txt(ruler, rx + 30, y + 1, m === 0 ? "0 m" : `-${m} m`, { size: 26, fill: C.warn, mono: true });
  }
  return { g, st, ruler, cityG: road, guides, earth };
}
const CUT = buildCutaway(gCut);

/* ---------------- mascot ---------------- */
const mascot = document.getElementById("mascot");
mascot.innerHTML = `
<svg viewBox="0 0 330 360" width="330" height="360">
  <g id="mBody">
    <ellipse cx="176" cy="346" rx="104" ry="14" fill="#000" opacity="0.35"/>
    <path d="M120 250 q-6 60 4 92 l34 0 q6 -40 2 -70 z" fill="#1F3A5A"/>
    <path d="M196 258 q6 56 0 84 l34 0 q8 -46 2 -84 z" fill="#1B3350"/>
    <rect x="112" y="176" width="120" height="104" rx="30" fill="#2F6B4F"/>
    <rect x="112" y="176" width="120" height="14" rx="7" fill="#FF6A1A"/>
    <rect x="112" y="214" width="120" height="12" rx="6" fill="#FFC21A" opacity="0.9"/>
    <circle cx="172" cy="118" r="58" fill="#F2C9A0"/>
    <path d="M114 106 a58 58 0 0 1 116 0 q-20 -26 -58 -26 q-38 0 -58 26" fill="#2FA8E0"/>
    <path d="M104 104 q68 -20 136 0 l0 -10 q-68 -24 -136 0 z" fill="#1B7FA8"/>
    <circle cx="152" cy="120" r="6" fill="#101820"/>
    <circle cx="194" cy="120" r="6" fill="#101820"/>
    <path d="M158 142 q14 12 28 0" stroke="#B4763F" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M96 196 q-26 6 -30 42 l30 6 z" fill="#F2C9A0"/>
    <path d="M248 196 q30 2 32 44 l-28 4 z" fill="#F2C9A0"/>
    <g id="mTicket" transform="translate(232 250) rotate(-12)">
      <rect x="-42" y="-28" width="84" height="56" rx="8" fill="#F5F0E4" stroke="#0A0C10" stroke-width="3"/>
      <text x="0" y="8" font-family="BVP" font-size="24" font-weight="800" fill="#0A0C10" text-anchor="middle">GA</text>
    </g>
  </g>
</svg>`;

/* ---------------- banner / captions ---------------- */
const bannerEl = document.getElementById("banner");
const bannerText = document.getElementById("banner-text");
const bannerTab = document.getElementById("banner-tab");
const capEl = document.getElementById("captions");
const capBand = document.getElementById("capband");
const bigEl = document.getElementById("big");
const bigL1 = bigEl.querySelector(".line1");
const bigL2 = bigEl.querySelector(".line2");
const VARIANTS = (TH.banner && TH.banner.variants) || {};
let lastBeat = -1;

function applyBanner(b) {
  const v = VARIANTS[b.variant || "ticket"] || VARIANTS.ticket || {};
  const bg = v.bg === "warn" ? C.warn : v.bg === "paper" ? C.paper : v.bg === "white" ? "#fff" : C.cream;
  const tab = v.tab === "ink" ? "#101820" : v.tab === "accent2" ? C.accent2 : C.accent;
  bannerEl.querySelector(".txt").style.background = bg;
  bannerEl.querySelector(".tab").style.background = tab;
  bannerTab.textContent = b.tab || v.label || "SỐ";
  bannerText.textContent = b.text || "";
  bannerEl.style.display = (b.text || "") === "" ? "none" : "flex";
  const L = (b.text || "").length;
  const fs = L > 22 ? 42 : L > 19 ? 48 : L > 16 ? 54 : L > 13 ? 60 : 68;
  bannerEl.querySelector(".txt").style.fontSize = fs + "px";
}

/* ---------------- main render ---------------- */
const BEATS = D.beats || [];
const CAPS = D.captions || [];

function cameraFor(b) {
  const c = b.camera || {};
  return { cx: c.cx ?? 540, cy: c.cy ?? 960, s: c.s ?? 1 };
}

function beatAt(T) {
  for (let i = 0; i < BEATS.length; i++) if (T < BEATS[i].t1) return i;
  return BEATS.length - 1;
}

function applyCamera(cam) {
  const tx = W / 2 - cam.cx * cam.s;
  const ty = H / 2 - cam.cy * cam.s;
  worldMap.setAttribute("transform", `translate(${tx.toFixed(3)},${ty.toFixed(3)}) scale(${cam.s.toFixed(4)})`);
}

function seek(T) {
  const bi = beatAt(T);
  const b = BEATS[bi];
  if (!b) return;
  const lt = T - b.t0;
  const dur = Math.max(0.001, b.t1 - b.t0);
  const u = clamp(lt / dur);

  // camera: nội suy từ beat trước
  const prev = bi > 0 ? cameraFor(BEATS[bi - 1]) : cameraFor(b);
  const cur = cameraFor(b);
  const camP = easeInOut(clamp(lt / 1.1));
  const cam = {
    cx: lerp(prev.cx, cur.cx, camP),
    cy: lerp(prev.cy, cur.cy, camP),
    s: lerp(prev.s, cur.s, camP)
  };
  // drift rất nhẹ để khung không chết
  const drift = (TH.motion && TH.motion.cameraDrift) || 0.04;
  cam.s *= 1 + drift * u * 0.5;
  applyCamera(cam);

  // banner
  if (bi !== lastBeat) { applyBanner(b.banner || {}); lastBeat = bi; }
  const bIn = easeOut(clamp(lt / 0.34));
  bannerEl.style.opacity = String(bIn);
  bannerEl.style.transform = `translateY(${(1 - bIn) * -22}px) scale(${0.94 + 0.06 * bIn})`;

  // route reveal
  const prevR = bi > 0 ? clamp(BEATS[bi - 1].routeReveal ?? 1) : 0;
  const curR = clamp(b.routeReveal ?? 1);
  const rev = lerp(prevR, curR, easeInOut(clamp(lt / 1.4)));
  [routeGlow, routeLine, routeCase].forEach((p) => (p.style.strokeDashoffset = `${routeLen * (1 - rev)}`));

  // stations
  stationEls.forEach((s, i) => {
    const at = clamp(s.def.at ?? i / 10);
    const v = clamp((rev - at - 0.02) / 0.06);
    s.ring.style.opacity = String(v);
    s.core.style.opacity = String(v);
    s.halo.style.opacity = String(v * 0.18);
  });

  // annotations
  annoGroups.forEach((ag, i) => {
    if (i !== bi) { ag.g.setAttribute("opacity", "0"); return; }
    const exitP = clamp((T - (b.t1 - 0.24)) / 0.24);
    ag.items.forEach((it) => {
      const p = clamp((lt - it.delay) / 0.4);
      const e = backOut(p);
      const op = clamp(p * 1.6) * (1 - exitP);
      it.node.setAttribute("opacity", String(op));
      const a = it.a;
      if (a.type === "pill") {
        it.node.setAttribute("transform", `translate(0,${(1 - e) * 26}) scale(${0.9 + 0.1 * e})`);
        it.node.style.transformOrigin = `${a.x}px ${a.y}px`;
      } else if (a.type === "stat" || a.type === "label" || a.type === "callout") {
        it.node.setAttribute("transform", `translate(0,${(1 - e) * 22})`);
      }
    });
    ag.g.setAttribute("opacity", String(1 - exitP * 0.9));
  });

  // làm mờ nền khi cần chữ to
  if (b.dimWorld) {
    const dp = easeInOut(clamp(lt / 0.7));
    worldMap.setAttribute("opacity", String(1 - dp * 0.68));
  } else if (b.mode !== "cutaway") {
    worldMap.setAttribute("opacity", "1");
  }

  // cutaway
  const isCut = b.mode === "cutaway";
  CUT.g.setAttribute("opacity", String(isCut ? easeOut(clamp(lt / 0.5)) : 0));
  if (isCut) {
    const p = easeInOut(clamp((lt - 0.2) / 0.9));
    CUT.st.setAttribute("opacity", String(easeOut(clamp((lt - 0.35) / 0.7))));
    CUT.st.setAttribute("transform", `translate(0,${(1 - backOut(clamp((lt - 0.35) / 0.8))) * 40})`);
    CUT.ruler.setAttribute("opacity", String(easeOut(clamp((lt - 0.7) / 0.6))));
    CUT.cityG.setAttribute("opacity", String(1 - p * 0.35));
    gAnno.setAttribute("opacity", String(1 - p));
    gStations.setAttribute("opacity", String(1 - p * 0.7));
    gRoute.setAttribute("opacity", String(1 - p * 0.55));
    worldMap.setAttribute("opacity", String(1 - p * 0.94));
  } else {
    gAnno.setAttribute("opacity", "1");
    gStations.setAttribute("opacity", "1");
    gRoute.setAttribute("opacity", "1");
    worldMap.setAttribute("opacity", "1");
  }

  // big punch text
  const hasBig = !!b.big;
  const bOut = clamp((T - b.t1 + 0.3) / 0.3);
  if (hasBig) {
    const p = clamp((lt - 0.18) / 0.5);
    bigEl.style.opacity = String(easeOut(p) * (1 - bOut));
    bigL1.textContent = b.big.line1 || "";
    bigL2.textContent = b.big.line2 || "";
    bigEl.style.transform = `translateY(${(1 - easeOut(p)) * 30}px)`;
  } else {
    bigEl.style.opacity = "0";
  }

  // mascot
  const m = b.mascot;
  if (m) {
    const p = backOut(clamp((lt - (m.delay ?? 0.2)) / 0.55));
    mascot.style.opacity = String(clamp(p));
    mascot.style.transform = `translate(${(1 - clamp(p)) * 60}px, ${(1 - clamp(p)) * 80}px) scale(${0.82 + 0.18 * clamp(p)})`;
    mascot.style.filter = m.gray ? "grayscale(0.7) brightness(0.8)" : "none";
  } else {
    mascot.style.opacity = "0";
  }

  // captions
  const cap = CAPS.find((c) => T >= c.t0 && T < c.t1);
  if (cap) {
    const cp = clamp((T - cap.t0) / 0.12);
    capEl.textContent = cap.text;
    capEl.style.opacity = String(clamp(cp * 1.4));
    capEl.style.transform = `translateY(${(1 - easeOut(cp)) * 14}px)`;
    capBand.style.opacity = String(clamp(cp * 1.2) * 0.9);
  } else {
    capEl.style.opacity = "0";
    capBand.style.opacity = "0";
  }
}

window.__seek = seek;
window.__meta = { total: D.meta ? D.meta.total : BEATS[BEATS.length - 1].t1, fps: (TH.frame && TH.frame.fps) || 30 };
document.fonts.ready.then(() => {
  seek(0);
  window.__ready = true;
});
