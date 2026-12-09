/* comic-scenes.js: scene types cover, stats, power, statement, outro (storyboard "type").
 * Optional on every scene: "universe": night|cyan|sun|punk|red (background world), "skyline": true|false. */
(function () {
  const { esc, h, on2, slamIn, header, itemAt, starburst } = window.CX;

  // cover: comic-book cover with an issue strip, the brand logo on a starburst, stacked title, subtitle box
  // c17 vòng 2: title + subtitle live in .cover-body (flow column) and the title shrinks to fit, so a 1–3 line
  // title never runs into .cover-sub, and the burst sits below the red strip instead of over its text.
  function fitCoverTitle(cover) {
    const body = cover.querySelector(".cover-body");
    const title = cover.querySelector(".cover-title");
    if (!body || !title) return;
    const sub = cover.querySelector(".cover-sub");
    const gap = parseFloat(getComputedStyle(body).rowGap) || 0;
    const avail = body.clientHeight - (sub ? sub.offsetHeight : 0) - (sub ? gap : 0) - 2;
    if (!(avail > 48)) return;
    const max = parseFloat(getComputedStyle(cover).getPropertyValue("--cover-title-max")) || 148;
    const fits = (px) => {
      title.style.fontSize = `${px}px`;
      // scrollHeight = số dòng thật sau khi wrap; scrollWidth bắt trường hợp 1 từ dài hơn khung.
      return title.scrollHeight <= avail && title.scrollWidth <= title.clientWidth + 1;
    };
    let best = 30;
    if (fits(max)) best = max;
    else {
      let lo = 30;
      let hi = max;
      for (let i = 0; i < 9; i++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) {
          best = mid;
          lo = mid;
        } else hi = mid;
      }
      best = Math.floor(lo);
    }
    title.style.fontSize = `${Math.max(30, best)}px`;
  }

  MotionKit.registerScene("cover", (el, s, ctx) => {
    const { kit } = ctx;
    const B = window.BRAND || {};
    const cover = h("div", "cover rv", null, el);
    h("div", "cover-strip", `<span>${esc((B.hudLabel || B.name || "").toUpperCase())} COMICS</span><span>${esc(s.issue || "ISSUE #01")}</span>`, cover);
    const burst = h("div", "cover-burst rv", starburst(7, { w: 760, h: 520, spikes: 16, inner: 0.7 }), cover);
    const logo = h("img", "cover-logo", null, burst);
    logo.src = B.logo || "";
    if (s.version) h("div", "cover-version tag rv", esc(s.version), cover);
    // words fly in from below and briefly cross the line above: an intentional overlap during the entrance
    const body = h("div", "cover-body", null, cover);
    const title = h("div", "cover-title", String(s.title || "").split(/\s+/).map((w) => `<span class="w rv" data-layout-allow-overlap>${esc(w)}</span>`).join(" "), body);
    if (s.subtitle) h("div", "cover-sub kick rv", esc(s.subtitle), body);
    // fit now (fallback font is wider, so this never overflows) and again when the real font is ready.
    fitCoverTitle(cover);
    requestAnimationFrame(() => fitCoverTitle(cover));
    if (document.fonts?.ready) document.fonts.ready.then(() => fitCoverTitle(cover));
    setTimeout(() => fitCoverTitle(cover), 120);
    kit.tl.fromTo(cover, { autoAlpha: 0, scale: 1.25, rotation: -4 }, { autoAlpha: 1, scale: 1, rotation: -1.5, duration: 0.45, ease: on2("power4.out", 0.45), immediateRender: false }, ctx.start + 0.05);
    // v2 overlay c17: the title is the hook and lands first (by 0.9 s the whole line is readable); the burst/logo
    // now slams in AFTER it and smaller, so the first second is not just a logo card.
    slamIn(kit, burst, ctx.at(s.at?.logo, ctx.start + 0.62), { from: 0.3, rot: -20, d: 0.4 });
    if (s.version) slamIn(kit, cover.querySelector(".cover-version"), ctx.at(s.at?.version, ctx.start + 0.9), { rot: 8 });
    kit.tl.fromTo(title.querySelectorAll(".w"), { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.05, ease: on2("back.out(2)", 0.3), immediateRender: false }, ctx.at(s.at?.title, ctx.start + 0.05));
    // v2 overlay c17: the subtitle is a readable half-panel box from the first second (was +1.4 s), so the
    // lower half of the cover panel is never empty at 0.5 s.
    if (s.subtitle) slamIn(kit, cover.querySelector(".cover-sub"), ctx.start + 0.18, { rot: -6, to: -1.5 });
  });

  // stats: stacked panels with big numbers counting up
  MotionKit.registerScene("stats", (el, s, ctx) => {
    header(el, s, ctx);
    // one number alone would leave most of the panel area empty: it gets the hero layout (bigger panel + number)
    const col = h("div", `area stats${(s.stats || []).length === 1 ? " solo" : ""}`, null, el);
    (s.stats || []).forEach((st, i, all) => {
      const p = h("div", "panel stat rv", `<div class="stat-num">0</div><div class="stat-label tag">${esc(st.label || "")}</div>`, col);
      const t = itemAt(ctx, st, i, all.length);
      slamIn(ctx.kit, p, t - 0.1, { rot: i % 2 ? 3 : -3, to: i % 2 ? 1 : -1 });
      const num = p.querySelector(".stat-num");
      if (typeof st.value === "number") ctx.kit.odo(num, t, st.value, { prefix: st.prefix || "", suffix: st.suffix || "", d: 0.9, ease: on2("power2.out", 0.9) });
      else num.textContent = st.value;
    });
  });

  // power: one "power" (feature) per scene: kick label + headline + one panel card (comic-cards.js)
  MotionKit.registerScene("power", (el, s, ctx) => {
    header(el, s, ctx);
    const area = h("div", "area", null, el);
    const card = s.card || { kind: "list", items: [] };
    const draw = window.CX.cards[card.kind];
    if (!draw) throw new Error(`[comic] unknown card kind "${card.kind}" in ${s.id}`);
    draw(area, card, ctx);
  });

  // statement: the big hit on the drop: a starburst with a huge sound-effect word
  MotionKit.registerScene("statement", (el, s, ctx) => {
    const { kit } = ctx;
    const t = ctx.at(s.at, ctx.start + 0.05);
    const burst = h("div", "boom rv", starburst(11, { w: 1000, h: 1000, spikes: 22, inner: 0.66, fill: "var(--yellow)" }), el);
    const word = h("div", "boom-word rv", esc(s.text || ""), el);
    if ((s.text || "").length > 9) word.classList.add("long");
    slamIn(kit, burst, t, { from: 0.2, rot: -30, to: -6, d: 0.35 });
    slamIn(kit, word, t + 0.08, { from: 2.2, rot: 10, to: -5, d: 0.35 });
    kit.tl.to(burst, { rotation: 4, duration: ctx.end - t, ease: "none" }, t + 0.35);
    if (s.sub) slamIn(kit, h("div", "boom-sub kick rv", esc(s.sub), el), ctx.at(s.at_sub, t + 0.7), { rot: 6, to: 3 });
  });

  // outro: calm night, logo, promise line, "to be continued"
  MotionKit.registerScene("outro", (el, s, ctx) => {
    const { kit } = ctx;
    const B = window.BRAND || {};
    const box = h("div", "outro", null, el);
    const logo = h("img", "outro-logo rv", null, box);
    logo.src = B.logo || "";
    const line = h("div", "outro-line rv", esc(s.line ?? B.outroLine ?? ""), box);
    const cont = h("div", "outro-cont rv", esc(s.continued ?? "To be continued…"), box);
    kit.tl.fromTo(logo, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.0, ease: on2("power2.out", 1.0), immediateRender: false }, ctx.start + 0.3);
    kit.tl.to(logo, { y: -14, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: Math.max(1, Math.floor((ctx.end - ctx.start) / 1.6) - 1) }, ctx.start + 1.3);
    slamIn(kit, line, ctx.at(s.at?.line, ctx.start + 0.9), { rot: -4, to: -2 });
    kit.fadeIn(cont, ctx.at(s.at?.continued, ctx.start + 2.0), 0.8);
  });
})();
