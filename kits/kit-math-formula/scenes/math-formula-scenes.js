// gsap-gate: allow G-SEEK-04 window.__timelines duoc dang ky o ../index.html va ../runtime/motion-runtime.js
/* kit-math-formula — công thức KaTeX hiện từng ký hiệu, khoanh theo bbox thật, hình mọc quanh ký hiệu.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end, lines: [{ on, off, words }] } }, captions: [...] }
     storyboard.formula = { latex, tokens: [{ id, label, name, value, when:[dòng,chờ], ring:[dòng,chờ] }] }
     storyboard.circle.draws = [{ kind, when:[dòng,chờ] }]
     storyboard.numbers = [{ latex, when:[dòng,chờ] }]
     storyboard.scenes = [{ id, type, layout, kicker, title, note, cta }]
   Luật rút ra từ kit system-decode / whiteboard-draw:
     1. mọi lớp phải gsap.set(autoAlpha:0) ngay khi dựng, trừ cảnh đầu.
     2. `when` neo vào (chỉ số dòng, giây chờ) chứ không phải giây tuyệt đối: đổi giọng đọc không lệch hình.
     3. mọi trạng thái đổi bằng GSAP, không dùng callback (renderer tua timeline, callback không chắc chạy). */

(function () {
  const ACCENT = "var(--accent, #5ee3c2)";
  const INK = "var(--ink, #eef2f4)";
  const NS = "http://www.w3.org/2000/svg";

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const svgEl = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if ((k === "fill" || k === "stroke") && String(v).includes("var(")) n.style[k] = v;
      else n.setAttribute(k, v);
    }
    return n;
  };

  function build(T, SB, B) {
    const stage = document.getElementById("root");
    const head = document.getElementById("mf-head");
    const formulaHost = document.getElementById("mf-formula");
    const cardsHost = document.getElementById("mf-cards");
    const circleHost = document.getElementById("mf-circle");
    const numbersHost = document.getElementById("mf-numbers");
    const closeHost = document.getElementById("mf-close");
    const captionsHost = document.getElementById("mf-captions");
    const brand = document.getElementById("mf-brand");
    const progress = document.getElementById("mf-progress-fill");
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
    const REVEAL = "s02-formula";
    const BREAK = "s03-boc";
    const PICTURE = "s04-hinh";
    const NUMBERS = "s05-so";
    const CLOSE = "s06-chot";

    // ---------- nền: lưới trôi + quầng sáng, để khung không bao giờ đứng yên ----------
    gsap.set(".mf-grid", { x: -40, y: -30 });
    tl.to(".mf-grid", { x: 30, y: 24, duration: T.duration, ease: "none" }, 0);
    gsap.set(".mf-glow", { x: -40, scale: 1 });
    tl.to(".mf-glow", { x: 70, scale: 1.1, duration: T.duration * 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0);

    gsap.set(brand, { autoAlpha: 0 });
    tl.to(brand, { autoAlpha: 1, duration: 0.8, ease: "power1.out" }, 0.4);

    gsap.set(progress, { width: "0%" });
    tl.to(progress, { width: "100%", duration: T.duration, ease: "none" }, 0);

    // ---------- đầu trang: mỗi cảnh một khối, xếp chồng, chỉ một khối sáng ----------
    const headBlocks = scenes.map((s) => {
      const block = el("div", "mf-head-block");
      block.append(el("div", "mf-kicker", s.kicker || ""));
      // cảnh hình / thay số / chốt đã có chữ riêng ở giữa khung: đầu trang chỉ giữ kicker
      const titleOn = !["picture", "numbers", "close"].includes(s.layout);
      if (s.title && titleOn) block.append(el("div", "mf-title", s.title));
      block.style.position = "absolute";
      block.style.left = "0";
      block.style.top = "0";
      block.style.width = "960px";
      gsap.set(block, { autoAlpha: 0 });
      head.append(block);
      return { id: s.id, block };
    });
    const headOf = (id) => headBlocks.find((h) => h.id === id);
    const showHead = (id, lead = 0.15) => {
      const h = headOf(id);
      const s = sceneOf(id);
      if (!h) return;
      tl.to(h.block, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, s.start + lead);
      const nextStart = Math.min(...scenes.filter((x) => sceneOf(x.id).start > s.start + 0.1).map((x) => sceneOf(x.id).start), T.duration);
      if (nextStart < T.duration) tl.to(h.block, { autoAlpha: 0, y: -18, duration: 0.38, ease: "power1.in" }, Math.max(s.start + lead + 0.6, nextStart - 0.42));
    };

    // ---------- công thức: một lần render KaTeX, mỗi ký hiệu bọc htmlClass ----------
    // mỗi ký hiệu render riêng: khoanh được đúng ký hiệu đó mà không phải đo bbox của KaTeX
    const row = el("div", "mf-row");
    formulaHost.append(row);
    let supBox = null;
    const tokens = (SB.formula?.blocks || []).map((blk) => {
      const span = el("span", "mf-tok" + (blk.operator ? " mf-op" : ""));
      span.dataset.tok = blk.id;
      try {
        katex.render(blk.tex || "", span, { displayMode: false, throwOnError: false, strict: false });
      } catch (e) {
        span.textContent = blk.tex || "";
      }
      if (blk.sup) {
        if (!supBox) {
          supBox = el("span", "mf-sup");
          row.append(supBox);
        }
        supBox.append(span);
      } else {
        supBox = null;
        row.append(span);
      }
      return { ...blk, node: span };
    });
    gsap.set(formulaHost, { autoAlpha: 0, y: 26 });
    tokens.forEach((t) => t.node && gsap.set(t.node, { opacity: 0.16 }));

    // thẻ gọi tên: một thẻ cho mỗi ký hiệu được bóc, xếp chồng cùng chỗ
    const cards = tokens
      .filter((t) => Array.isArray(t.ring))
      .map((tok) => {
        const card = el("div", "mf-card");
        const name = el("div", "name");
        name.append(el("span", "sym", tok.label || ""));
        name.append(document.createTextNode(tok.name || ""));
        card.append(name);
        if (tok.value) card.append(el("div", "value", tok.value));
        gsap.set(card, { autoAlpha: 0, y: 14 });
        cardsHost.append(card);
        return { id: tok.id, card, node: tok.node };
      });

    // vòng khoanh: phần tử con tuyệt đối, không cần đo bbox, không ảnh hưởng layout KaTeX
    tokens.forEach((tok) => {
      if (!tok.node) return;
      const ring = el("span", "mf-ring");
      ring.dataset.ring = tok.id;
      tok.node.style.position = "relative";
      tok.node.append(ring);
      gsap.set(ring, { autoAlpha: 0, scale: 0.94 });
    });

    // ---------- cảnh 1: hook ----------
    showHead("s01-hook", 0.2);

    // ---------- cảnh 2: công thức hiện từng ký hiệu ----------
    const s2 = sceneOf(REVEAL);
    tl.to(formulaHost, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, s2.start + 0.15);
    tokens.forEach((tok) => {
      if (!tok.node || !Array.isArray(tok.when)) return;
      tl.to(tok.node, { opacity: 1, duration: 0.34, ease: "power2.out" }, at(REVEAL, tok.when[0], tok.when[1]));
      tl.fromTo(tok.node, { y: 10 }, { y: 0, duration: 0.34, ease: "power2.out", immediateRender: false }, at(REVEAL, tok.when[0], tok.when[1]));
    });
    showHead(REVEAL, 0.05);

    // ---------- cảnh 3: bóc từng ký hiệu, khoanh + gọi tên ----------
    const breakCards = [];
    cards.forEach((c, ci) => {
      const tok = tokens.find((t) => t.id === c.id);
      const cue = at(BREAK, tok.ring[0], tok.ring[1]);
      const ring = c.node?.querySelector(".mf-ring");
      const prevRing = ci > 0 ? cards[ci - 1].node?.querySelector(".mf-ring") : null;
      if (prevRing) tl.to(prevRing, { autoAlpha: 0, duration: 0.22, ease: "none" }, cue - 0.1);
      if (ring) {
        tl.to(ring, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, cue);
      }
      if (c.node) tl.to(c.node, { opacity: 1, duration: 0.2 }, cue);
      tl.to(c.card, { autoAlpha: 1, y: 0, duration: 0.38, ease: "power2.out" }, cue + 0.12);
      breakCards.push({ card: c.card, cue });
    });
    // thẻ cũ tắt trước thẻ mới 0,25s; thẻ cuối tắt khi sang cảnh hình
    breakCards.forEach((b, i) => {
      const nextCue = i < breakCards.length - 1 ? breakCards[i + 1].cue : sceneOf(PICTURE).start;
      const off = Math.min(b.cue + 4.4, nextCue - 0.25);
      tl.to(b.card, { autoAlpha: 0, y: -10, duration: 0.3, ease: "power1.in" }, off);
    });
    // sang cảnh hình: mọi thẻ tắt hết, kể cả thẻ có mốc muộn
    tl.to(cardsHost.children, { autoAlpha: 0, duration: 0.3, ease: "power1.in" }, sceneOf(PICTURE).start + 0.2);
    // vòng khoanh cuối cùng tắt khi sang cảnh hình
    tokens.forEach((tok) => {
      const ring = tok.node?.querySelector(".mf-ring");
      if (ring) tl.to(ring, { autoAlpha: 0, duration: 0.4 }, sceneOf(PICTURE).start - 0.3);
    });
    showHead(BREAK, 0.05);

    // ---------- cảnh 4: hình mọc ra ----------
    const s4 = sceneOf(PICTURE);
    tl.to(formulaHost, { scale: 0.56, y: -74, duration: 0.7, ease: "power2.inOut" }, s4.start + 0.05);

    const svg = svgEl("svg", { viewBox: "0 0 640 640" });
    const cx = 320;
    const cy = 300;
    const r = 214;
    const axis = svgEl("line", { x1: cx - r - 54, y1: cy, x2: cx + r + 54, y2: cy, stroke: "rgba(238,242,244,0.28)", "stroke-width": 4 });
    const axisV = svgEl("line", { x1: cx, y1: cy - r - 40, x2: cx, y2: cy + r + 40, stroke: "rgba(238,242,244,0.16)", "stroke-width": 4, "stroke-dasharray": "10 12" });
    const ring = svgEl("circle", { cx, cy, r, fill: "none", stroke: "rgba(238,242,244,0.34)", "stroke-width": 6 });
    const arcLen = Math.PI * r;
    ring.setAttribute("stroke-dasharray", String(2 * Math.PI * r));
    const arc = svgEl("path", { d: `M ${cx + r},${cy} A ${r},${r} 0 0 1 ${cx - r},${cy}`, fill: "none", stroke: ACCENT, "stroke-width": 10, "stroke-linecap": "round" });
    arc.setAttribute("stroke-dasharray", String(arcLen));
    const dot1 = svgEl("circle", { cx: cx + r, cy, r: 13, fill: ACCENT });
    const dotm = svgEl("circle", { cx: cx - r, cy, r: 13, fill: ACCENT });
    const label1 = svgEl("text", { x: cx + r + 20, y: cy + 52, fill: INK, "font-family": "Be Vietnam Pro", "font-size": 56, "font-weight": 700 });
    label1.textContent = "1";
    const labelm = svgEl("text", { x: cx - r - 76, y: cy + 52, fill: INK, "font-family": "Be Vietnam Pro", "font-size": 56, "font-weight": 700 });
    labelm.textContent = "−1";
    const plusOne = svgEl("text", { x: cx - 20, y: cy + r + 4, fill: ACCENT, "font-family": "Be Vietnam Pro", "font-size": 48, "font-weight": 700, "text-anchor": "middle" });
    plusOne.textContent = "−1 + 1";
    const zeroText = svgEl("text", { x: cx, y: cy + r + 78, fill: ACCENT, "font-family": "Be Vietnam Pro", "font-size": 60, "font-weight": 800, "text-anchor": "middle" });
    zeroText.textContent = "= 0";
    svg.append(axis, axisV, ring, arc, dot1, dotm, label1, labelm, plusOne, zeroText);
    circleHost.append(svg);

    [axis, axisV, ring, arc, dot1, dotm, label1, labelm, plusOne, zeroText].forEach((n) => gsap.set(n, { autoAlpha: 0 }));
    gsap.set(ring, { strokeDashoffset: 2 * Math.PI * r });
    gsap.set(arc, { strokeDashoffset: arcLen });
    gsap.set(circleHost, { autoAlpha: 1 });

    const draws = SB.circle?.draws || [];
    draws.forEach((d) => {
      const t = at(PICTURE, d.when?.[0] ?? 0, d.when?.[1] ?? 0);
      if (d.kind === "axis") {
        tl.to(axis, { autoAlpha: 1, duration: 0.45, ease: "none" }, t);
        tl.to(axisV, { autoAlpha: 1, duration: 0.45, ease: "none" }, t + 0.1);
      } else if (d.kind === "circle") {
        tl.to(ring, { autoAlpha: 1, strokeDashoffset: 0, duration: 1.1, ease: "power1.inOut" }, t);
      } else if (d.kind === "arc") {
        tl.to(arc, { autoAlpha: 1, strokeDashoffset: 0, duration: 1.15, ease: "power1.inOut" }, t);
      } else if (d.kind === "point1") {
        tl.to([dot1, label1], { autoAlpha: 1, duration: 0.4, ease: "back.out(2)" }, t);
      } else if (d.kind === "pointm1") {
        tl.to([dotm, labelm], { autoAlpha: 1, duration: 0.4, ease: "back.out(2)" }, t);
      } else if (d.kind === "plus") {
        tl.to(plusOne, { autoAlpha: 1, duration: 0.45, ease: "power2.out" }, t);
      } else if (d.kind === "zero") {
        tl.to(zeroText, { autoAlpha: 1, duration: 0.45, ease: "back.out(1.8)" }, t);
      }
    });
    showHead(PICTURE, 0.05);

    // ---------- cảnh 5: thay số ----------
    const s5 = sceneOf(NUMBERS);
    const numNodes = (SB.numbers || []).map((n) => {
      const row = el("div", "mf-num");
      try {
        katex.render(n.latex, row, { displayMode: false, throwOnError: false });
      } catch (e) {
        row.textContent = n.latex;
      }
      numbersHost.append(row);
      gsap.set(row, { autoAlpha: 0, y: 16 });
      return row;
    });
    tl.to(circleHost, { autoAlpha: 0, y: -24, duration: 0.5, ease: "power1.in" }, s5.start + 0.1);
    tl.to(numbersHost, { autoAlpha: 1, duration: 0.3 }, s5.start + 0.1);
    tl.to(formulaHost, { scale: 0.46, y: -96, duration: 0.6, ease: "power2.inOut" }, s5.start + 0.1);
    numNodes.forEach((node, i) => {
      const n = SB.numbers[i];
      const t = at(NUMBERS, n.when?.[0] ?? 0, n.when?.[1] ?? 0);
      tl.to(node, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.out" }, t);
      if (i === numNodes.length - 1) node.classList.add("is-answer");
    });
    showHead(NUMBERS, 0.05);

    // ---------- cảnh 6: chốt ----------
    const s6 = sceneOf(CLOSE);
    const close = scene(CLOSE);
    closeHost.querySelector(".mf-close-title").textContent = close.title || "";
    closeHost.querySelector(".mf-close-note").textContent = close.note || "";
    closeHost.querySelector(".mf-close-cta").textContent = close.cta || "";
    gsap.set(closeHost, { autoAlpha: 0, y: 26 });
    tl.to([numbersHost, formulaHost], { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, s6.start + 0.05);
    tl.to(closeHost, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, s6.start + 0.35);
    showHead(CLOSE, 0.1);

    // ---------- phụ đề karaoke ----------
    const cc = T.aspect?.captions || {};
    for (const [k, v] of Object.entries({ "--cap-bottom": cc.bottom, "--cap-width": cc.width, "--cap-size": cc.fontSize })) {
      if (v != null) document.documentElement.style.setProperty(k, `${v}px`);
    }
    (T.captions || []).forEach((c) => {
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
      tl.to(cap, { autoAlpha: 0, duration: 0.12, ease: "power1.in" }, Math.max(c.start + 0.3, c.end - 0.12));
      c.words.forEach(([, s], j) => {
        const next = j < c.words.length - 1 ? c.words[j + 1][1] : Math.max(s + 0.35, c.end - 0.4);
        tl.set(spans[j], { attr: { "data-s": "on" } }, s);
        tl.set(spans[j], { attr: { "data-s": "done" } }, next);
      });
    });

    if (B?.colors?.primary) document.documentElement.style.setProperty("--mf-accent", `var(--accent, ${B.colors.primary})`);
    return tl;
  }

  window.MathFormulaScenes = { build };
})();
