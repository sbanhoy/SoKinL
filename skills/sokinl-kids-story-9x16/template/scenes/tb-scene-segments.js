/* tb-scene-segments.js: scene type `segments` — an identifier (UUID, token, version, date, IP, hash) split into coloured parts;
 * each part appears on its word and carries a label under it (labels alternate between two rows when neighbours are narrow).
 * Parts are monospace; the font size is computed from the character count (TB_CALC.segSize), nothing is measured in the DOM. */
(function () {
  const { h, esc, pick, rich, toneCls, add, focusSet, reg, boardFor, calc } = window.TB;
  const TONES = ["red", "blue", "mint", "amber", "orange", "blue"];

  reg("segments", (el, spec, ctx) => {
    const parts = spec.parts || [];
    if (parts.length < 1 || parts.length > 8) throw new Error(`[segments] ${ctx.sid}: 1-8 parts, got ${parts.length}`);
    parts.forEach((p, i) => { if (!p.text) throw new Error(`[segments] ${ctx.sid}: part ${i} has no text`); });
    const col = h("div", "tb-col tb-seg-col", null, boardFor(el, spec));
    const extra = (spec.title ? 1 : 0) + (spec.note ? 1 : 0);
    let k = 0;
    if (spec.title) add(col, "tb-seg-title", rich(spec.title), { at: (spec.at || {}).title }, ctx, { i: k++, n: parts.length + extra });
    // A part with `break: true` starts a new row (long ids: two rows keep the text big); size comes from the longest row.
    const rows = [];
    parts.forEach((p, i) => { if (!rows.length || p.break) rows.push([]); rows.at(-1).push(i); });
    const size = Math.min(...rows.map((r) => calc.segSize([...r.map((i) => parts[i].text), ...(r === rows.at(-1) ? [] : [""])], spec.width ?? 880)));
    const boxes = [];
    rows.forEach((idxs, ri) => {
      const row = h("div", "tb-seg-row", null, col);
      row.style.fontSize = `${size}px`;
      idxs.forEach((i, pos) => {
        const p = parts[i];
        const narrow = p.label && pick(p.label).length * 18 > p.text.length * size * 0.6; // label wider than its part: odd parts drop to a second row
        const lbl = p.label ? `<span data-layout-allow-overflow class="seg-lbl ${toneCls(p.tone, TONES[i % TONES.length])}${narrow && pos % 2 ? " low" : ""}">${esc(pick(p.label))}</span>` : "";
        const dash = pos ? '<span class="seg-dash">-</span>' : "";
        const tail = ri < rows.length - 1 && pos === idxs.length - 1 ? '<span class="seg-dash">-</span>' : "";
        boxes[i] = add(row, `tb-seg ${toneCls(p.tone, TONES[i % TONES.length])}`, `${dash}<span class="seg-body"><span class="seg-txt">${esc(p.text)}</span>${lbl}</span>${tail}`, p, ctx, { i: k + i, n: parts.length + extra }).box;
      });
    });
    if (spec.note) add(col, "tb-note", rich(spec.note), { at: (spec.at || {}).note }, ctx, { i: k + parts.length, n: parts.length + extra });
    if (spec.focus?.length) focusSet(ctx, boxes, spec.focus.map((f) => ({ i: f.part ?? -1, at: f.at })));
  });
})();
