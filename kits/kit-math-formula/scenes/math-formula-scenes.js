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
    if (SB.meta?.topic) document.title = String(SB.meta.topic);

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
    // nhóm: sup=true gom vào cụm mũ; part="num"/"den" gom vào tử/mẫu của một phân số (dựng bằng CSS, không phải \frac,
    // để khoanh được từng ký hiệu trong tử và mẫu). Chữ trong ký hiệu viết bằng \text{...} nên tiếng Việt có dấu hiện đúng.
    const row = el("div", "mf-row");
    formulaHost.append(row);
    if (Number.isFinite(SB.formula?.size)) row.style.fontSize = `${SB.formula.size}px`;
    let supBox = null;
    let frac = null;
    const tokens = (SB.formula?.blocks || []).map((blk) => {
      const span = el("span", "mf-tok" + (blk.operator ? " mf-op" : ""));
      span.dataset.tok = blk.id;
      if (typeof blk.text === "string") {
        // chữ thường (tiếng Việt có dấu): KaTeX không có số đo cho ệ, ỉ… và ghép dấu bằng chồng glyph, nên dựng span chữ riêng
        span.classList.add("mf-word");
        span.textContent = blk.text;
      } else {
        try {
          katex.render(blk.tex || "", span, { displayMode: false, throwOnError: false, strict: false });
        } catch (e) {
          span.textContent = blk.tex || "";
        }
      }
      const part = blk.part === "num" || blk.part === "den" ? blk.part : null;
      if (part) {
        supBox = null;
        if (!frac || (part === "num" && frac.den.childNodes.length)) {
          const box = el("span", "mf-frac");
          frac = { box, num: el("span", "mf-frac-num"), den: el("span", "mf-frac-den") };
          box.append(frac.num, el("span", "mf-frac-bar"), frac.den);
          row.append(box);
        }
        frac[part].append(span);
      } else if (blk.sup) {
        frac = null;
        if (!supBox) {
          supBox = el("span", "mf-sup");
          row.append(supBox);
        }
        supBox.append(span);
      } else {
        supBox = null;
        frac = null;
        row.append(span);
      }
      return { ...blk, node: span };
    });
    // co chữ theo bề ngang: công thức chữ Việt dài hơn mẫu ký hiệu, không được tràn khung 1080
    const maxW = Number(SB.formula?.maxWidth) || 960;
    const w = row.scrollWidth;
    if (w > maxW) {
      const fs = parseFloat(getComputedStyle(row).fontSize) || 148;
      row.style.fontSize = `${Math.floor((fs * maxW) / w)}px`;
    }
    gsap.set(formulaHost, { autoAlpha: 0, y: 26 });
    tokens.forEach((t) => t.node && gsap.set(t.node, { opacity: 0.16 }));

    // thẻ gọi tên: một thẻ cho mỗi ký hiệu được bóc, cùng một chỗ; mỗi lúc chỉ MỘT thẻ có mặt trong bố cục
    // (display:none ngoài cửa sổ của nó), để hai thẻ không bao giờ đè nhau kể cả khi mốc đọc dồn lại.
    const cards = tokens
      .filter((t) => Array.isArray(t.ring))
      .map((tok) => {
        const card = el("div", "mf-card");
        const name = el("div", "name");
        name.append(el("span", "sym", tok.label || ""));
        name.append(document.createTextNode(tok.name || ""));
        card.append(name);
        if (tok.value) card.append(el("div", "value", tok.value));
        gsap.set(card, { autoAlpha: 0, y: 14, display: "none" });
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
    // mốc của thẻ: theo câu đọc; sắp theo thời gian; mốc dồn (kịch bản ít câu hơn mẫu, chỉ số dòng bị kẹp)
    // thì chia đều cửa sổ của cảnh, mỗi thẻ ít nhất MIN_GAP giây.
    const MIN_GAP = 1.2;
    const sBreak = sceneOf(BREAK);
    const breakEnd = Math.min(sceneOf(PICTURE).start, sBreak.end || T.duration);
    const cued = cards
      .map((c, order) => {
        const tok = tokens.find((t) => t.id === c.id);
        return { ...c, order, cue: at(BREAK, tok.ring[0], tok.ring[1]) };
      })
      .sort((a, b) => a.cue - b.cue || a.order - b.order);
    const crowded = cued.some((c, i) => i && c.cue - cued[i - 1].cue < MIN_GAP);
    if (crowded && cued.length) {
      const from = Math.max(sBreak.start + 0.3, cued[0].cue);
      const span = Math.max(breakEnd - 0.6 - from, 0);
      const step = cued.length > 1 ? span / cued.length : 0;
      cued.forEach((c, i) => { c.cue = from + step * i; });
    }
    cued.forEach((c, ci) => {
      const cue = c.cue;
      const ring = c.node?.querySelector(".mf-ring");
      const prevRing = ci > 0 ? cued[ci - 1].node?.querySelector(".mf-ring") : null;
      if (prevRing) tl.to(prevRing, { autoAlpha: 0, duration: 0.22, ease: "none" }, cue - 0.1);
      if (ring) {
        tl.to(ring, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, cue);
      }
      if (c.node) tl.to(c.node, { opacity: 1, duration: 0.2 }, cue);
      // thẻ cũ tắt trước thẻ mới; thẻ cuối tắt trước khi sang cảnh hình. Ngoài [vào, ra] thẻ ở display:none.
      const nextCue = ci < cued.length - 1 ? cued[ci + 1].cue : breakEnd;
      const inAt = cue + 0.12;
      const off = Math.max(inAt + 0.4, Math.min(cue + 4.4, nextCue - 0.25));
      const outEnd = Math.min(off + 0.3, nextCue + 0.1);
      tl.set(c.card, { display: "block" }, inAt);
      tl.to(c.card, { autoAlpha: 1, y: 0, duration: 0.38, ease: "power2.out" }, inAt);
      tl.to(c.card, { autoAlpha: 0, y: -10, duration: Math.max(outEnd - off, 0.05), ease: "power1.in" }, off);
      tl.set(c.card, { display: "none" }, outEnd);
    });
    // vòng khoanh cuối cùng tắt khi sang cảnh hình
    tokens.forEach((tok) => {
      const ring = tok.node?.querySelector(".mf-ring");
      if (ring) tl.to(ring, { autoAlpha: 0, duration: 0.4 }, sceneOf(PICTURE).start - 0.3);
    });
    showHead(BREAK, 0.05);

    // ---------- cảnh 4: hình mọc ra ----------
    const s4 = sceneOf(PICTURE);
    tl.to(formulaHost, { scale: 0.56, y: -74, duration: 0.7, ease: "power2.inOut" }, s4.start + 0.05);

    // hình lấy từ storyboard.scenes[<s04>].picture: kind "circle" (đường tròn đơn vị, mẫu e^{iπ}) hoặc "bar"
    // (thanh chia phần, vd giá bán = giá vốn + lãi). Mọi chữ trên hình đến từ data; mốc vẽ ở storyboard.circle.draws.
    const pic = scene(PICTURE).picture || { kind: "circle" };
    const draws = SB.circle?.draws || [];
    const drawAt = (d) => at(PICTURE, d.when?.[0] ?? 0, d.when?.[1] ?? 0);
    gsap.set(circleHost, { autoAlpha: 1 });
    if (pic.kind === "bar") buildBar(pic, draws, drawAt);
    else buildCircle(pic, draws, drawAt);

    function buildCircle(p, list, tAt) {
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
      const txt = (attrs, s) => { const n = svgEl("text", { "font-family": "Be Vietnam Pro", ...attrs }); n.textContent = s || ""; return n; };
      const label1 = txt({ x: cx + r + 20, y: cy + 52, fill: INK, "font-size": 56, "font-weight": 700 }, p.start?.label);
      const labelm = txt({ x: cx - r - 20, y: cy + 52, fill: INK, "font-size": 56, "font-weight": 700, "text-anchor": "end" }, p.end?.label);
      const plusOne = txt({ x: cx - 20, y: cy + r + 4, fill: ACCENT, "font-size": 48, "font-weight": 700, "text-anchor": "middle" }, p.sum?.label);
      const zeroText = txt({ x: cx, y: cy + r + 78, fill: ACCENT, "font-size": 60, "font-weight": 800, "text-anchor": "middle" }, p.result?.label);
      const all = [axis, axisV, ring, arc, dot1, dotm, label1, labelm, plusOne, zeroText];
      svg.append(...all);
      circleHost.append(svg);
      all.forEach((n) => gsap.set(n, { autoAlpha: 0 }));
      gsap.set(ring, { strokeDashoffset: 2 * Math.PI * r });
      gsap.set(arc, { strokeDashoffset: arcLen });
      list.forEach((d) => {
        const t = tAt(d);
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
    }

    // thanh chia phần, dựng bằng HTML để chữ tiếng Việt dài tự xuống dòng (không tràn như chữ SVG):
    //   p.total = { label, value }  → nhãn tổng trên ngoặc phía trên thanh
    //   p.parts = [{ label, value, share, accent }] → mỗi phần một khúc, rộng theo share (tổng các share = 1)
    //   p.note  → chú thích dưới thanh (vd "VÍ DỤ: ..."); draws: frame | part (i) | total | note
    function buildBar(p, list, tAt) {
      circleHost.classList.add("is-bar");
      const wrap = el("div", "mf-bar");
      const total = el("div", "mf-bar-total");
      total.append(el("div", "label", p.total?.label || ""), el("div", "value", p.total?.value || ""));
      const brace = el("div", "mf-bar-brace");
      const track = el("div", "mf-bar-track");
      const parts = (p.parts || []).map((pt) => {
        const share = Math.max(Number(pt.share) || 0, 0.12);
        const seg = el("div", "mf-bar-seg" + (pt.accent ? " is-accent" : ""));
        seg.style.flex = `${share} 1 0`;
        const fill = el("div", "fill");
        const text = el("div", "text");
        text.append(el("div", "label", pt.label || ""), el("div", "value", pt.value || ""));
        seg.append(fill, text);
        track.append(seg);
        return { seg, fill, text };
      });
      const note = el("div", "mf-bar-note", p.note || "");
      wrap.append(total, brace, track, note);
      circleHost.append(wrap);
      // khúc hẹp (share nhỏ): co chữ số cho vừa một dòng, không để "đ" rớt xuống dòng
      parts.forEach((pt) => {
        const v = pt.text.querySelector(".value");
        const room = pt.seg.clientWidth - 44;
        if (v && room > 0 && v.scrollWidth > room) {
          const fs = parseFloat(getComputedStyle(v).fontSize) || 46;
          v.style.fontSize = `${Math.floor((fs * room) / v.scrollWidth)}px`;
        }
      });
      gsap.set([total, brace, track, note], { autoAlpha: 0 });
      parts.forEach((pt) => { gsap.set(pt.fill, { scaleX: 0, transformOrigin: "0% 50%" }); gsap.set(pt.text, { autoAlpha: 0 }); });
      gsap.set(brace, { scaleX: 0, transformOrigin: "50% 50%" });
      list.forEach((d) => {
        const t = tAt(d);
        if (d.kind === "frame") {
          tl.fromTo(track, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, t);
        } else if (d.kind === "part") {
          const pt = parts[d.i ?? 0];
          if (!pt) return;
          tl.to(pt.fill, { scaleX: 1, duration: 0.8, ease: "power2.inOut" }, t);
          tl.to(pt.text, { autoAlpha: 1, duration: 0.4, ease: "power2.out" }, t + 0.45);
        } else if (d.kind === "total") {
          tl.to(brace, { autoAlpha: 1, scaleX: 1, duration: 0.6, ease: "power2.out" }, t);
          tl.fromTo(total, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.6)", immediateRender: false }, t + 0.25);
        } else if (d.kind === "note") {
          tl.fromTo(note, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, t);
        }
      });
    }
    showHead(PICTURE, 0.05);

    // ---------- cảnh 5: thay số ----------
    const s5 = sceneOf(NUMBERS);
    const numNodes = (SB.numbers || []).map((n) => {
      const row = el("div", "mf-num");
      if (typeof n.text === "string") {
        // dòng chữ thường (có tiếng Việt): không qua KaTeX, cùng lý do như ký hiệu chữ ở công thức
        row.append(el("span", "mf-num-text", n.text));
      } else {
        try {
          katex.render(n.latex || "", row, { displayMode: false, throwOnError: false, strict: false });
        } catch (e) {
          row.textContent = n.latex || "";
        }
      }
      numbersHost.append(row);
      // dòng thay số dài hơn mẫu: co cỡ chữ cho vừa bề ngang khung
      const kx = row.querySelector(".katex, .mf-num-text");
      const room = numbersHost.clientWidth || 860;
      if (kx && kx.scrollWidth > room) {
        const fs = parseFloat(getComputedStyle(kx).fontSize) || 66;
        kx.style.fontSize = `${Math.floor((fs * room) / kx.scrollWidth)}px`;
      }
      gsap.set(row, { autoAlpha: 0, y: 16 });
      return row;
    });
    tl.to(circleHost, { autoAlpha: 0, y: -24, duration: 0.3, ease: "power1.in" }, s5.start + 0.02);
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
    // khối chốt chỉ hiện khi khối thay số đã tắt hẳn (hai khối cùng vùng giữa khung)
    tl.to([numbersHost, formulaHost], { autoAlpha: 0, duration: 0.35, ease: "power1.in" }, s6.start + 0.05);
    tl.to(closeHost, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, s6.start + 0.42);
    showHead(CLOSE, 0.1);

    // ---------- phụ đề karaoke ----------
    const cc = T.aspect?.captions || {};
    for (const [k, v] of Object.entries({ "--cap-bottom": cc.bottom, "--cap-width": cc.width, "--cap-size": cc.fontSize })) {
      if (v != null) document.documentElement.style.setProperty(k, `${v}px`);
    }
    const caps = T.captions || [];
    caps.forEach((c, ci) => {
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
      // tắt xong trước khi dòng sau hiện: hai dòng phụ đề cùng chỗ không được cùng sáng
      const nextStart = ci < caps.length - 1 ? caps[ci + 1].start : Infinity;
      const capOff = Math.min(Math.max(c.start + 0.3, c.end - 0.12), nextStart - 0.14);
      tl.to(cap, { autoAlpha: 0, duration: 0.12, ease: "power1.in" }, Math.max(capOff, c.start + 0.05));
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
