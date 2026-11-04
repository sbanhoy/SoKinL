/* layout-crt-glitch.js (layout "crt"): the scene change and the board layers of the CRT look.
 * cut:  one bright flash frame, RGB split on the stage, 3 slice offsets of the screen, coloured bars (seeded rng, seek-safe).
 * init: the three glitch bars the cut moves around. Other layouts do not use any of this. */
(function () {
  const { h } = window.OC;

  function cut(kit, t, amp = 1) {
    const { tl } = kit;
    const r = kit.rng(Math.round(t * 1000) + 7);
    kit.flash(t, 0.5);
    [[0.0, 38], [0.04, -26], [0.08, 14]].forEach(([dt, a]) => tl.set("#shake", { x: Math.round((r() - 0.5) * 2 * a * amp) }, t + dt));
    tl.set("#shake", { x: 0 }, t + 0.12);
    tl.fromTo("#stage", { "--sp": 9 * amp }, { "--sp": 0, duration: 0.2, ease: "steps(4)", immediateRender: false }, t);
    document.querySelectorAll("#glitch-bars i").forEach((bar) => tl.set(bar, { y: 380 + Math.round(r() * 1100) }, Math.max(0, t - 0.01)));
    tl.fromTo("#glitch-bars", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2, ease: "steps(3)", immediateRender: false }, t);
  }

  function init(kit) {
    const r = kit.rng(11);
    ["var(--opt-1)", "var(--opt-2)", "var(--opt-3)"].forEach((c) => {
      const b = h("i", null, null, kit.$("#glitch-bars"));
      b.style.background = c;
      b.style.height = `${34 + Math.round(r() * 40)}px`;
    });
  }

  window.OC.addLayout("crt", { cut, init });
})();
