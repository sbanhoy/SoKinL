/* kit-kinetic-type — 5 cảnh kể chuyện, chữ là nhân vật chính, chỉ nhạc.
   Hợp đồng dữ liệu:
     window.TIMING    = { duration, fps, beat0, beatLen, drops, aspect:{safe} }
     window.STORYBOARD= { meta:{bpm,style}, scenes:[{ id, type, at, dur, kicker?, word?|lines?|numbers?|text?, credit? }] }
     window.BRAND     = { name, logoMark, ... }
   Luật: mọi thời điểm lấy từ TIMING/storyboard.at; cắt trên mốc bar; chữ ≤5 từ/dòng;
   không Date, không rAF, không CSS animation — renderer tua timeline từng frame. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  function build(T, board, brand) {
    const root = document.getElementById("root");
    const style = root.dataset.style || board.meta?.style || "neon-signal";
    const stage = document.getElementById("kt-stage");
    const grid = document.getElementById("kt-grid");
    const sweep = document.getElementById("kt-sweep");
    const rule = document.getElementById("kt-rule");
    const flashEl = document.getElementById("kt-flash");

    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const D = T.duration;
    const B = (n) => T.beat0 + T.beatLen * n;
    const brutal = style === "kinetic-brutal";
    const editorial = style === "ink-editorial";

    // ---------- nền: lưới trôi + quầng sáng quét dọc, chạy suốt video ----------
    for (let x = 0; x <= 1080; x += 108) {
      const i = el("i", "v");
      i.style.left = `${x}px`;
      grid.append(i);
    }
    for (let y = 0; y <= 1920; y += 96) {
      const i = el("i", "h");
      i.style.top = `${y}px`;
      grid.append(i);
    }
    tl.fromTo(grid, { y: 0 }, { y: -96, duration: D, ease: "none" }, 0);
    tl.fromTo(sweep, { y: -420 }, { y: 1960, duration: D * 0.9, ease: "none" }, 0);
    tl.fromTo(stage, { scale: 1 }, { scale: 1.022, duration: D, ease: "none" }, 0);
    tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: D, ease: "none" }, 0);

    // ---------- hạt trợ giúp ----------
    /** chữ trồi lên khỏi mask; `o` cho phép đổi ease/độ trễ */
    const reveal = (lines, t, o = {}) =>
      // mask có đệm cho dấu nên chữ chờ ở sâu hơn và hiện dần, không ló đầu trước nhịp
      tl.fromTo(lines, { yPercent: o.from ?? 112, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: o.d ?? 0.55, ease: o.ease ?? "power4.out", stagger: o.stagger ?? 0.09 }, t);
    /** Khoá chỗ xuống dòng ở lúc khoảng chữ rộng nhất. Không khoá thì khi khoảng chữ co giãn, từ cuối nhảy sang dòng khác giữa cảnh. */
    const lockLines = (line, widest) => {
      const font = getComputedStyle(line).font;
      document.fonts.load(font, line.textContent).then(() => {
        const node = line.firstChild;
        if (!node) return;
        const before = line.style.letterSpacing;
        line.style.letterSpacing = widest;
        const range = document.createRange();
        const topAt = (i) => { range.setStart(node, i); range.setEnd(node, i + 1); return range.getBoundingClientRect().top; };
        const chars = [...node.data].length === node.data.length ? node.data.split("") : null;
        const locked = chars && chars.map((c, i) => (c === " " && i > 0 && i < chars.length - 1 && topAt(i + 1) - topAt(i - 1) > 4 ? "\n" : c)).join("");
        line.style.letterSpacing = before;
        if (locked && locked !== node.data) line.textContent = locked;
      });
    };
    const fadeIn = (node, t, o = {}) =>
      tl.fromTo(node, { autoAlpha: 0, y: o.y ?? 24 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.45, ease: "power3.out", stagger: o.stagger ?? 0 }, t);
    const drawX = (node, t, o = {}) =>
      tl.fromTo(node, { scaleX: 0, autoAlpha: o.fromAlpha ?? 0.9 }, { scaleX: 1, autoAlpha: 1, duration: o.d ?? 0.5, ease: "power3.out" }, t);
    const kickFlash = (t, a = 0.16) => {
      tl.fromTo(flashEl, { opacity: a }, { opacity: 0, duration: 0.22, ease: "power2.out", immediateRender: false }, t);
    };

    // ---------- 5 cảnh ----------
    const scenes = (board.scenes || []).slice().sort((a, b) => a.at - b.at);
    scenes.forEach((spec, index) => {
      const start = spec.at;
      const next = scenes[index + 1];
      const end = next ? next.at : D;
      const section = el("section", "scene");
      section.id = `sc-${spec.id}`;
      stage.append(section);
      gsap.set(section, { autoAlpha: index === 0 ? 1 : 0 });
      // cảnh sau: bật đúng mốc cắt, nếu không nó ở lại autoAlpha 0 và khung trống
      if (index > 0) tl.set(section, { autoAlpha: 1 }, start);

      if (spec.kicker) section.append(el("div", "kt-kicker", spec.kicker));

      if (spec.type === "kt-hook") {
        // từ khoá hook: bóng mờ phía sau trôi chậm, chữ chính trồi lên, khối nhấn bật vào
        const ghost = el("div", "kt-ghost", spec.word || "");
        ghost.dataset.layoutAllowOverlap = ""; // bóng chữ cố ý nằm sau chữ chính
        const block = el("div", "kt-block");
        block.style.cssText = `left:${brutal ? 60 : 72}px;top:${brutal ? 860 : 880}px;width:${brutal ? 420 : 360}px;height:${brutal ? 300 : 190}px;`;
        section.append(ghost, block);
        const mask = el("div", "kt-mask");
        const line = el("span", "kt-line xl", spec.word || "");
        mask.append(line);
        section.append(mask);

        tl.set(ghost, { autoAlpha: brutal ? 0 : editorial ? 0.0 : 0.5 }, 0);
        tl.fromTo(block, { scaleX: 0.2, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.38, ease: "power4.out", immediateRender: false }, start);
        reveal([line], start + 0.02, { d: brutal ? 0.3 : 0.62, ease: brutal ? "power2.out" : "expo.out" });
        tl.to(ghost, { x: 44, y: -18, duration: end - start, ease: "none" }, start);
        tl.to(line, { letterSpacing: "-0.01em", duration: end - start, ease: "none" }, start + 0.4);
        lockLines(line, "-0.01em");
        if (!editorial) kickFlash(start + 0.02, brutal ? 0.24 : 0.12);
      }

      if (spec.type === "kt-quote") {
        const mark = el("div", "kt-quote-mark", "“");
        mark.dataset.layoutAllowOverlap = ""; // dấu nháy là lớp trang trí, cố ý nằm sau dòng quote
        section.append(mark);
        const mask = el("div", "kt-mask");
        const lines = (spec.lines || []).map((text) => {
          const line = el("span", "kt-line", text);
          mask.append(line);
          return line;
        });
        section.append(mask);
        const underline = el("div", "kt-underline");
        underline.dataset.layoutAllowOcclusion = ""; // gạch chân cố ý vẽ đè lên chân chữ
        underline.style.cssText = "left:80px;top:1180px;width:620px;";
        section.append(underline);

        fadeIn(mark, start + 0.05, { d: 0.3 });
        tl.set(lines, { yPercent: 112 }, 0);
        reveal(lines, start + 0.08, { d: editorial ? 0.7 : 0.5, stagger: 0.14, ease: editorial ? "power2.out" : "expo.out" });
        drawX(underline, start + 0.5, { d: editorial ? 0.75 : 0.45 });
      }

      if (spec.type === "kt-number") {
        const wrap = el("div", "kt-numwrap");
        const numbers = spec.numbers && spec.numbers.length ? spec.numbers : [{ value: 1, suffix: "", label: "" }];
        // Đề không có con số thì không đếm: cụm chữ trong suffix thành chữ lớn, tránh hiện "NaN" hay bịa số.
        const isCount = (n) => typeof n.value === "number" && Number.isFinite(n.value);
        const numEls = numbers.flatMap((n) => {
          if (!isCount(n)) {
            wrap.append(el("div", "kt-numword", [n.value, (n.suffix || "").trim()].filter(Boolean).join(" ")));
            if (n.label) wrap.append(el("span", "kt-numlabel", n.label));
            return [];
          }
          const line = el("div", "kt-numline");
          const num = el("span", "kt-number");
          const suffix = el("span", "kt-numsuffix", (n.suffix || "").trim());
          line.append(num, suffix);
          wrap.append(line);
          if (n.label) wrap.append(el("span", "kt-numlabel", n.label));
          return [{ node: num, spec: n }];
        });
        section.append(wrap);
        tl.set(wrap, { autoAlpha: 0 }, 0);

        numEls.forEach(({ node, spec: n }, i) => {
          const at = start + 0.06 + i * 0.55;
          // đếm số: chỉ đếm phần số, hậu tố để riêng nên không bị tràn khung
          const box = { v: 0 };
          tl.set(node, { textContent: "0" }, 0);
          tl.to(box, {
            v: n.value,
            duration: brutal ? 0.4 : 0.85,
            ease: "power3.out",
            onUpdate: () => {
              node.textContent = `${Math.round(box.v).toLocaleString("en-US")}`;
            },
          }, at);
        });
        fadeIn(wrap, start + 0.02, { d: 0.35, y: 40 });
        tl.fromTo(wrap, { scale: 0.94 }, { scale: 1, duration: end - start, ease: "none", immediateRender: false }, start);
      }

      if (spec.type === "kt-payoff") {
        const mask = el("div", "kt-mask");
        const line = el("span", "kt-line", spec.text || "");
        // câu dài thì hạ cỡ để không tràn safe box (right: 180px)
        if ((spec.text || "").length > 18) line.classList.add("small");
        mask.append(line);
        section.append(mask);
        tl.set(line, { yPercent: 108 }, 0);
        reveal([line], start + 0.04, { d: editorial ? 0.75 : 0.5, ease: "expo.out" });
        tl.fromTo(line, { letterSpacing: "0.06em" }, { letterSpacing: "var(--track)", duration: end - start, ease: "none", immediateRender: false }, start);
        lockLines(line, "0.06em");
        if (T.drops && T.drops.length) kickFlash(start + 0.02, 0.1);
      }

      if (spec.type === "kt-outro") {
        const wrap = el("div", "kt-outro-wrap");
        if (brand.logoMark) {
          const logo = el("img", "kt-logo");
          logo.src = brand.logoMark;
          logo.alt = brand.name || "SoKinL AI";
          wrap.append(logo);
        }
        wrap.append(el("div", "kt-sign", spec.word || brand.signature || "SoKinL AI"));
        section.append(wrap);
        if (spec.credit) section.append(el("div", "kt-credit", spec.credit));
        fadeIn(wrap, start + 0.05, { d: 0.5, y: 30 });
        // luật R1: outro phải giữ ≥1,0s — cảnh này dài 2,5s nên không cắt sớm
      }

      // lối ra: cắt thẳng (brutal) hoặc trượt nhẹ (2 style còn lại)
      if (next) {
        if (brutal) tl.set(section, { autoAlpha: 0 }, end);
        else {
          tl.to(section, { autoAlpha: 0, y: -18, duration: 0.18, ease: "power1.in" }, end - 0.18);
        }
      }
    });

    // ---------- chốt timeline + fade cuối ----------
    tl.fromTo("#kt-vignette", { opacity: 1 }, { opacity: 0.35, duration: 0.6, ease: "power1.out", immediateRender: false }, 0);
    tl.to("#kt-fade", { opacity: 1, duration: 0.9, ease: "power1.in" }, D - 0.9);
    tl.set({}, {}, D);
    return tl;
  }

  window.KineticTypeScenes = { build };
})();
