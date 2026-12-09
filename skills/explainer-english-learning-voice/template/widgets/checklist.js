// Widget "checklist": 2–4 to-dos that appear with an empty box, then get ticked one by one.
// script.json: { kind: "checklist", heading?: "Thử ngay trong 5 phút", items: ["...", "..."], times?: [5.2, 7.9, 10.4], spread?: true }  (items ≤ ~40 characters)
// times[k] = base seconds (the scene's clock, scaled like every `at`) at which box k is ticked: put it on the spoken word.
//   Without it the ticks follow a fixed rhythm. spread: true spreads the rows over the whole card so its lower half is not empty.
//   spread: "top" does the same but starts right under the heading even beside a prop. size: "lg" (opt-in): 40 px text and wide gaps, to fill a card with only 2-3 rows.
(function () {
  const { tl, h, fadeUp, css, register } = window.ExplainerKit;
  css(`
    .ck-head { width: 560px; font-size: 30px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; color: var(--muted); }
    .ck-list { margin-top: 30px; display: flex; flex-direction: column; gap: 26px; }
    .card:has(.prop) .ck-list { margin-top: 140px; }
    .safe-layout .card:has(.prop) .ck-list { max-width: 550px; }
    .ck-list.lg { margin-top: 56px; gap: 62px; }
    .ck-list.lg .ck-item { font-size: 40px; }
    .ck-item { display: flex; align-items: center; gap: 22px; font-size: 36px; line-height: 1.25; }
    .safe-layout .card:has(.prop) .ck-item { max-width: 550px; font-size: 32px; }
    .ck-box { position: relative; flex: none; width: 50px; height: 50px; box-sizing: border-box; border: 4px solid var(--ink); border-radius: 8px; background: var(--surface-2); }
    .ck-tick { position: absolute; left: 5px; top: -4px; font-size: 42px; line-height: 1; font-weight: 700; color: var(--accent); }
  `);
  register("checklist", (card, sc, at) => {
    const w = sc.widget;
    if (w.heading) fadeUp(h("div", "ck-head", card, w.heading), at(0.8), 0.35, 8);
    const list = h("div", `ck-list${w.size === "lg" ? " lg" : ""}`, card);
    const n = w.items.length;
    if (w.spread) { // rows spread over the card height (the prop, when there is one, takes the space at the top)
      const free = card.clientHeight - (w.spread === "top" ? 24 : card.querySelector(".prop") ? 150 : 70) - (w.heading ? 84 : 0) - 40;
      if (w.spread === "top") list.style.marginTop = "24px";
      if (free > 0) { list.style.height = `${free}px`; list.style.justifyContent = "space-evenly"; list.style.gap = "0"; }
    }
    w.items.forEach((txt, k) => {
      const row = h("div", "ck-item", list);
      const box = h("div", "ck-box", row);
      h("span", "", row, txt);
      fadeUp(row, at(1.1 + k * 0.35), 0.3, 10);
      const tick = h("span", "ck-tick", box, "✓");
      tl.fromTo(tick, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)" }, at((w.times || [])[k] != null ? w.times[k] : 1.3 + n * 0.35 + k * 0.55));
    });
  });
})();
