/* motion-tiers.js — tầng chuyển động 3 cấp cho engine ink-paper (farm / tech / explainer / option-compare).
 *
 * [GEMINI-V5 — làm thay DSH]:
 * - Đồng bộ bản đầy đủ có GSAP Flip (`Flip.getState` + `Flip.from` paused seek-safe) và `envEmphasis`
 *   đổi màu `--accent` vào `_shared/motion-tiers.js` (trước đó DSH chỉ sửa trong thư mục lẻ
 *   `co-thon-nu-viet-nam-ban/scenes/motion-tiers.js` mà quên cập nhật bản `_shared` cho toàn Studio).
 * - Bổ sung bộ 6 transitions dùng chung (`transitions`, `pickTransition`, `outro` gồm
 *   `sweep`, `zoomThrough`, `lift`, `whipPan`, `flipMorph`, `splitWipe`) để mọi kit đều gọi được.
 */
(function () {
  const gsap = window.gsap;
  if (!gsap) return;
  if (window.SplitText) {
    try { gsap.registerPlugin(SplitText); } catch (e) {}
  }
  if (window.DrawSVGPlugin) {
    try { gsap.registerPlugin(DrawSVGPlugin); } catch (e) {}
  }
  if (window.Flip) {
    try { gsap.registerPlugin(Flip); } catch (e) {}
  }
  const hasSplit = Boolean(window.SplitText);
  const hasDraw = Boolean(window.DrawSVGPlugin);

  const E = { out: "power3.out", expo: "expo.out", inOut: "expo.inOut", back: "back.out(1.8)", in: "power3.in" };

  /** Cấp 1 — HERO: đập xuống có lực, nảy về đúng cỡ, kèm nháy sáng. */
  function enterHero(kit, el, t, o = {}) {
    if (!el || !kit?.tl) return null;
    const tl = kit.tl;
    const from = o.from != null ? o.from : 1.45;
    tl.fromTo(el, { autoAlpha: 0, scale: from, y: o.y ?? 18 },
      { autoAlpha: 1, scale: 0.96, y: 0, duration: 0.18, ease: E.in, immediateRender: false }, t);
    tl.to(el, { scale: 1, duration: 0.42, ease: E.back }, t + 0.18);
    if (o.flash !== false) {
      tl.fromTo(el, { filter: "brightness(1.9) saturate(1.15)" }, { filter: "brightness(1) saturate(1)", duration: 0.5, ease: "power2.out", immediateRender: false }, t);
    }
    return tl;
  }

  /** Cấp 2 — CARD: nghiêng 3D + mở clip-path, không "trượt phẳng". */
  function enterCard(kit, el, t, o = {}) {
    if (!el || !kit?.tl) return null;
    const tl = kit.tl;
    tl.fromTo(el,
      { autoAlpha: 0, y: o.y ?? 64, rotationX: o.rx ?? 14, transformPerspective: 1200, clipPath: o.clip === false ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" },
      { autoAlpha: 1, y: 0, rotationX: 0, clipPath: "inset(0% 0% 0% 0%)", duration: o.d ?? 0.62, ease: E.expo, immediateRender: false }, t);
    return tl;
  }

  /** Cấp 3 — TEXT: từng từ trồi qua mask. Chỉ dùng cho node thuần chữ (không có markup con). */
  function enterText(kit, el, t, o = {}) {
    if (!el || !kit?.tl) return null;
    const tl = kit.tl;
    const plain = el && el.nodeType === 1 && el.childElementCount === 0;
    if (hasSplit && plain) {
      if (!el.__mtWords) {
        try { el.__mtWords = new window.SplitText(el, { type: "words", wordsClass: "mt-word" }).words; } catch { el.__mtWords = null; }
      }
      if (el.__mtWords && el.__mtWords.length) {
        tl.fromTo(el.__mtWords, { yPercent: 115, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: o.d ?? 0.55, ease: "power4.out", stagger: o.stagger ?? 0.035, immediateRender: false }, t);
        return tl;
      }
    }
    tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 24 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.4, ease: E.out, immediateRender: false }, t);
    return tl;
  }

  /** DrawSVG khoanh tròn / gạch chân đúng lúc đọc tới từ đó (fallback: kit.draw có sẵn). */
  function anchorStroke(kit, host, t, o = {}) {
    if (!host || !kit?.tl) return;
    const shape = host.querySelector("path, line, polyline, circle, ellipse");
    if (!shape) return;
    if (hasDraw) {
      kit.tl.fromTo(shape, { drawSVG: "0%" }, { drawSVG: "100%", duration: o.d ?? 0.45, ease: "power2.out", immediateRender: false }, t);
    } else if (kit.draw) {
      kit.draw(shape, t, o.d ?? 0.45);
    }
  }

  /** Counter Roll: số chạy từ 0 tới đích rồi nhún 1.06 — dùng cho thẻ giá / con số chốt. */
  function counterRoll(kit, el, t, value, fmt = (v) => String(Math.round(v)), o = {}) {
    if (!el || !kit?.tl) return;
    const box = { v: 0 };
    kit.tl.set(el, { textContent: fmt(0) }, 0);
    kit.tl.to(box, {
      v: value, duration: o.d ?? 0.75, ease: "power2.out",
      onUpdate: () => { el.textContent = fmt(box.v); },
    }, t);
    kit.tl.fromTo(el, { scale: 1 }, { scale: 1.06, duration: 0.12, ease: "power2.out", immediateRender: false, yoyo: true, repeat: 1 }, t + (o.d ?? 0.75) - 0.06);
  }

  /** Sheen: vệt sáng quét chéo qua thẻ — chuyển động phụ không đổi nội dung. */
  function sheen(kit, host, t, o = {}) {
    if (!host || !kit?.tl) return;
    let bar = host.querySelector(".mt-sheen");
    if (!bar) {
      bar = document.createElement("i");
      bar.className = "mt-sheen";
      bar.setAttribute("aria-hidden", "true");
      bar.style.cssText = "position:absolute;top:-20%;left:0;width:38%;height:140%;pointer-events:none;display:block;overflow:hidden;border-radius:inherit";
      bar.style.background = "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.5) 50%, rgba(255,255,255,0) 100%)";
      host.style.position = host.style.position || "relative";
      host.appendChild(bar);
    }
    kit.tl.fromTo(bar, { xPercent: -130, autoAlpha: 0 }, { xPercent: 330, autoAlpha: 1, duration: o.d ?? 0.55, ease: "power2.inOut", immediateRender: false }, t);
    kit.tl.to(bar, { autoAlpha: 0, duration: 0.12 }, t + (o.d ?? 0.55));
  }

  /** Magnifier: phóng 1.35x đúng vào điểm tâm ảnh (`focal` = [x%, y%]) rồi lùi về 1.12x. */
  function magnifier(kit, img, t, focal = [50, 50], o = {}) {
    if (!img || !kit?.tl) return;
    kit.tl.to(img, { scale: o.scale ?? 1.35, transformOrigin: `${focal[0]}% ${focal[1]}%`, duration: o.d ?? 0.6, ease: "power2.inOut" }, t);
    kit.tl.to(img, { scale: o.rest ?? 1.12, duration: 0.8, ease: "power2.out" }, t + (o.d ?? 0.6) + 0.15);
  }

  /** Ring sweep: vòng sáng chạy quanh chủ thể đã tách nền (pop-out). */
  function ringSweep(kit, host, t, o = {}) {
    if (!host || !kit?.tl) return;
    let svg = host.querySelector("svg.mt-ring");
    if (!svg) {
      const ns = "http://www.w3.org/2000/svg";
      svg = document.createElementNS(ns, "svg");
      svg.setAttribute("class", "mt-ring");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("aria-hidden", "true");
      svg.style.cssText = "position:absolute;inset:-2%;width:104%;height:104%;pointer-events:none;overflow:visible";
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", "50"); c.setAttribute("cy", "50"); c.setAttribute("r", "47");
      c.setAttribute("fill", "none");
      c.setAttribute("stroke", o.color || "rgba(255,214,120,.95)");
      c.setAttribute("stroke-width", "1.4");
      c.setAttribute("stroke-linecap", "round");
      svg.appendChild(c);
      host.appendChild(svg);
    }
    const circle = svg.querySelector("circle");
    if (hasDraw) kit.tl.fromTo(circle, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: o.d ?? 0.9, ease: "power2.inOut", immediateRender: false }, t);
    kit.tl.fromTo(circle, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: false }, t);
    kit.tl.to(circle, { autoAlpha: 0, duration: 0.35 }, t + (o.d ?? 0.9));
  }

  /** Micro-punch camera: nhún 1.022 khi có phách mạnh — chỉ ở cảnh cao trào. */
  function microPunch(kit, t, s = 1.022) {
    if (!kit?.tl) return;
    const el = document.getElementById("pulse") || document.getElementById("stage") || document.getElementById("shake");
    if (!el) return;
    kit.tl.to(el, { scale: s, duration: 0.06, ease: "power2.out", transformOrigin: "50% 45%" }, t);
    kit.tl.to(el, { scale: 1, duration: 0.24, ease: "power2.out" }, t + 0.06);
  }

  /** Rải micro-punch theo phách trong 1 cảnh (climax). */
  function punchBeats(kit, start, end, beatLen = 0.5, every = 2) {
    let k = 0;
    for (let t = start + beatLen * every; t < end - 0.3; t += beatLen * every, k++) microPunch(kit, t, k % 2 ? 1.016 : 1.022);
  }

  /** Luật 1.2 Giây: chèn nhịp phụ mỗi 1.2s trong cảnh để không có khoảng tĩnh nào quá dài. */
  function rhythm(kit, host, start, end, o = {}) {
    if (!host || !kit?.tl || end - start < 1.6) return;
    const big = host.querySelector(o.target || ".card, .photo-frame, .area, .hook-line, .jl-title, .price-tag");
    if (!big) return;
    let i = 0;
    for (let t = start + 1.2; t < end - 0.35; t += 1.2, i++) {
      kit.tl.fromTo(big, { y: 0 }, { y: i % 2 ? -6 : -3, duration: 0.24, ease: "power2.out", immediateRender: false, yoyo: true, repeat: 1 }, t);
    }
  }

  /** Đỉnh biên độ giọng đọc (vo-envelope): TIMING.env là mảng 0..1 theo từng khung hình. */
  function envPeaks(env, fps = 30, start = 0, end = Infinity, o = {}) {
    if (!Array.isArray(env) || !env.length) return [];
    const thr = o.threshold ?? 0.88;
    const minGap = o.minGap ?? 0.32;
    const a = Math.max(1, Math.floor(start * fps));
    const b = Math.min(env.length - 2, Math.ceil(end * fps));
    const peaks = [];
    for (let i = a; i <= b; i++) {
      const v = env[i];
      if (!(v >= thr)) continue;
      if (!(v >= env[i - 1] && v >= env[i + 1])) continue;
      const t = i / fps;
      if (!peaks.length || t - peaks[peaks.length - 1] >= minGap) peaks.push(Number(t.toFixed(3)));
    }
    return peaks;
  }

  /**
   * [GEMINI-V5 — làm thay DSH]: Nhấn chữ đúng lúc giọng lên đỉnh bằng đổi màu `--accent`
   * (thay vì filter brightness như bản cũ DSH bỏ sót trong `_shared`).
   */
  function envEmphasis(kit, el, peaks, o = {}) {
    if (!el || !peaks || !peaks.length || !kit?.tl) return;
    const accent = o.color || (getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#c0392b");
    const base = o.base || getComputedStyle(el).color || "#1b1b1b";
    for (const t of peaks) {
      kit.tl.fromTo(el, { scale: 1 }, { scale: o.scale ?? 1.045, duration: 0.1, ease: "power2.out", immediateRender: false, yoyo: true, repeat: 1 }, t);
      kit.tl.fromTo(el, { color: base }, { color: accent, duration: 0.1, ease: "power1.out", immediateRender: false, yoyo: true, repeat: 1 }, t);
    }
  }

  /**
   * [GEMINI-V5 — làm thay DSH]: Shared element bằng GSAP Flip (`Flip.getState` + `Flip.from` paused)
   * đảm bảo seek tuyệt đối theo GSAP-CONTRACT.
   */
  function sharedElement(kit, fromEl, toEl, t, o = {}) {
    if (!fromEl || !toEl || !kit?.tl) return false;
    const a = fromEl.getBoundingClientRect();
    const b = toEl.getBoundingClientRect();
    if (!a.width || !b.width) return false;
    const clone = fromEl.cloneNode(true);
    const cs = getComputedStyle(fromEl);
    clone.removeAttribute("id");
    clone.style.cssText = [
      "position:fixed", `left:${a.left}px`, `top:${a.top}px`, `width:${a.width}px`, `height:${a.height}px`,
      "margin:0", "z-index:70", "pointer-events:none", "transform-origin:0 0",
      `font-size:${cs.fontSize}`, `font-weight:${cs.fontWeight}`, `color:${cs.color}`,
    ].join(";");
    document.body.appendChild(clone);
    const state = window.Flip ? window.Flip.getState(clone) : null;
    clone.style.left = `${b.left}px`;
    clone.style.top = `${b.top}px`;
    clone.style.width = `${b.width}px`;
    clone.style.height = `${b.height}px`;

    kit.tl.set(fromEl, { autoAlpha: 0 }, t + 0.06);
    if (state) {
      const flip = window.Flip.from(state, {
        targets: clone, duration: o.duration ?? 0.36, ease: o.ease ?? "power3.inOut",
        absolute: false, scale: true, paused: true, immediateRender: false,
      });
      kit.tl.add(flip, t + 0.06);
    } else {
      kit.tl.fromTo(clone, { x: 0, y: 0, scale: 1 }, { x: b.left - a.left, y: b.top - a.top, scale: b.width / a.width, duration: o.duration ?? 0.36, ease: "power3.inOut", immediateRender: false }, t + 0.06);
    }
    kit.tl.fromTo(clone, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, t + 0.06);
    kit.tl.to(clone, { autoAlpha: 0, duration: 0.12 }, t + 0.06 + (o.duration ?? 0.36));
    kit.tl.fromTo(toEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: false }, t + 0.06 + (o.duration ?? 0.36));
    return true;
  }

  /** [GEMINI-V5]: Bộ 6 chuyển cảnh dùng chung cho mọi kit (sweep, zoomThrough, lift, whipPan, flipMorph, splitWipe). */
  const transitions = {
    none: (el, t) => window.__timelines.main.set(el, { autoAlpha: 1 }, t),
    sweep: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.62, ease: E.inOut, immediateRender: false }, t),
    lift: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 0, y: 34, scale: 0.995 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: E.out, immediateRender: false }, t),
    zoomThrough: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 0, scale: 0.55, filter: "blur(6px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.3, ease: "power4.out", immediateRender: false }, t),
    whipPan: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, xPercent: 42, scaleX: 1.06, filter: "blur(4px)" }, { autoAlpha: 1, xPercent: 0, scaleX: 1, filter: "blur(0px)", duration: 0.34, ease: "power4.out", immediateRender: false }, t),
    flipMorph: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 0, rotationY: -78, transformPerspective: 1800, transformOrigin: "0% 50%" }, { autoAlpha: 1, rotationY: 0, duration: 0.52, ease: "expo.out", immediateRender: false }, t),
    splitWipe: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, clipPath: "polygon(0% 50%, 100% 50%, 100% 50%, 0% 50%)" }, { autoAlpha: 1, clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.5, ease: E.inOut, immediateRender: false }, t),
  };

  window.MotionTiers = {
    enterHero, enterCard, enterText, anchorStroke, counterRoll, sheen, magnifier, ringSweep,
    microPunch, punchBeats, rhythm, envPeaks, envEmphasis, sharedElement, transitions,
    hasSplit, hasDraw,
  };
})();
