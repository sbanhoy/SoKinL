/* tb-scene-flow-code.js: scene types `flow` (vertical chain of steps, the step being spoken takes the accent outline, earlier
 * and later ones dim, optional side note per step) and `code` (terminal box typing lines on words + a chip below). */
(function () {
  const { h, esc, pick, rich, toneCls, add, focusSet, reg, boardFor } = window.TB;

  reg("flow", (el, spec, ctx) => {
    const steps = spec.steps || [];
    if (steps.length < 2 || steps.length > 6) throw new Error(`[flow] ${ctx.sid}: 2-6 steps, got ${steps.length}`);
    const col = h("div", `tb-col tb-flow${steps.length > 4 ? " dense" : ""}`, null, boardFor(el, spec));
    const boxes = [];
    const slot = steps.length > 4 ? 120 + 30 : 150 + 30; // fixed step height + join: lets the visible steps be centred as the chain grows
    const times = [];
    const joins = [];
    steps.forEach((st, i) => {
      if (i) joins.push(h("div", "tb-join", "", col));
      const note = st.note ? `<span class="note">${rich(st.note)}</span>` : "";
      const it = add(col, `tb-step ${toneCls(st.tone, "mute")}`, `<span class="tb-card card"><b>${esc(pick(st.label))}</b></span>${note}`, st, ctx, { i, n: steps.length });
      boxes.push(it.box);
      times.push(it.t0);
    });
    // the column is laid out for all steps, so shift it down by half of the not-yet-shown space: the visible part stays centred
    const shift = (k) => ((steps.length - k) * slot) / 2;
    const { tl } = ctx.kit;
    joins.forEach((j, i) => { tl.set(j, { autoAlpha: 0 }, 0); tl.set(j, { autoAlpha: 1 }, times[i + 1]); });
    tl.set(col, { y: shift(1) }, 0);
    times.slice(1).forEach((t, i) => tl.fromTo(col, { y: shift(i + 1) }, { y: shift(i + 2), duration: 0.45, ease: "power2.out", immediateRender: false }, t));
    // the step is lit on its own `focus` word, else on the word it appears with
    const events = steps.map((st, i) => ({ i, at: st.focus ?? st.at ?? ctx.seq(i, steps.length) - ctx.start }));
    focusSet(ctx, boxes, events, { dim: 0.35 });
  });

  reg("code", (el, spec, ctx) => {
    const lines = spec.lines || [];
    if (!lines.length) throw new Error(`[code] ${ctx.sid}: lines is empty`);
    const col = h("div", "tb-col tb-code-col", null, boardFor(el, spec));
    const n = lines.length + (spec.chip ? 1 : 0);
    const win = add(col, "tb-term", `<div class="bar"><i></i><i></i><i></i><span>${esc(spec.title || "terminal")}</span></div><div class="body"></div>`, { at: (spec.at || {}).box ?? 0 }, ctx, { i: 0, n });
    const body = win.box.querySelector(".body");
    lines.forEach((ln, i) => {
      const row = h("div", `ln ${toneCls(ln.tone, "ink")}`, esc(pick(ln.text)), body);
      const t0 = ctx.at(ln.at, ctx.seq(i, lines.length));
      const t = Math.max(t0, win.t0 + 0.3);
      ctx.kit.tl.set(row, { autoAlpha: 0 }, 0);
      ctx.kit.tl.set(row, { autoAlpha: 1 }, t);
      ctx.kit.typeIn(row, t, ln.cps ?? 38);
    });
    if (spec.chip) {
      const c = typeof spec.chip === "string" ? { text: spec.chip } : spec.chip;
      add(col, `tb-chip mono ${toneCls(c.tone, "blue")}`, esc(pick(c.text)), c, ctx, { i: lines.length, n });
    }
  });
})();
