/* kit-whiteboard-draw — nét vẽ SVG chạy dần (stroke-dashoffset) + chữ viết tay hiện theo lời đọc.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end, lines:[{on,off,words}] } }, captions: [...] }
     storyboard.board  = { width, height }
     storyboard.scenes = [{ id, kicker, title, draw: [{ kind, x, y, w, h, text?, label?, when:[lineIndex, delay], dur, accent?, big? }] }]
   Luật rút ra từ research: nét phải vẽ dần theo lời (không vẽ xong trước), tốc độ không đều,
   giữ hình hoàn chỉnh 2–3 giây cuối cảnh, chỉ hai màu than + đỏ gạch. */

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const svgEl = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  };

  // ---- hình vẽ tay: mọi nét là geometry SVG để getTotalLength() cho chiều dài thật ----
  function makeShape(item) {
    const { kind, x, y, w = 0, h = 0 } = item;
    if (kind === "rect") return svgEl("rect", { x, y, width: w, height: h, rx: 16 });
    if (kind === "circle") return svgEl("ellipse", { cx: x + w / 2, cy: y + h / 2, rx: w / 2, ry: h / 2 });
    if (kind === "cross") {
      const p = svgEl("path", { d: `M ${x + 22} ${y + h - 18} L ${x + w - 22} ${y + 18} M ${x + 22} ${y + 18} L ${x + w - 22} ${y + h - 18}` });
      return p;
    }
    if (kind === "arrow") {
      return svgEl("path", {
        d: `M ${x} ${y} C ${x + 16} ${y + h * 0.4}, ${x - 14} ${y + h * 0.55}, ${x} ${y + h}` +
           ` M ${x - 24} ${y + h - 26} L ${x} ${y + h} L ${x + 24} ${y + h - 26}`,
      });
    }
    if (kind === "check") {
      return svgEl("path", { d: `M ${x} ${y + h * 0.55} L ${x + w * 0.38} ${y + h} L ${x + w} ${y}` });
    }
    if (kind === "brace") {
      const c = x + w * 0.45;
      return svgEl("path", {
        d: `M ${x + w} ${y} C ${c} ${y}, ${c} ${y + h * 0.32}, ${c} ${y + h / 2}` +
           ` C ${c} ${y + h * 0.68}, ${c} ${y + h}, ${x + w} ${y + h}`,
      });
    }
    return null;
  }

  function build(T, storyboard) {
    const board = document.getElementById("wb-board");
    const labels = document.getElementById("wb-labels");
    const bg = document.getElementById("wb-bg");
    const captionLayer = document.getElementById("wb-captions");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const at = (id, plus = 0) => (T.scenes[id] ? T.scenes[id].start + plus : 0);
    const lineAt = (sceneId, index, delay = 0) => {
      const scene = T.scenes[sceneId];
      const line = scene && scene.lines ? scene.lines[index] : null;
      return (line ? line.on : (scene ? scene.start : 0)) + delay;
    };

    // chuyển động nền: quầng sáng trôi + bảng phóng rất chậm. Cảnh giữ hình 2–3s mà mọi pixel đứng yên
    // là qc bắt freeze ngay (đo thực tế: giữ 2,4s không đổi là fail).
    const light = el("div", "");
    light.id = "wb-light";
    bg.append(light);
    gsap.set(light, { xPercent: -18, yPercent: -12 });
    tl.to(light, { xPercent: 16, yPercent: 14, duration: T.duration, ease: "sine.inOut" }, 0);
    const boardEl = document.getElementById("wb-board");
    tl.fromTo(boardEl, { scale: 1, rotate: -0.25 }, { scale: 1.022, rotate: 0.2, duration: T.duration, ease: "none" }, 0);
    // nhịp thở của khung máy: giữa hai nét vẽ (có lúc nghỉ 2–3s) vẫn có chuyển động thật, không chỉ đổi màu nền
    tl.fromTo("#wb-breath", { scale: 1 }, { scale: 1.012, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);

    // vệt lau bảng trôi rất chậm: nền không đứng yên tuyệt đối
    const smudge = el("div", "smudge");
    bg.append(smudge);
    gsap.set(smudge, { xPercent: -4, yPercent: -2 });
    tl.to(smudge, { xPercent: 5, yPercent: 4, duration: T.duration, ease: "none" }, 0);

    // ---- khung vẽ ----
    const svg = svgEl("svg", { viewBox: `0 0 ${storyboard.board?.width || 960} ${storyboard.board?.height || 980}` });
    const defs = svgEl("defs");
    defs.innerHTML =
      '<filter id="wb-rough" x="-8%" y="-8%" width="116%" height="116%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="noise"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G"/>' +
      "</filter>";
    const group = svgEl("g", { filter: "url(#wb-rough)" });
    svg.append(defs, group);
    document.getElementById("wb-breath").prepend(svg);

    // ---- đầu trang: kicker + tiêu đề viết tay, mỗi cảnh một bản ----
    const head = document.getElementById("wb-head");
    const heads = {};
    storyboard.scenes.forEach((scene, i) => {
      const block = el("div", "wb-head-block");
      block.append(el("div", "wb-kicker", scene.kicker || ""));
      const title = el("div", "wb-title", scene.title || "");
      title.append(el("span", "bar"));
      block.append(title);
      block.style.position = "absolute";
      block.style.inset = "0";
      head.append(block);
      heads[scene.id] = block;
      if (i === 0) gsap.set(block, { autoAlpha: 1 });
      else gsap.set(block, { autoAlpha: 0 });
    });

    storyboard.scenes.forEach((scene, index) => {
      const timing = T.scenes[scene.id];
      if (index > 0) {
        tl.to(heads[scene.id], { autoAlpha: 1, duration: 0.25, ease: "none" }, timing.start);
        const prev = storyboard.scenes[index - 1];
        tl.to(heads[prev.id], { autoAlpha: 0, duration: 0.2, ease: "none" }, timing.start);
      }
      // gạch chân dưới tiêu đề: vẽ như nét bút
      const bar = heads[scene.id].querySelector(".bar");
      gsap.set(bar, { scaleX: 0 });
      tl.to(bar, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, timing.start + 0.25);

      // ---- các nét vẽ của cảnh ----
      (scene.draw || []).forEach((item) => {
        const start = lineAt(scene.id, item.when?.[0] ?? 0, item.when?.[1] ?? 0);
        const dur = item.dur ?? 1.2;

        if (item.kind === "note") {
          const label = el("div", `wb-hand${item.big ? " big" : ""}${item.accent ? " accent" : ""}${item.small ? " small" : ""}`, item.text || "");
          label.style.left = `${item.x}px`;
          label.style.top = `${item.y}px`;
          // cx: canh giữa theo hình bao (vòng tròn) để chữ dài ngắn đều nằm trong
          if (item.cx) { label.style.left = `${item.cx}px`; label.style.fontSize = `${Math.min(62, Math.floor(270 / (String(item.text || "").length * 0.6)))}px`; gsap.set(label, { xPercent: -50 }); }
          labels.append(label);
          gsap.set(label, { clipPath: "inset(-40% 100% -40% 0)" });
          tl.to(label, { clipPath: "inset(-40% 0% -40% 0)", duration: dur, ease: "none" }, start);
          return;
        }

        const shape = makeShape(item);
        if (!shape) return;
        shape.setAttribute("class", `wb-stroke${item.accent ? " accent" : ""}`);
        group.append(shape);

        let len = 0;
        try { len = shape.getTotalLength(); } catch { len = 0; }
        if (!len) len = Math.max(80, (item.w || 200) + (item.h || 200));
        // nét chưa vẽ phải ẩn hẳn: đầu nét bo tròn vẫn hiện thành chấm khi dashoffset = len
        gsap.set(shape, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 });
        tl.set(shape, { opacity: 1 }, start);
        tl.to(shape, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" }, start);

        if (item.label) {
          const box = el("div", "wb-hand", item.label);
          // chữ dài hơn ô thì thu nhỏ (ước theo số ký tự, không đo DOM vì font có thể chưa nạp)
          if (item.w) box.style.fontSize = `${Math.max(24, Math.min(40, Math.floor((item.w - 48) / (String(item.label).length * 0.64))))}px`;
          const labelAt = item.labelWhen ? lineAt(scene.id, item.labelWhen[0], item.labelWhen[1] ?? 0) : start + dur * 0.45;
          const isWide = item.kind === "rect";
          box.style.left = `${item.x + (isWide ? 22 : 0)}px`;
          box.style.top = `${item.y + (item.h ? item.h / 2 - 26 : 0)}px`;
          labels.append(box);
          gsap.set(box, { clipPath: "inset(-40% 100% -40% 0)" });
          tl.to(box, { clipPath: "inset(-40% 0% -40% 0)", duration: 0.7, ease: "none" }, labelAt);
        }
      });
    });

    // ---- phụ đề ----
    T.captions.forEach((cue) => {
      const caption = el("div", "wb-caption");
      const words = cue.words.map((word) => {
        const span = el("span", "", word[0]);
        caption.append(span);
        return { span, at: Math.max(0, word[1]) };
      });
      captionLayer.append(caption);
      const start = Math.max(0, cue.start);
      const end = Math.min(T.duration, cue.end);
      tl.set(caption, { autoAlpha: 1 }, start);
      words.forEach(({ span, at: t }) => tl.set(span, { color: "var(--accent, #f4c04a)" }, Math.max(start, t)));
      tl.set(caption, { autoAlpha: 0 }, end);
    });

    tl.fromTo("#wb-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);

    return tl;
  }

  window.WhiteboardScenes = { build };
})();
