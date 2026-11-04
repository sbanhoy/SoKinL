/* canvas-scenes.js: the three scene types of the big-canvas mind map, registered with MotionKit.registerScene.
 *   hook    a sticky note asks the question, the hub is inked in (nothing else is on the map yet)
 *   branch  the camera travels to one node (framed on the whole cluster), the pen draws its curve + ring, then writes the parts under it
 *   recap   the camera pulls back to the whole map; a sticky lists the points, a second one carries the closing line
 * The scenes only describe WHAT happens on the map; layout, camera and pen are shared (canvas-world / canvas-pen / canvas-painter).
 * CanvasScenes.state is filled by canvas-main before MotionKit.buildStoryboard runs. */
(function () {
  const VIS = { top: 360, bottom: 1620 }; // TikTok + Reels safe box (portrait-9x16-universal)
  const S = { state: null };
  const st = () => S.state;

  /** a sticky note in screen space: lines of text written under the pen, popped in at t. The paper shrink-wraps its text
   *  (equal padding on all sides, see theme.css) and is centred in the frame: horizontally always, vertically at y (top, px)
   *  or in the middle of the safe box when y is omitted. Text turns with the paper (it is the paper's child). */
  function sticky(P, tl, { lines, y, rot = -3, big = false, cls = "", head, t, align = "c" }) {
    const overlay = document.getElementById("overlay");
    const style = y === undefined ? { top: `${VIS.top}px`, bottom: `${1920 - VIS.bottom}px`, marginTop: "auto", marginBottom: "auto" } : { top: `${y}px` };
    const el = P.h(`sticky ${big ? "big" : ""} ${align === "l" ? "left" : ""} ${cls}`, "", overlay, style);
    el.dataset.rot = String(rot);
    if (head) P.h("head", `<span>${MotionKit.richText(head)}</span>`, el);
    const spans = lines.map((l) => {
      const row = P.h("sl", `<span>${MotionKit.richText(l)}</span>`, el);
      return row.firstChild;
    });
    gsap.set(el, { rotation: rot, autoAlpha: 0 });
    tl.fromTo(el, { autoAlpha: 0, scale: 0.7, rotation: rot - 6 }, { autoAlpha: 1, scale: 1, rotation: rot, duration: 0.45, ease: "back.out(1.8)", immediateRender: false }, t);
    return { el, spans, ready: t + 0.5 }; // text is written only once the note has settled (the pen maths ignores the pop scale)
  }

  MotionKit.registerScene("hook", (el, spec, c) => {
    const { P, L, board, rig, kit } = st();
    P.setDeadline(null);
    st().curveSet = CWORLD.buildCurves(P, L, board);
    CWORLD.buildRoot(P, board, L, c);
    rig.camKey({ t: 0, cx: 0, cy: -30, s: 0.9 });
    const sk = spec.sticky;
    if (sk) {
      const lines = (sk.lines || [sk.text]).map((l) => (typeof l === "string" ? { text: l } : l));
      const note = sticky(P, kit.tl, { lines: lines.map((l) => l.text), y: 440, t: c.start + 0.15 });
      note.spans.forEach((sp, i) => P.writeScreen(sp, Math.max(note.ready, c.at(lines[i].at, c.start + 0.7 + i * 0.8))));
      kit.tl.to(note.el, { autoAlpha: 0, y: -50, duration: 0.5, ease: "power2.in" }, c.end - 0.6);
    }
  });

  MotionKit.registerScene("branch", (el, spec, c) => {
    const { P, L, rig, curveSet } = st();
    const info = L.nodes[spec.id];
    // A scene that overran its window used to leave the pen busy, so every later scene queued behind the backlog and its
    // group was still half-drawn when the camera arrived. Each scene starts with a free pen.
    P.freePen();
    P.setDeadline(c.end - 0.7); // the pen must be done before the camera leaves, not while the next node is on screen
    const r = CWORLD.buildNode(P, L, curveSet, spec, c);
    if (P.stat.lastEnd > c.end - 0.6) // the last words must be readable before the camera moves on
      console.warn(`[canvas] ${spec.id}: the pen finishes ${(P.stat.lastEnd - c.end).toFixed(1)} s from the scene end (needs <= -0.6): anchor the last items on earlier words or cut parts`);
    const arrive = Math.max(c.start + 1.0, Math.min(r.nodeT + 0.3, c.start + 2.4));
    const fr = CWORLD.framing(info, VIS, rig.SCREEN.cy, { hubRx: CWORLD.hubRx(st().board) });
    if (fr.mode === "fit") {
      // The whole cluster fits the box, but its parts are written top to bottom: hold the closer shot on what is already
      // on the paper, then pull back step by step to the whole cluster. Without it the first seconds of the scene are a
      // ring on empty paper (a 9:16 frame with the lower two thirds blank).
      const view = { hubRx: CWORLD.hubRx(st().board), padX: 40 };
      const content = r.drops.filter((d) => d.kind !== "nodeSub");
      const band = (bottom, cap) => CWORLD.frameBand(info, VIS, rig.SCREEN.cy, view, info.top - 36, Math.min(bottom + 24, info.top + info.H), cap);
      // first shot: the ring plus the part being written (the paper under them is what the eye should follow), then the
      // camera pulls back to the whole cluster once the last part lands. Two moves, not a stop per part: the pen is the
      // only thing moving inside a shot.
      const first = content[0] || { bottom: info.top + info.H };
      const f0 = band(first.bottom, 1.55) || fr;
      rig.camKey({ t: arrive, d: Math.min(2.0, arrive - c.start), cx: f0.cx, cy: f0.cy, s: f0.s, ease: "power2.inOut" });
      const last = content.at(-1);
      const widen = content.length > 1 ? band(content.at(-2).bottom, 1.35) : null;
      if (widen) rig.camKey({ t: Math.min(content.at(-2).t + 0.6, c.end - 1.8), d: 1.0, cx: widen.cx, cy: widen.cy, s: widen.s, ease: "power2.inOut" });
      // the last part lands, the camera shows the whole cluster (the shot the scene used to hold from the start)
      const finalT = Math.min(Math.max((last?.t ?? arrive) + 0.5, arrive + 1.2), c.end - 1.3);
      rig.camKey({ t: finalT, d: 1.0, cx: fr.cx, cy: fr.cy, s: fr.s, ease: "power2.inOut" });
      // Vẽ xong mà máy quay đứng im thì mắt rời khung. Trôi chậm 2% tới hết cảnh (thiết kế, không phải hậu kỳ).
      const hold = Math.max(P.stat.lastEnd + 0.2, c.start + 2.6);
      if (c.end - hold > 1.2) rig.camKey({ t: hold, d: Math.max(1.2, c.end - hold), cx: fr.cx, cy: fr.cy, s: fr.s * 1.02, ease: "linear" });
      return;
    }
    if (info.upward) {
      // too tall for the box: node next to the hub at the bottom of the view, the content above it; the camera looks up
      // while the top parts are written and comes back down for the last one (the point, next to the node)
      const low = info.top + info.H + 30 - (VIS.bottom - rig.SCREEN.cy), high = info.top - 30 - (VIS.top - rig.SCREEN.cy);
      rig.camKey({ t: arrive, d: Math.min(2.0, arrive - c.start), cx: fr.cx, cy: low, s: 1 });
      if (high < low) {
        const content = r.drops.filter((d) => d.kind !== "nodeSub");
        if (content.length) {
          rig.camKey({ t: content[0].t + 0.6, d: 1.0, cx: fr.cx, cy: high, s: 1, ease: "power2.inOut" });
          rig.camKey({ t: content.at(-1).t + 0.6, d: 1.0, cx: fr.cx, cy: low, s: 1, ease: "power2.inOut" });
        }
      }
      const holdUp = Math.max(P.stat.lastEnd + 0.2, c.start + 3);
      if (c.end - holdUp > 1.2) rig.camKey({ t: holdUp, d: Math.max(1.2, c.end - holdUp), cx: fr.cx, cy: low, s: 1.025, ease: "linear" });
      return;
    }
    // too tall for the box, below the hub: start with the node near the top of the box and drift down as parts reach its bottom
    let cy = info.labelY + 420;
    rig.camKey({ t: arrive, d: Math.min(2.0, arrive - c.start), cx: fr.cx, cy, s: 1 });
    for (const d of r.drops) {
      const seen = cy + (VIS.bottom - rig.SCREEN.cy);
      if (d.bottom + 40 > seen) {
        cy = d.bottom + 40 - (VIS.bottom - rig.SCREEN.cy);
        rig.camKey({ t: d.t + 0.8, d: 1.0, cx: fr.cx, cy, s: 1, ease: "power2.inOut" });
      }
    }
    const holdDn = Math.max(P.stat.lastEnd + 0.2, c.start + 3);
    if (c.end - holdDn > 1.2) rig.camKey({ t: holdDn, d: Math.max(1.2, c.end - holdDn), cx: fr.cx, cy, s: 1.025, ease: "linear" });
  });

  MotionKit.registerScene("recap", (el, spec, c) => {
    const { P, L, rig, kit } = st();
    P.setDeadline(c.end - 0.9);
    // the whole map inside the safe box: centre of the box = (VIS.top + VIS.bottom) / 2
    // Sơ đồ chỉ chiếm nửa trên: danh sách kết luận nằm nửa dưới, không đè lên nhánh cuối.
    const bandTop = VIS.top, bandBottom = 1090, bandMid = (bandTop + bandBottom) / 2;
    const b = L.bounds, fit = Math.min(1000 / (b.maxX - b.minX), (bandBottom - bandTop) / (b.maxY - b.minY));
    const mid = bandMid - rig.SCREEN.cy;
    rig.camKey({ t: c.start + 2.4, d: 2.4, cx: (b.minX + b.maxX) / 2, cy: (b.minY + b.maxY) / 2 - mid / fit, s: fit, ease: "power2.inOut" });
    const sk = spec.sticky || {};
    const items = (sk.items || []).map((i) => (typeof i === "string" ? { text: i } : i));
    let listEnd = c.start;
    let note = null;
    if (items.length) {
      note = sticky(P, kit.tl, { lines: items.map((i) => i.text), cls: "list", align: "l", head: sk.head, rot: -2, y: 1150, t: c.start + 2.6 });
      note.spans.forEach((sp, i) => P.writeScreen(sp, Math.max(note.ready, c.at(items[i].at, c.start + 3.4 + i * 1.2))));
      listEnd = P.stat.lastEnd;
    }
    if (sk.closing) {
      // the closing line waits for the list to be written, then replaces it
      const t = Math.max(c.at(sk.closing.at, c.end - 5), listEnd + 0.7);
      const lines = sk.closing.lines, need = lines.length * 1.1 + 0.8;
      if (t + need > kit.T.duration - 1.0) console.warn(`[canvas] ${spec.id}: the closing sticky needs until ${(t + need).toFixed(1)} s but the video ends at ${kit.T.duration} s: raise duration or shorten the list`);
      if (note) kit.tl.to(note.el, { autoAlpha: 0, y: -40, duration: 0.4, ease: "power2.in" }, t - 0.5);
      const closing = sticky(P, kit.tl, { lines, big: true, rot: 2, t: t - 0.3 }); // shrink-wrapped and centred; keep each line under ~22 characters so the paper stays inside the frame
      closing.spans.forEach((sp, i) => P.writeScreen(sp, closing.ready + i * 0.9));
      // once written and held for a moment, the closing sticky leaves so the last seconds show the whole map (hub included)
      const leaveAt = kit.T.duration - 3.4;
      if (leaveAt > closing.ready + lines.length * 0.9 + 1.5) kit.tl.to(closing.el, { autoAlpha: 0, y: -40, duration: 0.5, ease: "power2.in" }, leaveAt);
    }
  });

  window.CanvasScenes = S;
})();
