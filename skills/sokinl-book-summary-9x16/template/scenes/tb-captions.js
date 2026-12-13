/* tb-captions.js: the caption line of the tech-brief theme (TB.captions(kit)).
 * One chunk of 3-6 words at a time on a single line (y ~ 1335): the whole chunk is visible, words not yet spoken are grey,
 * words already read are white, keywords (storyboard "keywords": whole video, a scene's own "keywords": while it is on screen)
 * are amber. A new chunk fades in with an 8 px rise. Word onsets come from the voice alignment (TIMING.captions);
 * chunks are re-merged by TB_CALC.mergeChunks so lone words join their neighbour. State is set on the timeline only (seek-safe). */
(function () {
  const { h, esc, calc } = window.TB;

  /** keywords that apply while time t is inside a scene of the storyboard */
  function keywordsAt(board, T, t) {
    const out = [...(board?.keywords || [])];
    for (const sc of board?.scenes || []) {
      const win = T.scenes[sc.id];
      if (win && t >= win.start - 0.01 && t < win.end) out.push(...(sc.keywords || []));
    }
    return out.map((k) => (typeof k === "string" ? k : k.text));
  }

  function captions(kit, { layer = "#captions" } = {}) {
    const { T, tl, $ } = kit;
    const host = $(layer);
    const board = window.STORYBOARD;
    const chunks = calc.mergeChunks(T.captions);
    chunks.forEach((c, n) => {
      const cap = h("div", "tb-cap", "", host);
      const chars = c.words.reduce((k, w) => k + w[0].length + 1, -1);
      const box = h("div", "tb-cap-box", "", cap);
      box.style.fontSize = `${calc.capSize(chars)}px`;
      const keys = calc.keywordIndexes(c.words, keywordsAt(board, T, c.words[0][1]));
      const spans = c.words.map(([word], i) => {
        if (i) box.append(" ");
        const sp = h("span", `cw${keys.has(i) ? " k" : ""}`, esc(word), box);
        sp.dataset.s = "wait";
        return sp;
      });
      const next = chunks[n + 1];
      const end = Math.max(c.start + 0.3, next ? Math.min(c.end, next.start - 0.02) : c.end);
      tl.set(cap, { autoAlpha: 0 }, 0);
      tl.fromTo(cap, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: "power2.out", immediateRender: false }, c.start);
      tl.set(cap, { autoAlpha: 0 }, end);
      c.words.forEach(([, onset], i) => {
        tl.set(spans[i], { attr: { "data-s": "on" } }, onset);
        if (i + 1 < c.words.length) tl.set(spans[i], { attr: { "data-s": "done" } }, c.words[i + 1][1]);
      });
    });
  }
  window.TB.captions = captions;
})();
