/* tb-scene-media.js: scene types `shot` (screenshot card with amber highlight rectangles on words), `quote` (HTML source card,
 * initials avatar, phrases highlighted on words) and `meme` (sticker pops with overshoot and a short wobble).
 * Images come from the project's assets/ (the user's own captures, stickers); nothing is bundled. */
(function () {
  const { h, esc, pick, rich, add, reg, boardFor, calc } = window.TB;

  reg("shot", (el, spec, ctx) => {
    if (!spec.src) throw new Error(`[shot] ${ctx.sid}: src is required (a screenshot in assets/)`);
    const { tl } = ctx.kit;
    const col = h("div", "tb-col tb-shot-col", null, boardFor(el, spec));
    const w = spec.w ?? 900;
    const it = add(col, "tb-shot", `<div class="img"><img src="${esc(spec.src)}" alt=""></div>`, { at: (spec.at || {}).card }, ctx, { i: 0, n: 2 });
    it.box.style.width = `${w}px`;
    const img = it.box.querySelector(".img");
    img.style.height = `${Math.round(w * (spec.ratio ?? 0.6))}px`;
    (spec.marks || []).forEach((m) => {
      const mk = h("i", "tb-mark", "", img);
      Object.assign(mk.style, calc.pctRect(m.rect));
      const t = ctx.at(m.at);
      tl.set(mk, { autoAlpha: 0 }, 0);
      tl.fromTo(mk, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, t);
    });
    if (spec.push) tl.fromTo(it.box, { scale: 1 }, { scale: 1.035, duration: Math.max(1, ctx.end - ctx.start), ease: "none", immediateRender: false }, ctx.start);
    if (spec.caption) add(col, "tb-note", esc(pick(spec.caption)), { at: (spec.at || {}).caption }, ctx, { i: 1, n: 2 });
  });

  reg("quote", (el, spec, ctx) => {
    const a = spec.author || {};
    if (!spec.text) throw new Error(`[quote] ${ctx.sid}: text is required`);
    const { tl } = ctx.kit;
    const col = h("div", "tb-col tb-quote-col", null, boardFor(el, spec));
    const initials = a.initials || String(a.name || "?").split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
    const body = rich(spec.text).replaceAll("<em>", '<span class="tb-mk">').replaceAll("</em>", "</span>");
    const head = `<div class="who"><span class="av">${esc(initials)}</span><span><b>${esc(a.name || "")}</b>${a.handle ? `<small>${esc(a.handle)}</small>` : ""}</span></div>`;
    const it = add(col, "tb-card tb-quote t-mute", `${head}<p>${body}</p>`, { at: (spec.at || {}).card }, ctx, { i: 0, n: 2 });
    const marks = [...it.box.querySelectorAll(".tb-mk")];
    const anchors = [].concat(spec.marks ?? []);
    marks.forEach((m, i) => {
      const t = ctx.at(anchors[i], ctx.seq(i + 1, marks.length + 1));
      tl.fromTo(m, { "--on": 0 }, { "--on": 1, duration: 0.3, ease: "power1.out", immediateRender: false }, t);
    });
    if (spec.source) add(col, "tb-note", esc(pick(spec.source)), { at: (spec.at || {}).source }, ctx, { i: 1, n: 2 });
  });

  reg("meme", (el, spec, ctx) => {
    if (!spec.src) throw new Error(`[meme] ${ctx.sid}: src is required (a transparent PNG in assets/)`);
    const { tl, pop } = ctx.kit;
    const col = h("div", "tb-col tb-meme-col", null, boardFor(el, spec));
    const a = spec.at || {};
    if (spec.top) add(col, "tb-title sm", rich(spec.top), { at: a.top }, ctx, { i: 0, n: 3 });
    const wrap = h("div", "tb-meme", `<img src="${esc(spec.src)}" alt="" style="width:${spec.w ?? 520}px">`, col);
    const t = ctx.at(a.sticker, ctx.seq(1, 3));
    tl.set(wrap, { autoAlpha: 0 }, 0);
    pop(wrap, t, { from: 0.3, d: 0.55, ease: "back.out(2.6)" });
    [[0, 3], [3, -3], [-3, 0]].forEach(([from, to], k) => tl.fromTo(wrap, { rotation: from }, { rotation: to, duration: 0.2, ease: "sine.inOut", immediateRender: false }, t + 0.5 + k * 0.2));
    if (spec.chip) add(col, "tb-cta", esc(pick(spec.chip)), { at: a.chip }, ctx, { i: 2, n: 3 });
  });
})();
