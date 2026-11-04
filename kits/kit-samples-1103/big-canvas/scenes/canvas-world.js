/* canvas-world.js: the map layout and the node builder (window.CWORLD).
 * layout(board): every `branch` scene becomes a group left or right of the hub, in rows (row 0 is the first row under the
 * hub, negative rows sit above it). A group below the hub has its node on top and the content under it; a group above the
 * hub has its node at the bottom, next to the hub, and the content above it, so every group grows away from the hub.
 * Group heights come from the parts' fixed heights, so the whole map is known before any text is measured.
 * Branches: each one leaves the hub rim at its own point, spaced along the rim (>= 40 px apart). The nearest row on a side
 * goes straight to its ring in one S-curve; farther rows leave the rim leaning toward their lane, turn onto their own lane outside the
 * nearer groups (lanes nested by distance, outermost lane leaves the rim first, so no two curves cross) and hook into their
 * ring at the outer corner facing the hub. Brush: thick at the hub, thin at the node.
 * Spacing: a short group gets wider gaps between its parts (storyboard layout.groupHeight / layout.maxGap) so it breathes.
 * framing(): where the camera sits for a group, centred on the whole cluster (plus the hub when both fit the safe box).
 * buildNode() draws one group: the branch, then its ring + label (hidden until the branch reaches them), then the parts.
 * World origin = the hub centre. */
