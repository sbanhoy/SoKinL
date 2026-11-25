/* animated-lecture-scenes.js — bài giảng hoạt hình 9:16.
   Nhân vật "Cô Bút" (SVG vector) đứng cạnh bảng giấy; nét vẽ hiện dần theo đúng câu đang đọc.
   Hợp đồng: T = window.TIMING { duration, fps, scenes: { id: { start, end, lines:[{on,off,words}] } }, captions }
             SB = window.STORYBOARD { board:{width,height}, scenes:[{ id, type, section, sectionLabel, title, draw[] }] }
             B  = window.BRAND
   Mọi mốc thời gian lấy từ TIMING (seek-safe). Không Date/Math.random/setInterval. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, String(v));
    return node;
  };
  const htmlEl = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const q = (s) => document.querySelector(s);

  /* ---------- hình vẽ tay: mọi nét là geometry để getTotalLength() cho chiều dài thật ---------- */
  function shapesFor(item) {
    const { kind, x = 0, y = 0, w = 0, h = 0 } = item;
    if (kind === "rect") return [svgEl("rect", { x, y, width: w, height: h, rx: 14 })];
    if (kind === "circle") return [svgEl("ellipse", { cx: x + w / 2, cy: y + h / 2, rx: w / 2, ry: h / 2 })];
    if (kind === "line") return [svgEl("path", { d: `M ${x} ${y} L ${x + w} ${y + h}` })];
    if (kind === "cross") {
      return [svgEl("path", { d: `M ${x + 14} ${y + 14} L ${x + w - 14} ${y + h - 14} M ${x + w - 14} ${y + 14} L ${x + 14} ${y + h - 14}` })];
    }
    if (kind === "check") return [svgEl("path", { d: `M ${x} ${y + h * 0.55} L ${x + w * 0.36} ${y + h} L ${x + w} ${y}` })];
    if (kind === "arrow") {
      const tip = y + h;
      const back = h >= 0 ? tip - 24 : tip + 24;
      return [svgEl("path", { d: `M ${x} ${y} C ${x + 16} ${y + h * 0.35}, ${x - 16} ${y + h * 0.65}, ${x} ${tip} M ${x - 20} ${back} L ${x} ${tip} L ${x + 20} ${back}` })];
    }
    if (kind === "brace") {
      const c = x + w * 0.5;
      return [svgEl("path", { d: `M ${x + w} ${y} C ${c} ${y}, ${c} ${y + h * 0.3}, ${c} ${y + h / 2} C ${c} ${y + h * 0.7}, ${c} ${y + h}, ${x + w} ${y + h}` })];
    }
    if (kind === "ruler") {
      let d = `M ${x} ${y} L ${x + w} ${y}`;
      for (let i = 0, px = x; px <= x + w - 8; i++, px = x + i * 38) {
        const big = i % 2 === 0;
        d += ` M ${px} ${y - (big ? 18 : 11)} L ${px} ${y + (big ? 18 : 11)}`;
      }
      return [svgEl("path", { d })];
    }
    if (kind === "grid") {
      const cols = item.cols || 4;
      const rows = item.rows || 1;
      const cw = w / cols;
      const ch = h / rows;
      const out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(svgEl("rect", { x: x + c * cw, y: y + r * ch, width: cw, height: ch, rx: 8 }));
      return out;
    }
    if (kind === "path") return [svgEl("path", { d: item.d })];
    return [];
  }

  /* ---------- nhân vật ---------- */
  function buildCharacter(host) {
    host.innerHTML = `
      <ellipse cx="153" cy="622" rx="88" ry="14" fill="rgba(27,27,31,0.13)"></ellipse>
      <g id="lec-idle">
        <g id="lec-body">
          <path d="M124 468 L118 604 Q118 616 130 616 L146 616 Q153 616 153 604 L151 468 Z" fill="#1b1b1f"></path>
          <path d="M157 468 L155 604 Q155 616 167 616 L183 616 Q195 616 194 604 L188 468 Z" fill="#1b1b1f"></path>
          <ellipse cx="130" cy="618" rx="24" ry="9" fill="#1b1b1f"></ellipse>
          <ellipse cx="174" cy="618" rx="24" ry="9" fill="#1b1b1f"></ellipse>
          <path d="M116 268 C104 332, 92 410, 88 468 L218 468 C212 405, 202 332, 190 268 Z" fill="#1b1b1f" stroke="#1b1b1f" stroke-width="5"></path>
          <path d="M134 266 C142 284, 164 284, 172 266 L164 258 C156 270, 146 270, 140 258 Z" fill="#d4543c"></path>
          <path d="M116 288 C96 342, 92 392, 100 432" fill="none" stroke="#1b1b1f" stroke-width="24" stroke-linecap="round"></path>
          <circle cx="100" cy="442" r="14" fill="#f7f1e6" stroke="#1b1b1f" stroke-width="5"></circle>
          <rect x="139" y="222" width="28" height="46" rx="11" fill="#f7f1e6" stroke="#1b1b1f" stroke-width="5"></rect>
        </g>
        <g id="lec-head">
          <ellipse cx="153" cy="152" rx="84" ry="82" fill="#1b1b1f"></ellipse>
          <circle cx="229" cy="102" r="19" fill="#1b1b1f"></circle>
          <circle cx="153" cy="158" r="72" fill="#f7f1e6" stroke="#1b1b1f" stroke-width="5"></circle>
          <path d="M81 150 C82 96, 114 76, 153 76 C192 76, 224 96, 225 150 C208 130, 188 120, 168 122 C146 124, 124 132, 108 146 C100 152, 90 154, 81 150 Z" fill="#1b1b1f"></path>
          <circle cx="82" cy="166" r="10" fill="#f7f1e6" stroke="#1b1b1f" stroke-width="4"></circle>
          <circle cx="224" cy="166" r="10" fill="#f7f1e6" stroke="#1b1b1f" stroke-width="4"></circle>
          <path d="M111 139 Q122 132 133 139" fill="none" stroke="#1b1b1f" stroke-width="5" stroke-linecap="round"></path>
          <path d="M173 139 Q184 132 195 139" fill="none" stroke="#1b1b1f" stroke-width="5" stroke-linecap="round"></path>
          <ellipse class="lec-eye" cx="124" cy="162" rx="7" ry="11" fill="#1b1b1f"></ellipse>
          <ellipse class="lec-eye" cx="182" cy="162" rx="7" ry="11" fill="#1b1b1f"></ellipse>
          <circle cx="106" cy="188" r="12" fill="#d4543c" opacity="0.2"></circle>
          <circle cx="200" cy="188" r="12" fill="#d4543c" opacity="0.2"></circle>
          <path d="M153 172 Q159 181 151 185" fill="none" stroke="#1b1b1f" stroke-width="4" stroke-linecap="round"></path>
          <ellipse id="lec-mouth" cx="153" cy="201" rx="15" ry="6" fill="#1b1b1f"></ellipse>
        </g>
        <g id="lec-arm">
          <g id="lec-arm-inner">
            <path d="M190 278 C214 306, 234 334, 246 358" fill="none" stroke="#1b1b1f" stroke-width="26" stroke-linecap="round"></path>
            <path d="M246 358 C270 344, 290 322, 302 306" fill="none" stroke="#1b1b1f" stroke-width="19" stroke-linecap="round"></path>
            <path d="M246 358 C270 344, 290 322, 302 306" fill="none" stroke="#f7f1e6" stroke-width="11" stroke-linecap="round"></path>
            <circle cx="305" cy="303" r="13" fill="#f7f1e6" stroke="#1b1b1f" stroke-width="5"></circle>
            <path d="M311 299 L348 252" fill="none" stroke="#1b1b1f" stroke-width="7" stroke-linecap="round"></path>
            <path d="M313 298 L348 252" fill="none" stroke="#d4543c" stroke-width="4" stroke-linecap="round"></path>
            <circle cx="350" cy="249" r="4.5" fill="#1b1b1f"></circle>
          </g>
        </g>
      </g>`;
  }

  function build(T, SB, B) {
    if (typeof gsap === "undefined") throw new Error("animated-lecture: GSAP chưa nạp");
    try {
      if (typeof SplitText !== "undefined" && typeof DrawSVGPlugin !== "undefined") gsap.registerPlugin(SplitText, DrawSVGPlugin);
      else if (typeof SplitText !== "undefined") gsap.registerPlugin(SplitText);
    } catch (e) { /* plugin lỗi thì fallback thuần GSAP */ }

    const board = (SB && SB.board) || { width: 660, height: 940 };
    const BW = board.width || 660;
    const BH = board.height || 940;
    const stage = q("#nr-stage");
    const captionsHost = q("#nr-captions");
    const brandEl = q("#nr-brand");
    const headlineEl = q("#nr-headline");
    const fade = q("#fade");
    if (brandEl) brandEl.textContent = (B && (B.hudLabel || B.name)) || "SOKINL AI";
    if (headlineEl) headlineEl.textContent = (SB && SB.meta && SB.meta.headline) || "CHIA NHỎ · ĐO · SỬA";

    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const specs = (SB && SB.scenes) || [];
    const lineOn = (sid, i, plus = 0) => {
      const sc = T.scenes && T.scenes[sid];
      const line = sc && sc.lines && sc.lines[i];
      return (line ? line.on : sc ? sc.start : 0) + plus;
    };
    const sceneStart = (sid) => (T.scenes && T.scenes[sid] ? T.scenes[sid].start : 0);
    const sceneEnd = (sid) => (T.scenes && T.scenes[sid] ? T.scenes[sid].end : T.duration);

    /* ---------- nền động nhẹ: không khung nào đứng yên tuyệt đối ---------- */
    const glow = q("#lec-glow");
    if (glow) {
      gsap.set(glow, { xPercent: -6, yPercent: -4 });
      tl.to(glow, { xPercent: 6, yPercent: 4, duration: 5.2, ease: "sine.inOut", yoyo: true, repeat: Math.max(0, Math.floor(T.duration / 5.2) - 1) }, 0);
    }

    /* ---------- nhân vật ---------- */
    const char = q("#lec-char");
    if (char) {
      buildCharacter(char);
      gsap.set("#lec-arm", { transformOrigin: "190px 278px" });
      gsap.set("#lec-arm-inner", { transformOrigin: "190px 278px" });
      gsap.set("#lec-head", { transformOrigin: "153px 224px" });
      gsap.set("#lec-mouth", { transformOrigin: "153px 201px" });
      gsap.set(".lec-eye", { transformOrigin: "50% 50%" });
      // nhịp thở + tay bút nhấp nhẹ: chuyển động nền suốt video
      tl.to("#lec-idle", { y: -7, duration: 1.5, ease: "sine.inOut", yoyo: true, repeat: Math.max(0, Math.floor(T.duration / 1.5) - 1) }, 0);
      tl.to("#lec-arm-inner", { rotation: 2.6, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: Math.max(0, Math.floor(T.duration / 1.9) - 1) }, 0);
    }

    // bước 40px khi đổi section
    const stepPos = { "s03-chia-nho": 40, "s06-dau-hieu": 40, "s09-sua-mot-cho": 0 };
    Object.entries(stepPos).forEach(([sid, x]) => {
      if (!T.scenes || !T.scenes[sid] || !char) return;
      tl.to(char, { x, duration: 0.45, ease: "power2.inOut" }, sceneStart(sid));
    });

    // nháy mắt mỗi 3,4 giây
    for (let t = 1.6; t < T.duration - 1; t += 3.4) {
      tl.to(".lec-eye", { scaleY: 0.12, duration: 0.07, ease: "none" }, t);
      tl.to(".lec-eye", { scaleY: 1, duration: 0.12, ease: "none" }, t + 0.1);
    }

    /* ---------- scene layers ---------- */
    const layers = {};
    const chips = [];
    let prevSection = null;
    specs.forEach((spec) => {
      const sc = T.scenes && T.scenes[spec.id];
      if (!sc) return;
      const layer = htmlEl("section", "scene scene-lecture");
      layer.id = "sc-" + spec.id;
      layer.dataset.section = String(spec.section != null ? spec.section : "");

      const title = htmlEl("div", "lec-title");
      const words = htmlEl("span", "lec-words", spec.title || "");
      const bar = htmlEl("span", "lec-bar");
      title.append(words, bar);
      layer.append(title);

      const notes = htmlEl("div", "lec-notes");
      layer.append(notes);

      const svg = svgEl("svg", { class: "lec-draw", viewBox: `0 0 ${BW} ${BH}` });
      const group = svgEl("g");
      svg.append(group);
      layer.append(svg);
      stage.append(layer);
      layers[spec.id] = layer;

      /* tiêu đề: chữ viết tay hiện theo cụm */
      if (typeof SplitText !== "undefined" && words.textContent.trim()) {
        try {
          const split = new SplitText(words, { type: "words" });
          gsap.set(split.words, { autoAlpha: 0, y: 24 });
          tl.to(split.words, { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.07 }, sc.start + 0.12);
        } catch (e) { /* fallback bên dưới */ }
      } else {
        const txt = words.textContent.trim();
        words.textContent = "";
        const spans = txt.split(/\s+/).filter(Boolean).map((w) => htmlEl("span", "w", w));
        spans.forEach((s, i) => {
          if (i) words.append(document.createTextNode(" "));
          words.append(s);
        });
        gsap.set(spans, { autoAlpha: 0, y: 24 });
        tl.to(spans, { autoAlpha: 1, y: 0, duration: 0.42, stagger: 0.07 }, sc.start + 0.12);
      }
      gsap.set(bar, { scaleX: 0 });
      tl.to(bar, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, sc.start + 0.55);

      /* nét vẽ theo từng câu */
      const pointWindows = [];
      (spec.draw || []).forEach((item, idx) => {
        const at = lineOn(spec.id, item.when ? item.when[0] : 0, item.when ? item.when[1] || 0 : 0);
        const dur = item.dur || 1.1;
        if (item.kind === "note") {
          const note = htmlEl("div", `lec-note${item.big ? " big" : ""}${item.accent ? " accent" : ""}`, item.text || "");
          note.style.left = `${item.x || 0}px`;
          note.style.top = `${item.y || 0}px`;
          notes.append(note);
          gsap.set(note, { clipPath: "inset(-40% 100% -40% 0)" });
          tl.to(note, { clipPath: "inset(-40% 0% -40% 0)", duration: dur, ease: "none" }, at);
          return;
        }
        const els = shapesFor(item);
        els.forEach((el, k) => {
          el.setAttribute("class", `lec-stroke${item.accent ? " accent" : ""}${item.thin ? " thin" : ""}${item.dash ? " dash" : ""}`);
          group.append(el);
          let len = 0;
          try { len = el.getTotalLength(); } catch (e) { len = 0; }
          if (!len) len = Math.max(90, (item.w || 200) + (item.h || 200));
          gsap.set(el, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 });
          tl.set(el, { opacity: 1 }, at + k * 0.1);
          tl.to(el, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut" }, at + k * 0.1);
        });
        if (item.label) {
          const label = htmlEl("div", "lec-note", item.label);
          const wide = item.kind === "rect";
          if (wide && item.w) label.style.fontSize = `${Math.max(26, Math.min(48, Math.floor((item.w - 44) / (String(item.label).length * 0.64))))}px`;
          label.style.left = `${(item.x || 0) + (wide ? 20 : 0)}px`;
          label.style.top = `${(item.y || 0) + (item.h ? item.h / 2 - 26 : 0)}px`;
          notes.append(label);
          gsap.set(label, { clipPath: "inset(-40% 100% -40% 0)" });
          tl.to(label, { clipPath: "inset(-40% 0% -40% 0)", duration: 0.7, ease: "none" }, at + dur * 0.45);
        }
        // tay chỉ vào hình vừa vẽ (2 nét đầu mỗi cảnh)
        if (idx < 2 && char) {
          const pt = at + Math.max(0.35, dur * 0.85);
          const deg = idx === 0 ? -30 : -22;
          tl.to("#lec-arm", { rotation: deg, duration: 0.3 }, pt);
          tl.to("#lec-arm", { rotation: 0, duration: 0.55, ease: "power2.inOut" }, pt + 0.85);
          pointWindows.push([pt - 0.2, pt + 1.45]);
        }
      });

      /* gật đầu khi chốt ý (cuối câu) + nhịp tay ở khoảng lặng dài */
      sc.lines.forEach((line, i) => {
        const isLast = i === sc.lines.length - 1;
        if (isLast) {
          const t = line.off + 0.25;
          tl.to("#lec-head", { rotation: 4, y: 4, duration: 0.16 }, t);
          tl.to("#lec-head", { rotation: 0, y: 0, duration: 0.45, ease: "power2.inOut" }, t + 0.22);
        }
        // miệng mở theo câu
        tl.to("#lec-mouth", { scaleY: 1.6, duration: 0.12 }, line.on);
        tl.to("#lec-mouth", { scaleY: 1, duration: 0.18 }, Math.max(line.on + 0.18, line.off - 0.08));
        // khoảng lặng dài: một nhịp tay để khung hình không phẳng
        const nextOn = i < sc.lines.length - 1 ? sc.lines[i + 1].on : sc.end;
        const gap = nextOn - line.off;
        if (gap > 1.0) {
          let t = line.off + Math.min(1.5, gap / 2);
          if (pointWindows.some(([a, b]) => t > a && t < b)) t = line.off + Math.min(0.4, gap / 3);
          if (!pointWindows.some(([a, b]) => t > a && t < b)) {
            tl.to("#lec-arm", { rotation: -18, duration: 0.34 }, t);
            tl.to("#lec-arm", { rotation: 0, duration: 0.6, ease: "power2.inOut" }, t + 0.9);
            tl.to("#lec-head", { rotation: -2.5, y: 2, duration: 0.2 }, t + 0.2);
            tl.to("#lec-head", { rotation: 0, y: 0, duration: 0.4, ease: "power2.inOut" }, t + 0.45);
          }
        }
      });

      /* thẻ tên section 0,5 giây: hiện khi section đổi */
      if (spec.section >= 1 && spec.section !== prevSection) {
        const chip = htmlEl("div", "lec-section-chip", spec.sectionLabel || "PHẦN " + spec.section);
        layer.append(chip);
        chips.push(chip);
        gsap.set(chip, { autoAlpha: 0, y: 10 });
        tl.to(chip, { autoAlpha: 1, y: 0, duration: 0.2 }, sc.start + 0.1);
        tl.to(chip, { autoAlpha: 0, duration: 0.16 }, sc.start + 0.52);
      }
      prevSection = spec.section;

      /* vào / ra cảnh */
      gsap.set(layer, { autoAlpha: 0 });
      tl.to(layer, { autoAlpha: 1, duration: 0.22, ease: "none" }, sc.start);
      tl.to(layer, { autoAlpha: 0, duration: 0.2, ease: "none" }, Math.max(sc.start + 0.25, sc.end - 0.2));
    });

    /* ---------- phụ đề cháy máy ---------- */
    (T.captions || []).forEach((cue) => {
      const cap = htmlEl("div", "cap");
      const box = htmlEl("div", "cap-box");
      const spans = (cue.words || []).map(([txt], j) => {
        if (j) box.append(document.createTextNode(" "));
        const s = htmlEl("span", "cw", txt);
        s.dataset.s = "wait";
        box.append(s);
        return s;
      });
      cap.append(box);
      captionsHost.append(cap);
      tl.set(cap, { autoAlpha: 0 }, 0);
      tl.to(cap, { autoAlpha: 1, duration: 0.12 }, Math.max(0, cue.start));
      tl.to(cap, { autoAlpha: 0, duration: 0.1 }, Math.max(cue.start + 0.2, cue.end - 0.1));
      (cue.words || []).forEach(([, on], j) => {
        const next = j < cue.words.length - 1 ? cue.words[j + 1][1] : Math.max(on + 0.3, cue.end - 0.3);
        tl.set(spans[j], { attr: { "data-s": "on" } }, on);
        tl.set(spans[j], { attr: { "data-s": "done" } }, next);
      });
    });

    /* ---------- thanh tiến trình + fade ---------- */
    tl.fromTo("#nr-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);
    tl.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power1.out", immediateRender: false }, 0);
    tl.to(fade, { opacity: 1, duration: 1.1, ease: "power1.in" }, Math.max(0, T.duration - 1.1));
    tl.set({}, {}, T.duration);

    window.renderAt = async (t) => { tl.time(t, false); };
    return tl;
  }

  window.LectureScenes = { build };
})();
