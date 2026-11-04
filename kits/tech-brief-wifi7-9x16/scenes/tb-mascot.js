/* tb-mascot.js: optional corner mascot (storyboard top-level "mascot": { img, side: "left"|"right", at: seconds, w: px }).
 * Any transparent PNG the user supplies (assets/…); the skill ships none. It pops in once on `at` (default 0.8 s) and stays,
 * sitting just above the caption line (y ~ 1040-1290) so the bottom third stays empty. Seek-safe: timeline only. */
(function () {
  function mascot(kit) {
    const spec = window.STORYBOARD?.mascot;
    if (!spec) return;
    if (!spec.img) throw new Error('storyboard "mascot" needs "img" (a transparent PNG in assets/)');
    const side = spec.side === "right" ? "right" : "left";
    const w = spec.w ?? 240;
    const img = TB.h("img", "tb-mascot", null, kit.$("#mascot"));
    img.src = spec.img;
    img.alt = "";
    Object.assign(img.style, { position: "absolute", [side]: "24px", bottom: `${1920 - 1290}px`, width: `${w}px` });
    kit.tl.set(img, { autoAlpha: 0 }, 0);
    const t = typeof spec.at === "number" ? spec.at : 0.8; // seconds of the video
    kit.pop(img, t, { from: 0.4, d: 0.5, ease: "back.out(2.4)" });
  }
  window.TB.mascot = mascot;
})();
