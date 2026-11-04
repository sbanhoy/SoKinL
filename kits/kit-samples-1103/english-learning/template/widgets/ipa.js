// Widget "ipa": a word split into syllables with its IPA; a dot hops syllable by syllable and the stressed one grows.
// script.json: { kind: "ipa", word: [{ s: "a" }, { s: "gree", stress: true }], ipa: "/əˈɡriː/", tip?: "Nhấn âm sau: a-GREE",
//   gloss?: "đồng ý" }
// 1–4 syllables (word ≤ 14 letters), tip ≤ 40 chars. No prop (the word is centred and wide).
// IPA symbols need a font that has them: the theme sets --font-ipa (e.g. a bundled Noto Sans).
(function () {
  const { tl, h, fadeUp, css, register } = window.ExplainerKit;
  css(`
    .ip-word { position: absolute; left: 34px; right: 34px; top: 150px; display: flex; justify-content: center; align-items: flex-end; gap: 10px; }
    .ip-syl { position: relative; font-family: var(--font-display); font-size: 110px; line-height: 1; color: var(--ink); transform-origin: bottom center; }
    .ip-syl.stress { color: var(--accent); }
    .ip-dot { position: absolute; left: 50%; top: -46px; width: 26px; height: 26px; margin-left: -13px; border-radius: 50%; background: var(--hl); border: 3px solid var(--ink); opacity: 0; }
    .ip-sep { font-family: var(--font-display); font-size: 70px; color: var(--muted); padding-bottom: 14px; }
    .ip-ipa { position: absolute; left: 34px; right: 34px; top: 300px; text-align: center; font-family: var(--font-ipa, "Noto Sans"), "Segoe UI", sans-serif; font-size: 52px; color: var(--ink); }
    .ip-gloss { position: absolute; left: 34px; top: 30px; font-size: 30px; font-weight: 700; color: var(--muted); }
    .ip-tip { position: absolute; left: 34px; right: 34px; bottom: 30px; text-align: center; font-size: 32px; font-weight: 700; color: var(--ink); }
  `);
  register("ipa", (card, sc, at) => {
    const w = sc.widget;
    if (w.gloss) fadeUp(h("div", "ip-gloss", card, w.gloss), at(0.8), 0.35, 8);
    const word = h("div", "ip-word", card);
    const syls = [];
    w.word.forEach((s, k) => {
      if (k) h("span", "ip-sep", word, "·");
      const el = h("span", `ip-syl${s.stress ? " stress" : ""}`, word, s.s);
      syls.push({ el, dot: h("span", "ip-dot", el), stress: !!s.stress });
    });
    fadeUp(word, at(1.0), 0.4, 14);
    fadeUp(h("div", "ip-ipa", card, w.ipa), at(1.5), 0.35, 8);
    // Dot hops across the syllables twice (as if reading aloud); stressed syllables pulse bigger each time.
    [0, 1].forEach((pass) => {
      syls.forEach((s, k) => {
        const t = at(2.1 + pass * (syls.length * 0.5 + 0.3) + k * 0.5);
        tl.fromTo(s.dot, { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.18, ease: "power2.out" }, t);
        tl.to(s.dot, { opacity: 0, duration: 0.12 }, t + 0.38);
        if (s.stress) tl.fromTo(s.el, { scale: 1 }, { scale: 1.25, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, t);
      });
    });
    // Then the dot settles on the stressed syllable for the rest of the scene.
    const rest = syls.find((s) => s.stress);
    if (rest) tl.fromTo(rest.dot, { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" },
      at(2.1 + 2 * (syls.length * 0.5 + 0.3)));
    if (w.tip) fadeUp(h("div", "ip-tip", card, w.tip), at(3.0), 0.4, 10);
  });
})();
