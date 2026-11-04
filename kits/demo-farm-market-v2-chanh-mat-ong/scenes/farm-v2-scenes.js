/* farm-v2-scenes.js — farm-market v2 motion layer (same DOM as farm-scenes.js, new timing).
 *
 * Why a second file instead of editing farm-scenes.js: the kit's engine stays frozen; a project opts into v2 by
 * loading this file after ink-main.js and passing FarmScenes.transitions / outro to InkTheme.build.
 *
 * Motion rules (design-engineering pass):
 *  - one family of curves: power4.out for entrances (≈ cubic-bezier(0.23,1,0.32,1)), expo.inOut for paper moves,
 *    power2.in for exits. No elastic/back over-shoot on text, no scale(0).
 *  - entrances start at scale 0.985 + 24px, 0.36–0.44 s; exits are 0.18 s (leaving is faster than arriving).
 *  - stagger 45 ms on words, 70 ms on rows; never more than 3 steps so the line lands before the next beat.
 *  - photos never hard-cut: 0.5 s cross-fade with a 6px→0 blur so the eye reads one surface, not two images.
 *  - transforms/opacity/clip-path only; blur is capped at 6px and used for <0.5 s.
 *  - every tween is seek-safe (fromTo + immediateRender:false), so HyperFrames can step frame by frame.
 */
