// Shared helpers for every product-promo scene (loaded once by index.html, before any sub-composition mounts).
// Data comes from window.__PROMO (data/product.json, normalised) and window.__SLOTS (scene timing), both injected into
// index.html by scripts/build-promo.mjs — scenes never fetch anything at render time.
// Scenes build and register their timeline synchronously; only text fitting waits for fonts (font size never feeds a tween).
(function () {
  const root = () => document.getElementById("root");
  const cssVar = (name) => getComputedStyle(root()).getPropertyValue(name).trim();
  const family = (name) => cssVar(name).split(",")[0].replace(/["']/g, "").trim();

  const fitJobs = [];
  let fontsLoaded = null;
  const loadFonts = () => {
    if (fontsLoaded) return fontsLoaded;
    const faces = [["--display", "700"], ["--display", "600"], ["--display", "800"], ["--display", "900"], ["--display", "italic 500"], ["--mono", "400"], ["--sans", "900"], ["--sans", "800"], ["--sans", "600"], ["--sans", "400"]]
      .map(([v, w]) => `${w} 40px "${family(v)}"`);
    fontsLoaded = document.fonts
      ? Promise.all(faces.map((f) => document.fonts.load(f, "Aăâđêôơư").catch(() => null))).then(() => document.fonts.ready)
      : Promise.resolve();
    fontsLoaded.then(() => fitJobs.forEach((job) => job()));
    return fontsLoaded;
  };

  // Width of a single line in the font it is drawn in, letter-spacing (em) included, measured on a canvas so it does not
  // depend on layout, transforms or the hyperframes helper (which ignores letter-spacing and text-transform).
  const ctx = document.createElement("canvas").getContext("2d");
  const textWidth = (text, size, weight, fam, spacing) => {
    ctx.font = `${weight} ${size}px "${fam}"`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${spacing * size}px`;
    const w = ctx.measureText(text).width;
    return "letterSpacing" in ctx ? w : w + Array.from(text).length * spacing * size;
  };
  const measure = (text, { base, min, maxWidth, weight, fontVar, spacing = 0 }) => {
    if (!text) return base;
    const fam = family(fontVar);
    let size = base;
    for (let pass = 0; pass < 4; pass++) {           // widths are not exactly linear (hinting): converge in a few passes
      const w = textWidth(text, size, weight, fam, spacing);
      if (w <= maxWidth || size <= min) break;
      size = Math.max(min, Math.floor(size * (maxWidth / w) * 100) / 100);
    }
    return Math.min(base, size);
  };

  const lum = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!m) return 0;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const PP = {
    data: () => window.__PROMO || {},
    shop: () => (window.__PROMO || {}).shop || {},
    products: () => (window.__PROMO || {}).products || [],
    slots: () => window.__SLOTS || { scenes: [] },
    slot: (id) => (window.__SLOTS?.scenes || []).find((s) => s.id === id) || { start: 0, duration: 0 },
    look: () => root().dataset.style || "night-block",
    cssVar,
    family,
    lum,
    // readable text colour on a background colour (#rrggbb): dark ink on light, white on dark
    onColor: (bg) => (lum(bg) > 0.3 ? "#101412" : "#ffffff"),
    // pastel-band card backgrounds in turn: brand field, cream, then the band colours
    // ô đầu là NỀN brand field: đọc vai trò paper để Style FrameJam đổi được (fallback vẫn là accent brand)
    cardColors: () => ["--t6-paper", "--cream", "--c2", "--c1", "--c3", "--c4"].map(cssVar),

    rnd(seed) {
      let s = seed | 0;
      return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },

    chars: (text) => Array.from(String(text || "").normalize("NFC")),

    splitChars(el, text) {
      el.textContent = "";
      for (const c of PP.chars(text)) {
        const s = document.createElement("span");
        if (c === " ") s.className = "sp";
        else { s.className = "ch"; s.textContent = c; }
        el.appendChild(s);
      }
      return Array.from(el.querySelectorAll(".ch"));
    },

    // <img> created only when a source is named (an empty <img> counts as duplicate media)
    img(parent, src, cls, alt) {
      if (!src) return null;
      const i = document.createElement("img");
      i.src = src; i.alt = alt || ""; if (cls) i.className = cls;
      parent.appendChild(i);
      return i;
    },

    // shop logo for a canvas colour: light canvases use logoOnLight when given, else the light logo is darkened
    logoFor(canvasHex) {
      const shop = PP.shop();
      const light = lum(canvasHex) > 0.3;
      if (light && shop.logoOnLight) return { src: shop.logoOnLight, filter: "" };
      return { src: shop.logo || "", filter: light && shop.logo ? "brightness(0.18)" : "" };
    },

    // text with one highlighted part (<em>), built from text nodes: shop-written strings never become markup
    setHighlighted(el, text, part) {
      el.textContent = "";
      const at = part ? String(text).indexOf(part) : -1;
      if (at < 0) { el.textContent = text; return el; }
      el.append(document.createTextNode(text.slice(0, at)));
      const em = document.createElement("em"); em.textContent = part; el.append(em);
      el.append(document.createTextNode(text.slice(at + part.length)));
      return el;
    },

    // Shrink single-line texts until the widest fits maxWidth; a group shares one size. Re-runs once fonts loaded.
    // `spacing` = letter-spacing in em, `texts` = the strings as drawn (e.g. upper-cased) when they differ from textContent
    fit(els, { base, min = Math.round(base * 0.4), maxWidth, weight = 800, fontVar = "--sans", texts, spacing = 0 } = {}) {
      const list = Array.isArray(els) ? els : [els];
      const job = () => {
        const size = Math.min(...list.map((el, i) => measure((texts && texts[i]) ?? el.textContent, { base, min, maxWidth, weight, fontVar, spacing })));
        for (const el of list) el.style.fontSize = `${size}px`;
      };
      job();
      fitJobs.push(job);
      loadFonts();
    },

    // Signature watermark: bind to main timeline if MotionKit.brand is loaded
    brand(tl) {
      if (window.__sigWired) return;
      window.__sigWired = true;
      if (window.MotionKit && window.MotionKit.brand) {
        const $ = (s, r = document) => (typeof s === "string" ? r.querySelector(s) : s);
        const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
        const kit = { tl, $, $$ };
        MotionKit.brand(kit);
      }
    },
  };

  window.addEventListener("DOMContentLoaded", () => {
    if (window.__timelines?.main && !window.__sigWired) {
      PP.brand(window.__timelines.main);
    }
  });

  window.PP = PP;
})();
