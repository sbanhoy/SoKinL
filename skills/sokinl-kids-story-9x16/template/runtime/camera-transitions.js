/* camera-transitions.js: three scene transitions that move the "camera" instead of dissolving, for themes that opt in.
 *   const cam = MotionKit.cameraTransitions(kit, { focus, pair });
 *   InkTheme.build(kit, { transitions: { ...cam.entrance }, outro: (el, t1, next, ctx) => cam.exit[next]?.(el, t1, ctx) ... })
 * Kinds (a scene's `transition`, the kind belongs to the scene it leads INTO):
 *   zoom-into  the camera pushes into one element of the outgoing scene until it fills the frame, a wash of that
 *              element's colour covers the cut, and the next scene settles down from inside it (scale-down settle).
 *   match      an element of the outgoing scene becomes the matching element of the next (FLIP: position, size, colour
 *              and radius tween, content cross-fades); the rest of the old scene leaves just before.
 *   implode    everything in the outgoing scene is pulled to one point on the beat before the next scene, a short hold,
 *              then the next scene bursts out of that point on its own start (a downbeat: the drop).
 * All geometry is measured once (whole pixels) while the timeline is built; every move is a run of explicit fromTo keyframes on the
 * master timeline (no relative values, no transform-origin tweens), so a frame is a pure function of time: a straight seek and
 * stepping from 0 give the same pixels. Nothing reads the clock or uses rAF.
 * Contract for the author: the matched element of the NEXT scene must be on screen when the morph lands (anchor its
 * entrance near the scene start), and sizes of measured boxes must not depend on fonts that load later (fixed-size boxes).
 * `opts.focus(sceneEl, sceneId)` -> the element to zoom into / implode towards (default [data-zoom-target], [data-focus],
 * then the scene centre); `opts.pair(prevEl, nextEl, nextSceneId)` -> [from, to] elements for `match`
 * (default: the first [data-match] id found in both). */
