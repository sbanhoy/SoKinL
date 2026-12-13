/* woodcut-scenes.js — dựng phim tranh khắc từ TIMING + STORYBOARD.
 * Luật kit: mỗi cảnh 8–15 s; chuyển động chỉ drift 1,022x hoặc mờ dần; nét khắc/underline chạy chậm bằng
 * DrawSVGPlugin; câu hỏi mở tách chữ bằng SplitText; section tự tắt trước khi cảnh kế bắt đầu.
 * Mọi mốc thời gian lấy từ window.TIMING (không Date/random), timeline paused:true để renderer seek từng frame.
 */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const PLATE_LEFT = 72;
  const PLATE_W = 936;
  const PLATE_MAX_H = 1020;
  const DISCLOSURE = "hình dựng theo tranh khắc";

  function el(tag, cls, parent) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.append(n);
    return n;
  }

  function plateHeight(spec) {
    const w = Number(spec.w) || 4;
    const h = Number(spec.h) || 3;
    return Math.max(420, Math.min(PLATE_MAX_H, Math.round((PLATE_W * h) / w)));
  }

  /** một nét khắc ngang dưới bản in, vẽ chậm bằng DrawSVG */
  function ruleSvg() {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "wc-rule");
    svg.setAttribute("viewBox", "0 0 936 18");
    svg.setAttribute("preserveAspectRatio", "none");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M4 14 L932 14");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#2a1f16");
    path.setAttribute("stroke-width", "3");
    path.setAttribute("stroke-linecap", "square");
    svg.append(path);
    return { svg, path };
  }

  function underlineSvg() {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "wc-under");
    svg.setAttribute("viewBox", "0 0 420 10");
    svg.setAttribute("preserveAspectRatio", "none");
    const path = document.createElementNS(NS, "path");
    // nét gạch chân hơi gãy, như dao khắc lệch tay
    path.setAttribute("d", "M2 6 L150 6 L154 3 L300 8 L416 5");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#2a1f16");
    path.setAttribute("stroke-width", "6");
    path.setAttribute("stroke-linecap", "square");
    svg.append(path);
    return { svg, path };
  }

  function build(T, SB, B) {
    try {
      if (typeof SplitText !== "undefined" && typeof DrawSVGPlugin !== "undefined") gsap.registerPlugin(SplitText, DrawSVGPlugin);
    } catch (e) {}

    const stage = document.getElementById("wc-stage");
    const captionsHost = document.getElementById("wc-captions");
    const brandEl = document.getElementById("wc-brand");
    const progress = document.getElementById("wc-progress-fill");
    const fade = document.getElementById("fade");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    brandEl.textContent = (B && (B.hudLabel || B.name)) || "SOKINL AI";

    tl.fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);

    const specs = (SB && SB.scenes) || [];
    const scenes = T.scenes || {};

    const items = specs.map((spec) => {
      const sc = scenes[spec.id];
      if (!sc) return null;
      const layer = el("section", "wc-scene", stage);
      layer.id = "wc-scene-" + spec.id;

      const plate = el("div", "wc-plate", layer);
      plate.style.height = plateHeight(spec) + "px";
      const img = document.createElement("img");
      img.src = spec.photos && spec.photos[0] ? spec.photos[0].src : spec.photo || "";
      img.alt = spec.title || "";
      plate.append(img);
      el("div", "wc-hatch-layer", plate);
      el("div", "wc-vignette", plate);
      const rule = ruleSvg();
      plate.append(rule.svg);

      const title = el("div", "wc-title", layer);
      title.textContent = spec.title || "";

      const under = underlineSvg();
      layer.append(under.svg);
      // nét gạch phải nằm DƯỚI tiêu đề, không đè dòng credit (bản worker đặt cứng top 1504 = trùng credit 1500)
      under.svg.style.top = (title.offsetTop + title.offsetHeight + 10) + "px";
      under.svg.style.width = Math.min(936, Math.max(280, title.offsetWidth)) + "px";

      const credit = el("div", "wc-credit", layer);
      credit.textContent = (spec.credit ? spec.credit + " · " : "") + DISCLOSURE;

      gsap.set(layer, { autoAlpha: 0 });
      gsap.set(rule.path, { drawSVG: "0%" });
      gsap.set(under.path, { drawSVG: "0%" });

      return { spec, sc, layer, plate, img, title, credit, rule: rule.path, under: under.path };
    }).filter(Boolean);

    items.forEach((S, i) => {
      const t0 = S.sc.start;
      const next = items[i + 1];
      const t1 = next ? next.sc.start : T.duration;
      const span = Math.max(0.6, t1 - t0);

      tl.fromTo(S.layer, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: "power1.out", immediateRender: false }, t0);
      tl.fromTo(S.plate, { y: 18 }, { y: 0, duration: 1.1, ease: "power2.out", immediateRender: false }, t0 + 0.05);
      // trôi chậm suốt cảnh: giữ khung luôn có chuyển động (QC bắt freeze khi cảnh đứng yên > 2s,
      // nhất là cảnh cuối 13s không có cảnh kế để cắt)
      tl.fromTo(S.plate, { y: 0 }, { y: -16, duration: Math.max(2, t1 - t0 + 1.0), ease: "none", immediateRender: false }, t0 + 1.15);
      tl.fromTo(S.img, { scale: 1 }, { scale: 1.028, duration: span + 1.0, ease: "none", immediateRender: false }, t0);
      tl.fromTo(S.rule, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.3, ease: "power2.inOut", immediateRender: false }, t0 + 0.15);

      const lines = S.sc.lines || [];
      const anchor = lines[1] && lines[1].words && lines[1].words[0] ? lines[1].words[0][1] : t0 + span * 0.5;

      if (i === 0 && typeof SplitText !== "undefined") {
        try {
          const split = SplitText.create(S.title, { type: "words" });
          tl.fromTo(split.words, { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, immediateRender: false }, t0 + 0.25);
        } catch (e) {
          tl.fromTo(S.title, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: "power1.out", immediateRender: false }, t0 + 0.25);
        }
      } else {
        tl.fromTo(S.title, { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.0, ease: "power2.out", immediateRender: false }, t0 + 0.25);
      }
      // nét khắc gạch chân xuất hiện chậm đúng lúc câu thứ hai bắt đầu
      tl.fromTo(S.under, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.6, ease: "power1.inOut", immediateRender: false }, anchor + 0.05);
      tl.fromTo(S.credit, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power1.out", immediateRender: false }, t0 + 0.7);

      if (next) tl.to(S.layer, { autoAlpha: 0, duration: 1.3, ease: "power1.in" }, Math.max(t0 + 0.9, t1 - 1.3));
    });

    (T.captions || []).forEach((c) => {
      const cap = el("div", "cap", captionsHost);
      const box = el("div", "cap-box", cap);
      const spans = c.words.map(([txt], j) => {
        if (j) box.append(document.createTextNode(" "));
        const s = el("span", "cw", box);
        s.dataset.s = "wait";
        s.textContent = txt;
        return s;
      });
      tl.set(cap, { autoAlpha: 0 }, 0);
      tl.fromTo(cap, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: "power1.out", immediateRender: false }, c.start);
      tl.to(cap, { autoAlpha: 0, duration: 0.12, ease: "power1.in" }, Math.max(c.start + 0.3, c.end - 0.12));
      c.words.forEach(([, s], j) => {
        const nextAt = j < c.words.length - 1 ? c.words[j + 1][1] : Math.max(s + 0.35, c.end - 0.4);
        tl.set(spans[j], { attr: { "data-s": "on" } }, s);
        tl.set(spans[j], { attr: { "data-s": "done" } }, nextAt);
      });
    });

    tl.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.9, ease: "power1.out", immediateRender: true }, 0.1);
    tl.to(fade, { opacity: 1, duration: 1.1, ease: "power1.in" }, Math.max(0, T.duration - 1.1));
    tl.set({}, {}, T.duration);

    window.renderAt = async (t) => {
      tl.time(t, false);
    };
    return tl;
  }

  window.WoodcutScenes = { build };
})();
