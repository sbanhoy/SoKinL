(function () {
  function build(T, SB, B) {
    const stage = document.getElementById("nr-stage");
    const headline = document.getElementById("nr-headline");
    const captionsHost = document.getElementById("nr-captions");
    const brand = document.getElementById("nr-brand");
    const progress = document.getElementById("nr-progress-fill");
    const fade = document.getElementById("fade");
    const tl = gsap.timeline({ paused: true });
    try { if (typeof SplitText !== "undefined") gsap.registerPlugin(SplitText); } catch (e) {}
    try { if (typeof DrawSVGPlugin !== "undefined") gsap.registerPlugin(DrawSVGPlugin); } catch (e) {}

    const hl = (SB && SB.meta && SB.meta.headline) ? SB.meta.headline : "VÌ SAO HOÀNG HÔN LẠI ĐỎ?";
    headline.textContent = hl;
    if (B && B.name) brand.textContent = B.name;
    if (B && B.colors && B.colors.primary) document.documentElement.style.setProperty("--ce-accent", `var(--accent, ${B.colors.primary})`);
    if (B && B.colors && B.colors.primary) document.documentElement.style.setProperty("--nr-accent", `var(--accent, ${B.colors.primary})`);

    gsap.set(progress, { width: "0%" });
    tl.to(progress, { width: "100%", duration: T.duration, ease: "none" }, 0);
    tl.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.4, immediateRender: false }, 0);

    // hook: SplitText trồi từng từ
    if (typeof SplitText !== "undefined") {
      try {
        const split = SplitText.create(headline, { type: "words" });
        gsap.set(split.words, { autoAlpha: 0, y: 30 });
        tl.to(split.words, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power2.out" }, 0.1);
      } catch (e) {}
    }

    // DrawSVG: gạch chân câu chốt cơ chế
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 960 6");
    svg.style.position = "absolute";
    svg.style.left = "60px";
    svg.style.top = "330px";
    svg.style.width = "960px";
    svg.style.height = "6px";
    svg.style.zIndex = "5";
    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", "0"); line.setAttribute("y1", "3");
    line.setAttribute("x2", "960"); line.setAttribute("y2", "3");
    line.setAttribute("stroke", "#e8a87c");
    line.setAttribute("stroke-width", "4");
    svg.appendChild(line);
    const rootEl = document.getElementById("root");
    if (rootEl) rootEl.appendChild(svg);
    if (typeof DrawSVGPlugin !== "undefined") {
      try {
        gsap.set(line, { drawSVG: "0%" });
        const chotScene = T.scenes && T.scenes["s04-chot"];
        const chotStart = chotScene ? chotScene.start : Math.max(0, T.duration * 0.6);
        tl.fromTo(line, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.2, ease: "power2.inOut", immediateRender: false }, chotStart);
      } catch (e) {}
    } else {
      gsap.set(line, { strokeDasharray: 1, strokeDashoffset: 1 });
      const chotScene = T.scenes && T.scenes["s04-chot"];
      const chotStart = chotScene ? chotScene.start : Math.max(0, T.duration * 0.6);
      tl.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", immediateRender: false }, chotStart);
    }

    const specs = (SB && SB.scenes) ? SB.scenes : [];
    const layers = specs.map((spec) => {
      const layer = document.createElement("div");
      layer.className = "nr-photo";
      layer.id = "nr-photo-" + spec.id;
      const img = document.createElement("img");
      const photo = (spec.photos && spec.photos[0]) ? spec.photos[0].src : (spec.photo || "");
      img.src = photo;
      img.alt = spec.title || "";
      layer.appendChild(img);
      const title = document.createElement("div");
      title.className = "nr-title";
      title.textContent = spec.title || "";
      layer.appendChild(title);
      const credit = document.createElement("div");
      credit.className = "nr-credit";
      credit.textContent = spec.credit || "";
      layer.appendChild(credit);
      stage.appendChild(layer);
      gsap.set(layer, { autoAlpha: 0 });
      gsap.set(img, { scale: 1.04 });
      return { spec, layer, img, title, credit };
    });

    layers.forEach((L, i) => {
      const sc = T.scenes && T.scenes[L.spec.id];
      if (!sc) return;
      const t0 = sc.start;
      const next = layers[i + 1];
      const t1 = next && T.scenes && T.scenes[next.spec.id] ? T.scenes[next.spec.id].start : T.duration;
      const dur = Math.max(0.5, t1 - t0);
      tl.to(L.layer, { autoAlpha: 1, duration: 0.4, ease: "power2.out", immediateRender: false }, t0);
      tl.fromTo(L.img, { scale: 1.04 }, { scale: 1.08, duration: dur, ease: "power1.inOut", immediateRender: false }, t0);
      gsap.set(L.title, { autoAlpha: 0, y: 20 });
      tl.to(L.title, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, t0 + 0.2);
      gsap.set(L.credit, { autoAlpha: 0, y: 12 });
      tl.to(L.credit, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, t0 + 0.35);
      if (next) {
        tl.to(L.layer, { autoAlpha: 0, duration: 0.4, ease: "power1.in", immediateRender: false }, Math.max(t0 + 0.4, t1 - 0.4));
      }
    });

    (T.captions || []).forEach((c) => {
      const cap = document.createElement("div");
      cap.className = "cap";
      const box = document.createElement("div");
      box.className = "cap-box";
      const spans = c.words.map(([txt], j) => {
        if (j) box.append(document.createTextNode(" "));
        const s = document.createElement("span");
        s.className = "cw";
        s.dataset.s = "wait";
        s.textContent = txt;
        box.append(s);
        return s;
      });
      cap.append(box);
      captionsHost.append(cap);
      gsap.set(cap, { autoAlpha: 0 });
      tl.fromTo(cap, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out", immediateRender: false }, c.start);
      tl.to(cap, { autoAlpha: 0, duration: 0.12, ease: "power1.in", immediateRender: false }, Math.max(c.start + 0.3, c.end - 0.12));
      c.words.forEach(([, s], j) => {
        const next = j < c.words.length - 1 ? c.words[j + 1][1] : Math.max(s + 0.35, c.end - 0.4);
        tl.set(spans[j], { attr: { "data-s": "on" } }, s);
        tl.set(spans[j], { attr: { "data-s": "done" } }, next);
      });
    });

    tl.to(fade, { opacity: 1, duration: 1.0, ease: "power1.in", immediateRender: false }, T.duration - 1.0);

    window.renderAt = async (t) => {
      tl.time(t, false);
    };
    return tl;
  }
  window.CinematicExplainScenes = { build };
})();