/* comic-cards.js: power card kinds list, flow, chat, terminal, stamp (CX.cards[kind](area, card, ctx)).
 * Every item may carry "at" (spoken word or seconds after the cut); items without one spread evenly. */
(function () {
  const { esc, h, on2, slamIn, itemAt } = window.CX;
  const cards = (window.CX.cards = window.CX.cards || {});

  // list: panel rows, each with a stamp box; 2-5 items
  cards.list = (area, c, ctx) => {
    const panel = h("div", "panel list rv", c.label ? `<div class="tag">${esc(c.label)}</div>` : "", area);
    slamIn(ctx.kit, panel, ctx.start + 0.3, { rot: -3, to: -1 });
    (c.items || []).forEach((it, i, all) => {
      const row = h("div", "list-row rv", `<i>${esc(it.mark || "✓")}</i><span>${esc(it.text)}</span>`, panel);
      slamIn(ctx.kit, row, itemAt(ctx, it, i, all.length), { from: 1.3, rot: i % 2 ? 2 : -2, to: 0, d: 0.3 });
    });
  };

  // flow: vertical chain of boxes with ink arrows drawn between them; the last one glows magenta
  cards.flow = (area, c, ctx) => {
    const nodes = c.nodes || [];
    const col = h("div", "flow", null, area);
    const times = nodes.map((n, i) => itemAt(ctx, n, i, nodes.length));
    nodes.forEach((n, i) => {
      if (i) {
        const arrow = h("div", "flow-arrow", `<svg width="60" height="54" viewBox="0 0 60 54"><path class="draw" pathLength="1" d="M30,2 L30,40 M14,28 L30,48 L46,28" fill="none" stroke="var(--ink)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`, col);
        ctx.kit.draw(arrow.querySelector("path"), times[i] - 0.25, 0.25, on2("power1.inOut", 0.25));
      }
      const box = h("div", `panel flow-node rv${i === nodes.length - 1 ? " last" : ""}`, `<b>${esc(n.label)}</b>${n.sub ? `<span>${esc(n.sub)}</span>` : ""}`, col);
      slamIn(ctx.kit, box, times[i], { rot: i % 2 ? 3 : -3, to: i % 2 ? 1 : -1, d: 0.32 });
    });
  };

  // chat: comic speech balloons; user right (magenta), agent left (paper, brand mark)
  cards.chat = (area, c, ctx) => {
    const col = h("div", "panel chat rv", null, area); // paper panel keeps chat consistent with the other powers
    slamIn(ctx.kit, col, ctx.start + 0.3, { rot: 2, to: 1 });
    const mark = (window.BRAND || {}).logoMark || "";
    (c.messages || []).forEach((m, i, all) => {
      const who = m.from === "user" ? "user" : "agent";
      const row = h("div", `balloon-row ${who} rv`, `${who === "agent" && mark ? `<img class="avatar" src="${mark}">` : ""}<div class="balloon">${esc(m.text)}</div>`, col);
      slamIn(ctx.kit, row, itemAt(ctx, m, i, all.length), { from: 0.4, rot: who === "user" ? 6 : -6, to: 0, d: 0.3 });
    });
  };

  // terminal: dark panel, commands type in, outputs pop
  cards.terminal = (area, c, ctx) => {
    const panel = h("div", "panel dark term rv", `<div class="tag">${esc(c.title || "terminal")}</div>`, area);
    slamIn(ctx.kit, panel, ctx.start + 0.3, { rot: 2, to: 1 });
    (c.lines || []).forEach((ln, i, all) => {
      const kind = ln.kind || "cmd";
      const row = h("div", `term-line ${kind}`, null, panel);
      const t = itemAt(ctx, ln, i, all.length);
      if (kind === "cmd") {
        h("span", "prompt", "$", row);
        const txt = h("span", "", esc(ln.text), row);
        ctx.kit.tl.set(row, { autoAlpha: 0 }, 0).set(row, { autoAlpha: 1 }, t);
        ctx.kit.typeIn(txt, t, 30);
      } else {
        row.classList.add("rv");
        row.textContent = `${kind === "ok" ? "✓ " : kind === "err" ? "✕ " : ""}${ln.text}`;
        ctx.kit.fadeIn(row, t, 0.15);
      }
    });
  };

  // stamp: a paper panel with short lines, then a rubber stamp slams across it (APPROVED, SHIPPED, NO!)
  cards.stamp = (area, c, ctx) => {
    const panel = h("div", "panel stamp-panel rv", c.title ? `<div class="tag">${esc(c.title)}</div>` : "", area);
    slamIn(ctx.kit, panel, ctx.start + 0.3, { rot: -2, to: -1 });
    (c.lines || []).forEach((ln, i, all) => {
      const text = typeof ln === "string" ? ln : ln.text;
      const row = h("div", "stamp-line rv", esc(text), panel);
      ctx.kit.fadeIn(row, itemAt(ctx, typeof ln === "object" ? ln : null, i, all.length + 1), 0.15);
    });
    const st = h("div", `stamp ${c.tone === "no" ? "no" : "ok"} rv`, esc(c.stamp || "APPROVED"), panel);
    st.setAttribute("data-layout-allow-overlap", ""); // a rubber stamp is meant to land across the last line
    const t = ctx.at(c.at, ctx.seq(c.lines?.length || 1, (c.lines?.length || 1) + 1));
    slamIn(ctx.kit, st, t, { from: 2.6, rot: -30, to: -12, d: 0.22 });
    ctx.kit.shake(t + 0.2, 0.8);
  };
})();
