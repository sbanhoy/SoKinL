/* tb-scene-tree-stack.js: scene types `tree` (root pill + 2-4 child cards, arrows drawn on each child's word) and
 * `stack` (header + vertical rows on a left bracket, one row can take focus). Layout is computed from counts (no DOM measuring). */
(function () {
  const { h, esc, pick, rich, toneCls, add, focusSet, svgLayer, link, block, reg, boardFor, calc } = window.TB;
  const W = 900;
  const TONES = ["mint", "amber", "blue", "orange"];
  /** full-width flex row so a box of unknown width stays centred without transforms */
  const centred = (top) => ({ position: "absolute", left: "0", top: `${top}px`, width: "100%", display: "flex", justifyContent: "center" });

  /** small visual inside a child card: dots (n of total lit), abc (one letter lit), bar (0..1 fill with number) */
  function extra(x) {
    if (!x) return "";
    if (x.type === "dots") return `<div class="tb-x-dots">${Array.from({ length: x.total ?? 5 }, (_, i) => `<i${i < (x.on ?? 0) ? ' class="on"' : ""}></i>`).join("")}</div>`;
    if (x.type === "abc") return `<div class="tb-x-abc">${(x.letters || ["A", "B", "C"]).map((l) => `<b${l === x.on ? ' class="on"' : ""}>${esc(l)}</b>`).join("")}</div>`;
    if (x.type === "bar") return `<div class="tb-x-bar"><i style="width:${Math.round(calc.clamp(x.value, 0, 1) * 100)}%"></i></div><small>${esc(x.label ?? x.value)}</small>`;
    throw new Error(`tree child extra: unknown type "${x.type}" (dots | abc | bar)`);
  }

  /** tree: root pill, 1-4 child cards and (optional) a leaf row: children[].children = [{ text, sub, at }] (1-3 per child, 6 leaves in all) */
  reg("tree", (el, spec, ctx) => {
    const kids = spec.children || [];
    if (kids.length < 1 || kids.length > 4) throw new Error(`[tree] ${ctx.sid}: 1-4 children, got ${kids.length}`);
    const leaves = kids.flatMap((k, ci) => (k.children || []).map((lf) => ({ ...lf, ci })));
    if (leaves.length > 6) throw new Error(`[tree] ${ctx.sid}: at most 6 leaves in all, got ${leaves.length}`);
    const board = boardFor(el, spec);
    const deep = leaves.length > 0;
    const bare = deep && kids.every((k) => !k.sub && !k.extra); // title-only cards: low cards
    // v2 overlay c17: the tree fills the whole stage band (y320-1424) instead of a 570 px box centred at y~740.
    // band height = 1104 px board, minus 110 for a scene header and 160 for the foot zone (chips/note/source);
    // the tree never spills into the foot zone / caption band.
    const hasFoot = Boolean((spec.chips || []).length || spec.note || spec.source);
    const bandH = 1104 - (spec.header || spec.keepHeader ? 110 : 0) - (hasFoot ? 160 : 0);
    const rootH = 90, childY = deep ? 340 : 360;
    const childH = deep ? Math.max(300, Math.min(460, bandH - childY - 250)) : Math.max(420, Math.min(630, bandH - childY));
    const leafY = childY + childH + 60, leafH = 190;
    const total = deep ? leafY + leafH : childY + childH;
    const blk = block(board, W, total);
    const svg = svgLayer(blk, W, total);
    const root = spec.root || {};
    const n = kids.length + 1 + leaves.length;
    const rootIt = add(blk, `tb-pill ${toneCls(root.tone, "mint")}`, esc(pick(root.text)), root, ctx, { style: centred(0), i: 0, n });
    const L = calc.rowLayout(kids.length, W, kids.length > 3 ? 14 : 24, 440);
    const kidIts = [];
    const boxes = kids.map((k, i) => {
      const tone = k.tone || TONES[i % TONES.length];
      const html = `<span class="ico">${esc(k.icon || "")}</span><b>${esc(pick(k.title))}</b><span class="sub">${esc(pick(k.sub))}</span>${extra(k.extra)}`;
      const it = add(blk, `tb-card tb-child ${toneCls(tone)}${kids.length > 3 ? " narrow" : ""}${bare ? " bare" : deep ? " compact" : ""}`, html, k, ctx, {
        style: { position: "absolute", left: `${L.xs[i]}px`, top: `${childY}px`, width: `${L.w}px`, height: `${childH}px` }, i: i + 1, n,
      });
      kidIts.push(it);
      link(ctx, svg, [W / 2, rootH], [L.xs[i] + L.w / 2, childY - 4], Math.max(rootIt.t0 + 0.2, it.t0 - 0.2), toneCls(tone));
      return it.box;
    });
    if (deep) {
      const LL = calc.rowLayout(leaves.length, W, 12, 200);
      leaves.forEach((lf, j) => {
        const tone = lf.tone || kids[lf.ci].tone || TONES[lf.ci % TONES.length];
        const html = `<b>${esc(pick(lf.text))}</b>${lf.sub ? `<span class="sub">${esc(pick(lf.sub))}</span>` : ""}`;
        const it = add(blk, `tb-card tb-leaf ${toneCls(tone)}`, html, lf, ctx, {
          style: { position: "absolute", left: `${LL.xs[j]}px`, top: `${leafY}px`, width: `${LL.w}px` }, i: kids.length + 1 + j, n,
        });
        link(ctx, svg, [L.xs[lf.ci] + L.w / 2, childY + childH], [LL.xs[j] + LL.w / 2, leafY - 4], Math.max(kidIts[lf.ci].t0 + 0.2, it.t0 - 0.2), toneCls(tone));
      });
    }
    if (spec.focus?.length) focusSet(ctx, boxes, spec.focus.map((f) => ({ i: f.child ?? -1, at: f.at })));
  });

  reg("stack", (el, spec, ctx) => {
    const rows = spec.rows || [];
    if (!rows.length) throw new Error(`[stack] ${ctx.sid}: rows is empty`);
    const col = h("div", "tb-col tb-stack", null, boardFor(el, spec));
    const top = spec.top;
    const n = rows.length + (top ? 1 : 0);
    if (top) {
      const logo = top.logo ? `<span class="tb-logo-img sm"><img src="${esc(top.logo)}" alt=""></span>` : "";
      add(col, "tb-stack-top", `${logo}<b class="${toneCls(top.tone)}">${esc(pick(top.text))}</b>${top.tag ? `<span class="tag ${toneCls(top.tagTone || top.tone)}">${esc(pick(top.tag))}</span>` : ""}`, top, ctx, { i: 0, n });
    }
    const list = h("div", "tb-rows", null, col);
    const boxes = rows.map((r, i) =>
      add(list, `tb-card tb-row ${toneCls(r.tone, "mute")}`, `<span class="lbl">${rich(r.label)}</span><span class="val ${toneCls(r.valueTone || r.tone, "ink")}">${esc(pick(r.value ?? ""))}</span>`, r, ctx, { i: i + (top ? 1 : 0), n }).box);
    const events = (spec.highlight ? [].concat(spec.highlight) : []).map((f) => ({ i: f.row ?? -1, at: f.at }));
    if (events.length) focusSet(ctx, boxes, events, { dim: 0.4 });
  });
})();
