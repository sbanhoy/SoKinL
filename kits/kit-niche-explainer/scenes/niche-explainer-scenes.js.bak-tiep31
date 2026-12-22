// gsap-gate: allow G-SEEK-04 window.__timelines duoc dang ky o ../index.html va ../runtime/motion-runtime.js
/* kit-niche-explainer — mascot SVG tự vẽ (ốc sên đeo kính) + widget số liệu tự tính.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end, lines: [{ on, off, words }] } }, captions }
     storyboard.scenes  = [{ id, type, layout, kicker, title, note, cta }]
     storyboard.widgets = [{ id, kind: "number"|"bars"|"clock", label, value, unit, sub, when:[dòng,chờ], rows, minutes }]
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
    gsap.set(m.watch, { autoAlpha: 0 });
    gsap.set(mascotHost, { autoAlpha: 0, x: -40 });
    tl.to(mascotHost, { autoAlpha: 1, x: 0, duration: 0.6, ease: "back.out(1.5)" }, 0.25);
    tl.to(m.g, { y: -8, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0.8);
    tl.to(m.spiral, { rotation: 16, transformOrigin: "158px 198px", duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);

    const blink = (t) => {
      tl.to([m.lidL, m.lidR], { attr: { height: 34 }, duration: 0.08, ease: "none" }, t);
      tl.to([m.lidL, m.lidR], { attr: { height: 0 }, duration: 0.1, ease: "none" }, t + 0.1);
    };
    blink(1.6);
    blink(6.4);
    blink(19.5);
    blink(33.2);
    blink(47.0);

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
      const next = scenes.map((x) => sceneOf(x.id).start).filter((t) => t > s.start + 0.1).sort((a, b) => a - b)[0];
      if (next) tl.to(h.block, { autoAlpha: 0, y: -16, duration: 0.34, ease: "power1.in" }, Math.max(s.start + lead + 0.7, next - 0.36));
    };

    // ---------- widget: thẻ số ----------
    const widgets = SB.widgets || [];
    const cards = {};
    widgets.forEach((w) => {
      const card = el("div", "ne-card");
      card.dataset.widget = w.id;
      if (w.kind === "number") {
        card.append(el("div", "label", w.label || ""));
        const v = el("div", "value");
        v.append(document.createTextNode(w.value || ""));
        if (w.unit) v.append(el("span", "unit", w.unit));
        card.append(v);
        if (w.sub) card.append(el("div", "sub", w.sub));
      } else if (w.kind === "bars") {
        card.append(el("div", "label", w.label || ""));
        const wrap = el("div", "ne-bars");
        const maxMin = Math.max(...w.rows.flatMap((r) => r.minutes));
        w.rows.forEach((row) => {
          const line = el("div", "ne-barrow" + (row.best ? " best" : ""));
          line.append(el("div", "nm", row.name));
          const track = el("div", "ne-track");
          row.minutes.forEach((min) => {
            const seg = el("div", "ne-seg");
            seg.style.flex = String(min / maxMin);
            track.append(seg);
          });
          line.append(track);
          line.append(el("div", "tt", row.total));
          wrap.append(line);
        });
        card.append(wrap);
        if (w.note) card.append(el("div", "sub", w.note));
      } else if (w.kind === "clock") {
        card.append(el("div", "label", w.label || ""));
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
        const mins = String(w.minutes || 5);
        const txt = svgEl("text", { x: 100, y: 118, "text-anchor": "middle", "font-family": "Baloo 2", "font-size": 54, "font-weight": 800, fill: INK });
        txt.textContent = mins + ":00";
        svg.append(txt);
        row.append(svg);
        if (w.sub) row.append(el("div", "sub", w.sub));
        card.append(row);
        card._ring = ring;
        card._C = C;
      }
      gsap.set(card, { autoAlpha: 0, y: 24 });
      stage.append(card);
      cards[w.id] = card;
    });

    // ---------- thẻ sức cho cảnh "vì sao" ----------
    const energy = el("div", "ne-card");
    energy.append(el("div", "label", "SỨC CÒN LẠI"));
    const eWrap = el("div");
    eWrap.style.marginTop = "18px";
    const eTrack = el("div");
    eTrack.style.cssText = "height:56px;border-radius:14px;background:rgba(29,35,41,0.12);overflow:hidden";
    const eFill = el("div");
    eFill.style.cssText = `height:100%;width:100%;border-radius:14px;background:${ACCENT}`;
    eTrack.append(eFill);
    eWrap.append(eTrack);
    const eLabels = el("div");
    eLabels.style.cssText = "display:flex;justify-content:space-between;margin-top:10px;font-weight:700;font-size:28px;color:#5d6a73";
    eLabels.append(el("span", null, "cây 1"), el("span", null, "cây 3"), el("span", null, "cây 5"));
    eWrap.append(eLabels);
    energy.append(eWrap);
    gsap.set(energy, { autoAlpha: 0, y: 24 });
    stage.append(energy);

    // ---------- cảnh 1 ----------
    showHead(HOOK, 0.15);
    bubble.textContent = "pace nào?";
    gsap.set(bubble, { autoAlpha: 0, scale: 0.9, transformOrigin: "left bottom" });
    tl.to(bubble, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "back.out(1.7)" }, sceneOf(HOOK).start + 2.1);
    tl.to(bubble, { autoAlpha: 0, duration: 0.3 }, sceneOf(WHY).start - 0.3);

    // ---------- cảnh 2: sức cạn dần ----------
    const s2 = sceneOf(WHY);
    tl.to(energy, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" }, s2.start + 0.15);
    tl.to(eFill, { width: "24%", duration: 4.6, ease: "power1.inOut" }, s2.start + 0.5);
    tl.to(eFill, { backgroundColor: "#d9503a", duration: 1.2, ease: "none" }, s2.start + 3.6);
    showHead(WHY, 0.12);
    tl.to(energy, { autoAlpha: 0, y: -18, duration: 0.35 }, sceneOf(PIECES).start - 0.35);

    // ---------- cảnh 3: ba widget ----------
    const s3 = sceneOf(PIECES);
    widgets.forEach((w) => {
      const card = cards[w.id];
      const cue = at(PIECES, w.when?.[0] ?? 0, w.when?.[1] ?? 0);
      tl.to(card, { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.4)" }, cue);
      if (w.kind === "number") {
        const val = card.querySelector(".value");
        tl.fromTo(val, { scale: 0.86 }, { scale: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false }, cue + 0.12);
      }
      if (w.kind === "bars") {
        gsap.set(card.querySelectorAll(".ne-seg"), { scaleX: 0, transformOrigin: "left center" });
        tl.to(card.querySelectorAll(".ne-seg"), { scaleX: 1, duration: 0.5, stagger: 0.12, ease: "power2.out" }, cue + 0.25);
      }
      if (w.kind === "clock" && card._ring) {
        tl.to(card._ring, { strokeDashoffset: card._C, duration: 2.6, ease: "none" }, cue + 0.3);
        tl.to(card.querySelector("svg"), { rotation: 0, duration: 0.6, ease: "none" }, cue);
      }
      // widget sau thay widget trước
      const next = widgets.find((x) => at(PIECES, x.when?.[0] ?? 0, x.when?.[1] ?? 0) > cue + 0.5);
      const off = next ? at(PIECES, next.when?.[0] ?? 0, next.when?.[1] ?? 0) - 0.3 : sceneOf(MISTAKE).start - 0.35;
      tl.to(card, { autoAlpha: 0, y: -16, duration: 0.3, ease: "power1.in" }, off);
    });
    // tay cầm đồng hồ khi nói tới khởi động
    const warmCue = at(PIECES, 6, 0.2);
    tl.to(m.watch, { autoAlpha: 1, duration: 0.4, ease: "back.out(2)" }, warmCue);
    tl.to(m.arm, { rotation: -12, svgOrigin: "236 252", duration: 0.4 }, warmCue);
    tl.to(m.watch, { autoAlpha: 0, duration: 0.35 }, sceneOf(MISTAKE).start - 0.3);
    showHead(PIECES, 0.1);

    // ---------- cảnh 4: lỗi 500 mét ----------
    const s4 = sceneOf(MISTAKE);
    const mistake = el("div", "ne-card");
    mistake.append(el("div", "label", "500 MÉT ĐẦU"));
    const rows = el("div");
    rows.style.marginTop = "16px";
    const mkRow = (name, minutes, total, best) => {
      const r = el("div", "ne-barrow" + (best ? " best" : ""));
      r.append(el("div", "nm", name));
      const track = el("div", "ne-track");
      minutes.forEach((m) => {
        const seg = el("div", "ne-seg");
        seg.style.flex = String(m / Math.max(...minutes));
        track.append(seg);
      });
      r.append(track);
      r.append(el("div", "tt", total));
      return { r, track };
    };
    const r1 = mkRow("chạy dốc", [5, 6, 8], "19:00", false);
    const r2 = mkRow("chia đều", [6, 6, 6], "18:00", true);
    rows.append(r1.r, r2.r);
    mistake.append(rows);
    gsap.set(mistake, { autoAlpha: 0, y: 24 });
    stage.append(mistake);
    tl.to(mistake, { autoAlpha: 1, y: 0, duration: 0.45 }, s4.start + 0.15);
    gsap.set(r1.track.children, { scaleX: 0, transformOrigin: "left center" });
    gsap.set(r2.track.children, { scaleX: 0, transformOrigin: "left center" });
    tl.to(r1.track.children, { scaleX: 1, duration: 0.9, stagger: 0.1, ease: "power3.out" }, s4.start + 0.5);
    tl.to(r2.track.children, { scaleX: 1, duration: 0.9, stagger: 0.1, ease: "power3.out" }, at(MISTAKE, 1, 0.2));
    showHead(MISTAKE, 0.1);
    tl.to(mistake, { autoAlpha: 0, y: -18, duration: 0.35 }, sceneOf(NOW).start - 0.35);

    // ---------- cảnh 5: việc làm được ngay ----------
    const s5 = sceneOf(NOW);
    const now = scene( NOW);
    const nowCard = el("div", "ne-card");
    nowCard.append(el("div", "label", now.kicker || ""));
    const big = el("div", "value", "6:30");
    big.append(el("span", "unit", "/km"));
    nowCard.append(big);
    nowCard.append(el("div", "sub", "một cây số, mai chạy thử"));
    const cta = el("div");
    cta.style.cssText = `margin-top:18px;display:inline-block;padding:12px 20px;border-radius:14px;background:rgb(var(--accent-rgb, 255 138 61) / 0.16);border:2px solid rgb(var(--accent-rgb, 255 138 61) / 0.6);color:var(--ne-ink, #1d2329);font-weight:800;font-size:28px;letter-spacing:1px`;
    cta.textContent = now.cta || "";
    nowCard.append(cta);
    gsap.set(nowCard, { autoAlpha: 0, y: 24 });
    stage.append(nowCard);
    tl.to(nowCard, { autoAlpha: 1, y: 0, duration: 0.5, ease: "back.out(1.4)" }, s5.start + 0.2);
    tl.fromTo(big, { scale: 0.8 }, { scale: 1, duration: 0.5, ease: "back.out(2)", immediateRender: false }, s5.start + 0.35);
    tl.to(m.arm, { rotation: -30, svgOrigin: "236 252", duration: 0.5, ease: "back.out(1.6)" }, s5.start + 0.3);
    tl.to(m.watch, { autoAlpha: 1, duration: 0.4 }, s5.start + 0.6);
    showHead(NOW, 0.1);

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
      tl.to(cap, { autoAlpha: 0, duration: 0.12, ease: "power1.in" }, Math.min(Math.max(c.start + 0.3, c.end - 0.12), Math.max(c.start + 0.3, nextStart - 0.14)));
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
