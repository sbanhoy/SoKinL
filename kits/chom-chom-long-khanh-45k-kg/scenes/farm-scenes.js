/* farm-scenes.js: scenes for a farm-product short built from the customer's own photos and one phone clip.
 * Types: hook (over the clip, or a photo), label (jar label + stamp), photo (customer photos in a frame, Ken Burns, name
 * tag, notes), illus (a generated illustration, labelled as one), howto (illustration + 3 step chips), tips (checklist +
 * polaroid), offer (price + stamp + call to action). The look is CSS only (farm.css + styles/<style>.css): the same
 * storyboard renders as kraft, gift or fresh. Rotations come from CSS variables so each style can hang things straight.
 * The clip is a host-root <video id="clip"> (HyperFrames owns its playback); scenes over it are transparent. */
(function () {
  const { esc, h, stroke, TICK, header, itemAt } = window.IK;
  const clip = document.getElementById("clip");
  const CLIP_END = clip ? Number(clip.dataset.duration) || 0 : 0; // 0 = no clip (ingest removed it)
  const css = getComputedStyle(document.documentElement);
  const num = (name, fallback) => (css.getPropertyValue(name).trim() === "" ? fallback : parseFloat(css.getPropertyValue(name)));
  const ROT = { tag: num("--tag-rot", -3), label: num("--label-rot", -2), stamp: num("--stamp-rot", -14), price: num("--price-rot", 4) };
  let numbered = 0;

  /** Slow push/pan on a full-frame image across the scene (+ the exit overlap). */
  function kenBurns(kit, img, t0, t1, pan = "in") {
    const from = { in: { scale: 1.14 }, left: { scale: 1.12, x: 50 }, right: { scale: 1.12, x: -50 }, up: { scale: 1.12, y: 60 } }[pan] || { scale: 1.12 };
    kit.tl.fromTo(img, from, { scale: 1.0, x: 0, y: 0, duration: Math.max(1, t1 - t0 + 0.7), ease: "none", immediateRender: false }, t0);
  }

  /** Full-frame background photo (used when a scene has "bg"); with holdAfterClip it appears only when the clip ends. */
  function background(el, ctx, src, { holdAfterClip = false, pan = "in" } = {}) {
    const bg = h("img", "bg", null, el);
    bg.src = src;
    if (holdAfterClip && CLIP_END > ctx.start) {
      ctx.kit.tl.set(bg, { autoAlpha: 0 }, 0);
      ctx.kit.tl.set(bg, { autoAlpha: 1 }, CLIP_END - 0.05);
    } else kenBurns(ctx.kit, bg, ctx.start, ctx.end, pan);
    return bg;
  }

  /** Rubber stamp / seal / sticker slam: big and faint -> pressed, then a tiny settle. */
  function stamp(kit, el, t) {
    kit.tl.fromTo(el, { autoAlpha: 0, scale: 2.4, rotation: ROT.stamp - 16 }, { autoAlpha: 1, scale: 1, rotation: ROT.stamp, duration: 0.22, ease: "power4.in", immediateRender: false }, t);
    kit.tl.to(el, { scale: 1.06, duration: 0.06, ease: "power1.out" }, t + 0.22);
    kit.tl.to(el, { scale: 1, duration: 0.25, ease: "power2.out" }, t + 0.28);
  }

  /** Name tag + "n/N" counter (photo and illus scenes). */
  function nameTag(el, s, ctx) {
    const tag = h("div", "tag rv", `<i class="tag-hole"></i><span>${MotionKit.richText(s.tag?.text || "")}</span>`, el);
    ctx.kit.tl.fromTo(tag, { autoAlpha: 0, y: -140, rotation: ROT.tag - 7 }, { autoAlpha: 1, y: 0, rotation: ROT.tag, duration: 0.9, ease: "elastic.out(1, 0.6)", immediateRender: false }, ctx.at(s.tag?.at, ctx.start + 0.15) - 0.15);
    if (s.no) ctx.kit.pop(h("div", "no rv", `${s.no}/${numbered}`, el), ctx.start + 0.35, { from: 0.3 });
  }

  /** Notes with a pencil tick (styles may hide the tick), sliding in on their spoken word. */
  function notes(el, s, ctx) {
    const box = h("div", "tapes", null, el);
    (s.notes || []).forEach((n, i, all) => {
      const note = h("div", `tape rv t${i}`, `<b class="tk">${stroke(TICK, { w: 9, color: "var(--ok)" })}</b><span>${esc(n.text)}</span>`, box);
      const t = itemAt(ctx, n, i, all.length);
      ctx.kit.tl.fromTo(note, { autoAlpha: 0, x: -120 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: "back.out(1.4)", immediateRender: false }, t - 0.1);
      ctx.kit.draw(note.querySelector("path"), t + 0.2, 0.35);
    });
  }

  const illusNote = (el, s, ctx, cls = "") => s.caption && ctx.kit.fadeIn(h("div", `illus-note ${cls} rv`, esc(s.caption), el), ctx.start + 0.8, 0.4);

  // hook: the question over the clip (or over "bg" when there is no clip), word by word, then a sub line
  MotionKit.registerScene("hook", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg && !CLIP_END) background(el, ctx, s.bg);
    h("div", "shade", null, el);
    const box = h("div", "hook-box", null, el);
    (s.lines || []).forEach((l, i, all) => {
      const line = h("div", "hook-line", MotionKit.richText(l.text), box);
      const words = [...line.childNodes].flatMap((n) => (n.nodeType === 3 ? n.textContent.trim().split(/\s+/).filter(Boolean).map((w) => [w, false]) : [[n.textContent, true]]));
      line.innerHTML = words.map(([w, em]) => `<span class="w rv${em ? " em" : ""}">${esc(w)}</span>`).join(" ");
      kit.tl.fromTo(line.querySelectorAll(".w"), { autoAlpha: 0, y: 60, scale: 0.7 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(2)", stagger: 0.09, immediateRender: false }, itemAt(ctx, l, i, all.length));
    });
    if (s.sub) kit.pop(h("div", "kraft-pill rv", esc(s.sub.text), box), ctx.at(s.sub.at, ctx.start + 2), { from: 0.6 });
  });

  // label: the product label + a stamp; the clip keeps playing behind, "bg" holds its last frame after it ends
  MotionKit.registerScene("label", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg) background(el, ctx, s.bg, { holdAfterClip: true });
    h("div", "shade soft", null, el);
    const lab = h("div", "jar-label rv", `<div class="jl-top">${esc(s.top || "")}</div><div class="jl-title">${MotionKit.richText(s.title || "")}</div><div class="jl-bottom">${esc(s.bottom || "")}</div>`, el);
    kit.tl.fromTo(lab, { autoAlpha: 0, scale: 0.6, rotation: ROT.label + 10 }, { autoAlpha: 1, scale: 1, rotation: ROT.label, duration: 0.6, ease: "back.out(1.7)", immediateRender: false }, ctx.at(s.at?.label, ctx.start + 0.2) - 0.1);
    if (s.stamp) stamp(kit, h("div", "stamp rv", `<span>${esc(s.stamp)}</span>`, el), ctx.at(s.at?.stamp, ctx.start + 2) + 0.15);
  });

  // photo: customer photos inside the style's frame (full-bleed, arch, rounded card); a 2nd photo cross-fades on its word
  MotionKit.registerScene("photo", (el, s, ctx) => {
    const { kit } = ctx;
    const frame = h("div", "photo-frame", null, el);
    (s.photos || []).forEach((p, i) => {
      const img = h("img", i ? "bg rv" : "bg", null, frame);
      img.src = p.src;
      const t0 = i ? ctx.at(p.at, ctx.start + 2) : ctx.start;
      if (i) {
        // Set a timeline baseline as well as CSS: arbitrary backward seeks restore the hidden photo.
        kit.tl.set(img, { autoAlpha: 0 }, 0);
        kit.tl.fromTo(img, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power1.inOut", immediateRender: false }, t0);
      }
      kenBurns(kit, img, t0, ctx.end, p.pan);
    });
    h("div", "shade top", null, el);
    nameTag(el, s, ctx);
    notes(el, s, ctx);
  });

  // illus: a generated illustration (the customer had no photo of it), labelled as an illustration
  MotionKit.registerScene("illus", (el, s, ctx) => {
    const { kit } = ctx;
    const art = h("img", "illus rv", null, el);
    art.src = s.src;
    kit.tl.fromTo(art, { autoAlpha: 0, y: 80, rotation: 6, scale: 0.85 }, { autoAlpha: 1, y: 0, rotation: -2, scale: 1, duration: 0.7, ease: "back.out(1.5)", immediateRender: false }, ctx.start + 0.1);
    kit.tl.to(art, { rotation: 2, y: -10, duration: Math.max(1, ctx.end - ctx.start), ease: "sine.inOut" }, ctx.start + 0.8);
    illusNote(el, s, ctx);
    nameTag(el, s, ctx);
    notes(el, s, ctx);
  });

  // howto: title, the drink illustration, three step chips
  MotionKit.registerScene("howto", (el, s, ctx) => {
    const { kit } = ctx;
    header(el, { title: s.title }, { ...ctx, featureNo: 0 });
    const art = h("img", "howto-art rv", null, el);
    art.src = s.src;
    kit.pop(art, ctx.start + 0.3, { from: 0.8, d: 0.6, ease: "back.out(1.4)" });
    illusNote(el, s, ctx, "howto-note");
    const row = h("div", "chips", null, el);
    (s.steps || []).forEach((st, i, all) => {
      const chip = h("div", "chip rv", `<b>${esc(st.n)}</b><span>${esc(st.text)}</span>`, row);
      kit.rise(chip, itemAt(ctx, st, i, all.length) - 0.05, { y: 50, d: 0.45, ease: "back.out(1.6)" });
    });
  });

  // tips: title + checklist card + a taped polaroid of the customer's own product
  MotionKit.registerScene("tips", (el, s, ctx) => {
    const { kit } = ctx;
    header(el, { title: s.title }, { ...ctx, featureNo: 0 });
    window.IK.cards.checklist(h("div", "area tips-area", null, el), s.card || { items: [] }, ctx);
    if (s.photo) {
      const pol = h("div", "polaroid rv", `<img src="${esc(s.photo)}" alt="">`, el);
      kit.tl.fromTo(pol, { autoAlpha: 0, y: 120, rotation: 10 }, { autoAlpha: 1, y: 0, rotation: 3, duration: 0.7, ease: "back.out(1.4)", immediateRender: false }, ctx.start + 0.5);
    }
  });

  // offer: product photo, the price counting up (vi-VN digits), a stamp, a pulsing call to action
  MotionKit.registerScene("offer", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg) background(el, ctx, s.bg);
    h("div", "shade", null, el);
    const tag = h("div", "price-tag rv", `<i class="tag-hole"></i><div class="pt-num"></div><div class="pt-per">${esc(s.per || "")}</div>`, el);
    const t = ctx.at(s.at?.price, ctx.start + 0.8);
    kit.tl.fromTo(tag, { autoAlpha: 0, y: -260, rotation: ROT.price - 18 }, { autoAlpha: 1, y: 0, rotation: ROT.price, duration: 1.0, ease: "elastic.out(1, 0.5)", immediateRender: false }, t - 0.5);
    const out = tag.querySelector(".pt-num");
    const show = (v) => `${Math.round(v).toLocaleString("vi-VN")}${s.unit || ""}`;
    if (typeof s.price === "number") {
      const box = { v: 0 };
      kit.tl.set(out, { textContent: show(0) }, 0);
      kit.tl.to(box, { v: s.price, duration: 0.9, ease: "power2.out", onUpdate: () => (out.textContent = show(box.v)) }, t);
    } else out.textContent = s.price || "";
    if (s.stamp) stamp(kit, h("div", "stamp offer-stamp rv", `<span>${esc(s.stamp)}</span>`, el), t + 0.5);
    const icon = `<svg viewBox="0 0 24 24" width="46" height="46"><path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
    const cta = h("div", "cta rv", `${icon}<span>${esc(s.cta || "")}</span>`, el);
    const tc = ctx.at(s.at?.cta, ctx.start + 2.5);
    kit.pop(cta, tc, { from: 0.5 });
    for (let k = tc + 0.8; k < ctx.end - 1.2; k += kit.T.beatLen * 2) kit.bump(cta, k, 1.06);
  });

  // counts the numbered scenes once the storyboard is known ("1/3" counters)
  const board = window.STORYBOARD?.scenes || [];
  numbered = board.filter((s) => s.no).length;

  window.FarmScenes = {
    // the label opens over the still-running clip, so it cuts in; every other scene uses a paper move
    pickTransition: (spec, i, prev) => (i === 0 || spec.type === "label" ? "none" : ["sweep", "lift", "turn"].filter((k) => k !== prev)[i % 2]),
  };
})();
