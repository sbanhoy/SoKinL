/* layout-crt-stack.js (layout "crt"): the hook. Each option's label drops onto a tilted stack on its spoken name (expo.out, RGB split)
 * while a counter "N THINGS" counts up; on the "confusable" word the label colours shuffle 3 times and a red alert
 * stamp slams in. Spec: { items: [{ opt, at }], count: { unit }, alert: { text, at } }. */
(function () {
  const reg = (type, fn) => window.OC.addLayout("crt", { [type]: fn });
  const { h, esc, opts, glitchText, setActive } = window.OC;
  const TILT = [-3, 2.5, -2, 3];
  const JITTER = [-22, 30, -8, 24];
  reg("stack", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    const items = spec.items || list.map((_, i) => ({ opt: i + 1 }));
    const n = items.length;
    setActive(kit, ctx.start, 0);

    // counter: one number per drop, only the current one visible
    const count = h("div", "oc-count rgb", `<span class="nums">${items.map((_, i) => `<b>${i + 1}</b>`).join("")}</span><span>${esc(spec.count?.unit || "")}</span>`, el);
    const nums = [...count.querySelectorAll("b")];
    tl.set(count, { autoAlpha: 0 }, 0);
    tl.set(nums, { autoAlpha: 0 }, 0);

    // stack slots: first name at the bottom, each next one above it
    const SLOT_BOTTOM = n === 2 ? 1160 : 1290, STEP = n === 2 ? 140 : 100;
    const lbls = items.map((it, i) => {
      const o = list[it.opt - 1] || {};
      const lbl = h("div", "oc-lbl rgb", esc(o.name || ""), el);
      lbl.dataset.c = it.opt;
      lbl.style.top = `${SLOT_BOTTOM - i * STEP}px`;
      lbl.style.left = `${190 + JITTER[i % 4]}px`;
      lbl.style.fontSize = `${Math.min(66, Math.floor(540 / (Math.max(1, (o.name || "").length) * 0.7)))}px`;
      const t = ctx.at(it.at, ctx.start + 0.5 + i * 0.7);
      tl.set(lbl, { autoAlpha: 0 }, 0);
      tl.fromTo(lbl, { autoAlpha: 0, y: -1100, rotation: TILT[i % 4] * 3 }, { autoAlpha: 1, y: 0, rotation: TILT[i % 4], duration: 0.16, ease: "expo.out", immediateRender: false }, t);
      glitchText(kit, lbl, t, 8, 0.14);
      tl.set(nums, { autoAlpha: 0 }, t);
      tl.set(nums[i], { autoAlpha: 1 }, t + 0.001); // after the hide-all above, never at the same instant
      if (i === 0) tl.fromTo(count, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, immediateRender: false }, t);
      glitchText(kit, count, t, 7, 0.14);
      return lbl;
    });

    // alert: colours shuffle (steps), then settle back on each option's own colour; the stamp slams in
    if (spec.alert?.text) {
      const ta = ctx.at(spec.alert.at, ctx.end - 1.5);
      const stamp = h("div", "oc-alert rgb", esc(spec.alert.text), el);
      tl.set(stamp, { autoAlpha: 0 }, 0);
      tl.fromTo(stamp, { autoAlpha: 0, scale: 1.5, rotation: -9 }, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.12, ease: "power4.out", immediateRender: false }, ta);
      glitchText(kit, stamp, ta, 9, 0.2);
      kit.shake(ta, 0.6);
      [0, 1, 2].forEach((k) => lbls.forEach((lbl, i) => tl.set(lbl, { attr: { "data-c": ((items[i].opt + k) % n) + 1 } }, ta + 0.04 + k * 0.1)));
      lbls.forEach((lbl, i) => tl.set(lbl, { attr: { "data-c": items[i].opt } }, ta + 0.4));
    }
  });
})();
