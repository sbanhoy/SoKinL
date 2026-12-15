// Geometry checks measure real rendered glyphs, including span-only captions and final count-up values.
(function () {
  const K = window.ExplainerKit;
  const stage = () => document.getElementById("stage");
  const label = el => `${el.closest("[data-section]")?.dataset.section || "intro/outro"}.${el.dataset.field || el.className || el.tagName}`;
  const rect = el => el.getBoundingClientRect();
  const extrema = new Set();
  let captions = [];
  // Entrance exemption for fitted-hook elements: before an element first rests inside the bounds, a slam-in or a
  // fly-in from off the canvas may cross them (followed up in sample()). Once it has rested, a scale-up outside the
  // bounds is an emphasis and is reported at once; moving out past the canvas edge is an exit and is allowed.
  const entering = new Map(), rested = new Set();
  function overshoot(el, errors) {
    if (!rested.has(el)) { if (!entering.has(el)) entering.set(el, { name: label(el), at: K.tl.time() }); }
    else if (K.layout.slamming(el)) errors.push(`[safe-zone] ${label(el)} is scaled up outside the bounds after its entrance`);
  }
  const addSample = time => { if (Number.isFinite(time)) extrema.add(time); };
  const setCaptionCues = cues => { captions = cues; };
  function sampleTimes() {
    const times = window.PLAN.sections.flatMap(s => {
      const k = Math.min(1.7, Math.max(0.8, s.dur / (s.id.startsWith("scene") ? 8 : 7)));
      return [s.start + Math.min(s.dur - 0.8, 3.2 * k), s.start + s.dur - 1];
    });
    // Every cue gets a visible point after entry/before exit, including cues between section samples.
    captions.forEach(cue => {
      const start = cue.t0 + 0.16, end = cue.t1 - 0.14;
      times.push(start < end ? (start + end) / 2 : (cue.t0 + cue.t1) / 2);
    });
    times.push(...extrema);
    return [...new Set(times.filter(time => Number.isFinite(time) && time >= 0))].sort((a, b) => a - b);
  }
  function visible(el) {
    for (let p = el; p && p !== stage(); p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) < 0.05) return false;
      if (p.dataset.cueStart != null && (K.tl.time() < Number(p.dataset.cueStart) || K.tl.time() >= Number(p.dataset.cueEnd))) return false;
    }
    // Entirely off the canvas (e.g. a cart that drove out of frame and stays parked there) is not on screen.
    const r = rect(el), o = rect(document.getElementById("root"));
    if (r.right <= o.left || r.left >= o.right || r.bottom <= o.top || r.top >= o.bottom) return false;
    return r.width > 0 && r.height > 0;
  }
  function lines(el, { includeHidden = false } = {}) {
    const result = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      if (!includeHidden && !visible(node.parentElement)) continue;
      const re = /\S+/g;
      for (let m = re.exec(node.data); m; m = re.exec(node.data)) {
        const range = document.createRange();
        range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
        for (const r of range.getClientRects()) {
          if (!r.width || !r.height) continue;
          // Inline units use a smaller font on the same baseline; vertical intersection identifies the line.
          let line = result.find(x => Math.min(x.bottom, r.bottom) - Math.max(x.top, r.top) > Math.min(x.bottom - x.top, r.height) * 0.5);
          if (!line) { line = { top: r.top, bottom: r.bottom, left: r.left, right: r.right, words: [] }; result.push(line); }
          line.top = Math.min(line.top, r.top); line.bottom = Math.max(line.bottom, r.bottom);
          line.left = Math.min(line.left, r.left); line.right = Math.max(line.right, r.right); line.words.push(m[0]);
        }
      }
    }
    return result.sort((a, b) => a.top - b.top);
  }
  const contains = (a, c) => c.left >= a.left - 2 && c.top >= a.top - 2 && c.right <= a.right + 2 && c.bottom <= a.bottom + 2;
  function safeRect() {
    const b = K.bounds, origin = rect(document.getElementById("root"));
    return { left: origin.left + b.left, top: origin.top + b.top, right: origin.left + 1080 - b.right, bottom: origin.top + 1920 - b.bottom };
  }
  // A fitted-hook element mid-slam or still partly off the canvas (flying in) is in a transient entrance state.
  function transient(el) {
    if (!el.closest(".hook-fit")) return false;
    const r = rect(el), o = rect(document.getElementById("root"));
    return K.layout.slamming(el) || r.left < o.left - 2 || r.top < o.top - 2 || r.right > o.right + 2 || r.bottom > o.bottom + 2;
  }
  function audit() {
    const errors = [], b = K.bounds, bound = safeRect();
    const overlap = (a, c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2;
    const candidates = [...stage().querySelectorAll("*")].filter(el => visible(el) && !el.closest('[data-decorative="true"]'));
    const text = candidates.filter(el => el.matches(".cap-line,.cu-line,.stat-num") ||
      [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
    text.forEach(el => {
      const r = rect(el);
      const ls = lines(el);
      if (transient(el)) { if (!contains(bound, r)) overshoot(el, errors); }
      else if (!contains(bound, r)) errors.push(`[safe-zone] ${label(el)} outside ${b.preset} content bounds`);
      else rested.add(el);
      // scrollWidth includes animated underline/pencil decorations. Measure meaningful glyphs instead.
      if (ls.some(line => line.left < r.left - 2 || line.right > r.right + 2)) errors.push(`[layout-fit] ${label(el)} text overflows horizontally; shorten the field`);
      const card = el.closest(".card");
      if (card && !contains(rect(card), r)) errors.push(`[containment] ${label(el)} outside widget card; shorten the field`);
      // Fitted legacy hooks break lines on purpose (price tags, stacked headlines); only bounds and overflow apply there.
      if (ls.length < 2 || el.closest(".hook-fit")) return;
      const last = ls[ls.length - 1], widest = Math.max(...ls.map(x => x.right - x.left));
      if (last.words.length === 1) errors.push(`[text-wrap] ${label(el)} lonely last word "${last.words[0]}"; reword the field`);
      else if ((last.right - last.left) / widest < 0.25) errors.push(`[text-balance] ${label(el)} final line is under 25% of the longest line; reword the field`);
    });
    const visuals = candidates.filter(el => el.matches("img.mascot,img.prop,.card,.note,.in-card,.ost-btn,.credit") ||
      (el.closest(".hook-fit") && (el.tagName === "IMG" || (el.tagName === "svg" && !el.parentElement.closest("svg")))));
    visuals.forEach(el => {
      const inside = contains(bound, rect(el));
      if (transient(el)) { if (!inside) overshoot(el, errors); }
      else if (!inside) errors.push(`[safe-zone] ${label(el)} outside content bounds`);
      else rested.add(el);
    });
    const watermark = document.getElementById("watermark");
    if (watermark && getComputedStyle(watermark).display !== "none" && !contains(bound, rect(watermark))) errors.push("[safe-zone] watermark outside content bounds");
    [".dt-label", ".ch-msg", ".note", ".ba-item,.ba-total"].forEach(selector => {
      const groups = new Map();
      candidates.filter(el => el.matches(selector)).forEach(el => {
        const owner = el.closest(".ba-col,.ch-list,.note-stack,.card");
        if (!groups.has(owner)) groups.set(owner, []);
        groups.get(owner).push(el);
      });
      groups.forEach(els => els.forEach((el, i) => els.slice(i + 1).forEach(other => {
        if (overlap(rect(el), rect(other))) errors.push(`[collision] ${label(el)} overlaps ${label(other)}; shorten or reflow these fields`);
      })));
    });
    return [...new Set(errors)];
  }
  function sample(times) {
    const tl = K.tl, original = tl.time(), errors = [];
    entering.clear(); rested.clear();
    try {
      for (const time of times) {
        tl.seek(time, false);
        K.layout.fitAll();
        audit().forEach(message => errors.push(`t=${time.toFixed(2)} ${message}`));
      }
    } finally { tl.seek(original, false); }
    // Elements only ever sampled mid-entrance get looks every 0.4 s until their section ends. Each must come to rest
    // inside the bounds; after that, resting outside or scaling up outside is an error, leaving past the edge is not.
    try {
      entering.forEach((seen, el) => {
        if (rested.has(el)) return;
        const sec = window.PLAN.sections.find(s => seen.at >= s.start && seen.at < s.start + s.dur);
        const end = sec ? sec.start + sec.dur : seen.at + 2;
        let ok = false, bad = null;
        for (let t = seen.at + 0.4; t < end; t += 0.4) {
          tl.seek(t, false);
          if (!visible(el)) continue;
          const inside = contains(safeRect(), rect(el));
          if (inside && !transient(el)) ok = true;
          else if (!inside && ok && (!transient(el) || K.layout.slamming(el))) bad = `t=${t.toFixed(2)} [safe-zone] ${seen.name} leaves the bounds after its entrance`;
        }
        if (!ok) errors.push(`[safe-zone] ${seen.name} never comes to rest inside the bounds after its entrance`);
        else if (bad) errors.push(bad);
      });
    } finally { tl.seek(original, false); }
    [...new Set(errors)].forEach(message => console.error(message));
    return errors;
  }
  async function ready() {
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode?.().catch(() => {}) || Promise.resolve()));
    K.layout.fitAll();
    window.ExplainerLayoutErrors = K.layout.enabled ? window.ExplainerCheckLayout() : [];
    if (window.ExplainerLayoutErrors.length) throw new Error(window.ExplainerLayoutErrors.join("\n"));
    return true;
  }
  K.diagnostics = { audit, lines, visible, sample, ready, addSample, setCaptionCues, sampleTimes };
  window.ExplainerCheckLayout = times => sample(times || sampleTimes());
})();
