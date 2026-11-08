// Widget "strike-correct": the wrong sentence gets struck out, then the correct one is written underneath with the fix highlighted.
// script.json: { kind: "strike-correct", wrong: "I'm agree with you.", right: "I agree with you.", highlight?: "I agree",
//   note?: "agree là động từ, không cần am/is/are" }
// wrong/right ≤ 28 chars (one line), note ≤ 44 chars. Prop optional (top-right; sentences start below it).
(function () {
  const { tl, h, fadeUp, type, css, register } = window.ExplainerKit;
  css(`
    .sc-tag { display: inline-block; padding: 2px 14px; border-radius: 6px; font-weight: 800; font-size: 24px; letter-spacing: 0.08em; color: var(--on-accent); }
    .sc-tag.bad { background: var(--bad); }
    .sc-tag.ok { background: var(--ok); }
    .sc-block { margin-top: 12px; }
    .sc-block + .sc-block { margin-top: 34px; }
    .card:has(.prop) .sc-block:first-child { margin-top: 150px; }
    .sc-line { position: relative; display: inline-block; margin-top: 10px; font-family: var(--font-display); font-size: 58px; line-height: 1.15; max-width: 100%; overflow-wrap: break-word; }
    .sc-line.bad { color: var(--muted); }
    .sc-strike { position: absolute; left: 0; right: 0; top: 54%; height: 6px; border-radius: 3px; background: var(--bad); transform-origin: left center; }
    .sc-hl { background: var(--hl); border-radius: 6px; padding: 0 4px; }
    .sc-note { position: absolute; left: 34px; right: 34px; bottom: 28px; font-size: 30px; line-height: 1.3; color: var(--ink); }
  `);
  register("strike-correct", (card, sc, at) => {
    const w = sc.widget;
    const b1 = h("div", "sc-block", card);
    h("span", "sc-tag bad", b1, w.wrongLabel || "SAI");
    const wrong = h("div", "sc-line bad", h("div", "", b1), w.wrong);
    fadeUp(b1, at(0.8), 0.35, 10);
    const strike = h("div", "sc-strike", wrong);
    tl.fromTo(strike, { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.out" }, at(1.7));
    const b2 = h("div", "sc-block", card);
    h("span", "sc-tag ok", b2, w.rightLabel || "ĐÚNG");
    const right = h("div", "sc-line", h("div", "", b2));
    fadeUp(b2, at(2.3), 0.3, 10);
    // Typewriter the correct sentence, then swap in the version with the highlighted fix.
    const plain = h("span", "", right);
    type(plain, w.right, at(2.5), 1.0);
    if (w.highlight && w.right.includes(w.highlight)) {
      const i = w.right.indexOf(w.highlight);
      const marked = h("span", "", right);
      marked.append(w.right.slice(0, i));
      h("span", "sc-hl", marked, w.highlight);
      marked.append(w.right.slice(i + w.highlight.length));
      marked.style.position = "absolute";
      marked.style.left = "0";
      marked.style.top = "0";
      tl.fromTo(marked, { opacity: 0 }, { opacity: 1, duration: 0.01 }, at(3.6));
      tl.to(plain, { opacity: 0, duration: 0.01 }, at(3.6));
    }
    if (w.note) fadeUp(h("div", "sc-note", card, w.note), at(4.0), 0.4, 10);
  });
})();