(function () {
  const KINDS = ["zoom-into", "match", "implode"];

  function create(kit, opts = {}) {
    const { T, tl, $ } = kit;
    const root = $("#root");
    const W = T.aspect?.width || root.offsetWidth;
    const H = T.aspect?.height || root.offsetHeight;
    const beat = T.beatLen || 0.5;

    /** box of an element in whole composition pixels (undoes any scale the host page puts on #root) */
    function box(e) {
      const rr = root.getBoundingClientRect();
      const k = rr.width / root.offsetWidth || 1;
      const r = e.getBoundingClientRect();
      // whole pixels: GSAP rounds a tweened width / height / left to integers when it restores them, so fractions would differ by seek order
      const x = Math.round((r.left - rr.left) / k), y = Math.round((r.top - rr.top) / k), w = Math.round(r.width / k), h = Math.round(r.height / k);
      return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
    }
    const frame = { x: 0, y: 0, w: W, h: H, cx: W / 2, cy: H / 2 };
    const focusOf = (el, sid) => {
      const e = opts.focus?.(el, sid) || el.querySelector("[data-zoom-target]") || el.querySelector("[data-focus]");
      return e ? { el: e, ...box(e) } : { el: null, ...frame };
    };
    /**
     * A camera move as explicit keyframes (a fromTo every half frame, no relative values, no transform-origin tween): GSAP
     * keeps per-element origin and start-value state that depends on the order of earlier seeks, which showed up as a
     * different picture after a straight seek. `f(p)` -> { x, y, scale } for the eased progress p (0..1); the element's
     * origin stays its own centre (full-frame layers), so scaling about a point P is scale + a translation: see zoom / burst.
     */
    function sweep(el, t, d, ease, f) {
      const n = Math.max(2, Math.ceil(d * (T.fps || 30) * 2));
      const e = gsap.parseEase(ease);
      let prev = f(0);
      for (let i = 1; i <= n; i++) {
        const next = f(e(i / n));
        tl.fromTo(el, prev, { ...next, duration: d / n, ease: "none", immediateRender: false }, t + (d * (i - 1)) / n);
        prev = next;
      }
    }
    const parts = (c) => /rgba?\(([^)]+)\)/.exec(c)?.[1].split(",").map(Number);
    /** a transparent colour becomes the same colour at alpha 0 as `like`, so tweening to/from it fades instead of passing through black */
    const clear = (c, like) => {
      const p = parts(c);
      if (!p || p[3] !== 0) return c;
      const q = parts(like) || [0, 0, 0];
      return `rgba(${q[0]}, ${q[1]}, ${q[2]}, 0)`;
    };
    const solid = (c) => (/rgba\([^)]*,\s*0\)$/.test(c) || c === "transparent" ? null : c);

    // ---- zoom-into -------------------------------------------------------------------------------------------
    const zoomDur = Math.min(0.9, 1.5 * beat);
    function zoomOut(el, t1, ctx) {
      const f = focusOf(el, ctx.sid);
      const scale = Math.min(16, Math.max(W / f.w, H / f.h) * 1.06);
      const tile = f.el && (f.el.querySelector(".dn-box") || f.el);
      const colour = (tile && solid(getComputedStyle(tile).backgroundColor)) || getComputedStyle(root).getPropertyValue("--ink").trim() || "#2a2118";
      const wash = document.createElement("div");
      wash.className = "layer cam-wash";
      Object.assign(wash.style, { background: colour, visibility: "hidden", opacity: "0", pointerEvents: "none" });
      ctx.next.parentNode.insertBefore(wash, ctx.next); // above the old scene, below the new one
      const t0 = t1 - zoomDur;
      // scale about the tile centre P while P travels to the frame centre C: with the layer's own centre as origin that is
      // scale s = 1 + (S-1) p and translation S p (C - P)
      sweep(el, t0, zoomDur, "power3.in", (p) => ({ scale: 1 + (scale - 1) * p, x: scale * p * (W / 2 - f.cx), y: scale * p * (H / 2 - f.cy) }));
      tl.set(wash, { visibility: "visible" }, t1 - 0.22);
      tl.fromTo(wash, { opacity: 0 }, { opacity: 1, duration: 0.22, ease: "power1.in", immediateRender: false }, t1 - 0.22);
      tl.set(el, { autoAlpha: 0 }, t1 + 0.04); // hidden under the wash
      tl.to(wash, { opacity: 0, duration: 0.5, ease: "power2.out" }, t1 + 0.06);
      tl.set(wash, { visibility: "hidden" }, t1 + 0.58);
    }
    function zoomIn(el, t0) {
      tl.fromTo(el, { autoAlpha: 0, scale: 1.9 }, { autoAlpha: 1, scale: 1, duration: 0.62, ease: "power3.out", immediateRender: false }, t0 + 0.04);
    }

    // ---- match -----------------------------------------------------------------------------------------------
    const matchDur = Math.min(0.8, 1.2 * beat);
    const matchLead = 0.35; // the old scene fades out around the ghost this long before the cut
    function defaultPair(prevEl, nextEl) {
      for (const a of prevEl.querySelectorAll("[data-match]")) {
        const b = nextEl.querySelector(`[data-match="${a.dataset.match}"]`);
        if (b) return [a, b];
      }
      return null;
    }
    function layer(html, cs, extra) {
      const d = document.createElement("div");
      Object.assign(d.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
        whiteSpace: "nowrap", overflow: "hidden", color: cs.color, font: cs.font, letterSpacing: cs.letterSpacing, ...extra });
      d.innerHTML = html;
      return d;
    }
    function matchOut(el, t1, ctx) {
      const pair = opts.pair?.(el, ctx.next, ctx.nextSid) || defaultPair(el, ctx.next);
      if (!pair) {
        console.warn(`[camera] match: no matching element between ${ctx.sid} and ${ctx.nextSid}; plain cut`);
        return tl.set(el, { autoAlpha: 0 }, t1);
      }
      const [a, b] = pair;
      const ra = box(a), rb = box(b);
      const ca = getComputedStyle(a), cb = getComputedStyle(b);
      // box + border + radius tween on the ghost; each side's own background (colour or gradient) is a layer that cross-fades
      const look = (cs, other) => ({ borderRadius: cs.borderTopLeftRadius, borderColor: clear(cs.borderTopColor, other.borderTopColor), borderWidth: cs.borderTopWidth });
      const ghost = document.createElement("div");
      ghost.className = "cam-ghost";
      Object.assign(ghost.style, { position: "absolute", left: `${ra.x}px`, top: `${ra.y}px`, width: `${ra.w}px`, height: `${ra.h}px`, boxSizing: "border-box",
        borderStyle: "solid", visibility: "hidden", opacity: "0", pointerEvents: "none", boxShadow: ca.boxShadow, ...look(ca, cb) });
      const fill = (cs, extra) => Object.assign(document.createElement("div"), { className: "cam-fill" }, { style: "" }) && (() => {
        const d = document.createElement("div");
        Object.assign(d.style, { position: "absolute", inset: "0", borderRadius: "inherit", background: cs.background, ...extra });
        return d;
      })();
      const fa = fill(ca, {}), fb = fill(cb, { opacity: "0" });
      const la = layer(a.innerHTML, ca, {}), lb = layer(b.innerHTML, cb, { opacity: "0" });
      ghost.append(fa, fb, la, lb);
      ctx.next.parentNode.append(ghost); // above every scene, below the HUD and captions
      const t0 = t1 - matchLead;
      // the real target stays clipped away until the ghost lands on it (a clip-path, so the target's own entrance tween can't undo it)
      tl.set(b, { clipPath: "inset(100%)" }, 0);
      tl.set(ghost, { autoAlpha: 1 }, t0);
      tl.to(el, { autoAlpha: 0, duration: matchLead, ease: "power1.in" }, t0);
      tl.fromTo(ghost, { x: 0, y: 0, width: ra.w, height: ra.h, ...look(ca, cb) },
        { x: rb.x - ra.x, y: rb.y - ra.y, width: rb.w, height: rb.h, ...look(cb, ca), duration: matchDur, ease: "power3.inOut", immediateRender: false }, t1);
      tl.fromTo(fa, { opacity: 1 }, { opacity: 0, duration: matchDur, ease: "power1.inOut", immediateRender: false }, t1);
      tl.fromTo(fb, { opacity: 0 }, { opacity: 1, duration: matchDur, ease: "power1.inOut", immediateRender: false }, t1);
      tl.fromTo(la, { opacity: 1 }, { opacity: 0, duration: matchDur * 0.5, ease: "power1.in", immediateRender: false }, t1);
      tl.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: matchDur * 0.5, ease: "power1.out", immediateRender: false }, t1 + matchDur * 0.4);
      tl.set(ghost, { boxShadow: cb.boxShadow }, t1 + matchDur * 0.5);
      tl.set(b, { clipPath: "none" }, t1 + matchDur);
      tl.set(ghost, { autoAlpha: 0 }, t1 + matchDur + 0.001);
    }
    const matchIn = (el, t0) => tl.set(el, { autoAlpha: 1 }, t0);

    // ---- implode ---------------------------------------------------------------------------------------------
    const pull = 0.78 * beat; // the pull fills the beat before the cut and leaves a short hold of empty paper
    const hold = beat - pull;
    const target = new Map(); // next scene id -> the point its predecessor imploded to (it bursts out of the same point)
    function implodeOut(el, t1, ctx) {
      const f = focusOf(el, ctx.sid);
      target.set(ctx.nextSid, f);
      const kids = Array.from(el.children).map((c) => ({ c, r: box(c) }));
      const dist = (r) => Math.hypot(r.cx - f.cx, r.cy - f.cy);
      kids.sort((p, q) => dist(q.r) - dist(p.r)); // the farthest leaves first
      kids.forEach(({ c, r }, i) => {
        const at = t1 - beat + i * 0.012;
        // position with explicit values (a child may still be bobbing on y; a relative "+=" would start from wherever the first render found it)
        tl.fromTo(c, { x: 0, y: 0 }, { x: f.cx - r.cx, y: f.cy - r.cy, duration: pull, ease: "power2.in", immediateRender: false }, at);
        tl.to(c, { scale: 0.04, autoAlpha: 0, duration: pull, ease: "power2.in" }, at);
      });
      tl.set(el, { autoAlpha: 0 }, t1);
      // one dot of signal in the hold, a shock ring from it on the cut
      const accent = getComputedStyle(root).getPropertyValue("--accent").trim() || "#c8501e";
      const pulse = document.createElement("div");
      pulse.className = "cam-pulse";
      Object.assign(pulse.style, { position: "absolute", left: `${f.cx - 60}px`, top: `${f.cy - 60}px`, width: "120px", height: "120px", boxSizing: "border-box",
        borderRadius: "50%", border: `3px solid ${accent}`, background: accent, visibility: "hidden", opacity: "0", pointerEvents: "none" });
      ctx.next.parentNode.append(pulse);
      tl.set(pulse, { autoAlpha: 1, scale: 0 }, t1 - hold - 0.02);
      tl.fromTo(pulse, { scale: 0 }, { scale: 0.1, duration: hold + 0.02, ease: "power2.out", immediateRender: false }, t1 - hold - 0.02);
      tl.to(pulse, { scale: 8, duration: 0.6, ease: "power2.out" }, t1);
      tl.to(pulse, { backgroundColor: "rgba(0, 0, 0, 0)", duration: 0.12, ease: "none" }, t1);
      tl.to(pulse, { opacity: 0, duration: 0.5, ease: "power1.in" }, t1 + 0.1);
      tl.set(pulse, { visibility: "hidden" }, t1 + 0.62);
    }
    function implodeIn(el, t0, ctx) {
      const f = target.get(ctx.sid) || focusOf(el, ctx.sid);
      const cs = getComputedStyle(el);
      const sheet = { boxShadow: cs.boxShadow, backgroundImage: cs.backgroundImage, backgroundColor: cs.backgroundColor };
      // while the scene grows from its point its paper and shadow are off (the paper layer behind shows through), then they snap back
      tl.set(el, { autoAlpha: 1, boxShadow: "none", backgroundImage: "none", backgroundColor: "rgba(0, 0, 0, 0)" }, t0);
      // scale s about the point P: with the layer's own centre as origin that is scale s + translation (1 - s)(P - C)
      sweep(el, t0, 0.6, "expo.out", (p) => { const s = 0.02 + 0.98 * p; return { scale: s, x: (1 - s) * (f.cx - W / 2), y: (1 - s) * (f.cy - H / 2) }; });
      tl.set(el, sheet, t0 + 0.62);
      kit.shake(t0, 0.8);
    }

    return {
      kinds: KINDS,
      entrance: { "zoom-into": zoomIn, match: matchIn, implode: implodeIn },
      exit: { "zoom-into": zoomOut, match: matchOut, implode: implodeOut },
    };
  }

  window.MotionKit = Object.assign(window.MotionKit || {}, { cameraTransitions: create });
})();
