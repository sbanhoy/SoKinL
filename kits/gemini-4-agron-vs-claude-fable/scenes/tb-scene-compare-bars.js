/* tb-scene-compare-bars.js: scene types `compare` (two columns, the side not being talked about dims) and `bars`
 * (1-4 horizontal bars, width proportional to value, numbers count up, chips row on top, source footnote). */
(function () {
  const { h, esc, pick, rich, toneCls, add, focusSet, countTo, reg, boardFor, calc } = window.TB;

  reg("compare", (el, spec, ctx) => {
    const rows = spec.rows || [];
    if (!spec.a || !spec.b) throw new Error(`[compare] ${ctx.sid}: needs "a" and "b" column headers`);
    const wrap = h("div", "tb-col tb-compare", null, boardFor(el, spec));
    const cols = [spec.a, spec.b].map((side, i) => {
      const c = h("div", "tb-ccol", null, wrap);
      add(c, `tb-chead ${toneCls(side.tone, i ? "mute" : "mint")}`, `<b>${esc(pick(side.name))}</b>${side.sub ? `<span class="chip">${esc(pick(side.sub))}</span>` : ""}`, { at: side.at ?? (spec.at || {})[i ? "b" : "a"] }, ctx, { i, n: rows.length + 2 });
      return c;
    });
    rows.forEach((r, i) => {
      add(cols[0], `tb-card tb-cell ${toneCls(spec.a.tone, "mint")}`, rich(r.a), { at: r.at }, ctx, { i: i + 2, n: rows.length + 2 });
      add(cols[1], `tb-card tb-cell ${toneCls(spec.b.tone, "mute")}`, rich(r.b), { at: r.atB ?? r.at }, ctx, { i: i + 2, n: rows.length + 2 });
    });
    if (spec.winner) {
      const w = spec.winner;
      add(cols[w.side === "b" ? 1 : 0], "tb-winner", `✓ ${esc(pick(w.text || ""))}`, w, ctx, { i: rows.length + 1, n: rows.length + 2 });
    }
    if (spec.side?.length) focusSet(ctx, cols, spec.side.map((s) => ({ i: s.side === "a" ? 0 : s.side === "b" ? 1 : -1, at: s.at })), { dim: 0.3 });
  });

  reg("bars", (el, spec, ctx) => {
    const bars = spec.bars || [];
    if (bars.length < 1 || bars.length > 4) throw new Error(`[bars] ${ctx.sid}: 1-4 bars, got ${bars.length}`);
    const val = (b) => (Array.isArray(b.parts) ? b.parts.reduce((n, p) => n + Number(p.value), 0) : Number(b.value)); // parts = stacked segments
    const fr = calc.barFractions(bars.map(val));
    const col = h("div", "tb-col tb-bars", null, boardFor(el, spec));
    const chips = spec.chips || [];
    if (chips.length) {
      const row = h("div", "tb-chips", null, col);
      chips.forEach((c, i) => add(row, `tb-chip ${toneCls(c.tone, "amber")}`, esc(pick(c.text)), c, ctx, { i, n: chips.length + bars.length }));
    }
    // ghost: true = every bar row (label + empty track) is on screen from the scene start at 30 % and lights up on its own word,
    // so a scene never sits on one chip while the voice announces the numbers
    const ghost = spec.ghost === true;
    bars.forEach((b, i) => {
      const spot = ghost ? { ...b, at: 0.1 + i * 0.12 } : b;
      const it = add(col, `tb-bar ${toneCls(b.tone, i ? "blue" : "mint")}`, `<div class="hd"><span class="lbl">${esc(pick(b.label))}</span><span class="num"></span></div><div class="track"><i>${(b.parts || []).map((p) => `<u class="${toneCls(p.tone, "blue")}" style="flex:${Number(p.value)}"></u>`).join("")}</i></div>`, spot, ctx, { i: i + chips.length, n: chips.length + bars.length, fade: 0.28 });
      const t = ghost ? Math.max(it.t0 + 0.3, ctx.at(b.at, ctx.seq(i, bars.length))) : it.t0;
      if (ghost) {
        ctx.kit.tl.set(it.box, { opacity: 0.3 }, 0);
        ctx.kit.tl.fromTo(it.box, { opacity: 0.3 }, { opacity: 1, duration: 0.25, ease: "power1.out", immediateRender: false }, t);
      }
      const fill = it.box.querySelector(".track i");
      ctx.kit.tl.set(fill, { scaleX: 0 }, 0); // empty track before the bar's own word (a ghost row shows its track)
      ctx.kit.tl.fromTo(fill, { scaleX: 0 }, { scaleX: fr[i], duration: 0.7, ease: "power2.out", immediateRender: false }, t);
      if (spec.numbers === false) return; // illustrative bars: lengths only, no number
      countTo(ctx, it.box.querySelector(".num"), t, 0.7, val(b), { dec: b.dec ?? 0, prefix: b.prefix, suffix: b.unit ? ` ${pick(b.unit)}` : "" });
    });
    if (spec.note) add(col, "tb-note", rich(spec.note), { at: (spec.at || {}).note }, ctx, { i: bars.length + chips.length, n: bars.length + chips.length + 1 });
  });
})();
