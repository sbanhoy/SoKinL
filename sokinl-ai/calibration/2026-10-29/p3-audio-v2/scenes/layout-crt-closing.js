/* layout-crt-closing.js (layout "crt"): the rule of thumb, the optional teaser and the end card.
 * rule:   { source?: "label", lines: [{ text, at }] }  heavy 2-3 lines, the last one in the LAST option's colour. The source label
 *         is optional: leave it out unless the rule really comes from a source you can name.
 * teaser: { label, lines: [{ text, at, tone? }], src?: "assets/images/x.jpg", note? }  a screenshot (src) or a drawn terminal
 *         (tone: ink | ok | mute) in a glowing frame with a scan line sweeping down.
 * outro:  { line? }  brand wordmark + brand url + an episode line, background dims toward black. */
(function () {
  const reg = (type, fn) => window.OC.addLayout("crt", { [type]: fn });
  const { h, esc, glitchText, sliceIn, setActive } = window.OC;

  reg("rule", (el, spec, ctx) => {
    const { kit } = ctx;
    const last = window.OC.opts().length;
    setActive(kit, ctx.start, last); // the rule ends on the last option: its colour lights the last line and the caption
    if (spec.source) sliceIn(kit, h("div", "oc-src rgb", esc(spec.source), el), ctx.start + 0.2);
    const q = h("div", "oc-qmark rgb", "“", el);
    kit.tl.set(q, { autoAlpha: 0 }, 0);
    kit.tl.fromTo(q, { autoAlpha: 0, scale: 1.3 }, { autoAlpha: 1, scale: 1, duration: 0.15, ease: "power4.out", immediateRender: false }, ctx.start + 0.15);
    glitchText(kit, q, ctx.start + 0.15, 8, 0.2);
    const lines = spec.lines || [];
    const wrap = h("div", "oc-rule", null, el);
    lines.forEach((l, i) => {
      const line = h("div", `rgb${i === lines.length - 1 ? " last" : ""}`, esc(l.text), wrap);
      if (i === lines.length - 1) line.dataset.c = last;
      sliceIn(kit, line, ctx.at(l.at, ctx.start + 0.6 + i * 0.9), 0.3, 8);
    });
  });

  reg("teaser", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    setActive(kit, ctx.start, 0);
    if (spec.label) sliceIn(kit, h("div", "oc-label rgb", esc(spec.label), el), ctx.start + 0.2);
    const frame = h("div", "oc-frame", null, el);
    tl.set(frame, { autoAlpha: 0 }, 0);
    tl.fromTo(frame, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power3.out", immediateRender: false }, ctx.start + 0.1);
    if (spec.src) h("img", null, null, frame).src = spec.src;
    else {
      const term = h("div", "oc-term", null, frame);
      (spec.lines || []).forEach((l, i) => {
        const line = h("div", `rgb ${l.tone === "ok" ? "ok" : l.tone === "mute" ? "mute" : ""}`, esc(l.text), term);
        sliceIn(kit, line, ctx.at(l.at, ctx.start + 0.6 + i * 0.5), 0.25, 5);
      });
    }
    const scan = h("div", "oc-scan", null, frame);
    scan.setAttribute("data-layout-allow-overflow", ""); // the sweep leaves the frame at the bottom
    tl.set(scan, { opacity: 0 }, 0);
    tl.fromTo(scan, { y: -100, opacity: 1 }, { y: 640, opacity: 1, duration: Math.max(1.2, (ctx.end - ctx.start) * 0.6), ease: "none", immediateRender: false }, ctx.start + 0.4);
    tl.set(scan, { opacity: 0 }, ctx.end - 0.2);
    if (spec.note) sliceIn(kit, h("div", "oc-note rgb", esc(spec.note), el), ctx.start + 0.8);
  });

  reg("outro", (el, spec, ctx) => {
    const { kit } = ctx;
    setActive(kit, ctx.start, 0);
    const mark = h("div", "oc-wordmark rgb", null, el);
    mark.dataset.brand = "name";
    mark.textContent = (window.BRAND && window.BRAND.name) || "";
    const url = h("div", "oc-url rgb", null, el);
    url.textContent = (window.BRAND && window.BRAND.url) || "";
    const ep = h("div", "oc-ep rgb", esc(spec.line || ""), el);
    [mark, url, ep].forEach((n, i) => i === 0 ? sliceIn(kit, n, ctx.start + 0.1, 0.3, 10) : sliceIn(kit, n, ctx.start + 0.3 + i * 0.15, 0.25, 6));
    kit.tl.to("#board", { opacity: 0.35, duration: Math.min(1.2, ctx.end - ctx.start), ease: "power1.inOut" }, ctx.start);
  });
})();
