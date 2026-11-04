/* oc-main.js: wires the option-compare theme. Every scene change runs the layout's cut (OC.cut: the CRT glitch for crt, a short
 * fade for layouts without one); the first scene fades up from black, the HUD and the captions stay on screen throughout.
 * Call OptionCompare.build(kit). */
(function () {
  function build(kit) {
    const { tl } = kit;
    MotionKit.brand(kit);
    OC.initBoard(kit);
    MotionKit.buildStoryboard(kit, {
      host: "#stage",
      transitions: {
        // +0.001: a second set on the same element at the same time (core.windows hides it at 0) is dropped when a fresh page seeks straight past it
        none: (el, t) => tl.set(el, { autoAlpha: 1 }, t + 0.001),
        cut: (el, t) => { tl.set(el, { autoAlpha: 1 }, t + 0.001); OC.cut(kit, t); },
      },
      outro: (el, t1) => tl.set(el, { autoAlpha: 0 }, t1),
      pickTransition: (spec, i) => (i === 0 ? "none" : "cut"),
    });
    OC.startClock(kit);
    MotionKit.captions(kit);
    kit.finish({ fadeIn: 0.3, fadeOut: 0.8 });
  }
  window.OptionCompare = { build };
})();
