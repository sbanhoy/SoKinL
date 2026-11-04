/* layout-crt-pick-focus.js (layout "crt"): the quick-pick table and the focus on the last option.
 * pick:  { title: { text, at }, rows: [{ opt, text, at }] }  rows = option tag + a short "when to pick it" answer typed in
 *        on its spoken words; the last option has no answer yet and shows "?".
 * focus: { opt, title: { text, at }, bullets: [{ text, at }], kicker: { text, at } }  earlier rows shrink and dim (answers
 *        come from the pick scene), the last option grows into a glowing card, a kicker phrase glitches in. */
(function () {
  const reg = (type, fn) => window.OC.addLayout("crt", { [type]: fn });
  const { h, esc, opts, board, fit, glitchText, sliceIn, setActive } = window.OC;

  /** answer text that wipes in left to right, one step per character */
  function typeWipe(kit, el, t) {
    const len = Math.max(1, el.textContent.length);
    kit.tl.fromTo(el, { autoAlpha: 0, clipPath: "inset(-60% 100% -60% -10%)" }, { autoAlpha: 1, clipPath: "inset(-60% -10% -60% -10%)", duration: Math.max(0.25, len / 32), ease: `steps(${len})`, immediateRender: false }, t);
  }
  const title = (kit, el, ctx, t) => {
    if (!t?.text) return;
    const box = h("div", "oc-title rgb", esc(t.text), el);
    sliceIn(kit, box, ctx.at(t.at, ctx.start + 0.2), 0.3, 8);
  };

  reg("pick", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    setActive(kit, ctx.start, 0);
    title(kit, el, ctx, spec.title);
    const wrap = h("div", "oc-rows", null, el);
    list.forEach((o, i) => {
      const j = i + 1;
      const rowSpec = (spec.rows || []).find((r) => r.opt === j) || {};
      const text = rowSpec.text ?? (j === list.length ? "?" : "");
      const row = h("div", "oc-row", null, wrap);
      row.dataset.c = j;
      const tag = h("div", "oc-tag rgb", esc(o.name), row);
      tag.style.fontSize = `${fit(o.name.length, 250, 40)}px`;
      const ans = h("div", "oc-ans", null, row);
      h("span", "dots", "···", ans);
      const tRow = ctx.start + 0.25 + i * 0.09;
      tl.set(row, { autoAlpha: 0 }, 0);
      tl.fromTo(row, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: 0.18, ease: "expo.out", immediateRender: false }, tRow);
      glitchText(kit, row, tRow, 6);
      if (text === "?") {
        const q = h("span", "q rgb", "?", ans);
        tl.set(ans.querySelector(".dots"), { autoAlpha: 0 }, tRow);
        sliceIn(kit, q, tRow + 0.1);
      } else if (text) {
        const a = h("span", "txt rgb", esc(text), ans);
        a.style.cssText = "position:relative;display:block";
        tl.set(a, { autoAlpha: 0 }, 0);
        const tA = ctx.at(rowSpec.at, tRow + 0.5);
        tl.set(ans.querySelector(".dots"), { autoAlpha: 0 }, tA);
        typeWipe(kit, a, tA);
      }
    });
  });

  reg("focus", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    const k = spec.opt || list.length;
    const o = list[k - 1];
    setActive(kit, ctx.start, k);
    title(kit, el, ctx, spec.title);

    // earlier rows: the pick scene's answers, shrunk and dimmed
    const pick = board().scenes.find((s) => s.type === "pick") || {};
    const mini = h("div", "oc-mini", null, el);
    list.forEach((p, i) => {
      if (i + 1 === k) return;
      const row = h("div", "oc-row", null, mini);
      row.dataset.c = i + 1;
      h("div", "oc-tag", esc(p.name), row);
      h("div", "oc-ans", esc(((pick.rows || []).find((r) => r.opt === i + 1) || {}).text || ""), row);
    });
    tl.set(mini, { autoAlpha: 0 }, 0);
    tl.fromTo(mini, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 0.45, scale: 1, duration: 0.35, ease: "power3.inOut", immediateRender: false }, ctx.start + 0.1);

    // the last option grows into a glowing card
    const card = h("div", "oc-card", null, el);
    card.dataset.c = k;
    const pill = h("div", "oc-pill rgb", esc(o.name), card);
    pill.style.fontSize = `${fit(o.name.length, 480, 62)}px`;
    const bul = h("div", "oc-bul", null, card);
    tl.set(card, { autoAlpha: 0 }, 0);
    tl.fromTo(card, { autoAlpha: 0, scale: 0.82 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "power3.out", immediateRender: false }, ctx.start + 0.12);
    glitchText(kit, pill, ctx.start + 0.15, 8, 0.2);
    (spec.bullets || []).forEach((b, i) => {
      const line = h("div", "rgb", esc(b.text), bul);
      sliceIn(kit, line, ctx.at(b.at, ctx.start + 1 + i * 0.7), 0.22, 6);
    });
    if (spec.kicker?.text) {
      const kick = h("div", "oc-kicker rgb", esc(spec.kicker.text), el);
      kick.dataset.c = k;
      sliceIn(kit, kick, ctx.at(spec.kicker.at, ctx.end - 2.5), 0.3, 9);
    }
  });
})();
