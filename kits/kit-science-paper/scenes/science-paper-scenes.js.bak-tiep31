/* kit-science-paper — bài báo khoa học: biểu đồ SVG hiện dần theo lời đọc.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end, lines: [{ on, off, words }] } }, captions: [...] }
     SB.charts = [{ id, type, title, unit, data:[{label,value}], when:[dòng,chờ] }]
     SB.scenes = [{ id, type, layout, kicker, title, note, cta }]
     SB.numbers = [{ latex, when:[dòng,chờ] }]
   Luật: mọi lớp gsap.set(autoAlpha:0) ngay khi dựng, trừ cảnh đầu; `when` neo vào (dòng, giây chờ). */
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
    const chartsHost = document.getElementById("mf-circle");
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

    // ---------- nền ----------
    // Lưới trôi liên tục (1 ô 90px / 3s) để không có khung hình nào đứng yên tuyệt đối.
    gsap.set(".mf-grid", { x: -40, y: -30 });
    tl.to(".mf-grid", { x: 50, y: 60, duration: 3, ease: "none", repeat: -1 }, 0);
    gsap.set(".mf-glow", { x: -40, y: 0, scale: 1 });
    tl.to(".mf-glow", { x: 40, y: 30, duration: 2.5, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
    tl.to(".mf-glow", { scale: 1.08, duration: 2, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);

    gsap.set(brand, { autoAlpha: 0 });
    tl.to(brand, { autoAlpha: 1, duration: 0.8, ease: "power1.out" }, 0.4);

    gsap.set(progress, { width: "0%" });
    tl.to(progress, { width: "100%", duration: T.duration, ease: "none" }, 0);

    // ---------- đầu trang ----------
    const headBlocks = scenes.map((s) => {
      const block = el("div", "mf-head-block");
      block.append(el("div", "mf-kicker", s.kicker || ""));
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
    const pulseHead = (id, t) => {
      const h = headOf(id);
      if (!h) return;
      tl.to(h.block, { scale: 1.025, duration: 0.12, ease: "power2.out" }, t);
      tl.to(h.block, { scale: 1, duration: 0.28, ease: "power2.inOut" }, t + 0.12);
    };

    // ---------- công thức host: để trống, tắt ----------
    gsap.set(formulaHost, { autoAlpha: 0 });

    // ---------- cards host: tắt ----------
    gsap.set(cardsHost, { autoAlpha: 0 });

    // ---------- biểu đồ SVG ----------
    chartsHost.style.position = "absolute";
    chartsHost.style.left = "60px";
    chartsHost.style.top = "620px";
    chartsHost.style.width = "960px";
    chartsHost.style.height = "1200px";
    gsap.set(chartsHost, { autoAlpha: 1 });

    const charts = SB.charts || [];
    const chartWraps = charts.map((chart, ci) => {
      const wrap = el("div", "sp-chart");
      wrap.style.position = "absolute";
      wrap.style.left = "0px";
      wrap.style.top = `${ci * 395}px`;
      wrap.style.width = "960px";
      wrap.style.height = "380px";
      gsap.set(wrap, { autoAlpha: 0 });

      const title = el("div", "sp-chart-title", `${chart.title || ""} (${chart.unit || ""})`);
      title.style.fontFamily = "Be Vietnam Pro, sans-serif";
      title.style.fontWeight = "700";
      title.style.fontSize = "34px";
      title.style.color = INK;
      title.style.marginBottom = "8px";
      title.style.letterSpacing = "1px";
      wrap.append(title);

      const svg = svgEl("svg", { viewBox: "0 0 900 300", width: "900", height: "300" });
      const baseline = 250;
      const maxV = Math.max(...(chart.data || []).map((d) => Number(d.value) || 0), 1);
      const n = (chart.data || []).length || 1;
      const slot = 760 / n;
      const barW = Math.min(110, slot * 0.52);

      // trục
      const xAxis = svgEl("line", { x1: 70, y1: baseline, x2: 850, y2: baseline, stroke: "rgba(238,242,244,0.35)", "stroke-width": 3 });
      const yAxis = svgEl("line", { x1: 70, y1: 40, x2: 70, y2: baseline, stroke: "rgba(238,242,244,0.35)", "stroke-width": 3 });
      svg.append(xAxis, yAxis);
      // lưới ngang nhẹ
      for (let g = 1; g <= 3; g++) {
        const y = baseline - (g / 3) * (baseline - 40);
        const grid = svgEl("line", { x1: 70, y1: y, x2: 850, y2: y, stroke: "rgba(238,242,244,0.08)", "stroke-width": 1 });
        svg.append(grid);
      }
      gsap.set([xAxis, yAxis], { autoAlpha: 0 });

      const bars = [];
      const xLabels = [];
      const valueLabels = [];
      (chart.data || []).forEach((d, i) => {
        const slotStart = 70 + 60 + i * slot;
        const x = slotStart + (slot - barW) / 2;
        const h = ((Number(d.value) || 0) / maxV) * 180;
        const rect = svgEl("rect", { x, y: baseline, width: barW, height: 0, rx: 8, ry: 8, fill: ACCENT, opacity: 0.92 });
        svg.append(rect);
        gsap.set(rect, { attr: { height: 0, y: baseline } });
        bars.push({ rect, h, x, barW });

        const xLab = svgEl("text", { x: x + barW / 2, y: baseline + 34, fill: INK, "font-family": "Be Vietnam Pro", "font-size": 26, "font-weight": 600, "text-anchor": "middle" });
        xLab.textContent = d.label || "";
        svg.append(xLab);
        gsap.set(xLab, { autoAlpha: 0 });
        xLabels.push(xLab);

        const vLab = svgEl("text", { x: x + barW / 2, y: baseline - h - 12, fill: INK, "font-family": "Be Vietnam Pro", "font-size": 28, "font-weight": 800, "text-anchor": "middle" });
        vLab.textContent = `${d.value}${chart.unit ? " " + chart.unit : ""}`;
        svg.append(vLab);
        gsap.set(vLab, { autoAlpha: 0 });
        valueLabels.push({ node: vLab, finalY: baseline - h - 12 });
      });

      wrap.append(svg);
      chartsHost.append(wrap);

      // animation timing
      const cue = at(PICTURE, chart.when?.[0] ?? 0, chart.when?.[1] ?? 0);
      tl.to(wrap, { autoAlpha: 1, duration: 0.35, ease: "power2.out" }, cue);
      tl.to([xAxis, yAxis, ...xLabels], { autoAlpha: 1, duration: 0.35, ease: "power1.out" }, cue + 0.15);
      bars.forEach((b, i) => {
        tl.to(b.rect, { attr: { height: b.h, y: baseline - b.h }, duration: 0.95, ease: "power2.out" }, cue + 0.35 + i * 0.12);
      });
      valueLabels.forEach((v, i) => {
        tl.to(v.node, { autoAlpha: 1, duration: 0.35, ease: "power2.out" }, cue + 0.35 + 0.95 + i * 0.08);
      });

      return { chart, wrap };
    });

    // sang cảnh số: biểu đồ tắt
    tl.to(chartsHost, { autoAlpha: 0, y: -24, duration: 0.5, ease: "power1.in" }, sceneOf(NUMBERS).start + 0.1);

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
    tl.to(numbersHost, { autoAlpha: 1, duration: 0.3 }, s5.start + 0.1);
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
    // Chuyển động nhẹ liên tục ở cảnh chốt để tránh khung đứng yên.
    tl.to(closeHost, { y: -8, duration: 2, ease: "sine.inOut", yoyo: true, repeat: -1 }, s6.start + 1.0);
    tl.to(closeHost, { scale: 1.012, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1, transformOrigin: "50% 50%" }, s6.start + 1.0);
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

    // head show for hook/background/method
    showHead("s01-hook", 0.2);
    showHead(REVEAL, 0.05);
    showHead(BREAK, 0.05);

    // pulse at anchors for motion spikes
    pulseHead("s01-hook", at("s01-hook", 1, 0));
    pulseHead(REVEAL, at(REVEAL, 1, 0));
    pulseHead(BREAK, at(BREAK, 1, 0));
    pulseHead(PICTURE, at(PICTURE, 1, 0));
    pulseHead(NUMBERS, at(NUMBERS, 1, 0));
    pulseHead(CLOSE, at(CLOSE, 1, 0));

    if (B?.colors?.primary) document.documentElement.style.setProperty("--mf-accent", `var(--accent, ${B.colors.primary})`);

    window.renderAt = async (t) => {
      tl.time(t, false);
      await new Promise((r) => requestAnimationFrame(r));
    };
    return tl;
  }

  window.SciencePaperScenes = { build };
})();