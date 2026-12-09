// Scene transition "peel" (English learning / sticky notes): the finished scene is peeled off from its top-right corner
// and flicked away to the left; the next one drops in slightly.
(function () {
  const K = window.ExplainerKit;
  K.registerHook("transition", "peel", (root, s) => {
    root.style.transformOrigin = "100% 0%";
    K.tl.fromTo(root, { y: 30 }, { y: 0, duration: 0.35, ease: "power2.out", immediateRender: false }, s.start);
    K.tl.fromTo(root, { rotation: 0, x: 0 }, { rotation: -14, x: -1700, opacity: 0, duration: 0.55, ease: "power2.in", immediateRender: false },
      s.start + s.dur - 0.55);
  });
})();
