/* layout-crt-option.js (layout "crt"): one scene per option, drawn as accordion columns. The active column is wide, the others are
 * slivers (number tab + vertical name). Between two option scenes the columns morph in place (~0.27 s power3.inOut)
 * and the background tint crossfades to the new colour; inside the wide column: icon -> name -> chips on their words.
 * Spec: { opt, at (name word), chips: [{ text, at }] } (name + icon come from storyboard.options[opt-1]). */
(function () {
  const reg = (type, fn) => window.OC.addLayout("crt", { [type]: fn });
  const { h, esc, opts, board, fit, icon, colWidths, glitchText, sliceIn, setActive } = window.OC;
  reg("option", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    const n = list.length;
    const k = spec.opt;
    setActive(kit, ctx.start, k);

    const prev = board().scenes[board().scenes.findIndex((s) => s.id === spec.id) - 1];
    const from = colWidths(n, prev && prev.type === "option" ? prev.opt : 0);
    const to = colWidths(n, k);
    const wrap = h("div", "oc-cols", null, el);
    list.forEach((o, i) => {
      const j = i + 1;
      const col = h("div", `oc-col${j === k ? " on" : ""}`, null, wrap);
      col.dataset.c = j;
      col.style.width = `${to[i]}px`;
      h("span", "oc-tab", `0${j}`, col);
      const vname = h("span", "oc-vname", esc(o.name), col);
      if (j === k) vname.setAttribute("data-layout-allow-overlap", ""); // fades out while the body fades in
      tl.fromTo(col, { width: from[i] }, { width: to[i], duration: 0.27, ease: "power3.inOut", immediateRender: false }, ctx.start);
      if (j !== k) return;

      // the wide column: its sliver label gives way to the body
      tl.to(vname, { autoAlpha: 0, duration: 0.1 }, ctx.start + 0.05);
      const body = h("div", "oc-body", null, col);
      const tile = h("div", "oc-icon rgb", icon(o.icon), body);
      const name = h("div", "oc-name rgb", esc(o.name), body);
      name.style.fontSize = `${fit(o.name.length, 440, 76)}px`;
      const tIcon = ctx.start + 0.14;
      tl.set(tile, { autoAlpha: 0 }, 0);
      tl.fromTo(tile, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: "back.out(1.8)", immediateRender: false }, tIcon);
      glitchText(kit, tile, tIcon, 7);
      tl.fromTo(tile.querySelectorAll(".draw"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, tIcon + 0.05);
      sliceIn(kit, name, ctx.at(spec.at, ctx.start + 0.4));

      const chips = h("div", "oc-chips", null, body);
      h("div", "oc-index", `0${j}`, body);
      (spec.chips || []).forEach((c, ci) => {
        const chip = h("div", `oc-chip rgb${ci === 0 ? " fill" : ""}`, esc(c.text), chips);
        sliceIn(kit, chip, ctx.at(c.at, ctx.start + 1.2 + ci * 0.6), 0.22, 6);
      });
    });
  });
})();