(function () {
  const { esc, h, stroke, TICK, itemAt } = window.IK;
  const clip = document.getElementById("clip");
  const CLIP_END = clip ? Number(clip.dataset.duration) || 0 : 0;
  const css = getComputedStyle(document.documentElement);
  const num = (name, fallback) => (css.getPropertyValue(name).trim() === "" ? fallback : parseFloat(css.getPropertyValue(name)));
  const ROT = { tag: num("--tag-rot", -1.2), label: num("--label-rot", 0), stamp: num("--stamp-rot", -7), price: num("--price-rot", 0) };
  const E = { out: "power4.out", soft: "power3.out", inOut: "expo.inOut", in: "power2.in" };
  let numbered = 0;

  /** One entrance vocabulary: opacity + a short travel + a barely-there scale. */
  const enter = (kit, el, t, o = {}) =>
    kit.tl.fromTo(
      el,
      { autoAlpha: 0, y: o.y ?? 24, x: o.x ?? 0, scale: o.s ?? 0.985, rotation: o.rot ?? 0 },
      { autoAlpha: 1, y: 0, x: 0, scale: 1, rotation: o.to ?? 0, duration: o.d ?? 0.4, ease: o.ease ?? E.out, stagger: o.stagger ?? 0, immediateRender: false },
      t,
    );

  /** Slow push/pan: 9% of travel over the whole window, linear so it never "starts". */
  function kenBurns(kit, img, t0, t1, pan = "in") {
    const from = { in: { scale: 1.09 }, left: { scale: 1.08, x: 42 }, right: { scale: 1.08, x: -42 }, up: { scale: 1.08, y: 52 } }[pan] || { scale: 1.08 };
    const d = Math.max(1, Math.min(t1 - t0 + 0.6, kit.T.duration - t0)); // never push the timeline past the video
    kit.tl.fromTo(img, from, { scale: 1, x: 0, y: 0, duration: d, ease: "none", immediateRender: false }, t0);
  }

  function background(el, ctx, src, { holdAfterClip = false, pan = "in" } = {}) {
    const bg = h("img", "bg", null, el);
    bg.src = src;
    if (holdAfterClip && CLIP_END > ctx.start) {
      ctx.kit.tl.set(bg, { autoAlpha: 0 }, 0);
      ctx.kit.tl.set(bg, { autoAlpha: 1 }, CLIP_END - 0.05);
    } else kenBurns(ctx.kit, bg, ctx.start, ctx.end, pan);
    return bg;
  }

  /** Rubber stamp: comes down fast with a small overshoot, settles in 3 frames (no spring wobble). */
  function stamp(kit, el, t) {
    kit.tl.fromTo(el, { autoAlpha: 0, scale: 1.42, rotation: ROT.stamp - 9 }, { autoAlpha: 1, scale: 1, rotation: ROT.stamp, duration: 0.2, ease: "power3.in", immediateRender: false }, t);
    kit.tl.to(el, { scale: 0.965, duration: 0.06, ease: "power1.out" }, t + 0.2);
    kit.tl.to(el, { scale: 1, duration: 0.26, ease: "back.out(1.2)" }, t + 0.26);
  }

  /** Section header: the 3px accent rule draws first, then the small-caps title rises under it. */
  function sectionHeader(el, spec, ctx) {
    if (!spec.title) return;
    const p = h("div", "plank rv", `<i class="hdr-rule"></i><span>${MotionKit.richText(spec.title)}</span>`, el);
    const t = ctx.at(spec.at?.title, ctx.start + 0.08);
    ctx.kit.tl.fromTo(p, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, t);
    ctx.kit.tl.fromTo(p.querySelector(".hdr-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.42, ease: E.out, immediateRender: false }, t);
    ctx.kit.tl.fromTo(p.querySelector("span"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: E.out, immediateRender: false }, t + 0.1);
  }

  /** Name ticket: slides from the edge of the photo; the hole stays pinned so the rotation reads as hanging. */
  function nameTag(el, s, ctx) {
    const tag = h("div", "tag rv", `<i class="tag-hole"></i><span>${MotionKit.richText(s.tag?.text || "")}</span>`, el);
    enter(ctx.kit, tag, ctx.at(s.tag?.at, ctx.start + 0.15) - 0.12, { x: -34, y: 0, s: 0.99, rot: ROT.tag - 1.5, to: ROT.tag, d: 0.44 });
    if (s.no) {
      const no = h("div", "no rv", `${s.no}/${numbered}`, el);
      enter(ctx.kit, no, ctx.start + 0.42, { y: 0, s: 0.9, d: 0.34, ease: "back.out(1.25)" });
    }
  }

  /** Notes: each row rises 16px on its spoken word, tick drawn 0.12 s later. */
  function notes(el, s, ctx) {
    const box = h("div", "tapes", null, el);
    (s.notes || []).forEach((n, i, all) => {
      const note = h("div", `tape rv t${i}`, `<b class="tk">${stroke(TICK, { w: 9, color: "var(--leaf)" })}</b><span>${esc(n.text)}</span>`, box);
      const t = itemAt(ctx, n, i, all.length);
      enter(ctx.kit, note, t - 0.1, { y: 16, s: 0.99, d: 0.4 });
      ctx.kit.draw(note.querySelector("path"), t + 0.16, 0.3);
    });
  }

  const illusNote = (el, s, ctx, cls = "") => s.caption && ctx.kit.fadeIn(h("div", `illus-note ${cls} rv`, esc(s.caption), el), ctx.start + 0.85, 0.35);

  MotionKit.registerScene("hook", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg && !CLIP_END) background(el, ctx, s.bg);
    h("div", "shade", null, el);
    const box = h("div", "hook-box", null, el);
    (s.lines || []).forEach((l, i, all) => {
      const line = h("div", "hook-line", MotionKit.richText(l.text), box);
      const words = [...line.childNodes].flatMap((n) => (n.nodeType === 3 ? n.textContent.trim().split(/\s+/).filter(Boolean).map((w) => [w, false]) : [[n.textContent, true]]));
      line.innerHTML = words.map(([w, em]) => `<span class="w rv${em ? " em" : ""}">${esc(w)}</span>`).join(" ");
      kit.tl.fromTo(line.querySelectorAll(".w"), { autoAlpha: 0, y: 28, scale: 0.985 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: E.out, stagger: 0.045, immediateRender: false }, itemAt(ctx, l, i, all.length));
    });
    if (s.sub) {
      const pill = h("div", "kraft-pill rv", esc(s.sub.text), box);
      kit.tl.fromTo(pill, { autoAlpha: 0, clipPath: "inset(0% 0% 100% 0%)", y: 6 }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.46, ease: E.inOut, immediateRender: false }, ctx.at(s.sub.at, ctx.start + 2));
    }
  });

  MotionKit.registerScene("label", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg) background(el, ctx, s.bg, { holdAfterClip: true });
    h("div", "shade soft", null, el);
    const lab = h("div", "jar-label rv", `<div class="jl-top">${esc(s.top || "")}</div><div class="jl-title">${MotionKit.richText(s.title || "")}</div><div class="jl-bottom">${esc(s.bottom || "")}</div>`, el);
    // a printed sheet: wipe up from the bottom edge instead of popping in
    kit.tl.fromTo(lab, { autoAlpha: 0, clipPath: "inset(100% 0% 0% 0%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.52, ease: E.inOut, immediateRender: false }, ctx.at(s.at?.label, ctx.start + 0.2) - 0.12);
    if (s.stamp) stamp(kit, h("div", "stamp rv", `<span>${esc(s.stamp)}</span>`, el), ctx.at(s.at?.stamp, ctx.start + 2) + 0.2);
  });

  MotionKit.registerScene("photo", (el, s, ctx) => {
    const { kit } = ctx;
    const frame = h("div", "photo-frame", null, el);
    (s.photos || []).forEach((p, i) => {
      const img = h("img", i ? "bg rv" : "bg", null, frame);
      img.src = p.src;
      const t0 = i ? ctx.at(p.at, ctx.start + 2) : ctx.start;
      if (i) {
        kit.tl.set(img, { autoAlpha: 0 }, 0);
        // blur bridges the two states: without it the eye sees two photos overlapping, not one surface changing
        kit.tl.fromTo(img, { autoAlpha: 0, filter: "blur(6px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.5, ease: E.soft, immediateRender: false }, t0);
      }
      kenBurns(kit, img, t0, ctx.end, p.pan);
    });
    h("div", "shade top", null, el);
    nameTag(el, s, ctx);
    notes(el, s, ctx);
  });

  MotionKit.registerScene("illus", (el, s, ctx) => {
    const { kit } = ctx;
    const art = h("img", "illus rv", null, el);
    art.src = s.src;
    kit.tl.fromTo(art, { autoAlpha: 0, y: 26, rotation: 1.5, scale: 0.985 }, { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: E.out, immediateRender: false }, ctx.start + 0.1);
    kit.tl.to(art, { y: -10, duration: Math.max(1, ctx.end - ctx.start), ease: "sine.inOut" }, ctx.start + 0.7);
    illusNote(el, s, ctx);
    nameTag(el, s, ctx);
    notes(el, s, ctx);
  });

  MotionKit.registerScene("howto", (el, s, ctx) => {
    const { kit } = ctx;
    sectionHeader(el, s, ctx);
    const art = h("img", "howto-art rv", null, el);
    art.src = s.src;
    enter(kit, art, ctx.start + 0.26, { y: 22, s: 0.99, d: 0.5 });
    illusNote(el, s, ctx, "howto-note");
    const row = h("div", "chips", null, el);
    (s.steps || []).forEach((st, i, all) => {
      const chip = h("div", "chip rv", `<b>${esc(st.n)}</b><span>${esc(st.text)}</span>`, row);
      enter(kit, chip, itemAt(ctx, st, i, all.length) - 0.06, { y: 18, s: 0.985, d: 0.4 });
    });
  });

  MotionKit.registerScene("tips", (el, s, ctx) => {
    const { kit } = ctx;
    sectionHeader(el, s, ctx);
    const area = h("div", "area tips-area", null, el);
    const card = h("div", "card checklist rv", null, area);
    enter(kit, card, ctx.start + 0.3, { y: 24, s: 0.99, d: 0.44 });
    ((s.card || {}).items || []).forEach((it, i, all) => {
      const rowEl = h("div", "check-row rv", `<div class="box">${stroke(TICK, { w: 8, color: "var(--leaf)" })}</div><span>${esc(it.text)}</span>`, card);
      const t = itemAt(ctx, it, i, all.length);
      enter(kit, rowEl, t - 0.1, { x: -18, y: 0, s: 0.99, d: 0.36 });
      kit.draw(rowEl.querySelector("path"), t + 0.14, 0.3);
    });
    if (s.photo) {
      const pol = h("div", "polaroid rv", `<img src="${esc(s.photo)}" alt="">`, el);
      enter(kit, pol, ctx.start + 0.55, { y: 34, s: 0.985, d: 0.5 });
    }
  });

  MotionKit.registerScene("offer", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg) background(el, ctx, s.bg);
    h("div", "shade", null, el);
    const tag = h("div", "price-tag rv", `<div class="pt-num"></div><div class="pt-per">${esc(s.per || "")}</div>`, el);
    const t = ctx.at(s.at?.price, ctx.start + 0.8);
    enter(kit, tag, t - 0.34, { y: 26, s: 0.99, d: 0.46 });
    const out = tag.querySelector(".pt-num");
    const show = (v) => `${Math.round(v).toLocaleString("vi-VN")}${s.unit || ""}`;
    if (typeof s.price === "number") {
      const box = { v: 0 };
      kit.tl.set(out, { textContent: show(0) }, 0);
      kit.tl.to(box, { v: s.price, duration: 0.85, ease: E.soft, onUpdate: () => (out.textContent = show(box.v)) }, t);
    } else out.textContent = s.price || "";
    if (s.stamp) stamp(kit, h("div", "stamp offer-stamp rv", `<span>${esc(s.stamp)}</span>`, el), t + 0.42);
    const icon = `<svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
    const cta = h("div", "cta rv", `${icon}<span>${esc(s.cta || "")}</span>`, el);
    const tc = ctx.at(s.at?.cta, ctx.start + 2.5);
    enter(kit, cta, tc, { y: 18, s: 0.98, d: 0.42 });
    // a press-like pulse, 2.5% — enough to read as "tap", not enough to wobble the frame
    for (let k = tc + 0.9; k < ctx.end - 1.2; k += kit.T.beatLen * 4) kit.bump(cta, k, 1.025);
  });

  const board = window.STORYBOARD?.scenes || [];
  numbered = board.filter((s) => s.no).length;

  window.FarmScenes = {
    // the label opens over the still-running clip, so it cuts in; every other scene uses a paper move
    pickTransition: (spec, i, prev) => {
      if (i === 0 || spec.type === "label") return "none";
      // two moves only: a sheet that covers the screen (sweep) and a fade (lift) — no half-covered states
      const cycle = ["sweep", "lift"];
      let k = cycle[i % cycle.length];
      if (k === prev) k = cycle[(i + 1) % cycle.length];
      return k;
    },
    transitions: {
      none: (el, t) => window.__timelines.main.set(el, { autoAlpha: 1 }, t),
      // a sheet of paper sliding across: clip-path, not a moving box (compositor-only, no reflow)
      sweep: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.62, ease: E.inOut, immediateRender: false }, t),
      lift: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 0, y: 34, scale: 0.995 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: E.soft, immediateRender: false }, t),
      turn: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, rotationY: 10, transformPerspective: 2400, transformOrigin: "0% 50%" }, { autoAlpha: 1, rotationY: 0, duration: 0.55, ease: E.soft, immediateRender: false }, t),
    },
    // exits are faster than entrances; a paper move keeps the old sheet until the new one covers it
    outro: (el, t1, next) => {
      const tl = window.__timelines.main;
      if (next === "none") tl.set(el, { autoAlpha: 0 }, t1);
      else if (next === "sweep") tl.set(el, { autoAlpha: 0 }, t1 + 0.62); // the new sheet has covered it by then
      else tl.to(el, { autoAlpha: 0, duration: 0.18, ease: E.in }, t1 + 0.02); // fade: leave before the new one arrives
    },
  };
})();
