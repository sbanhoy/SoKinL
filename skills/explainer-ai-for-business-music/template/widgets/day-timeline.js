// Widget "day-timeline": one working day as a bar of hours; the blocks eaten by manual work fill in one by one.
// script.json: { kind: "day-timeline", heading?: "...", start: 8, end: 17,
//   blocks: [{ from: 8, to: 9.5, label: "Trả lời inbox" }] (1–4, label ≤ 16 chars), summary?: "Mất 3 giờ mỗi ngày" (≤ 30) }
// Hours are 24h numbers (9.5 = 9:30). No prop (the hour scale uses the full card width).
(function () {
  const { tl, h, fadeUp, css, register, layout } = window.ExplainerKit;
  css(`
    .dt-head { font-size: 30px; font-weight: 600; line-height: 1.3; color: var(--ink); }
    .dt-bar { position: absolute; left: 34px; right: 34px; top: 205px; height: 96px; box-sizing: border-box; border: 4px solid var(--ink); border-radius: 10px; background: var(--surface-2); overflow: hidden; }
    .dt-hour { position: absolute; top: 166px; width: 80px; margin-left: -40px; text-align: center; font-size: 24px; color: var(--muted); }
    .dt-tick { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--shadow); }
    .dt-block { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(135deg, var(--bad) 0 10px, color-mix(in srgb, var(--bad) 70%, white) 10px 20px);
      border-left: 3px solid var(--ink); border-right: 3px solid var(--ink); transform-origin: left center; }
    .dt-label { position: absolute; top: 318px; width: 250px; margin-left: -125px; text-align: center; font-size: 26px; line-height: 1.2; font-weight: 600; color: var(--bad); }
    .dt-connectors { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
    .dt-connector { fill: none; stroke: var(--muted); stroke-width: 2; vector-effect: non-scaling-stroke; }
    .dt-sum { position: absolute; left: 34px; right: 34px; bottom: 30px; text-align: center; font-family: var(--font-display); font-size: 44px; color: var(--accent); }
  `);
  register("day-timeline", (card, sc, at) => {
    const w = sc.widget;
    const start = w.start != null ? w.start : 8;
    const end = w.end != null ? w.end : 17;
    const W = card.clientWidth - 76;
    const x = (hr) => ((hr - start) / (end - start)) * W;
    if (w.heading) fadeUp(h("div", "dt-head", card, w.heading), at(0.8), 0.35, 8);
    const bar = h("div", "dt-bar", card);
    fadeUp(bar, at(1.0), 0.4, 10);
    const step = end - start > 10 ? 2 : 1;
    for (let hr = start; hr <= end; hr += step) {
      const lab = h("div", "dt-hour", card, `${hr}h`);
      lab.style.left = `${38 + x(hr)}px`;
      fadeUp(lab, at(1.1), 0.3, 6);
      if (hr > start && hr < end) h("div", "dt-tick", bar).style.left = `${x(hr) - 1}px`;
    }
    const labels = [];
    (w.blocks || []).forEach((b, k) => {
      const blk = h("div", "dt-block", bar);
      blk.style.left = `${x(b.from)}px`;
      blk.style.width = `${x(b.to) - x(b.from)}px`;
      const t = at(1.6 + k * 0.7);
      tl.fromTo(blk, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.out" }, t);
      const lab = h("div", "dt-label", card, b.label);
      lab.dataset.field = `widget.blocks[${k}].label`;
      if (!layout.enabled) {
        // Legacy themes do not run measured fitters; keep their original per-block center and stagger.
        lab.style.left = `${38 + Math.min(W - 125, Math.max(125, (x(b.from) + x(b.to)) / 2))}px`;
        lab.style.top = `${k % 2 ? 390 : 318}px`;
      }
      labels.push({ lab, anchor: 38 + (x(b.from) + x(b.to)) / 2 });
      fadeUp(lab, t + 0.25, 0.3, -8);
    });
    if (w.summary) fadeUp(h("div", "dt-sum", card, w.summary), at(1.9 + (w.blocks || []).length * 0.7), 0.45, 12);
    layout.fitLater(() => {
      card.querySelectorAll(".dt-connectors").forEach(el => el.remove());
      const rows = [], rowHeights = [], gap = 12, baseWidth = Math.min(230, (W - gap) / 2);
      const lineTop = 318, availableBottom = card.clientHeight - (w.summary ? 100 : 28);
      const placed = labels.map(({ lab, anchor }) => {
        Object.assign(lab.style, { width: `${baseWidth}px`, fontSize: "26px", marginLeft: "0", left: "0" });
        layout.fitBalancedText(lab, 24, W);
        const width = lab.offsetWidth;
        const height = lab.offsetHeight;
        const left = Math.max(38, Math.min(38 + W - width, anchor - width / 2));
        let row = 0;
        while ((rows[row] || []).some(box => left < box.right + gap && left + width > box.left - gap)) row++;
        (rows[row] ||= []).push({ left, right: left + width });
        rowHeights[row] = Math.max(rowHeights[row] || 0, height);
        return { lab, anchor, left, width, height, row };
      });
      const rowTops = [];
      rowHeights.forEach((height, row) => {
        rowTops[row] = row ? rowTops[row - 1] + rowHeights[row - 1] + gap : lineTop;
      });
      placed.forEach(item => {
        item.top = rowTops[item.row];
        if (item.top + item.height > availableBottom) layout.density(item.lab, "timeline labels exceed the available rows");
        Object.assign(item.lab.style, { left: `${item.left}px`, top: `${item.top}px` });
      });

      // Route lower-row leaders down an outside gutter and into the label's side edge. This keeps every label
      // centred on its own block without drawing through text or forming long rules across the card.
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("class", "dt-connectors");
      svg.setAttribute("viewBox", `0 0 ${card.clientWidth} ${card.clientHeight}`);
      svg.dataset.decorative = "true";
      card.insertBefore(svg, labels[0]?.lab || null);
      placed.forEach((item, index) => {
        const start = { x: item.anchor, y: 301 };
        const target = { x: Math.max(item.left + 8, Math.min(item.left + item.width - 8, item.anchor)), y: item.top };
        let points = [start, target];
        if (item.row) {
          const obstacles = placed.filter(other => other.row <= item.row);
          const leftLane = Math.max(28, Math.min(...obstacles.map(other => other.left)) - 8);
          const rightLane = Math.min(card.clientWidth - 28, Math.max(...obstacles.map(other => other.left + other.width)) + 8);
          const lane = Math.abs(item.anchor - leftLane) <= Math.abs(item.anchor - rightLane) ? leftLane : rightLane;
          target.x = lane === leftLane ? item.left : item.left + item.width;
          target.y = item.top + item.height / 2;
          points = [start, { x: lane, y: start.y + 8 }, { x: lane, y: target.y }, target];
        }
        const connector = document.createElementNS(ns, "polyline");
        connector.setAttribute("class", "dt-connector");
        connector.setAttribute("points", points.map(point => `${point.x},${point.y}`).join(" "));
        connector.dataset.labelIndex = String(index);
        svg.appendChild(connector);
      });
    });
  });
})();
