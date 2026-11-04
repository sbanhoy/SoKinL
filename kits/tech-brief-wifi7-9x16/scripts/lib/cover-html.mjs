// cover-html.mjs: pure part of make-cover.mjs. Validates data/cover.json and turns it into one static HTML page
// (same fonts, style tokens and card classes as the video, so a cover looks like the video it belongs to). No file or browser access here.
const TONES = ["mint", "blue", "amber", "red", "orange", "mute", "ink"];
const KINDS = ["image", "tree", "bars", "code", "slider", "pill"];
export const SIZES = { "1080x1920": [1080, 1920], "1080x1350": [1080, 1350] };

const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const tone = (t, dflt = "mint") => `t-${TONES.includes(t) ? t : dflt}`;

/** font size (px) that keeps `text` on one line of `width` px (Be Vietnam Pro 800 ~0.6 em per char), clamped to min..max */
export function fitSize(text, max, width = 940, min = 40) {
  const chars = Math.max(1, [...String(text)].length);
  return Math.max(min, Math.min(max, Math.floor(width / (chars * 0.6))));
}

/** -> array of error strings (empty = valid). opts.exists(relPath) checks image files when given. */
export function validateCover(c, opts = {}) {
  const e = [];
  const isStr = (v, max) => typeof v === "string" && v.trim().length > 0 && [...v].length <= max;
  if (!c || typeof c !== "object" || Array.isArray(c)) return ["cover.json must be an object"];
  if (!Array.isArray(c.title) || c.title.length < 1 || c.title.length > 2 || !c.title.every((t) => isStr(t, 30))) e.push('"title" must be 1-2 lines of text (each <= 30 characters)');
  if (c.line2 != null) {
    if (!isStr(c.line2?.text, 40)) e.push('"line2.text" must be text (<= 40 characters)');
    if (c.line2?.tone != null && !TONES.includes(c.line2.tone)) e.push(`"line2.tone" must be one of ${TONES.join(", ")}`);
  }
  if (c.bubble != null && !isStr(c.bubble, 28)) e.push('"bubble" must be short text (<= 28 characters)');
  if (c.tape != null && !isStr(c.tape, 40)) e.push('"tape" must be text (<= 40 characters)');
  if (c.wordmark != null && typeof c.wordmark !== "boolean") e.push('"wordmark" must be true or false');
  const v = c.visual;
  if (v != null) {
    if (!v || !KINDS.includes(v.kind)) e.push(`"visual.kind" must be one of ${KINDS.join(", ")}`);
    else if (v.kind === "image") {
      if (!isStr(v.src, 200)) e.push('"visual.src" is required for kind image');
      else if (opts.exists && !opts.exists(v.src)) e.push(`"visual.src" file not found: ${v.src}`);
      if (v.outline != null && !["cutout", "border"].includes(v.outline)) e.push('"visual.outline" must be cutout or border');
    } else if (v.kind === "tree") {
      if (!isStr(v.root, 24)) e.push('"visual.root" is required for kind tree');
      if (!Array.isArray(v.children) || v.children.length < 2 || v.children.length > 3 || !v.children.every((k) => isStr(k.title, 16))) e.push('"visual.children" must be 2-3 items with a title (<= 16 characters)');
    } else if (v.kind === "bars") {
      if (!Array.isArray(v.bars) || v.bars.length < 1 || v.bars.length > 3 || !v.bars.every((b) => isStr(b.label, 24) && Number.isFinite(Number(b.value)) && Number(b.value) >= 0)) e.push('"visual.bars" must be 1-3 items with label and value >= 0');
    } else if (v.kind === "code") {
      if (!Array.isArray(v.lines) || v.lines.length < 1 || v.lines.length > 5) e.push('"visual.lines" must be 1-5 lines');
    } else if (v.kind === "slider") {
      if (!(Number(v.value) >= 0 && Number(v.value) <= 1)) e.push('"visual.value" must be a number from 0 to 1');
      if (!isStr(v.from, 20) || !isStr(v.to, 20)) e.push('"visual.from" and "visual.to" are required for kind slider');
    } else if (v.kind === "pill" && !isStr(v.text, 30)) e.push('"visual.text" is required for kind pill');
  }
  return e;
}

