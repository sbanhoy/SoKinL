// Widget "flashcard": 1–2 cards that flip (rotateY) from the Vietnamese meaning / wrong form to the correct English.
// script.json: { kind: "flashcard", heading?: "...", cards: [{ front: "Tôi đồng ý", back: "I agree", frontLabel?: "Tiếng Việt", backLabel?: "Tiếng Anh" }] }
// front/back ≤ 22 chars. No prop. Only one face is visible at a time (faces swap at the flip midpoint; seek-safe).
(function () {
  const { tl, h, fadeUp, css, register } = window.ExplainerKit;
  css(`
    .fc-head { font-size: 30px; font-weight: 700; color: var(--muted); }
    .fc-row { position: absolute; left: 34px; right: 34px; top: 90px; bottom: 30px; display: flex; gap: 30px; perspective: 1600px; }
    .fc-card { position: relative; flex: 1; min-width: 0; transform-style: preserve-3d; }
    .fc-face { position: absolute; inset: 0; box-sizing: border-box; border: 4px solid var(--ink); border-radius: 18px; backface-visibility: hidden;
      display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 20px; box-shadow: 6px 6px 0 var(--shadow); }
    .fc-front { background: var(--surface-2); }
    .fc-back { background: var(--hl); transform: rotateY(180deg); }
    /* .fc-back tô --hl (#ffd93d) CỐ ĐỊNH: chữ trên mặt vàng phải là mực cố định, dùng --muted/--ink
       của Style thì Style tối đảo thành chữ sáng trên vàng (1.3 / 2.3:1). #1d3557 trên #ffd93d = 8.6:1. */
    .fc-label { font-size: 24px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
    .fc-back .fc-label, .fc-back .fc-text { color: #1d3557; }
    .fc-text { margin-top: 14px; font-family: var(--font-display); font-size: 64px; line-height: 1.1; color: var(--ink); }
    .fc-row.two .fc-text { font-size: 50px; }
  `);
  register("flashcard", (card, sc, at) => {
    const w = sc.widget;
    if (w.heading) fadeUp(h("div", "fc-head", card, w.heading), at(0.8), 0.35, 8);
    const row = h("div", `fc-row${w.cards.length > 1 ? " two" : ""}`, card);
    w.cards.slice(0, 2).forEach((c, k) => {
      const cardEl = h("div", "fc-card", row);
      const front = h("div", "fc-face fc-front", cardEl);
      h("div", "fc-label", front, c.frontLabel || "Tiếng Việt");
      h("div", "fc-text", front, c.front);
      const back = h("div", "fc-face fc-back", cardEl);
      h("div", "fc-label", back, c.backLabel || "Tiếng Anh");
      h("div", "fc-text", back, c.back);
      fadeUp(cardEl, at(1.0 + k * 0.3), 0.35, 16);
      const tf = at(2.4 + k * 1.2);
      tl.fromTo(cardEl, { rotationY: 0 }, { rotationY: 180, duration: 0.7, ease: "power2.inOut" }, tf);
      tl.fromTo(back, { opacity: 0 }, { opacity: 1, duration: 0.01 }, tf + 0.35);
      tl.to(front, { opacity: 0, duration: 0.01 }, tf + 0.35);
    });
  });
})();
