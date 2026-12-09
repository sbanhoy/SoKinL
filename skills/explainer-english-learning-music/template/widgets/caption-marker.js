// Captions "marker" (English learning / notebook): bold words straight on the notebook page; a yellow highlighter
// stroke sweeps behind each word as it is spoken.
(function () {
  const K = window.ExplainerKit;
  const { tl, h } = K;
  K.css(`
    .cm-line { position: absolute; left: 0; right: 0; top: 10px; display: block; text-align: center; opacity: 0;
      font: 800 54px/1.3 var(--font-body); color: var(--ink); }
    .cm-word { position: relative; display: inline-block; margin: 0 0.12em; z-index: 0; }
    .cm-bar { position: absolute; left: -6px; right: -6px; bottom: 4px; height: 48%; border-radius: 6px; background: var(--hl); z-index: -1;
      transform-origin: left center; display: block; }
  `);
  K.registerHook("caption", "marker", (band, lines) => {
    lines.forEach((ln) => {
      const el = h("div", "cm-line", band);
      const bars = ln.words.map((w) => h("i", "cm-bar", h("span", "cm-word", el, w.w)));
      tl.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.15, ease: "power2.out" }, ln.t0);
      tl.to(el, { opacity: 0, duration: 0.12 }, Math.max(ln.t0 + 0.2, ln.t1 - 0.12));
      ln.words.forEach((w, j) => tl.fromTo(bars[j], { scaleX: 0, skewX: -8 }, { scaleX: 1, skewX: -8, duration: 0.16, ease: "power1.out" }, w.t0));
    });
  });
})();
