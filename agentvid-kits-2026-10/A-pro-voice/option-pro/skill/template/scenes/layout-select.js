/* layout-select.js (layout "select"): aerospace titanium precision segmented selector.
 * Contract: OC.addLayout("select", { stack, option, pick, focus, rule, teaser, outro, cut })
 * Prefix: sl- */
(function () {
  const reg = (type, fn) => window.OC.addLayout("select", { [type]: fn });
  const { h, esc, opts, board, fit, icon, colWidths, glitchText, sliceIn, setActive } = window.OC;

  function cut(kit, t) {
    const { tl } = kit;
    tl.fromTo("#stage", { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 0.18, ease: "power4.out", immediateRender: false }, t);
  }

  reg("stack", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    const items = spec.items || list.map((_, i) => ({ opt: i + 1 }));
    const n = items.length;
    setActive(kit, ctx.start, 0);

    const count = h("div", "sl-count", `<span class="nums">${items.map((_, i) => `<b>${i + 1}</b>`).join("")}</span><span>${esc(spec.count?.unit || "")}</span>`, el);
    const nums = [...count.querySelectorAll("b")];
    tl.set(count, { autoAlpha: 0 }, 0);
    tl.set(nums, { autoAlpha: 0 }, 0);

    const SLOT_BOTTOM = 1290, STEP = 100;
    const lbls = items.map((it, i) => {
      const o = list[it.opt - 1] || {};
      const lbl = h("div", "sl-lbl", `<span>[ ${esc(o.name || "")} ]</span>`, el);
      lbl.dataset.c = it.opt;
      lbl.style.top = `${SLOT_BOTTOM - i * STEP}px`;
      lbl.style.fontSize = `${Math.min(62, Math.floor(540 / (Math.max(1, (o.name || "").length) * 0.7)))}px`;
      const t = ctx.at(it.at, ctx.start + 0.5 + i * 0.7);
      tl.set(lbl, { autoAlpha: 0 }, 0);
      tl.fromTo(lbl, { autoAlpha: 0, scaleX: 0.3 }, { autoAlpha: 1, scaleX: 1, duration: 0.18, ease: "power3.out", immediateRender: false }, t);
      tl.set(nums, { autoAlpha: 0 }, t);
      tl.set(nums[i], { autoAlpha: 1 }, t + 0.001);
      if (i === 0) tl.fromTo(count, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: false }, t);
      return lbl;
    });

    if (spec.alert?.text) {
      const ta = ctx.at(spec.alert.at, ctx.end - 1.5);
      const stamp = h("div", "sl-alert", esc(spec.alert.text), el);
      tl.set(stamp, { autoAlpha: 0 }, 0);
      tl.fromTo(stamp, { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1, duration: 0.15, ease: "power4.out", immediateRender: false }, ta);
      kit.shake(ta, 0.4);
      [0, 1, 2].forEach((k) => lbls.forEach((lbl, i) => tl.set(lbl, { attr: { "data-c": ((items[i].opt + k) % n) + 1 } }, ta + 0.04 + k * 0.1)));
      lbls.forEach((lbl, i) => tl.set(lbl, { attr: { "data-c": items[i].opt } }, ta + 0.4));
    }
  });

  reg("option", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    const n = list.length;
    const k = spec.opt;
    setActive(kit, ctx.start, k);

    const prev = board().scenes[board().scenes.findIndex((s) => s.id === spec.id) - 1];
    const from = colWidths(n, prev && prev.type === "option" ? prev.opt : 0);
    const to = colWidths(n, k);
    const wrap = h("div", "sl-cols", null, el);
    list.forEach((o, i) => {
      const j = i + 1;
      const col = h("div", `sl-col${j === k ? " on" : ""}`, null, wrap);
      col.dataset.c = j;
      col.style.width = `${to[i]}px`;
      h("span", "sl-tab", `// 0${j}`, col);
      const vname = h("span", "sl-vname", esc(o.name), col);
      if (j === k) vname.setAttribute("data-layout-allow-overlap", "");
      tl.fromTo(col, { width: from[i] }, { width: to[i], duration: 0.26, ease: "power3.inOut", immediateRender: false }, ctx.start);
      if (j !== k) return;

      tl.to(vname, { autoAlpha: 0, duration: 0.1 }, ctx.start + 0.05);
      const body = h("div", "sl-body", null, col);
      const tile = h("div", "sl-icon", icon(o.icon), body);
      const name = h("div", "sl-name", esc(o.name), body);
      name.style.fontSize = `${fit(o.name.length, 440, 72)}px`;
      const tIcon = ctx.start + 0.14;
      tl.set(tile, { autoAlpha: 0 }, 0);
      tl.fromTo(tile, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.2, ease: "power2.out", immediateRender: false }, tIcon);
      tl.fromTo(tile.querySelectorAll(".draw"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, tIcon + 0.05);
      sliceIn(kit, name, ctx.at(spec.at, ctx.start + 0.4), 0.22, 0);

      const chips = h("div", "sl-chips", null, body);
      h("div", "sl-index", `SYS-0${j}`, body);
      (spec.chips || []).forEach((c, ci) => {
        const chip = h("div", `sl-chip${ci === 0 ? " fill" : ""}`, esc(c.text), chips);
        sliceIn(kit, chip, ctx.at(c.at, ctx.start + 1.2 + ci * 0.6), 0.2, 0);
      });
    });
  });

  const title = (kit, el, ctx, t) => {
    if (!t?.text) return;
    const box = h("div", "sl-title", esc(t.text), el);
    sliceIn(kit, box, ctx.at(t.at, ctx.start + 0.2), 0.28, 0);
  };

  reg("pick", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    setActive(kit, ctx.start, 0);
    title(kit, el, ctx, spec.title);
    const wrap = h("div", "sl-rows", null, el);
    list.forEach((o, i) => {
      const j = i + 1;
      const rowSpec = (spec.rows || []).find((r) => r.opt === j) || {};
      const text = rowSpec.text ?? (j === list.length ? "?" : "");
      const row = h("div", "sl-row", null, wrap);
      row.dataset.c = j;
      const tag = h("div", "sl-tag", esc(o.name), row);
      tag.style.fontSize = `${fit(o.name.length, 250, 36)}px`;
      const ans = h("div", "sl-ans", null, row);
      h("span", "dots", "···", ans);
      const tRow = ctx.start + 0.25 + i * 0.09;
      tl.set(row, { autoAlpha: 0 }, 0);
      tl.fromTo(row, { autoAlpha: 0, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.2, ease: "power2.out", immediateRender: false }, tRow);
      if (text === "?") {
        const q = h("span", "q", "[ ? ]", ans);
        tl.set(ans.querySelector(".dots"), { autoAlpha: 0 }, tRow);
        sliceIn(kit, q, tRow + 0.1, 0.2, 0);
      } else if (text) {
        const a = h("span", "txt", esc(text), ans);
        a.style.cssText = "position:relative;display:block";
        tl.set(a, { autoAlpha: 0 }, 0);
        const tA = ctx.at(rowSpec.at, tRow + 0.5);
        tl.set(ans.querySelector(".dots"), { autoAlpha: 0 }, tA);
        tl.fromTo(a, { autoAlpha: 0, x: 10 }, { autoAlpha: 1, x: 0, duration: 0.2, ease: "power2.out", immediateRender: false }, tA);
      }
    });
  });

  reg("focus", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    const list = opts();
    const k = spec.opt || list.length;
    const o = list[k - 1];
    setActive(kit, ctx.start, k);
    title(kit, el, ctx, spec.title);

    const pick = board().scenes.find((s) => s.type === "pick") || {};
    const mini = h("div", "sl-mini", null, el);
    list.forEach((p, i) => {
      if (i + 1 === k) return;
      const row = h("div", "sl-row", null, mini);
      row.dataset.c = i + 1;
      h("div", "sl-tag", esc(p.name), row);
      h("div", "sl-ans", esc(((pick.rows || []).find((r) => r.opt === i + 1) || {}).text || ""), row);
    });
    tl.set(mini, { autoAlpha: 0 }, 0);
    tl.fromTo(mini, { autoAlpha: 0, scale: 1.05 }, { autoAlpha: 0.45, scale: 1, duration: 0.3, ease: "power3.inOut", immediateRender: false }, ctx.start + 0.1);

    const card = h("div", "sl-card", null, el);
    card.dataset.c = k;
    const pill = h("div", "sl-pill", `SELECT: ${esc(o.name)}`, card);
    pill.style.fontSize = `${fit(o.name.length + 8, 480, 58)}px`;
    const bul = h("div", "sl-bul", null, card);
    tl.set(card, { autoAlpha: 0 }, 0);
    tl.fromTo(card, { autoAlpha: 0, scale: 0.88 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power3.out", immediateRender: false }, ctx.start + 0.12);
    (spec.bullets || []).forEach((b, i) => {
      const line = h("div", null, esc(b.text), bul);
      sliceIn(kit, line, ctx.at(b.at, ctx.start + 1 + i * 0.7), 0.2, 0);
    });
    if (spec.kicker?.text) {
      const kick = h("div", "sl-kicker", `// ${esc(spec.kicker.text)}`, el);
      kick.dataset.c = k;
      sliceIn(kit, kick, ctx.at(spec.kicker.at, ctx.end - 2.5), 0.28, 0);
    }
  });

  reg("rule", (el, spec, ctx) => {
    const { kit } = ctx;
    const last = window.OC.opts().length;
    setActive(kit, ctx.start, last);
    if (spec.source) sliceIn(kit, h("div", "sl-src", `SOURCE // ${esc(spec.source)}`, el), ctx.start + 0.2, 0.25, 0);
    const q = h("div", "sl-qmark", "“", el);
    kit.tl.set(q, { autoAlpha: 0 }, 0);
    kit.tl.fromTo(q, { autoAlpha: 0, scale: 1.2 }, { autoAlpha: 1, scale: 1, duration: 0.18, ease: "power4.out", immediateRender: false }, ctx.start + 0.15);
    const lines = spec.lines || [];
    const wrap = h("div", "sl-rule", null, el);
    lines.forEach((l, i) => {
      const line = h("div", i === lines.length - 1 ? "last" : "", esc(l.text), wrap);
      if (i === lines.length - 1) line.dataset.c = last;
      sliceIn(kit, line, ctx.at(l.at, ctx.start + 0.6 + i * 0.9), 0.24, 0);
    });
  });

  reg("teaser", (el, spec, ctx) => {
    const { kit } = ctx;
    const { tl } = kit;
    setActive(kit, ctx.start, 0);
    if (spec.label) sliceIn(kit, h("div", "sl-label", `[ ${esc(spec.label)} ]`, el), ctx.start + 0.2, 0.25, 0);
    const frame = h("div", "sl-frame", null, el);
    tl.set(frame, { autoAlpha: 0 }, 0);
    tl.fromTo(frame, { autoAlpha: 0, scale: 0.95 }, { autoAlpha: 1, scale: 1, duration: 0.28, ease: "power3.out", immediateRender: false }, ctx.start + 0.1);
    if (spec.src) h("img", null, null, frame).src = spec.src;
    else {
      const term = h("div", "sl-term", null, frame);
      (spec.lines || []).forEach((l, i) => {
        const line = h("div", `${l.tone === "ok" ? "ok" : l.tone === "mute" ? "mute" : ""}`, esc(l.text), term);
        sliceIn(kit, line, ctx.at(l.at, ctx.start + 0.6 + i * 0.5), 0.22, 0);
      });
    }
    if (spec.note) sliceIn(kit, h("div", "sl-note", `// ${esc(spec.note)}`, el), ctx.start + 0.8, 0.25, 0);
  });

  reg("outro", (el, spec, ctx) => {
    const { kit } = ctx;
    setActive(kit, ctx.start, 0);
    const mark = h("div", "sl-wordmark", null, el);
    mark.dataset.brand = "name";
    mark.textContent = (window.BRAND && window.BRAND.name) || "";
    const url = h("div", "sl-url", null, el);
    url.textContent = (window.BRAND && window.BRAND.url) || "";
    const ep = h("div", "sl-ep", esc(spec.line || ""), el);
    [mark, url, ep].forEach((n, i) => i === 0 ? sliceIn(kit, n, ctx.start + 0.1, 0.28, 0) : sliceIn(kit, n, ctx.start + 0.3 + i * 0.15, 0.22, 0));
    kit.tl.to("#board", { opacity: 0.35, duration: Math.min(1.2, ctx.end - ctx.start), ease: "power1.inOut" }, ctx.start);
  });

  window.OC.addLayout("select", { cut });
})();
