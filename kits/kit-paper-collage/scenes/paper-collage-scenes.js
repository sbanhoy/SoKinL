(function () {
  function build(T, SB, B) {
    const stage = document.getElementById("nr-stage");
    const headline = document.getElementById("nr-headline");
    const captionsHost = document.getElementById("nr-captions");
    const brand = document.getElementById("nr-brand");
    const progress = document.getElementById("nr-progress-fill");
    const fade = document.getElementById("fade");
    const rootEl = document.getElementById("root");
    const tl = gsap.timeline({ paused: true });
    try { if (typeof SplitText !== "undefined") gsap.registerPlugin(SplitText); } catch (e) {}
    try { if (typeof DrawSVGPlugin !== "undefined") gsap.registerPlugin(DrawSVGPlugin); } catch (e) {}

    const hl = (SB && SB.meta && SB.meta.headline) ? SB.meta.headline : "CHAI NHỰA ĐI ĐÂU?";
    headline.textContent = hl;
    if (B && B.name) brand.textContent = B.name;
    if (B && B.colors && B.colors.primary) document.documentElement.style.setProperty("--pc-stamp", B.colors.primary);

    gsap.set(progress, { width: "0%" });
    tl.to(progress, { width: "100%", duration: T.duration, ease: "none" }, 0);
    tl.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.4, immediateRender: false }, 0);

    // hook: SplitText
    if (typeof SplitText !== "undefined") {
      try {
        const split = SplitText.create(headline, { type: "words" });
        gsap.set(split.words, { autoAlpha: 0, y: 30 });
        tl.to(split.words, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power2.out" }, 0.1);
      } catch (e) {}
    }

    // Bố cục: một ảnh một cảnh, hai thế gắn trái/phải. Không dùng lại 3 hàng cố định
    // (bản cũ làm credit của cảnh kề chồng nhau và tem rơi vào dải phụ đề).
    const MOUNTS = [
      { left: 30, top: 260, rot: -1.5 },   // page x90  y520
      { left: 510, top: 340, rot: 1.5 },   // page x570 y600
    ];
    const LABEL_GAP = 312;                 // ảnh cao 300 + 12
    const CREDIT_LEFT = 30;                // page x90
    const CREDIT_TOP = 820;                // page y1080, một dòng cố định

    const specs = (SB && SB.scenes) ? SB.scenes : [];
    const layers = specs.map((spec, i) => {
      const m = MOUNTS[i % 2];
      const layer = document.createElement("div");
      layer.className = "pc-photo";
      layer.id = "pc-photo-" + spec.id;
      layer.style.width = "420px";
      layer.style.height = "300px";
      layer.style.left = m.left + "px";
      layer.style.top = m.top + "px";
      const img = document.createElement("img");
      const photo = (spec.photos && spec.photos[0]) ? spec.photos[0].src : (spec.photo || "");
      img.src = photo;
      img.alt = spec.title || "";
      layer.appendChild(img);
      const label = document.createElement("div");
      label.className = "pc-label";
      label.textContent = spec.title || "";
      label.style.left = m.left + "px";
      label.style.top = (m.top + LABEL_GAP) + "px";
      stage.appendChild(layer);
      stage.appendChild(label);
      gsap.set(layer, { autoAlpha: 0, x: i % 2 === 0 ? -60 : 60, rotation: m.rot });
      gsap.set(label, { autoAlpha: 0, y: 20 });
      const credit = document.createElement("div");
      credit.className = "pc-label pc-credit";
      // credit dài (ghi công nhiều tác giả) hạ cỡ chữ để vẫn một dòng, không cắt mất tên giấy phép
      credit.style.fontSize = ((spec.credit || "").length > 58 ? 21 : 24) + "px";
      credit.style.top = CREDIT_TOP + "px";
      credit.style.left = CREDIT_LEFT + "px";
      credit.textContent = spec.credit || "";
      stage.appendChild(credit);
      gsap.set(credit, { autoAlpha: 0 });
      const num = document.createElement("div");
      num.className = "pc-num";
      num.textContent = String(i + 1).padStart(2, "0");
      stage.appendChild(num);
      gsap.set(num, { autoAlpha: 0 });
      return { spec, layer, img, label, credit, num, mount: m };
    });

    // red string SVG
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 1080 1920");
    svg.style.position = "absolute";
    svg.style.left = "0";
    svg.style.top = "0";
    svg.style.width = "1080px";
    svg.style.height = "1920px";
    svg.style.zIndex = "15";
    const path = document.createElementNS(svgNS, "path");
    let d = "";
    layers.forEach((L, i) => {
      const x = L.mount.left + 210;
      const y = L.mount.top + 150;
      if (i === 0) d += `M ${x} ${y}`;
      else d += ` L ${x} ${y}`;
    });
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#c0392b");
    path.setAttribute("stroke-width", "6");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("pathLength", "1");
    svg.appendChild(path);
    if (rootEl) rootEl.appendChild(svg);

    if (typeof DrawSVGPlugin !== "undefined") {
      try {
        gsap.set(path, { drawSVG: "0%" });
        tl.fromTo(path, { drawSVG: "0%" }, { drawSVG: "100%", duration: 2.0, ease: "power2.inOut", immediateRender: false }, 0.5);
      } catch (e) {}
    } else {
      gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
      tl.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.0, ease: "power2.inOut", immediateRender: false }, 0.5);
    }

    layers.forEach((L, i) => {
      const sc = T.scenes && T.scenes[L.spec.id];
      if (!sc) return;
      const t0 = sc.start;
      const next = layers[i + 1];
      const t1 = next && T.scenes && T.scenes[next.spec.id] ? T.scenes[next.spec.id].start : T.duration;
      tl.fromTo(L.layer, { autoAlpha: 0, x: i % 2 === 0 ? -60 : 60, rotation: L.mount.rot },
        { autoAlpha: 1, x: 0, rotation: 0, duration: 0.25, ease: "power2.out", immediateRender: false }, t0);
      tl.fromTo(L.img, { scale: 1.0, x: 0, y: 0, rotation: 0 }, { scale: 1.12, x: 18, y: 12, rotation: 1.5, duration: Math.max(1.5, t1 - t0), ease: "none", immediateRender: false }, t0);
      tl.fromTo(L.label, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out", immediateRender: false }, t0 + 0.1);
      tl.fromTo(L.num, { autoAlpha: 0, y: 24 }, { autoAlpha: 0.12, y: 0, duration: 0.3, ease: "power2.out", immediateRender: false }, t0 + 0.05);
      // credit: một dòng cố định, vào/ra trong 0.15s để hai cảnh kề không bao giờ chồng chữ
      tl.fromTo(L.credit, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: "power1.out", immediateRender: false }, t0 + 0.15);
      if (next) {
        const tOut = Math.max(t0 + 1.5, t1 - 0.3);
        tl.to(L.layer, { autoAlpha: 0, duration: 0.3, ease: "power1.in", immediateRender: false }, tOut);
        tl.to(L.label, { autoAlpha: 0, duration: 0.3, ease: "power1.in", immediateRender: false }, tOut);
        tl.to(L.num, { autoAlpha: 0, duration: 0.25, ease: "power1.in", immediateRender: false }, tOut);
        tl.to(L.credit, { autoAlpha: 0, duration: 0.15, ease: "power1.in", immediateRender: false }, Math.max(t0 + 1.2, t1 - 0.5));
      }
    });

    // stamps (<=3): dán lên góc trên-phải của ảnh, không bao giờ chạm dải credit (y1080) hay phụ đề (y1440)
    const stampIds = [layers[3], layers[7], layers[11]].filter(Boolean);
    stampIds.forEach((L, idx) => {
      if (!L) return;
      const sc = T.scenes && T.scenes[L.spec.id];
      if (!sc) return;
      const st = document.createElement("div");
      st.className = "pc-stamp";
      st.textContent = (L.spec.title || "").slice(0, 12);
      st.style.left = (L.mount.left + 280) + "px";
      st.style.top = (L.mount.top + 18) + "px";
      stage.appendChild(st);
      gsap.set(st, { autoAlpha: 0, scale: 1.4 });
      tl.fromTo(st, { autoAlpha: 0, scale: 1.4 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, sc.start + 0.6);
      const next = layers[3 + idx * 4 + 1];
      const tEnd = next && T.scenes && T.scenes[next.spec.id] ? T.scenes[next.spec.id].start : T.duration;
      tl.to(st, { autoAlpha: 0, duration: 0.25, ease: "power1.in", immediateRender: false }, Math.max(sc.start + 1.2, tEnd - 0.4));
    });

    // captions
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
    tl.set({}, {}, T.duration);

    window.renderAt = async (t) => { tl.time(t, false); };
    return tl;
  }
  window.PaperCollageScenes = { build };
})();
