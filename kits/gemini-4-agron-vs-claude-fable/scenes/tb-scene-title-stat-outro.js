/* tb-scene-title-stat-outro.js: scene types `title` (hook), `stat` (big counting number / verdict word) and `outro` (question + CTA).
 * Schemas: references/storyboard-reference.md. Every item enters on its spoken word (`at` map), default = evenly spaced. */
(function () {
  const { h, esc, pick, rich, toneCls, add, countTo, reg, boardFor } = window.TB;
  const col = (board, cls) => h("div", `tb-col ${cls}`, null, board);

  /** title: optional logo card (+ name in mint), big title with *amber* words, small sub line */
  reg("title", (el, spec, ctx) => {
    const col1 = col(boardFor(el, spec), "tb-title-col");
    const a = spec.at || {};
    const n = [spec.logo || spec.logoName, spec.title, spec.sub].filter(Boolean).length;
    let i = 0;
    if (spec.logo || spec.logoName) {
      const img = spec.logo ? `<span class="tb-logo-img"><img src="${esc(spec.logo)}" alt=""></span>` : "";
      const name = spec.logoName ? `<b class="tb-logo-name">${esc(spec.logoName)}</b>` : "";
      add(col1, "tb-logo-row", img + name, { at: a.logo }, ctx, { i: i++, n });
    }
    if (spec.title) add(col1, "tb-title", rich(spec.title), { at: a.title }, ctx, { i: i++, n });
    if (spec.sub) add(col1, "tb-sub", esc(pick(spec.sub)), { at: a.sub }, ctx, { i: i++, n });
  });

  /** stat: label, number counting up (vi-VN format), verdict line in a tone, optional `sub` line; or `word`: one huge verdict word */
  reg("stat", (el, spec, ctx) => {
    const col1 = col(boardFor(el, spec), "tb-stat-col");
    const a = spec.at || {};
    const n = [spec.label, spec.value != null, spec.verdict, spec.word, spec.sub].filter(Boolean).length;
    let i = 0;
    if (spec.label) add(col1, "tb-stat-label", esc(pick(spec.label)), { at: a.label }, ctx, { i: i++, n });
    if (spec.word) add(col1, `tb-stat-word ${toneCls(spec.word.tone, "red")}`, esc(pick(spec.word.text ?? spec.word)), { at: a.big }, ctx, { i: i++, n });
    if (spec.value != null) {
      const it = add(col1, "tb-stat-num", "", { at: a.value }, ctx, { i: i++, n });
      countTo(ctx, it.box, it.t0, spec.countFor ?? 1.2, Number(spec.value), { from: spec.from ?? 0, dec: spec.dec ?? 0, prefix: spec.prefix, suffix: spec.suffix });
    }
    if (spec.verdict) {
      const v = typeof spec.verdict === "string" ? { text: spec.verdict } : spec.verdict;
      add(col1, `tb-stat-verdict ${toneCls(v.tone, "mint")}`, rich(v.text), { at: a.verdict }, ctx, { i: i++, n });
    }
    if (spec.sub) add(col1, "tb-stat-sub", rich(spec.sub), { at: a.sub }, ctx, { i: i++, n }); // context line under the verdict (+ generic `source` / `chips` / `note` foot zone)
  });

  /** outro: closing question (*keyword* amber), CTA chip, style credit line and sources */
  reg("outro", (el, spec, ctx) => {
    const col1 = col(boardFor(el, spec), "tb-outro-col");
    const a = spec.at || {};
    const n = [spec.question, spec.cta, spec.credit || (spec.sources || []).length].filter(Boolean).length;
    let i = 0;
    if (spec.question) add(col1, "tb-question", rich(spec.question), { at: a.question }, ctx, { i: i++, n });
    if (spec.cta) add(col1, "tb-cta", esc(pick(spec.cta)), { at: a.cta }, ctx, { i: i++, n });
    const foot = [spec.credit && `<span>${esc(pick(spec.credit))}</span>`, ...(spec.sources || []).map((s) => `<span>${esc(pick(s))}</span>`)].filter(Boolean);
    if (foot.length) add(col1, "tb-foot", foot.join(""), { at: a.foot }, ctx, { i: i++, n });
  });
})();