(function () {
  const { ellipse, hash } = window.CG;
  const { GW, kinds } = window.CPARTS;
  const GX = 300;          // centre of a left / right group: x = -GX / +GX
  const NODE_H = 138;      // ring block: ring + label; the sub line sits right under it
  const NODE_CY = 62;      // label centre inside the ring block
  const GAP = 24, ROW_GAP = 110, ROOT_RY = 78;
  const GROUP_H = 820, GAP_MAX = 64;                    // a group shorter than GROUP_H spreads its parts, gaps up to GAP_MAX
  const LABEL = 74, HUB_RY = LABEL / 2 + 24, NODE_RY = LABEL / 2 + 22;
  const LANE0 = 700, LANE_STEP = 52;                    // |x| of the first outer lane (clear of the icon badges), distance between nested lanes
  const RIM_SP = 40, RIM_S0 = 26;                       // spacing of branch starts along the hub rim, first start's distance from the rim end
  const BRANCH_W = 20, RING_W = 10, HUB_W = 11;         // brush widths (max) of branch, node ring, hub ring
  const CP_ROOT = { rx: 0 }; // the hub's measured ring half-width, shared with the branch curves
  const estRx = (s) => String(s).length * 19 + 62;
  const r1 = (n) => Math.round(n * 10) / 10;

  /** the parts of a branch scene, with node.sub / node.note turned into parts */
  function partsOf(spec) {
    const n = spec.node, out = [];
    if (n.sub) out.push({ kind: "sub", text: n.sub, at: n.subAt, nodeSub: true }); // the line under the ring, not a content part
    out.push(...(spec.parts || []));
    if (n.note) out.push({ kind: "note", text: n.note, at: n.noteAt, strike: n.strike, strikeAt: n.strikeAt }); // the point comes last, as it is said
    return out;
  }

  /** y of every part and of the ring block inside a group, and the group height. Below the hub: ring block, sub, content.
   *  Above the hub: content (top to bottom, same order), ring block, sub. */
  function place(spec, upward, tune = {}) {
    const parts = partsOf(spec), ys = new Array(parts.length);
    const target = tune.groupHeight ?? GROUP_H, gapMax = tune.maxGap ?? GAP_MAX;
    const used = parts.reduce((a, p) => a + kinds[p.kind].h(p), 0);
    // a short group spreads its parts: the gap grows (up to gapMax) until the group is about `target` tall
    const gap = parts.length && target > 0 ? Math.min(gapMax, Math.max(GAP, GAP + (target - (NODE_H + used + GAP * parts.length)) / parts.length)) : GAP;
    let y = upward ? 0 : NODE_H, ringTop = 0;
    if (upward) {
      parts.forEach((p, i) => { if (!p.nodeSub) { ys[i] = y; y += kinds[p.kind].h(p) + gap; } });
      ringTop = y;
      y = ringTop + NODE_H;
      parts.forEach((p, i) => { if (p.nodeSub) { ys[i] = y; y += kinds[p.kind].h(p) + gap; } });
    } else parts.forEach((p, i) => { ys[i] = y; y += kinds[p.kind].h(p) + gap; });
    return { parts, ys, ringTop, H: y - gap + 10 };
  }

  function layout(board, voiced) {
    // scenes without a voice are not built by the storyboard, so they are not laid out either
    const branches = board.scenes.filter((s) => s.type === "branch" && (!voiced || voiced[s.id]));
    const items = branches.map((s, i) => {
      const side = (s.node.side || (i % 2 === 0 ? "left" : "right")) === "left" ? -1 : 1;
      const row = s.node.row ?? Math.floor(i / 2) - Math.floor(branches.length / 4); // balanced around the hub unless set
      return { id: s.id, spec: s, side, row, upward: row < 0, ...place(s, row < 0, board.layout) };
    });
    const slots = {};
    for (const it of items) {
      const key = `${it.side < 0 ? "left" : "right"} row ${it.row}`;
      if (slots[key]) throw new Error(`[canvas] ${slots[key]} and ${it.id} are both at ${key}: set node.side / node.row`);
      slots[key] = it.id;
    }
    const rows = [...new Set(items.map((i) => i.row))].sort((a, b) => a - b);
    const rowH = Object.fromEntries(rows.map((r) => [r, Math.max(...items.filter((i) => i.row === r).map((i) => i.H))]));
    const top = {};
    let y = ROOT_RY + ROW_GAP;
    rows.filter((r) => r >= 0).forEach((r) => { top[r] = y; y += rowH[r] + ROW_GAP; });
    let up = -ROOT_RY - ROW_GAP;
    rows.filter((r) => r < 0).reverse().forEach((r) => { top[r] = up - rowH[r]; up = top[r] - ROW_GAP; });
    // fan: the branches of one side and direction, nearest to the hub first. k = position in that order (0 = nearest)
    const rank = (it) => (it.row < 0 ? -it.row - 1 : it.row);
    const fans = {};
    for (const it of items) (fans[`${it.side}|${it.upward}`] ||= []).push(it);
    for (const f of Object.values(fans)) f.sort((a, b) => rank(a) - rank(b)).forEach((it, k) => { it.k = k; it.n = f.length; });
    const nodes = {};
    for (const it of items) {
      // groups above the hub align on the row's bottom (nodes next to the hub), groups below on the row's top
      const t = it.upward ? top[it.row] + rowH[it.row] - it.H : top[it.row];
      nodes[it.id] = { gx: it.side * GX, top: t, H: it.H, side: it.side, row: it.row, upward: it.upward, rank: it.k, fan: { k: it.k, n: it.n },
        laneX: it.k >= 1 ? it.side * (LANE0 + LANE_STEP * (it.k - 1)) : null,
        ys: it.ys, ringTop: it.ringTop, labelY: t + it.ringTop + NODE_CY, spec: it.spec };
    }
    const all = Object.values(nodes);
    const track = LANE0 + LANE_STEP * Math.max(0, ...all.map((n) => n.rank - 1)) + 40; // outermost lane + brush
    const bounds = {
      minX: -track, maxX: track,
      minY: Math.min(-ROOT_RY, ...all.map((n) => n.top)) - 70, maxY: Math.max(ROOT_RY, ...all.map((n) => n.top + n.H)) + 70,
    };
    return { nodes, bounds, root: { x: 0, y: 0 } };
  }

  /** point on the hub rim at arc length s from the rim's left / right end, going toward the top (dir -1) or bottom (dir 1);
   *  also the length q of that quarter of the rim */
  function rimPoint(rx, ry, side, dir, s) {
    const N = 72, pts = [];
    for (let i = 0; i <= N; i++) { const f = (i / N) * Math.PI / 2; pts.push([side * rx * Math.cos(f), dir * ry * Math.sin(f)]); }
    const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    const q = segs.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let i = 0; i < segs.length; i++) {
      if (acc + segs[i] >= s) { const f = (s - acc) / segs[i]; return { pt: [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f], q }; }
      acc += segs[i];
    }
    return { pt: pts.at(-1), q };
  }

  /** arc distance of branch k of n on one side and direction: the outermost lane leaves nearest the rim end, the nearest
   *  group (k = 0) leaves further toward the top / bottom; starts are at least RIM_SP apart while the rim has room */
  function rimSlot(k, n, q) {
    const last = RIM_S0 + RIM_SP * Math.max(0, n - 2); // the start of k = 1
    const s = k >= 1 ? RIM_S0 + RIM_SP * (n - 1 - k) : n > 1 ? Math.max(0.5 * q, last + RIM_SP * 1.5) : 0.5 * q;
    return Math.min(s, 0.93 * q);
  }

  /** centre line of a branch: hub rim point -> (own lane) -> the node ring's outer corner, as SVG path data */
  function route(info, hubRx, nodeRx) {
    const side = info.side, dir = info.labelY > 0 ? 1 : -1, ea = (40 * Math.PI) / 180;
    const fan = info.fan || { k: info.rank || 0, n: 1 };
    const { q } = rimPoint(hubRx, HUB_RY, side, dir, 0);
    const S = rimPoint(hubRx, HUB_RY, side, dir, rimSlot(fan.k, fan.n, q)).pt;
    const E = [info.gx + side * (nodeRx + 4) * Math.cos(ea), info.labelY - dir * (NODE_RY + 2) * Math.sin(ea)];
    const tE = [-side * 0.5, dir * 0.866];                                   // travel direction when the brush reaches the ring
    const P = (p) => `${r1(p[0])},${r1(p[1])}`;
    if (fan.k === 0) { // nearest group: nothing to go around; leaves along the rim's outward normal
      let nx = S[0] / (hubRx * hubRx), ny = S[1] / (HUB_RY * HUB_RY);
      const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const d = Math.hypot(E[0] - S[0], E[1] - S[1]);
      return `M${P(S)} C${P([S[0] + nx * 0.45 * d, S[1] + ny * 0.45 * d])} ${P([E[0] - tE[0] * 0.45 * d, E[1] - tE[1] * 0.45 * d])} ${P(E)}`;
    }
    // farther groups: leave the rim leaning toward the lane (between the rim normal and the horizontal), turn onto the lane,
    // run along it, hook into the ring from outside. The outer lanes turn higher up, so no two curves cross.
    const lane = side * Math.max(Math.abs(info.laneX ?? LANE0), Math.abs(S[0]) + 90), span = Math.abs(E[1] - S[1]);
    let nx = S[0] / (hubRx * hubRx), ny = S[1] / (HUB_RY * HUB_RY);
    const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    let tx = 0.3 * nx + 0.7 * side, ty = 0.3 * ny + 0.7 * 0.15 * dir;
    const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    const Rc = Math.min(70 + 40 * (fan.n - 1 - fan.k), span * 0.3), R2 = Math.min(280, span * 0.3);
    const A = [lane, S[1] + dir * Rc], dx = Math.abs(lane - S[0]), c1 = Math.min(0.5 * dx, 260);
    let B = [lane, E[1] - dir * R2], A2 = A;
    if ((B[1] - A[1]) * dir <= 0) B = A2 = [lane, (A[1] + E[1]) / 2];
    const k2 = 0.55 * Math.hypot(E[0] - B[0], E[1] - B[1]);
    return `M${P(S)} C${P([S[0] + tx * c1, S[1] + ty * c1])} ${P([lane, A2[1] - dir * 0.55 * Math.abs(A2[1] - S[1])])} ${P(A2)}` +
      (Math.abs(B[1] - A2[1]) > 1 ? ` L${P(B)}` : "") +
      ` C${P([lane, B[1] + dir * k2])} ${P([E[0] - tE[0] * k2, E[1] - tE[1] * k2])} ${P(E)}`;
  }

  /** where the camera sits for a group. The whole cluster (ring block + everything under it, its icon badge and its lane)
   *  is centred in the safe box with equal margins; the hub is included when it fits too. If the cluster is a little too big
   *  for the box or the frame width the camera zooms out (s >= MIN_S) instead of cutting it. A cluster that would need less
   *  zoom than that returns mode "tall": the scene then starts at its top and drifts down as parts are written.
   *  vis = safe box {top, bottom}; screenCy = the screen y of a camera key; view = { width, hubRx, padX, padY } */
  const MIN_S = 0.84;
  /** horizontal extent of the group: its 560 px column, the icon badge on the outer side, and its lane */
  function groupX(info) {
    const ext = estRx(info.spec?.node?.label || "") + 64 + 48 + 14;
    const gx = info.side < 0 ? [info.gx - ext, info.gx + 290] : [info.gx - 290, info.gx + ext];
    if (info.laneX) { const edge = Math.abs(info.laneX) + 36; if (info.side < 0) gx[0] = Math.min(gx[0], -edge); else gx[1] = Math.max(gx[1], edge); }
    return gx;
  }

  /** frame one horizontal band of a group (y0..y1 in world px) at up to `cap` zoom: the scene starts closer on the
   *  part being written and pulls back to the whole cluster. Same width as framing(), so nothing is cut sideways;
   *  returns null when the band cannot be shown above MIN_S (the caller then keeps the whole-cluster shot). */
  function frameBand(info, vis, screenCy, view, y0, y1, cap = 1.55) {
    const W = view.width ?? 1080, padX = view.padX ?? 56, padY = view.padY ?? 88;
    const boxH = vis.bottom - vis.top, mid = (vis.top + vis.bottom) / 2, gx = groupX(info);
    const s = Math.min(cap, (boxH - 2 * padY) / Math.max(1, y1 - y0), (W - 2 * padX) / (gx[1] - gx[0]));
    if (s < MIN_S) return null;
    return { mode: "fit", s, cx: (gx[0] + gx[1]) / 2, cy: (y0 + y1) / 2 - (mid - screenCy) / s, box: [y0, y1] };
  }

  function framing(info, vis, screenCy, view = {}) {
    const W = view.width ?? 1080, padX = view.padX ?? 56, padY = view.padY ?? 88;
    const boxH = vis.bottom - vis.top, mid = (vis.top + vis.bottom) / 2;
    const g = [info.top - 36, info.top + info.H + 24], hub = [-ROOT_RY - 16, ROOT_RY + 16];
    const gx = groupX(info);
    const hubRx = view.hubRx ?? 340, hubX = [-hubRx - 10, hubRx + 10];
    const withHub = { y: [Math.min(g[0], hub[0]), Math.max(g[1], hub[1])], x: [Math.min(gx[0], hubX[0]), Math.max(gx[1], hubX[1])] };
    for (const c of [withHub, { y: g, x: gx }]) {
      if (c === withHub && c.y[0] === g[0] && c.y[1] === g[1]) continue;       // the hub adds nothing vertically: same as the group alone
      // Cho phép phóng vào tối đa 1,22x: nhóm ít nội dung không còn lơ lửng giữa khung dọc.
      const s = Math.min(1.22, (boxH - 2 * padY) / (c.y[1] - c.y[0]), (W - 2 * padX) / (c.x[1] - c.x[0]));
      if (s < MIN_S) continue;
      return { mode: "fit", s, cx: (c.x[0] + c.x[1]) / 2, cy: (c.y[0] + c.y[1]) / 2 - (mid - screenCy) / s, box: c.y, withHub: c === withHub };
    }
    // too tall: keep the group column (and its lane) in view and let the scene drift down it
    let cx = info.gx;
    if (info.laneX) {
      const edge = Math.abs(info.laneX) + 36, half = W / 2 - 40;
      cx = info.side < 0 ? Math.min(cx, -edge + half) : Math.max(cx, edge - half);
    }
    return { mode: "tall", s: 1, cx, cy: null, box: g };
  }

  /** the hub: a label with a ghost ring that inks in at `at` */
  function buildRoot(P, board, L, c) {
    const label = board.root?.label || "";
    const grp = P.h("grp", "", P.world, { left: `${-GW / 2}px`, top: `${-NODE_CY}px`, width: `${GW}px`, height: "140px" });
    const sv = P.svg(grp, 0, 0);
    const ghost = P.path(sv, "M0,0", { cls: "ghost", width: 5 });
    ghost.setAttribute("stroke-dasharray", "14 12");
    const ring = P.path(sv, "M0,0", { color: `var(--t-${board.root?.tone || "ink"})`, width: HUB_W });
    const lab = P.h("nlabel", `<span>${MotionKit.richText(label)}</span>`, grp, { top: `${NODE_CY - LABEL / 2}px` });
    lab.firstChild.style.clipPath = "none";
    P.fit(() => {
      const w = lab.firstChild.offsetWidth || label.length * 38, rx = w / 2 + 58;
      CP_ROOT.rx = rx;
      P.setD(ghost, ellipse(GW / 2, NODE_CY, rx, HUB_RY, 11, { loops: 1, wob: 0.012 }));
      P.setD(ring, ellipse(GW / 2, NODE_CY, rx, HUB_RY, 11, { wob: 0.012 }));
    });
    const t = c.at(c.spec.rootAt, c.start + 0.9);
    const t1 = P.ink(ring, sv, t, 0.9, "power2.inOut");
    c.kit.tl.to(lab, { color: "var(--ink)", duration: 0.3, ease: "power1.out" }, t1 + 0.35);
    c.kit.tl.to(ghost, { opacity: 0, duration: 0.25 }, t1 + 0.5);
    return { grp, rootLabel: lab, tInked: t1 + 0.9 };
  }

  /** the ink brush of every branch (drawn later, one pen move each); nothing of the map shows before its branch is drawn */
  function buildCurves(P, L, board) {
    const sv = P.svg(P.world, 0, 0);
    const curves = {};
    for (const info of Object.values(L.nodes)) {
      const s = info.spec, d = route(info, estRx(board.root?.label || ""), estRx(s.node.label));
      const ink = P.path(sv, d, { color: `var(--t-${s.node.tone || "ink"})`, width: BRANCH_W, brush: "taper" });
      curves[s.id] = { ink };
    }
    return { sv, curves };
  }

  /** one branch group: ink branch, then ring + label appear where it ends, the ring is inked, the label turns ink, then the parts. Returns timing. */
  function buildNode(P, L, curveSet, spec, c) {
    const n = spec.node, info = L.nodes[spec.id], tl = c.kit.tl, tone = n.tone || "ink";
    const grp = P.h("grp", "", P.world, { left: `${info.gx - GW / 2}px`, top: `${info.top}px`, width: `${GW}px`, height: `${info.H}px` });
    const sv = P.svg(grp, 0, 0);
    const ringCy = info.ringTop + NODE_CY;
    const ghost = P.path(sv, "M0,0", { cls: "ghost", width: 5 });
    ghost.setAttribute("stroke-dasharray", "14 12");
    const ring = P.path(sv, "M0,0", { color: `var(--t-${tone})`, width: RING_W });
    const lab = P.h("nlabel", `<span>${MotionKit.richText(n.label)}</span>`, grp, { top: `${ringCy - LABEL / 2}px` });
    lab.firstChild.style.clipPath = "none";
    const badge = n.icon ? P.icon(grp, n.icon, { x: 0, y: ringCy - 24, size: 48, color: `var(--t-${tone})` }) : null;
    const cur = curveSet.curves[spec.id];
    P.fit(() => {
      const w = lab.firstChild.offsetWidth || String(n.label).length * 38, rx = w / 2 + 58;
      const cx = GW / 2, seed = hash(spec.id);
      P.setD(ghost, ellipse(cx, ringCy, rx, NODE_RY, seed, { loops: 1, wob: 0.012 }));
      P.setD(ring, ellipse(cx, ringCy, rx, NODE_RY, seed, { wob: 0.012 }));
      // the icon sits at the middle of the ring's outer side: the branch enters at the outer corner (above or below it)
      // and the gap between the left and right columns stays free
      if (badge) badge.style.left = `${info.side < 0 ? cx - rx - 64 : cx + rx + 16}px`;
      const d = route(info, CP_ROOT.rx || estRx(""), rx);
      P.setD(cur.ink, d);
    });

    const nodeT = c.at(n.at, c.start + 1.0);
    const curveT = Math.max(c.start + 0.1, nodeT - 1.0);
    const t1 = P.ink(cur.ink, curveSet.sv, curveT, 1.0, "power2.inOut");
    // the dashed ring and the label are invisible until the branch is about to reach them, then fade in (grey) and get inked
    tl.set([ghost, lab], { opacity: 0 }, 0);
    tl.to([ghost, lab], { opacity: 1, duration: 0.3, ease: "power1.out" }, t1 + 0.6);
    const t2 = P.ink(ring, sv, Math.max(nodeT, t1 + 0.9), 0.6, "power2.inOut");
    tl.to(lab, { color: "var(--ink)", duration: 0.3, ease: "power1.out" }, t2 + 0.3);
    tl.to(ghost, { opacity: 0, duration: 0.25 }, t2 + 0.5);
    if (badge) { P.drawIcon(badge, t2 + 0.2, 0.5); }

    // parts at their places in the group; each gets a share of the scene to fall back on (in speaking order)
    const parts = partsOf(spec);
    const totalH = parts.reduce((a, p) => a + kinds[p.kind].h(p), 0) || 1;
    const w0 = t2 + 0.7, w1 = Math.max(w0 + 1, c.end - 0.6);
    let acc = 0;
    const drops = [];
    parts.forEach((p, i) => {
      const k = kinds[p.kind], h = k.h(p), y = info.ys[i];
      P.stat.mark = Infinity;
      const a = w0 + ((w1 - w0) * acc) / totalH, b = w0 + ((w1 - w0) * (acc + h)) / totalH;
      const host = P.h("part", "", grp, { position: "absolute", left: "0px", top: `${y}px`, width: `${GW}px`, height: `${h}px` });
      k.build(P, host, p, {
        at: c.at, tone: p.tone || tone, seed: hash(`${spec.id}-${i}`), t0: a,
        seq: (j, m) => a + ((b - a) * j) / Math.max(1, m),
      });
      // when the pen REALLY starts on this part, and where the part sits (for the camera)
      drops.push({ kind: p.nodeSub ? "nodeSub" : p.kind, top: info.top + y, bottom: info.top + y + h, t: Number.isFinite(P.stat.mark) ? P.stat.mark : a });
      acc += h;
    });
    return { nodeT, tInked: t2 + 0.6, drops, info };
  }

  /** half-width of the hub ring: measured once fonts are in, else estimated from the label (the camera is built before that) */
  const hubRx = (board) => CP_ROOT.rx || String(board.root?.label || "").length * 19 + 58;

  window.CWORLD = { layout, route, framing, frameBand, groupX, hubRx, rimPoint, rimSlot, buildRoot, buildCurves, buildNode, NODE_CY, GW, GX };
})();
