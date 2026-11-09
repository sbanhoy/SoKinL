// Safe content layout is resolved before widgets build; fitting never clips text or scales the canvas.
(function () {
  const K = window.ExplainerKit;
  // A theme opts in with runtime.safeZoneDefault = a preset name; runtime.safeLayout may override band heights.
  const enabled = Boolean(K.theme?.safeZoneDefault);
  const band = { title: 220, notes: 310, captions: 120, footer: 44, gap: 20, ...(K.theme?.safeLayout || {}) };
  const sides = ["top", "right", "bottom", "left"];
  function resolve(config = {}) {
    if (!config || typeof config !== "object" || Array.isArray(config)) throw new Error("safeZone: expected an object");
    const preset = config.preset === undefined ? (K.theme?.safeZoneDefault || "universal") : config.preset;
    const base = window.ExplainerSafeZonePresets[preset];
    if (typeof preset !== "string" || (!base && preset !== "custom")) throw new Error(`safeZone.preset: unknown preset ${preset}`);
    const overrides = config.insets === undefined ? {} : config.insets;
    if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) throw new Error("safeZone.insets: expected an object");
    if (Object.keys(config).some(key => !["preset", "insets", "guides"].includes(key)) || Object.keys(overrides).some(key => !sides.includes(key))) throw new Error("safeZone: unknown configuration field");
    const insets = { ...base, ...overrides };
    sides.forEach(side => {
      if (!Number.isInteger(insets[side]) || insets[side] < 0) throw new Error(`safeZone.insets.${side}: expected a nonnegative integer pixel value`);
    });
    if ("guides" in config && typeof config.guides !== "boolean") throw new Error("safeZone.guides: expected a boolean");
    const width = 1080 - insets.left - insets.right, height = 1920 - insets.top - insets.bottom;
    if (width < 640 || height < 1180) throw new Error(`safeZone: ${width}x${height} leaves too little readable space; require at least 640x1180`);
    return { ...insets, width, height, preset, guides: config.guides === true };
  }
  const fitters = [];
  function setup() {
    if (!enabled) {
      if (window.SCRIPT.safeZone !== undefined) throw new Error("safeZone: publication bounds need a theme with runtime.safeZoneDefault");
      return K.bounds = { top: 0, right: 0, bottom: 0, left: 0, width: 1080, height: 1920, preset: "legacy", guides: false };
    }
    const b = K.bounds = resolve(window.SCRIPT.safeZone);
    const layoutStyles = document.getElementById("publication-layout-styles");
    if (layoutStyles) layoutStyles.media = "all";
    const root = document.getElementById("root");
    root.classList.add("safe-layout");
    const { title, notes, captions, footer, gap } = band;
    const card = b.height - title - notes - captions - footer - gap * 4;
    const values = { "safe-left": b.left, "safe-top": b.top, "safe-width": b.width, "safe-height": b.height,
      "title-height": title, "card-top": b.top + title + gap, "card-height": card,
      "notes-top": b.top + title + gap * 2 + card, "notes-height": notes,
      "caption-top": 1920 - b.bottom - footer - gap - captions, "footer-top": 1920 - b.bottom - footer };
    Object.entries(values).forEach(([name, value]) => root.style.setProperty(`--${name}`, `${value}px`));
    if (b.guides) {
      const guide = K.h("div", "safe-zone-guide", root);
      guide.setAttribute("aria-hidden", "true");
    }
    return b;
  }
  function fitLater(fn) { if (enabled) fitters.push(fn); }
  // Legacy full-canvas hooks (intro/outro drawn for the whole 1080x1920 frame) render inside a .hook-fit box. Once,
  // after every widget exists, the union of their visible text and images at the audit's sample times is scaled (never
  // up) and centred into the safe bounds above the captions. One transform per hook leaves the hook's own choreography untouched.
  // A hook element mid "slam" (scaled up more than 5% by its entrance tween) is a momentary overshoot: it does not size
  // the fit and the audit lets it cross the bounds while it shrinks into place.
  function slamming(el) {
    let m = new DOMMatrixReadOnly();
    for (let p = el; p && !p.classList.contains("hook-fit"); p = p.parentElement) {
      const t = getComputedStyle(p).transform;
      if (t && t !== "none") m = new DOMMatrixReadOnly(t).multiply(m);
    }
    const sum = m.m11 ** 2 + m.m12 ** 2 + m.m21 ** 2 + m.m22 ** 2, det = m.m11 * m.m22 - m.m12 * m.m21;
    return Math.sqrt((sum + Math.sqrt(Math.max(0, sum * sum - 4 * det * det))) / 2) > 1.05;
  }
  function fitHook(box, section) {
    if (box.dataset.fitted) return;
    box.dataset.fitted = "1";
    box.style.transform = "none";
    const root = document.getElementById("root").getBoundingClientRect(), z = root.width / 1080;
    const times = K.diagnostics.sampleTimes().filter(t => t >= section.start && t < section.start + section.dur);
    const original = K.tl.time();
    let u = null;
    try {
      for (const t of times) {
        K.tl.seek(t, false);
        box.querySelectorAll("*").forEach(el => {
          const meaningful = el.tagName === "IMG" || (el.tagName === "svg" && !el.parentElement.closest("svg")) ||
            [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
          if (!meaningful || !K.diagnostics.visible(el) || slamming(el)) return;
          const r = el.getBoundingClientRect();
          // Only the on-canvas part counts: an element still flying in from off-screen is not seen yet.
          const c = { l: Math.max(0, (r.left - root.left) / z), t: Math.max(0, (r.top - root.top) / z),
            r: Math.min(1080, (r.right - root.left) / z), b: Math.min(1920, (r.bottom - root.top) / z) };
          if (c.r <= c.l || c.b <= c.t) return;
          u = u ? { l: Math.min(u.l, c.l), t: Math.min(u.t, c.t), r: Math.max(u.r, c.r), b: Math.max(u.b, c.b) } : c;
        });
      }
    } finally { K.tl.seek(original, false); }
    if (!u) return;
    // Target = the safe bounds above the caption band and footer, so narration captions never cover the hook.
    const b = K.bounds, w = u.r - u.l, hgt = u.b - u.t;
    const room = b.height - band.captions - band.footer - band.gap * 2;
    const k = Math.min(1, b.width / w, room / hgt);
    const tx = b.left + (b.width - k * w) / 2 - k * u.l, ty = b.top + (room - k * hgt) / 2 - k * u.t;
    box.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})`;
    // runtime.creditUnscaled: the source line is drawn inside the scaled box, so it would shrink with the hook (~20 px on screen, under the
    // 28 px floor hyperframes check wants). Counter-scale it: footer strip position, safe width and 28 px as seen on screen.
    if (K.theme.creditUnscaled) {
      const footerTop = 1920 - b.bottom - band.footer;
      box.querySelectorAll(".credit").forEach((el) => {
        Object.assign(el.style, { left: `${((b.left - tx) / k).toFixed(1)}px`, right: "auto", width: `${(b.width / k).toFixed(1)}px`,
          top: `${((footerTop - ty) / k).toFixed(1)}px`, fontSize: `${(28 / k).toFixed(2)}px` });
      });
    }
  }
  // Run with final DOM values after fonts load. Authoring checks call again after seeking a count-up/reveal.
  function fitAll() {
    if (!enabled) return;
    fitters.forEach(fn => fn());
    document.querySelectorAll(".title-text,.intro-sub,.in-text,.in-l1,.in-l2,.ost-l1,.ost-l2,.credit").forEach(el => fitText(el, el.matches(".credit") ? 22 : 28));
    // Widget text: shrink to the space it actually owns instead of wrapping mid-sentence or crossing the card edge.
    document.querySelectorAll(".sc-note,.ip-ipa,.ip-tip").forEach(el => fitText(el, 24));
    document.querySelectorAll(".sc-line,.ist-text,.fc-text").forEach(el => {
      const box = el.parentElement;
      if (!box) return;
      const cs = getComputedStyle(box);
      const avail = box.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0);
      if (avail > 0) fitWithin(el, avail, 30);
    });
    // IPA word: the syllable row is a flex strip, so shrink every syllable together.
    document.querySelectorAll(".ip-word").forEach(row => {
      const kids = [...row.querySelectorAll(".ip-syl,.ip-sep")];
      const base = kids.map(k => parseFloat(getComputedStyle(k).fontSize));
      for (let d = 0; d <= 70 && row.scrollWidth > row.clientWidth + 1; d += 2)
        kids.forEach((k, i) => { k.style.fontSize = `${base[i] - d}px`; });
    });
  }
  function fitWithin(el, avail, min = 24) {
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (size > min && el.offsetWidth > avail + 1) el.style.fontSize = `${--size}px`;
    if (el.offsetWidth > avail + 1) density(el, `text width ${el.offsetWidth}px exceeds ${avail}px at ${size}px`);
  }
  function density(el, message) {
    const scene = el.closest(".scene");
    const field = el.dataset.field || el.className;
    throw new Error(`[layout-fit] ${scene?.dataset.section || "scene"}.${field}: ${message}; shorten this field or use fewer items`);
  }
  function fitText(el, min = 24) {
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && size > min) el.style.fontSize = `${--size}px`;
    if (el.scrollWidth > el.clientWidth + 1) density(el, `text width ${el.scrollWidth}px exceeds ${el.clientWidth}px at ${size}px`);
  }
  // Balance meaningful text before positioning it. Two-word labels stay on one line; larger labels may wrap.
  function fitBalancedText(el, min, maxWidth) {
    const initialWidth = el.offsetWidth, initialSize = parseFloat(getComputedStyle(el).fontSize);
    const wordCount = el.textContent.trim().split(/\s+/).length;
    el.style.textWrap = "balance";
    el.style.whiteSpace = wordCount <= 2 ? "nowrap" : "normal";
    for (let size = initialSize; size >= min; size--) {
      el.style.fontSize = `${size}px`;
      for (let width = initialWidth; width <= maxWidth; width = Math.min(maxWidth, width + 8)) {
        el.style.width = `${width}px`;
        const lines = K.diagnostics.lines(el, { includeHidden: true });
        const last = lines[lines.length - 1], widest = Math.max(...lines.map(line => line.right - line.left));
        const balanced = lines.length <= 1 || (last.words.length > 1 && (last.right - last.left) / widest >= 0.25);
        if (el.scrollWidth <= el.clientWidth + 1 && balanced) return;
        if (width === maxWidth) break;
      }
    }
    density(el, `text cannot balance within ${maxWidth}px at minimum ${min}px`);
  }
  // Fit actual flow height, including labels, borders and padding. One shared size keeps sibling blocks aligned.
  function fitFlow(container, blocks, budget, min = 24) {
    const sizes = blocks.map(el => parseFloat(getComputedStyle(el).fontSize));
    for (let delta = 0; delta <= 40; delta++) {
      blocks.forEach((el, i) => { el.style.fontSize = `${Math.max(min, sizes[i] - delta)}px`; });
      if (container.scrollHeight <= budget + 1 && blocks.every(el => el.scrollWidth <= el.clientWidth + 1)) return;
      if (sizes.every(size => size - delta <= min)) break;
    }
    density(container, `content height ${container.scrollHeight}px exceeds ${budget}px at minimum ${min}px`);
  }
  K.layout = { enabled, resolve, setup, fitLater, fitHook, slamming, fitAll, fitText, fitBalancedText, fitFlow, density };
})();
