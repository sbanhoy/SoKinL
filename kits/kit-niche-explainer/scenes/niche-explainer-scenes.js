// gsap-gate: allow G-SEEK-04 window.__timelines duoc dang ky o ../index.html va ../runtime/motion-runtime.js
/* kit-niche-explainer — mascot SVG tự vẽ (ốc sên đeo kính) + widget số liệu tự tính.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end, lines: [{ on, off, words }] } }, captions }
     storyboard.scenes  = [{ id, type, layout, kicker, title, note, cta, bubble, prop, card }]
       scenes[].card    = thẻ của cảnh 2/4/5, cùng dạng một widget (thiếu thì cảnh không có thẻ)
     storyboard.widgets = [{ id, kind: "number"|"bars"|"clock"|"meter"|"compare", label, value, unit, sub, face,
                             when:[dòng,chờ], rows:[{name,minutes,total,best,when}], ticks, to, cols, best, prop:"watch" }]
     Không có chữ nội dung nào cứng trong file này: mọi chữ trên hình đến từ storyboard.json.
   Luật: mascot 2–3 tư thế cố định; widget nào cũng phải mang số; mọi trạng thái đổi bằng GSAP. */

(function () {
  let ACCENT = "#ff8a3d";
  const DEEP = "#c9501a";
  const INK = "#1d2329";
  const DIM = "#5d6a73";
  const NS = "http://www.w3.org/2000/svg";

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const svgEl = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    return n;
  };

  // ---------- mascot: ốc sên đeo kính, ba tư thế ----------
  function buildMascot(host) {
    const svg = svgEl("svg", { viewBox: "0 0 340 340" });
    const g = svgEl("g", {});
    svg.append(g);

    const shell = svgEl("g", {});
    shell.append(svgEl("circle", { cx: 158, cy: 198, r: 74, fill: ACCENT }));
    shell.append(svgEl("circle", { cx: 158, cy: 198, r: 74, fill: "none", stroke: DEEP, "stroke-width": 4, "stroke-opacity": 0.45 }));
    const spiral = svgEl("path", {
      d: "M 158 198 m 0 -46 a 46 46 0 1 1 -32 79 a 32 32 0 1 1 46 -27 a 18 18 0 1 1 -26 15",
      fill: "none",
      stroke: "#fff4ea",
      "stroke-width": 7,
      "stroke-linecap": "round",
    });
    shell.append(spiral);

    const body = svgEl("path", {
      d: "M 44 278 Q 52 224 116 216 Q 168 208 196 232 Q 244 240 268 266 Q 214 288 132 288 Q 68 288 44 278 Z",
      fill: "#f6d9bd",
      stroke: "#d9ab86",
      "stroke-width": 3,
    });

    const head = svgEl("g", {});
    head.append(svgEl("circle", { cx: 254, cy: 238, r: 36, fill: "#f6d9bd", stroke: "#d9ab86", "stroke-width": 3 }));

    const stalks = svgEl("g", {});
    stalks.append(svgEl("path", { d: "M 242 210 L 230 172", stroke: "#d9ab86", "stroke-width": 6, "stroke-linecap": "round" }));
    stalks.append(svgEl("path", { d: "M 266 210 L 280 172", stroke: "#d9ab86", "stroke-width": 6, "stroke-linecap": "round" }));
    const eyeL = svgEl("circle", { cx: 229, cy: 165, r: 12, fill: "#ffffff", stroke: INK, "stroke-width": 3 });
    const eyeR = svgEl("circle", { cx: 281, cy: 165, r: 12, fill: "#ffffff", stroke: INK, "stroke-width": 3 });
    const pupL = svgEl("circle", { cx: 231, cy: 166, r: 5, fill: INK });
    const pupR = svgEl("circle", { cx: 283, cy: 166, r: 5, fill: INK });
    stalks.append(eyeL, eyeR, pupL, pupR);

    // kính: hai gọng tròn + cầu nối, đây là dấu nhận diện của mascot
    const glasses = svgEl("g", {});
    glasses.append(svgEl("circle", { cx: 229, cy: 165, r: 21, fill: "none", stroke: INK, "stroke-width": 5 }));
    glasses.append(svgEl("circle", { cx: 281, cy: 165, r: 21, fill: "none", stroke: INK, "stroke-width": 5 }));
    glasses.append(svgEl("path", { d: "M 250 165 L 260 165", stroke: INK, "stroke-width": 5, "stroke-linecap": "round" }));

    const lids = svgEl("g", {});
    const lidL = svgEl("rect", { x: 208, y: 144, width: 42, height: 0, fill: "#f6d9bd" });
    const lidR = svgEl("rect", { x: 260, y: 144, width: 42, height: 0, fill: "#f6d9bd" });
    lids.append(lidL, lidR);

    const arm = svgEl("g", {});
    arm.append(svgEl("path", { d: "M 236 252 L 306 222", stroke: "#d9ab86", "stroke-width": 9, "stroke-linecap": "round" }));
    arm.append(svgEl("circle", { cx: 308, cy: 220, r: 12, fill: "#f6d9bd", stroke: "#d9ab86", "stroke-width": 3 }));

    const watch = svgEl("g", {});
    watch.append(svgEl("circle", { cx: 318, cy: 208, r: 30, fill: "#ffffff", stroke: INK, "stroke-width": 4 }));
    watch.append(svgEl("path", { d: "M 318 190 L 318 208 L 330 216", stroke: DEEP, "stroke-width": 5, "stroke-linecap": "round", fill: "none" }));

    const mouth = svgEl("path", { d: "M 240 250 Q 252 258 264 250", stroke: INK, "stroke-width": 4, "stroke-linecap": "round", fill: "none" });

    head.append(stalks, glasses, lids, mouth);
    g.append(shell, body, head, arm, watch);
    host.append(svg);

    return { svg, g, shell, spiral, arm, watch, lidL, lidR, head, eyeL, eyeR, pupL, pupR };
  }


  // ---------- vừa ô: chữ dài (tiếng Việt có dấu, đề mới) co lại trong ô của nó, không tràn sang vùng khác ----------
  const HEAD_H = 420; // #ne-head: 140 → 560
  const STAGE_H = 400; // #ne-stage: 590 → 990, mascot bắt đầu ở 1000
  function fitHead(block) {
    const title = block.querySelector(".ne-title");
    const note = block.querySelector(".ne-note");
    let t = 86;
    let n = 36;
    const apply = () => {
      if (title) title.style.fontSize = `${t}px`;
      if (note) note.style.fontSize = `${n}px`;
    };
    apply();
    while (block.offsetHeight > HEAD_H && (t > 50 || n > 26)) {
      if (t > 50) t -= 4;
      else n -= 2;
      apply();
    }
  }
  function fitCard(card) {
    let k = 1;
    card.style.setProperty("--k", "1");
    while (card.offsetHeight > STAGE_H && k > 0.6) {
      k = Math.round((k - 0.05) * 100) / 100;
      card.style.setProperty("--k", String(k));
    }
  }

  // ---------- thẻ dùng chung cho widget cảnh 3 và thẻ của cảnh 2/4/5 ----------
  // kind: number | bars | clock | meter | compare — mọi chữ, số đến từ storyboard.json
  function makeCard(w, fallbackLabel) {
    const card = el("div", "ne-card");
    if (w.id) card.dataset.widget = w.id;
    card.append(el("div", "label", w.label ?? fallbackLabel ?? ""));
    if (w.kind === "number") {
      const v = el("div", "value");
      v.append(document.createTextNode(w.value ?? ""));
      if (w.unit) v.append(el("span", "unit", w.unit));
      card.append(v);
      if (w.sub) card.append(el("div", "sub", w.sub));
      card._pop = v;
    } else if (w.kind === "bars") {
      const wrap = el("div", "ne-bars");
      const rows = w.rows || [];
      const maxMin = Math.max(1, ...rows.flatMap((r) => r.minutes || []));
      card._rows = rows.map((row) => {
        const line = el("div", "ne-barrow" + (row.best ? " best" : ""));
        line.append(el("div", "nm", row.name ?? ""));
        const track = el("div", "ne-track");
        (row.minutes || []).forEach((min) => {
          const seg = el("div", "ne-seg");
          seg.style.flex = String(min / maxMin);
          track.append(seg);
        });
        line.append(track);
        line.append(el("div", "tt", row.total ?? ""));
        wrap.append(line);
        return { row, segs: track.children };
      });
      card.append(wrap);
      if (w.note) card.append(el("div", "sub", w.note));
    } else if (w.kind === "clock") {
      const row = el("div", "ne-clock");
      const svg = svgEl("svg", { viewBox: "0 0 200 200" });
      svg.append(svgEl("circle", { cx: 100, cy: 100, r: 78, fill: "none", stroke: "rgba(29,35,41,0.12)", "stroke-width": 16 }));
      const ring = svgEl("circle", {
        cx: 100, cy: 100, r: 78, fill: "none", stroke: ACCENT, "stroke-width": 16, "stroke-linecap": "round",
        transform: "rotate(-90 100 100)",
      });
      const C = 2 * Math.PI * 78;
      ring.setAttribute("stroke-dasharray", String(C));
      ring.setAttribute("stroke-dashoffset", "0");
      svg.append(ring);
      // chữ giữa đồng hồ: `face` nếu có (vd "12 giờ"), không thì "<minutes>:00"
      const face = w.face ?? (w.minutes != null ? `${w.minutes}:00` : "");
      const txt = svgEl("text", { x: 100, y: 118, "text-anchor": "middle", "font-family": "Baloo 2", "font-size": face.length > 7 ? 30 : face.length > 5 ? 36 : 54, "font-weight": 800, fill: INK });
      txt.textContent = face;
      svg.append(txt);
      row.append(svg);
      if (w.sub) row.append(el("div", "sub", w.sub));
      card.append(row);
      card._ring = ring;
      card._C = C;
    } else if (w.kind === "meter") {
      const wrap = el("div", "ne-meter");
      const track = el("div", "ne-meter-track");
      const fill = el("div", "ne-meter-fill");
      fill.style.background = ACCENT;
      track.append(fill);
      wrap.append(track);
      const ticks = el("div", "ne-meter-ticks");
      (w.ticks || []).forEach((t) => ticks.append(el("span", null, t)));
      wrap.append(ticks);
      card.append(wrap);
      if (w.sub) card.append(el("div", "sub", w.sub));
      card._fill = fill;
    } else if (w.kind === "compare") {
      const grid = el("div", "ne-compare");
      const cols = w.cols || ["", ""];
      grid.append(el("div", "hd"), el("div", "hd" + (w.best === 0 ? " best" : ""), cols[0] ?? ""), el("div", "hd" + (w.best === 1 ? " best" : ""), cols[1] ?? ""));
      card._cells = (w.rows || []).map((r) => {
        const cells = [el("div", "nm", r.name ?? ""), el("div", "cv" + (w.best === 0 ? " best" : ""), r.a ?? ""), el("div", "cv" + (w.best === 1 ? " best" : ""), r.b ?? "")];
        grid.append(...cells);
        return cells;
      });
      card.append(grid);
      if (w.note) card.append(el("div", "sub", w.note));
    }
    return card;
  }

  function build(T, SB, B) {
    const headHost = document.getElementById("ne-head");
    const stage = document.getElementById("ne-stage");
    const mascotHost = document.getElementById("ne-mascot");
    const bubble = document.getElementById("ne-bubble");
    const captionsHost = document.getElementById("ne-captions");
    const brand = document.getElementById("ne-brand");
    const progress = document.getElementById("ne-progress-fill");
    const tl = gsap.timeline({ paused: true });

    const sceneOf = (id) => T.scenes?.[id] || { start: 0, end: T.duration, lines: [] };
    const at = (id, line = 0, delay = 0) => {
      const s = sceneOf(id);
      const lines = s.lines || [];
      const l = lines[Math.min(Math.max(line, 0), Math.max(lines.length - 1, 0))];
      return (l ? l.on : s.start) + delay;
    };
    const scenes = SB.scenes || [];
    const scene = (id) => scenes.find((s) => s.id === id) || {};
    const HOOK = "s01-hook";
    const WHY = "s02-why";
    const PIECES = "s03-pieces";
    const MISTAKE = "s04-mistake";
    const NOW = "s05-now";
    const nextStart = (id) => scenes.map((x) => sceneOf(x.id).start).filter((t) => t > sceneOf(id).start + 0.1).sort((a, b) => a - b)[0];

    // ---------- nền ----------
    gsap.set(".grain", { x: -30, y: -20 });
    tl.to(".grain", { x: 26, y: 18, duration: T.duration, ease: "none" }, 0);
    gsap.set(".b1", { x: -20, y: -10 });
    gsap.set(".b2", { x: 20, y: 10 });
    tl.to(".b1", { x: 50, y: 30, duration: T.duration * 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);
    tl.to(".b2", { x: -50, y: -30, duration: T.duration * 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);

    gsap.set(brand, { autoAlpha: 0 });
    tl.to(brand, { autoAlpha: 1, duration: 0.7 }, 0.3);
    gsap.set(progress, { width: "0%" });
    tl.to(progress, { width: "100%", duration: T.duration, ease: "none" }, 0);

    // ---------- mascot ----------
    const m = buildMascot(mascotHost);
    // tay xoay quanh vai (svgOrigin 236 252) là chủ ý, không phải lệch tâm
    m.arm.setAttribute("data-layout-allow-orbit", "");
    gsap.set(m.watch, { autoAlpha: 0 });
    gsap.set(mascotHost, { autoAlpha: 0, x: -40 });
    tl.to(mascotHost, { autoAlpha: 1, x: 0, duration: 0.6, ease: "back.out(1.5)" }, 0.25);
    tl.to(m.g, { y: -8, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0.8);
    tl.to(m.spiral, { rotation: 16, transformOrigin: "158px 198px", duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);

    const blink = (t) => {
      if (t > T.duration - 0.3) return;
      tl.to([m.lidL, m.lidR], { attr: { height: 34 }, duration: 0.08, ease: "none" }, t);
      tl.to([m.lidL, m.lidR], { attr: { height: 0 }, duration: 0.1, ease: "none" }, t + 0.1);
    };
    [1.6, 6.4, 19.5, 33.2, 47.0].forEach(blink);

    // tay chỉ khi mở đầu, hạ tay khi giải thích
    tl.to(m.arm, { rotation: -26, svgOrigin: "236 252", duration: 0.5, ease: "back.out(1.6)" }, 0.5);
    tl.to(m.arm, { rotation: 0, duration: 0.5, ease: "power1.inOut" }, sceneOf(WHY).start + 0.2);

    // ---------- đầu trang ----------
    const headBlocks = scenes.map((s) => {
      const block = el("div", "ne-head-block");
      block.append(el("div", "ne-kicker", s.kicker || ""));
      if (s.title) block.append(el("div", "ne-title", s.title));
      if (s.note) block.append(el("div", "ne-note", s.note));
      gsap.set(block, { autoAlpha: 0, y: 18 });
      headHost.append(block);
      return { id: s.id, block };
    });
    const showHead = (id, lead = 0.2) => {
      const h = headBlocks.find((x) => x.id === id);
      const s = sceneOf(id);
      if (!h) return;
      tl.to(h.block, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out" }, s.start + lead);
      const next = nextStart(id);
      if (next) tl.to(h.block, { autoAlpha: 0, y: -16, duration: 0.34, ease: "power1.in" }, Math.max(s.start + lead + 0.7, next - 0.36));
    };

    // hoạt cảnh vào của một thẻ, theo loại
    const animateCard = (card, w, cue, sceneId) => {
      if (card._pop) tl.fromTo(card._pop, { scale: w.popFrom ?? 0.86 }, { scale: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false }, cue + (w.popDelay ?? 0.12));
      if (card._rows) {
        const perRow = card._rows.some((r) => r.row.when);
        card._rows.forEach((r) => gsap.set(r.segs, { scaleX: 0, transformOrigin: "left center" }));
        if (perRow) {
          // thanh của từng hàng mọc theo lời: row.when = [dòng, chờ] trong cảnh, thiếu thì ngay khi thẻ hiện
          card._rows.forEach((r) => {
            const t = r.row.when ? at(sceneId, r.row.when[0] ?? 0, r.row.when[1] ?? 0) : cue + 0.35;
            tl.to(r.segs, { scaleX: 1, duration: 0.9, stagger: 0.1, ease: "power3.out" }, t);
          });
        } else {
          tl.to(card._rows.flatMap((r) => [...r.segs]), { scaleX: 1, duration: 0.5, stagger: 0.12, ease: "power2.out" }, cue + 0.25);
        }
      }
      if (card._ring) tl.to(card._ring, { strokeDashoffset: card._C, duration: 2.6, ease: "none" }, cue + 0.3);
      if (card._fill) {
        const to = Math.max(0, Math.min(1, w.to ?? 0.24));
        tl.to(card._fill, { width: `${Math.round(to * 100)}%`, duration: w.dur ?? 4.6, ease: "power1.inOut" }, cue + 0.35);
        if (w.warn !== false) tl.to(card._fill, { backgroundColor: "#d9503a", duration: 1.2, ease: "none" }, cue + 3.45);
      }
      if (card._cells) {
        card._cells.forEach((cells) => gsap.set(cells, { autoAlpha: 0, y: 10 }));
        card._cells.forEach((cells, i) => tl.to(cells, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.08, ease: "power2.out" }, cue + 0.3 + i * 0.45));
      }
    };
    const watchAt = (t, arm = -12) => {
      tl.to(m.watch, { autoAlpha: 1, duration: 0.4, ease: "back.out(2)" }, t);
      tl.to(m.arm, { rotation: arm, svgOrigin: "236 252", duration: 0.4 }, t);
    };

    // thẻ riêng của cảnh 2/4/5: storyboard.scenes[].card (mọi chữ, số ở data)
    const sceneCard = (id, { lead = 0.15, dur = 0.45, ease = "power2.out", out = true } = {}) => {
      const s = scene(id);
      if (!s.card) return null;
      const card = makeCard(s.card, s.kicker);
      if (s.cta) {
        const cta = el("div", "ne-cta", s.cta);
        card.append(cta);
      }
      gsap.set(card, { autoAlpha: 0, y: 24 });
      stage.append(card);
      const cue = s.card.when ? at(id, s.card.when[0] ?? 0, s.card.when[1] ?? 0) : sceneOf(id).start + lead;
      tl.to(card, { autoAlpha: 1, y: 0, duration: dur, ease }, cue);
      animateCard(card, s.card, cue, id);
      const next = nextStart(id);
      if (out && next) tl.to(card, { autoAlpha: 0, y: -18, duration: 0.35 }, next - 0.35);
      return { card, cue };
    };

    // ---------- cảnh 1 ----------
    showHead(HOOK, 0.15);
    const hookBubble = scene(HOOK).bubble;
    gsap.set(bubble, { autoAlpha: 0, scale: 0.9, transformOrigin: "left bottom" });
    if (hookBubble) {
      bubble.textContent = hookBubble;
      tl.to(bubble, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "back.out(1.7)" }, sceneOf(HOOK).start + 2.1);
      tl.to(bubble, { autoAlpha: 0, duration: 0.3 }, sceneOf(WHY).start - 0.3);
    }

    // ---------- cảnh 2 ----------
    sceneCard(WHY, { lead: 0.15 });
    showHead(WHY, 0.12);

    // ---------- cảnh 3: widget ----------
    const widgets = SB.widgets || [];
    const cueOf = (w) => at(PIECES, w.when?.[0] ?? 0, w.when?.[1] ?? 0);
    widgets.forEach((w) => {
      const card = makeCard(w);
      gsap.set(card, { autoAlpha: 0, y: 24 });
      stage.append(card);
      const cue = cueOf(w);
      tl.to(card, { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, cue);
      animateCard(card, w, cue, PIECES);
      // mascot cầm đồng hồ khi widget có prop "watch"
      if (w.prop === "watch") watchAt(cue - 0.1);
      // widget sau thay widget trước
      const next = widgets.find((x) => cueOf(x) > cue + 0.5);
      const off = next ? cueOf(next) - 0.3 : sceneOf(MISTAKE).start - 0.35;
      tl.to(card, { autoAlpha: 0, y: -16, duration: 0.3, ease: "power1.in" }, off);
    });
    if (widgets.some((w) => w.prop === "watch")) tl.to(m.watch, { autoAlpha: 0, duration: 0.35 }, sceneOf(MISTAKE).start - 0.3);
    showHead(PIECES, 0.1);

    // ---------- cảnh 4: một lỗi phổ biến ----------
    sceneCard(MISTAKE, { lead: 0.15, ease: "power1.out" });
    showHead(MISTAKE, 0.1);

    // ---------- cảnh 5: việc làm được ngay ----------
    const s5 = sceneOf(NOW);
    sceneCard(NOW, { lead: 0.2, dur: 0.5, ease: "back.out(1.4)", out: false });
    tl.to(m.arm, { rotation: -30, svgOrigin: "236 252", duration: 0.5, ease: "back.out(1.6)" }, s5.start + 0.3);
    if (scene(NOW).prop === "watch") tl.to(m.watch, { autoAlpha: 1, duration: 0.4 }, s5.start + 0.6);
    showHead(NOW, 0.1);

    // ---------- vừa ô (đo lại khi font đã nạp) ----------
    const refit = () => {
      headBlocks.forEach((h) => fitHead(h.block));
      stage.querySelectorAll(".ne-card").forEach(fitCard);
    };
    refit();
    if (document.fonts?.ready) document.fonts.ready.then(refit);

    // ---------- phụ đề ----------
    const cc = T.aspect?.captions || {};
    for (const [k, v] of Object.entries({ "--cap-bottom": cc.bottom, "--cap-width": cc.width, "--cap-size": cc.fontSize })) {
      if (v != null) document.documentElement.style.setProperty(k, `${v}px`);
    }
    const caps = T.captions || [];
    caps.forEach((c, ci) => {
      const nextStart = ci < caps.length - 1 ? caps[ci + 1].start : T.duration;
      const cap = el("div", "cap");
      const box = el("div", "cap-box");
      const spans = c.words.map(([txt], j) => {
        if (j) box.append(document.createTextNode(" "));
        const s = el("span", "cw", txt);
        s.dataset.s = "wait";
        box.append(s);
        return s;
      });
      cap.append(box);
      captionsHost.append(cap);
      gsap.set(cap, { autoAlpha: 0 });
      tl.fromTo(cap, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out", immediateRender: false }, c.start);
      // tắt xong trước khi dòng sau hiện: hai dòng phụ đề không bao giờ cùng hiện một chỗ
      const capOff = Math.min(Math.max(c.start + 0.3, c.end - 0.12), nextStart - 0.12);
      tl.to(cap, { autoAlpha: 0, duration: 0.12, ease: "power1.in" }, Math.max(c.start + 0.05, capOff));
      c.words.forEach(([, s], j) => {
        const next = j < c.words.length - 1 ? c.words[j + 1][1] : Math.max(s + 0.35, c.end - 0.4);
        tl.set(spans[j], { attr: { "data-s": "on" } }, s);
        tl.set(spans[j], { attr: { "data-s": "done" } }, next);
      });
    });

    if (B?.colors?.primary) {
      // Style FrameJam thắng nhưng vẫn giữ brand khi không áp Style: bind qua var(--accent, brand).
      document.documentElement.style.setProperty("--ne-accent", `var(--accent, ${B.colors.primary})`);
      ACCENT = getComputedStyle(document.documentElement).getPropertyValue("--ne-accent").trim() || B.colors.primary;
    }
    return tl;
  }

  window.NicheExplainerScenes = { build };
})();