const visualHtml = {
  image: (v) => `<img class="cv-img ${v.outline === "border" ? "border" : "cutout"}" src="${esc(v.src)}" alt="" style="max-width:${Number(v.w) || 700}px;max-height:${Number(v.h) || 640}px">`,
  tree: (v) => `<div class="cv-tree"><span class="tb-pill ${tone(v.tone, "mint")}">${esc(v.root)}</span><i class="cv-stem"></i><div class="cv-kids">${v.children
    .map((k, i) => `<div class="tb-card tb-child ${tone(k.tone, ["mint", "amber", "blue"][i % 3])}"><b>${esc(k.title)}</b>${k.sub ? `<span class="sub">${esc(k.sub)}</span>` : ""}</div>`).join("")}</div></div>`,
  bars: (v) => {
    const max = Math.max(...v.bars.map((b) => Number(b.value)), 1e-9);
    return `<div class="cv-bars">${v.bars.map((b, i) => `<div class="tb-bar ${tone(b.tone, ["mint", "blue", "amber"][i % 3])}"><div class="hd"><span class="lbl">${esc(b.label)}</span><span class="num">${esc(b.text ?? `${b.value}${b.unit ? ` ${b.unit}` : ""}`)}</span></div><div class="track"><i style="width:${Math.round((Number(b.value) / max) * 100)}%"></i></div></div>`).join("")}</div>`;
  },
  code: (v) => `<div class="tb-term cv-term"><div class="bar"><i></i><i></i><i></i><span>${esc(v.title || "terminal")}</span></div><div class="body">${v.lines
    .map((l) => { const o = typeof l === "string" ? { text: l } : l; return `<div class="ln ${tone(o.tone, "ink")}">${esc(o.text)}</div>`; }).join("")}</div></div>`,
  slider: (v) => `<div class="cv-slider ${tone(v.tone, "mint")}"><div class="cv-track"><i class="fill" style="width:${Math.round(Number(v.value) * 100)}%"></i><b class="thumb" style="left:${Math.round(Number(v.value) * 100)}%"></b></div><div class="ends"><span>${esc(v.from)}</span><span>${esc(v.to)}</span></div></div>`,
  pill: (v) => `<span class="tb-pill cv-bigpill ${tone(v.tone, "amber")}">${esc(v.text)}</span>`,
};

const DEFAULT_LOGO = /^assets\/brand\/logo-(dark-bg|light-bg|mark)\.png$/;
/** the brand logo shown next to the wordmark ("" = text only). Same rule as template/scenes/tb-brand-logo.js (a test keeps them identical). */
export function brandLogo(brand, style) {
  const b = brand || {};
  const keys = style === "grid-whiteboard" ? ["logoOnLight", "logoMark"] : ["logoMark", "logo"];
  const isDefaultBrand = (b.name || "AgentVid") === "AgentVid";
  for (const k of keys) {
    const p = typeof b[k] === "string" ? b[k].trim().replaceAll("\\", "/") : "";
    if (p && !(isDefaultBrand && DEFAULT_LOGO.test(p))) return p;
  }
  return "";
}

/** the static page. Paths are relative to the project root (the page is written there). */
export function coverHtml(c, { style, size = "1080x1920", brand = "AgentVid", logo = "", logoOnly = false } = {}) {
  const dims = SIZES[size];
  if (!dims) throw new Error(`size must be one of ${Object.keys(SIZES).join(", ")}`);
  const [w, h] = dims;
  const titleSize = fitSize(c.title.reduce((a, b) => (b.length > a.length ? b : a), ""), 120);
  const line2 = c.line2 ? `<div class="cv-line2 ${tone(c.line2.tone, "amber")}" style="font-size:${fitSize(c.line2.text, 80)}px">${esc(c.line2.text)}</div>` : "";
  const bubble = c.bubble ? `<div class="cv-bubble" style="font-size:${fitSize(c.bubble, 64, 760, 36)}px"><span>${esc(c.bubble)}</span></div>` : "";
  const nameHtml = c.wordmarkMulti ? [...brand].map((ch) => `<i>${esc(ch)}</i>`).join("") : esc(brand);
  const wmInner = logo ? `<img class="wm-logo" src="${esc(logo)}" alt="">${logoOnly ? "" : `<span class="wm-name">${nameHtml}</span>`}` : nameHtml;
  const wm = c.wordmark === false ? "" : `<div id="wordmark"${logo ? ' class="has-logo"' : ""}>${wmInner}</div>`;
  return `<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><title>cover</title>
<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="styles/${esc(style)}.css"><link rel="stylesheet" href="tb-base.css"><link rel="stylesheet" href="tb-scenes.css"><link rel="stylesheet" href="tb-cover.css">
</head><body class="style-${esc(style)}"><div id="root" style="width:${w}px;height:${h}px">
<div id="stage-bg" class="layer"><div id="glow"></div></div>
${wm}
<div class="cv"><div class="cv-title" style="font-size:${titleSize}px">${c.title.map((t) => `<div>${esc(t)}</div>`).join("")}</div>${line2}${bubble}
<div class="cv-visual">${c.visual ? visualHtml[c.visual.kind](c.visual) : ""}</div>${c.tape ? `<div class="cv-tape"><span>${esc(c.tape)}</span></div>` : ""}</div>
</div></body></html>
`;
}
