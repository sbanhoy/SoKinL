/* comic-dom.js: DOM + motion helpers shared by the comic scene renderers (window.CX).
 * on2(): quantises any ease to 12 poses per second ("on twos"), so UI and characters hold poses like hand-drawn
 * animation. Keep camera-ish moves (universes, rays) smooth. */
(function () {
  const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function h(tag, cls, html, parent) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html != null) el.innerHTML = html;
    if (parent) parent.append(el);
    return el;
  }

  /** ease on twos: gsap ease name + tween duration -> stepped ease function */
  function on2(name = "power3.out", d = 0.5) {
    const ease = gsap.parseEase(name);
    const frames = Math.max(1, Math.round(d * 12));
    return (p) => ease(Math.round(p * frames) / frames);
  }

  /** pop on twos from a scale with a little overshoot and rotation */
  function slamIn(kit, el, t, o = {}) {
    const d = o.d ?? 0.4;
    kit.tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 1.5, rotation: o.rot ?? -6 },
      { autoAlpha: 1, scale: 1, rotation: o.to ?? 0, duration: d, ease: on2("back.out(2.4)", d), immediateRender: false, stagger: o.stagger ?? 0 }, t);
  }

  /** "POWER #02" kick label + distressed Anton headline whose words flip up in 3D */
  function header(el, spec, ctx) {
    const { kit } = ctx;
    const label = spec.kicker ?? (ctx.featureNo ? `Power <b>#${String(ctx.featureNo).padStart(2, "0")}</b>` : "");
    if (label) {
      const k = h("div", "kick rv", spec.kicker ? esc(spec.kicker) : label, el);
      kit.tl.fromTo(k, { autoAlpha: 0, x: -140 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: on2("back.out(2)", 0.35), immediateRender: false }, ctx.start + 0.1);
    }
    if (spec.title) {
      const hl = h("div", `hl${spec.title.length > 10 ? " long" : ""}`, null, el);
      hl.innerHTML = String(spec.title).split(/\s+/).map((w) => `<span class="w rv">${esc(w)}</span>`).join(" ");
      const t = ctx.at(spec.at?.title, ctx.start + 0.25);
      kit.tl.fromTo(hl.querySelectorAll(".w"), { autoAlpha: 0, rotationX: -80, transformPerspective: 700, transformOrigin: "50% 100%" },
        { autoAlpha: 1, rotationX: 0, duration: 0.42, stagger: 0.07, ease: on2("back.out(1.8)", 0.42), immediateRender: false }, t);
    }
  }

  const itemAt = (ctx, item, i, n) => ctx.at(item && item.at, ctx.seq(i, n));

  /** jagged starburst polygon (seeded, deterministic) as an SVG string */
  function starburst(seed, { w = 900, h = 900, spikes = 18, inner = 0.62, fill = "var(--yellow)", stroke = "var(--ink)" } = {}) {
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const pts = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = (Math.PI * i) / spikes;
      const k = i % 2 ? inner + r() * 0.08 : 0.92 + r() * 0.08;
      pts.push(`${(w / 2 + Math.cos(a) * (w / 2) * k).toFixed(1)},${(h / 2 + Math.sin(a) * (h / 2) * k).toFixed(1)}`);
    }
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><polygon points="${pts.join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="12" stroke-linejoin="round"/></svg>`;
  }

  /** ink skyline in exaggerated perspective with lit windows (seeded) */
  function skyline(seed, width = 1080, height = 820) {
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const out = [];
    for (let x = -20; x < width; ) {
      const w = 70 + r() * 110;
      const top = 80 + r() * (height - 260) * (Math.abs(x + w / 2 - width / 2) / (width / 2)) + r() * 120;
      out.push(`<polygon points="${x},${height} ${x + 8},${top} ${x + w - 8},${top + 20} ${x + w},${height}" fill="#0d0a1a"/>`);
      for (let y = top + 40; y < height - 40; y += 46)
        for (let wx = x + 16; wx < x + w - 24; wx += 30) if (r() > 0.72) out.push(`<rect x="${wx}" y="${y}" width="12" height="18" fill="${r() > 0.5 ? "#19d3ff" : "#ffd21f"}" opacity="0.8"/>`);
      x += w - 6;
    }
    return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${out.join("")}</svg>`;
  }

  window.CX = { esc, h, on2, slamIn, header, itemAt, starburst, skyline };
})();
