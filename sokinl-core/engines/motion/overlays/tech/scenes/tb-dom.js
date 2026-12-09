/* tb-dom.js: building blocks shared by the tech-brief scenes (window.TB).
 * Stage model: a scene is a BOARD (.tb-board, x 70-950, y 300-1180, content centred) of ITEMS. TB.add() makes one item:
 * a wrapper that rises in on its spoken word (`at`) and a box inside it that can dim (opacity .28) or take focus later.
 * Everything is a pure function of the timeline: only tl.set / tl.fromTo with explicit start values, no onUpdate, no measuring
 * (positions are computed from counts, never read back from the DOM, so font loading can not shift a layout).
 * Anchors ("at") follow scene-registry.js: "word" | "word#2" | seconds after the cut | { word, plus }. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const C = window.TB_CALC;
  const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function h(tag, cls, html, parent) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html != null) el.innerHTML = html;
    if (parent) parent.append(el);
    return el;
  }
  function s(tag, attrs = {}, parent) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
    if (parent) parent.append(el);
    return el;
  }
  const lang = () => (window.TIMING?.language === "en" ? "en" : "vi");
  /** text for the video language: pick("x") | pick({ vi, en }) */
  const pick = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang()] ?? o.vi ?? o.en ?? "");
  const fmt = (n, dec = 0) => C.fmtNum(n, lang(), dec);
  /** "Vì sao *model nhỏ* nhanh" -> escaped, accent words in <em> (amber) */
  const rich = (t) => MotionKit.richText(pick(t));
  const toneCls = (t, dflt = "mint") => `t-${String(t || dflt).replace(/[^a-z-]/g, "")}`;

  /** one item: wrapper (enters at spec.at, rise 14 px) > box (dims / focuses). o: { cls, style, n, i, wrapCls } */
  function add(parent, cls, html, spec, ctx, o = {}) {
    const { tl } = ctx.kit;
    const wrap = h("div", `tb-it ${o.wrapCls || ""}`, null, parent);
    if (o.style) Object.assign(wrap.style, o.style);
    const box = h("div", `tb-box ${cls}`, html, wrap);
    // v2 overlay c17: every item is on the board by the middle of its scene (the voice still lights each
    // item later via focus/dim), so a frame at mid-scene never shows a half-empty stage band.
    const cap = ctx.start + (ctx.end - ctx.start) * 0.5 - 0.45;
    const want = Math.min(ctx.at(spec.at, ctx.seq(o.i ?? 0, o.n ?? 1)), Math.max(ctx.start + 0.12, cap));
    // v2 overlay c17: the hook card of the FIRST scene must be readable at 0.5 s, even when its spoken word
    // lands later ("Wi-Fi 7 nhanh gấp…" says "nhanh" at 0.73 s) — clamp the first scene's items into ≤ 0.3 s.
    const t0 = ctx.start === 0 ? Math.min(want, 0.3) : want;
    tl.set(wrap, { autoAlpha: 0 }, 0);
    tl.fromTo(wrap, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: o.fade ?? 0.45, ease: "power2.out", immediateRender: false }, t0);
    let now = 1;
    for (const d of [].concat(spec.dim ?? [])) {
      tl.fromTo(box, { opacity: now }, { opacity: 0.28, duration: 0.3, ease: "power1.out", immediateRender: false }, Math.max(t0 + 0.3, ctx.at(d)));
      now = 0.28;
    }
    return { wrap, box, t0 };
  }

  /**
   * Focus over a list of boxes: events [{ i, at }] (i = index to light, -1 = clear). At each event the lit box goes to
   * opacity 1 with data-focus="1" (CSS draws the outline) and the others to `dim`; start values are explicit, so seeking is exact.
   */
  function focusSet(ctx, boxes, events, { dim = 0.28 } = {}) {
    const { tl } = ctx.kit;
    const cur = boxes.map(() => 1);
    const list = events.map((e) => ({ i: e.i, t: ctx.at(e.at) })).sort((a, b) => a.t - b.t);
    for (const e of list) {
      boxes.forEach((b, j) => {
        const to = e.i < 0 || e.i === j ? 1 : dim;
        if (cur[j] !== to) tl.fromTo(b, { opacity: cur[j] }, { opacity: to, duration: 0.25, ease: "power1.out", immediateRender: false }, e.t);
        cur[j] = to;
        tl.set(b, { attr: { "data-focus": e.i === j ? "1" : "0" } }, e.t);
      });
    }
  }

  /** number counting up on the timeline: stepped text (20 Hz), final text in the DOM from the start so layout sees the real width */
  function countTo(ctx, el, t0, dur, to, o = {}) {
    const { tl } = ctx.kit;
    const text = (v) => `${o.prefix ?? ""}${fmt(v, o.dec ?? 0)}${o.suffix ?? ""}`;
    el.textContent = text(to);
    tl.set(el, { textContent: text(o.from ?? 0) }, 0);
    for (const step of C.countSteps(o.from ?? 0, to, t0, dur, o.hz ?? 20)) tl.set(el, { textContent: text(step.v) }, step.t);
  }

  /** absolute SVG layer in a board block (w x h px) for connectors */
  const svgLayer = (parent, w, hh) => {
    const svg = s("svg", { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, class: "tb-svg" }, parent);
    return svg;
  };
  /** curved connector (drawn on, then an arrow head fades in); the stroke takes colour from `--tone` of cls */
  function link(ctx, svg, [x1, y1], [x2, y2], t, cls = "t-mint") {
    const { kit } = ctx;
    const mid = (y1 + y2) / 2;
    const g = s("g", { class: `tb-link ${cls}` }, svg);
    const p = s("path", { d: `M${x1} ${y1} C${x1} ${mid} ${x2} ${mid} ${x2} ${y2 - 12}`, class: "draw", pathLength: 1, fill: "none" }, g);
    const head = s("path", { d: `M${x2 - 8} ${y2 - 14} L${x2} ${y2 - 2} L${x2 + 8} ${y2 - 14} Z`, class: "head" }, g);
    kit.tl.set(g, { autoAlpha: 0 }, 0);
    kit.tl.set(g, { autoAlpha: 1 }, t);
    kit.draw(p, t, 0.5);
    kit.fadeIn(head, t + 0.38, 0.15);
    kit.tl.set(head, { autoAlpha: 0 }, 0);
    return g;
  }

  /** fixed-size block (w x hh) centred in the board; children are positioned inside it with left/top */
  const block = (board, w, hh) => {
    const b = h("div", "tb-block", null, board);
    b.style.width = `${w}px`;
    b.style.height = `${hh}px`;
    return b;
  };

  /**
   * Scene types that place `chips` / `note` / `source` themselves (inside their own column); every other type gets the generic
   * foot zone (y 1090-1280, under the board, above the caption) from `foot()` below.
   */
  const OWN_FOOT = { bars: ["chips", "note"], segments: ["note"], shot: ["note"], quote: ["note"] };
  const footKeys = (spec) => ["chips", "note", "source"].filter((k) => (k === "chips" ? (spec.chips || []).length : spec[k]) && !(OWN_FOOT[spec.type] || []).includes(k));

  /** the board of a scene; scenes with a header (own or carried) start lower, scenes with a foot zone end higher */
  const boardFor = (el, spec) => h("div", `tb-board${spec.header || spec.keepHeader ? " has-hdr" : ""}${footKeys(spec).length ? " has-foot" : ""}`, null, el);

  /**
   * Foot zone of any scene: `chips` [{ text, tone, at }] row, `note` (annotation line, enters on at.note) and `source`
   * (small grey line, at.source). Keeps a second and third layer on screen under the main diagram.
   */
  function foot(el, spec, ctx) {
    const keys = footKeys(spec);
    if (!keys.length) return;
    const zone = h("div", "tb-foot-zone", null, el);
    const a = spec.at || {};
    const chips = keys.includes("chips") ? spec.chips : [];
    const n = chips.length + (keys.includes("note") ? 1 : 0) + (keys.includes("source") ? 1 : 0) + 1;
    let i = 1;
    if (chips.length) {
      const row = h("div", "tb-chips", null, zone);
      chips.forEach((c) => add(row, `tb-chip${c.mono ? " mono" : ""} ${toneCls(c.tone, "amber")}`, esc(pick(c.text)), c, ctx, { i: i++, n }));
    }
    if (keys.includes("note")) add(zone, "tb-note", rich(spec.note), { at: a.note }, ctx, { i: i++, n });
    if (keys.includes("source")) add(zone, "tb-src", esc(pick(spec.source)), { at: a.source }, ctx, { i: i++, n });
  }

  /**
   * Scene header (storyboard scene "header": { text, sub, tone, at }) lives in the #hdr layer, outside the scene that fades.
   * Following scenes with "keepHeader": true carry it: it stays until the first scene that does not, then fades with the board change.
   */
  function sceneHeader(spec, ctx) {
    if (!spec.header) return;
    const { kit } = ctx;
    const board = (window.STORYBOARD?.scenes || []).filter((sc) => kit.T.scenes[sc.id]);
    let j = ctx.index;
    while (board[j + 1]?.keepHeader) j++;
    const after = board[j + 1];
    const end = after ? kit.T.scenes[after.id].start : kit.T.duration;
    const node = h("div", `tb-hdr ${toneCls(spec.header.tone, "ink")}`, `${rich(spec.header.text)}${spec.header.sub ? `<small>${esc(pick(spec.header.sub))}</small>` : ""}`, kit.$("#hdr"));
    const t0 = ctx.at(spec.header.at, ctx.start + 0.15);
    kit.tl.set(node, { autoAlpha: 0 }, 0);
    kit.tl.fromTo(node, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, t0);
    kit.tl.to(node, { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, Math.max(t0 + 0.6, end - 0.1));
  }

  /**
   * Vòng 4 (c21): a scene is SPARSE when it carries at most 2 main items and has no foot (chips / note / source).
   * Sparse boards get the `.tb-few` mode: content gathers in the middle of the band and grows, instead of one item
   * pinned to the top edge and the next to the bottom edge. Full boards (wifi7 sample) keep the v2-v3 layout.
   */
  const SPARSE_ITEMS = {
    stack: (s) => (s.rows || []).length + (s.top ? 1 : 0),
    bars: (s) => (s.bars || []).length + (s.chips || []).length + (s.note ? 1 : 0),
    compare: (s) => (s.rows || []).length + (s.winner ? 1 : 0),
    flow: (s) => (s.steps || []).length,
    stat: (s) => [s.label, s.value != null, s.word, s.verdict, s.sub].filter(Boolean).length,
  };
  const isSparse = (spec) => {
    const count = SPARSE_ITEMS[spec.type];
    return !!count && count(spec) <= 2 && footKeys(spec).length === 0;
  };
  /** Vòng 4 (c21-flow3): flow 3 bước, không bước nào có `note`, không chân -> ô rộng 880 px căn giữa như flow 2 bước mỏng. */
  const isFlowWide = (spec) => {
    const steps = spec.steps || [];
    return spec.type === "flow" && steps.length === 3 && steps.every((st) => !st || !st.note) && footKeys(spec).length === 0;
  };

  /** register a scene renderer: header first, then the scene itself, then the generic foot zone (chips / note / source) */
  const reg = (type, fn) =>
    MotionKit.registerScene(type, (el, spec, ctx) => {
      if (isSparse(spec)) el.classList.add("tb-few");
      if (isFlowWide(spec)) el.classList.add("tb-flow-few");
      sceneHeader(spec, ctx);
      fn(el, spec, ctx);
      foot(el, spec, ctx);
    });

  window.TB = { esc, h, s, lang, pick, fmt, rich, toneCls, add, focusSet, countTo, svgLayer, link, block, boardFor, sceneHeader, reg, calc: C };
})();
