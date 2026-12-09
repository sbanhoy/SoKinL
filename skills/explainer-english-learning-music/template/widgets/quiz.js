// Widget "quiz": a question with 3 options; after a short pause (viewers guess) the right one turns green, the others fade.
// script.json: { kind: "quiz", question: "Câu nào đúng?", options: ["I'm agree", "I agree", "I am agree with"], answer: 1 }
// question ≤ 40 chars, options ≤ 26 chars. No prop. Mention "đáp án sau 2 giây" in the vo so the pause feels intended.
(function () {
  const { tl, h, fadeUp, pop, css, register } = window.ExplainerKit;
  css(`
    .qz-q { font-size: 36px; font-weight: 800; line-height: 1.25; color: var(--ink); }
    .qz-list { margin-top: 24px; display: flex; flex-direction: column; gap: 18px; }
    .qz-opt { position: relative; display: flex; align-items: center; gap: 20px; box-sizing: border-box; height: 96px; padding: 0 24px; border: 4px solid var(--ink);
      border-radius: 14px; background: var(--surface-2); font-family: var(--font-display); font-size: 44px; }
    .qz-key { flex: none; width: 56px; height: 56px; border-radius: 50%; border: 3px solid var(--ink); display: flex; align-items: center; justify-content: center;
      font-family: var(--font-body); font-weight: 800; font-size: 28px; }
    .qz-right { position: absolute; inset: -4px; border-radius: 14px; border: 6px solid var(--ok); background: color-mix(in srgb, var(--ok) 18%, transparent); }
    .qz-mark { margin-left: auto; font-size: 54px; font-weight: 800; color: var(--ok); }
    .qz-timer { position: absolute; right: 34px; top: 26px; width: 64px; height: 64px; border-radius: 50%; border: 4px solid var(--accent);
      display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 32px; color: var(--accent); }
  `);
  register("quiz", (card, sc, at) => {
    const w = sc.widget;
    fadeUp(h("div", "qz-q", card, w.question), at(0.8), 0.35, 8);
    const list = h("div", "qz-list", card);
    const opts = w.options.slice(0, 3).map((o, k) => {
      const el = h("div", "qz-opt", list);
      h("span", "qz-key", el, "ABC"[k]);
      h("span", "", el, o);
      fadeUp(el, at(1.2 + k * 0.3), 0.3, 10);
      return el;
    });
    // 2-second countdown drawn as 2 → 1, then reveal.
    const timer = h("div", "qz-timer", card);
    const two = h("span", "", timer, "2");
    const one = h("span", "", timer, "1");
    one.style.position = "absolute";
    const t0 = at(2.3);
    pop(timer, t0);
    tl.fromTo(one, { opacity: 0 }, { opacity: 1, duration: 0.01 }, t0 + 1.0);
    tl.to(two, { opacity: 0, duration: 0.01 }, t0 + 1.0);
    tl.to(timer, { opacity: 0, duration: 0.2 }, t0 + 1.9);
    const reveal = t0 + 2.0;
    opts.forEach((el, k) => {
      if (k === w.answer) {
        const ring = h("div", "qz-right", el);
        tl.fromTo(ring, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, reveal);
        pop(h("span", "qz-mark", el, "✓"), reveal + 0.1);
      } else {
        tl.to(el, { opacity: 0.35, duration: 0.3 }, reveal);
      }
    });
  });
})();
