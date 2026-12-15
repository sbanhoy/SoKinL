// documentary-scenes.js — engine phim tư liệu dọc cho kit-documentary.
// Hợp đồng GSAP-CONTRACT: MỘT timeline paused, mọi mốc lấy từ TIMING/SCENES, không Date/random/setInterval,
// chỉ animate transform + opacity, fromTo ở mốc > 0 có immediateRender:false.
// Ba lớp hình theo KIT-DOCUMENTARY §3:
//   1. ảnh lưu trữ  (.plate)   — Ken Burns 1,03–1,075x hoặc pan ngang, cắt mềm 0,5s
//   2. bằng chứng   (.evidence)— mảnh giấy/bản cắt xoay 2–4°, hiện đúng lúc câu thoại thứ hai
//   3. đồ hoạ số    (.figure)  — thước chia đoạn / thanh tỉ lệ / dải mốc, vẽ bằng scaleX + DrawSVG
// API: window.DocumentaryScenes.build(TIMING, STORYBOARD, BRAND) -> gsap.timeline
(function () {
  const CROSSFADE = 0.5;   // cắt mềm giữa hai ảnh
  const CREDIT_HOLD = 4;   // credit hiện 4 giây mỗi ảnh mới
  const MIN_HOLD = 1.2;

  function build(T, SB, B) {
    if (typeof gsap === "undefined") throw new Error("documentary: thiếu GSAP");
    try {
      if (typeof SplitText !== "undefined" && typeof DrawSVGPlugin !== "undefined") gsap.registerPlugin(SplitText, DrawSVGPlugin);
    } catch (e) { /* plugin không có: engine tự lùi về attr dashoffset */ }

    const doc = document;
    const stage = doc.getElementById("stage");
    const creditEl = doc.getElementById("doc-credit");
    const capHost = doc.getElementById("doc-captions");
    const actEl = doc.getElementById("doc-act");
    const brandEl = doc.getElementById("doc-brand");
    const progress = doc.getElementById("doc-progress-fill");
    const fade = doc.getElementById("fade");
    const strip = doc.getElementById("doc-timeline");
    const stripFill = strip && strip.querySelector(".fill");
    const stripDot = strip && strip.querySelector(".dot");

    if (B && B.name) brandEl.textContent = B.name;
    // Style FrameJam thắng nhưng vẫn giữ brand khi không áp Style: bind qua var(--accent, brand).
    if (B && B.colors && B.colors.primary) doc.documentElement.style.setProperty("--doc-accent", `var(--accent, ${B.colors.primary})`);

    const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
    const scenes = (SB && SB.scenes) || [];
    const timing = T.scenes || {};
    const at = (id) => (timing[id] ? timing[id].start : 0);
    const till = (id, i) => (i + 1 < scenes.length ? at(scenes[i + 1].id) : T.duration);

    // ---------- chrome cố định ----------
    gsap.set(progress, { scaleX: 0 });
    tl.to(progress, { scaleX: 1, duration: T.duration, ease: "none" }, 0);
    gsap.set(fade, { opacity: 0 }); // không mở/đóng bằng khung đen: qc-kit tính khung đen là lỗi

    // nhãn hồi: mỗi hồi một span, bật/tắt bằng autoAlpha (seek-safe, không đổi textContent lúc chạy)
    const ACT_LABEL = { 1: "HỒI 1 · MỞ", 2: "HỒI 2 · BỐI CẢNH", 3: "HỒI 3 · BA MỐC", 4: "HỒI 4 · HỆ QUẢ", 5: "HỒI 5 · ĐÓNG" };
    const actSpans = {};
    for (const n of [1, 2, 3, 4, 5]) {
      const s = doc.createElement("span");
      s.textContent = ACT_LABEL[n];
      s.style.position = "absolute";
      s.style.left = "0";
      s.style.top = "0";
      actEl.appendChild(s);
      gsap.set(s, { autoAlpha: 0 });
      actSpans[n] = s;
    }
    const actStarts = {};
    scenes.forEach((spec, i) => {
      const a = spec.act || 1;
      if (actStarts[a] == null) actStarts[a] = at(spec.id);
      else actStarts[a] = Math.min(actStarts[a], at(spec.id));
    });
    // ---------- dải mốc thời gian (chỉ hồi 3) ----------
    const marks = [];
    // nhãn ngắn trên dải; 1897 và 1898 cách nhau 2 giây nên gộp về một mốc "1898"
    const SHORT = { "1897": "1898", "1898": "1898", "1967": "1967", "1970s": "1970S", "nay": "NAY" };
    for (const spec of scenes) {
      if (!spec.milestone) continue;
      const label = SHORT[spec.milestone] || spec.milestone;
      if (marks.some((m) => m.label === label)) continue;
      marks.push({ key: spec.milestone, label, t: at(spec.id) });
    }
    if (strip && marks.length) {
      const act3 = scenes.filter((s) => s.act === 3);
      const t0 = marks[0].t;
      const e3 = act3.length ? till(act3[act3.length - 1].id, scenes.indexOf(act3[act3.length - 1])) : t0 + 240;
      const span = Math.max(1, e3 - t0);
      // tick và con chạy dùng CÙNG một thang (t0 → hết hồi 3) nên chấm đi qua đúng từng mốc
      for (const m of marks) {
        const p2 = Math.min(100, Math.max(0, ((m.t - t0) / span) * 100));
        const tick = doc.createElement("div");
        tick.className = "tick";
        tick.style.left = `${p2}%`;
        strip.appendChild(tick);
        const lab = doc.createElement("div");
        lab.className = "lab";
        lab.style.left = `${p2}%`;
        lab.textContent = m.label;
        strip.appendChild(lab);
      }
      gsap.set(stripFill, { scaleX: 0 });
      tl.to(strip, { autoAlpha: 1, duration: 0.5 }, t0);
      tl.to(stripFill, { scaleX: 1, duration: span, ease: "none" }, t0);
      tl.fromTo(stripDot, { x: 0 }, { x: strip.clientWidth || 920, duration: span, ease: "none", immediateRender: false }, t0);
      tl.to(strip, { autoAlpha: 0, duration: 0.5 }, e3 - 0.5);
    }

    // ---------- dựng DOM một lần ----------
    const layers = scenes.map((spec, i) => {
      const sc = timing[spec.id] || { start: 0, end: Math.min(T.duration, 8), lines: [] };
      const section = doc.createElement("section");
      section.className = "scene";
      section.id = `sc-${spec.id}`;
      section.style.zIndex = String(i + 1);

      const plate = doc.createElement("div");
      plate.className = "plate";
      const inner = doc.createElement("div");
      inner.className = "plate-in";
      const img = doc.createElement("img");
      img.src = (spec.photos && spec.photos[0] && spec.photos[0].src) || "";
      img.alt = spec.title || "";
      img.setAttribute("data-layout-allow-overflow", "ken-burns");
      img.style.objectPosition = spec.focus === "top" ? "50% 22%" : spec.focus === "bottom" ? "50% 78%" : "50% 50%";
      inner.appendChild(img);
      const shade = doc.createElement("div");
      shade.className = "plate-shadow";
      inner.appendChild(shade);
      plate.appendChild(inner);

      const stamp = doc.createElement("div");
      stamp.className = "stamp";
      stamp.textContent = spec.stamp || "";
      plate.appendChild(stamp);

      const title = doc.createElement("div");
      title.className = "title";
      title.textContent = spec.title || "";
      plate.appendChild(title);

      const ruleSvg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      ruleSvg.setAttribute("class", "title-rule");
      ruleSvg.setAttribute("viewBox", "0 0 520 6");
      ruleSvg.setAttribute("preserveAspectRatio", "none");
      const ruleLine = doc.createElementNS("http://www.w3.org/2000/svg", "line");
      ruleLine.setAttribute("x1", "2");
      ruleLine.setAttribute("y1", "3");
      ruleLine.setAttribute("x2", "518");
      ruleLine.setAttribute("y2", "3");
      ruleSvg.appendChild(ruleLine);
      plate.appendChild(ruleSvg);

      section.appendChild(plate);

      // lớp 2 — bằng chứng
      let evidence = null;
      if (spec.paper) {
        evidence = doc.createElement("div");
        evidence.className = `evidence ${spec.paper.kind || ""}`;
        const pin = doc.createElement("div");
        pin.className = "pin";
        evidence.appendChild(pin);
        if (spec.paper.kicker) {
          const k = doc.createElement("div");
          k.className = "kicker";
          k.textContent = spec.paper.kicker;
          evidence.appendChild(k);
        }
        const q = doc.createElement("div");
        q.className = `quote${spec.paper.kind === "date" ? " mono" : ""}`;
        q.textContent = spec.paper.text;
        evidence.appendChild(q);
        if (spec.paper.foot) {
          const f = doc.createElement("div");
          f.className = "foot";
          f.textContent = spec.paper.foot;
          evidence.appendChild(f);
        }
        section.appendChild(evidence);
      }

      // lớp 3 — đồ hoạ số liệu
      let figure = null;
      const figBars = [];
      const figRows = [];
      if (spec.figure) {
        figure = doc.createElement("div");
        figure.className = "figure";
        if (spec.figure.kind === "bar") {
          for (const [label, pct] of spec.figure.items) {
            const wrap = doc.createElement("div");
            const track = doc.createElement("div");
            track.className = "bar-track";
            const fill = doc.createElement("div");
            fill.className = "bar-fill";
            fill.style.width = `${pct}%`;
            track.appendChild(fill);
            const lb = doc.createElement("div");
            lb.className = "bar-label";
            const a = doc.createElement("span");
            a.textContent = label;
            const b = doc.createElement("span");
            b.textContent = `${pct}%`;
            lb.append(a, b);
            wrap.append(lb, track);
            figure.appendChild(wrap);
            figBars.push(fill);
          }
        } else if (spec.figure.kind === "list") {
          const chips = doc.createElement("div");
          chips.className = "chips";
          for (const item of spec.figure.items) {
            const c = doc.createElement("span");
            c.className = "chip";
            c.textContent = item;
            chips.appendChild(c);
            figRows.push(c);
          }
          figure.appendChild(chips);
        } else {
          for (const [k, v] of spec.figure.items) {
            const row = doc.createElement("div");
            row.className = "row";
            const a = doc.createElement("span");
            a.className = "k";
            a.textContent = k;
            const b = doc.createElement("span");
            b.className = "v";
            b.textContent = v;
            row.append(a, b);
            figure.appendChild(row);
            figRows.push(row);
          }
        }
        section.appendChild(figure);
      }

      stage.appendChild(section);
      // cảnh 0 hiện NGAY ở ngoài timeline: khung đầu không được là khung đen (qc-kit tính đó là lỗi)
      gsap.set(section, { autoAlpha: i === 0 ? 1 : 0 });
      gsap.set(plate, { rotate: (i % 2 ? 1 : -1) * 0.4 });
      gsap.set([stamp, title], { autoAlpha: 0 });
      if (evidence) gsap.set(evidence, { autoAlpha: 0 });
      if (figure) gsap.set(figure, { autoAlpha: 0 });
      return { spec, section, plate, img, stamp, title, ruleLine, evidence, figure, figBars, figRows, sc };
    });

    // ---------- timeline từng cảnh ----------
    layers.forEach((L, i) => {
      const t0 = L.sc.start;
      const t1 = Math.max(t0 + MIN_HOLD, L.sc.end);
      const d = Math.max(MIN_HOLD, t1 - t0);
      const even = i % 2 === 0;

      // ảnh: vào bằng cắt mềm, ra trước cảnh sau
      if (i > 0) tl.to(L.section, { autoAlpha: 1, duration: CROSSFADE }, t0);
      if (i < layers.length - 1) {
        tl.to(L.section, { autoAlpha: 0, duration: CROSSFADE, ease: "power1.in" }, Math.max(t0 + 0.6, t1 - CROSSFADE));
      }

      // Ken Burns 1,03–1,06x (hoặc pan ngang mỗi cảnh thứ ba) — luôn chuyển động, không đứng yên > 1s
      const mode = i % 3;
      if (mode === 0) {
        tl.fromTo(L.img, { scale: 1.028, x: 0, y: 0 }, { scale: 1.062, x: -16, y: -8, duration: d, ease: "none", immediateRender: false }, t0);
      } else if (mode === 1) {
        tl.fromTo(L.img, { scale: 1.062, x: 12, y: 6 }, { scale: 1.03, x: -6, y: -2, duration: d, ease: "none", immediateRender: false }, t0);
      } else {
        tl.fromTo(L.img, { scale: 1.05, x: -26, y: 0 }, { scale: 1.05, x: 26, y: -4, duration: d, ease: "none", immediateRender: false }, t0);
      }

      // tấm khung trồi lên (đỉnh chuyển động đầu cảnh); cảnh đầu đã hiện sẵn để khung 0 không bị đen
      if (i === 0) tl.fromTo(L.plate, { y: 26 }, { y: 0, duration: 0.55, immediateRender: false }, 0);
      else tl.fromTo(L.plate, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, immediateRender: false }, t0);
      if (i === layers.length - 1) tl.to(L.plate, { autoAlpha: 0, duration: 2.2, ease: "power1.in" }, Math.max(t0 + 1, t1 - 2.4));

      // tem năm · nơi
      tl.fromTo(L.stamp, { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: 0.45, immediateRender: false }, t0 + 0.24);

      // tiêu đề: nếu có SplitText thì trồi từng từ, không thì cả khối
      let words = null;
      if (typeof SplitText !== "undefined" && L.title.textContent.trim()) {
        try {
          gsap.set(L.title, { autoAlpha: 1 }); // cha phải hiện, nếu không các từ con cũng bị ẩn theo
          const split = SplitText.create(L.title, { type: "words" });
          words = split.words;
          gsap.set(words, { autoAlpha: 0, y: 26 });
        } catch (e) { words = null; }
      }
      if (words && words.length) {
        tl.to(words, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power2.out", immediateRender: false }, t0 + 0.34);
      } else {
        tl.fromTo(L.title, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.55, immediateRender: false }, t0 + 0.34);
      }

      // nét gạch chân mốc thời gian (DrawSVG)
      if (typeof DrawSVGPlugin !== "undefined") {
        gsap.set(L.ruleLine, { drawSVG: "0%" });
        tl.fromTo(L.ruleLine, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.9, ease: "power2.inOut", immediateRender: false }, t0 + 0.7);
      } else {
        gsap.set(L.ruleLine, { attr: { "stroke-dasharray": 516, "stroke-dashoffset": 516 } });
        tl.fromTo(L.ruleLine, { attr: { "stroke-dashoffset": 516 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.9, immediateRender: false }, t0 + 0.7);
      }

      // lớp bằng chứng hiện đúng lúc câu thoại thứ hai (hoặc +2,2s nếu cảnh chỉ một câu)
      const line2 = L.sc.lines && L.sc.lines[1] && Number.isFinite(L.sc.lines[1].on) ? L.sc.lines[1].on : t0 + 2.2;
      if (L.evidence) {
        const rot = i % 2 ? 2.6 : -2.9;
        gsap.set(L.evidence, { rotate: rot });
        tl.fromTo(L.evidence, { autoAlpha: 0, y: 34, scale: 0.965 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, immediateRender: false }, line2 - 0.18);
        tl.to(L.evidence, { autoAlpha: 0, duration: 0.45, ease: "power1.in", immediateRender: false }, Math.max(line2 + 1.2, t1 - 0.7));
      }

      // lớp đồ hoạ: dải số liệu vẽ ra
      if (L.figure) {
        const figAt = line2 - 0.1;
        tl.fromTo(L.figure, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.5, immediateRender: false }, figAt);
        if (L.figBars.length) {
          for (const [k, fill] of L.figBars.entries()) {
            tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.out", immediateRender: false }, figAt + 0.2 + k * 0.16);
          }
        }
        if (L.figRows.length) {
          tl.fromTo(L.figRows, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.45, stagger: 0.1, immediateRender: false }, figAt + 0.25);
        }
        tl.to(L.figure, { autoAlpha: 0, duration: 0.4, ease: "power1.in", immediateRender: false }, Math.max(figAt + 1.6, t1 - 0.6));
      }
    });

    // ---------- nhãn hồi ----------
    // set() rời rạc (không tween) để seek lùi/tới đều ra đúng một nhãn
    for (const [n, s] of Object.entries(actSpans)) {
      const start = actStarts[n];
      if (start == null) continue;
      const nextStart = Object.keys(actSpans).map(Number).filter((k) => k > Number(n))
        .map((k) => actStarts[k]).filter((v) => v != null).sort((a, b) => a - b)[0];
      tl.set(s, { autoAlpha: 1 }, start + 0.1);
      tl.set(s, { autoAlpha: 0 }, nextStart != null ? nextStart : T.duration);
    }

    // ---------- credit ảnh: đáy trái, hiện 4 giây mỗi ảnh mới ----------
    const creditFadeIn = 0.35;
    const creditSpans = layers.map((L) => {
      const el = doc.createElement("span");
      el.className = "credit-line";
      el.textContent = L.spec.credit || "";
      creditEl.appendChild(el);
      gsap.set(el, { autoAlpha: 0 });
      return el;
    });
    layers.forEach((L, i) => {
      const t0 = L.sc.start;
      if (!L.spec.credit) return;
      tl.to(creditSpans[i], { autoAlpha: 1, duration: 0.3 }, t0 + creditFadeIn);
      tl.to(creditSpans[i], { autoAlpha: 0, duration: 0.4, ease: "power1.in" }, t0 + creditFadeIn + CREDIT_HOLD);
    });

    // ---------- phụ đề karaoke ----------
    for (const c of T.captions || []) {
      const cap = doc.createElement("div");
      cap.className = "cap";
      const box = doc.createElement("div");
      box.className = "cap-box";
      const spans = c.words.map(([txt], j) => {
        if (j) box.appendChild(doc.createTextNode(" "));
        const sp = doc.createElement("span");
        sp.className = "cw";
        sp.dataset.s = "wait";
        sp.textContent = txt;
        box.appendChild(sp);
        return sp;
      });
      cap.appendChild(box);
      capHost.appendChild(cap);
      gsap.set(cap, { autoAlpha: 0 });
      tl.fromTo(cap, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.14, immediateRender: false }, c.start);
      tl.to(cap, { autoAlpha: 0, duration: 0.12, ease: "power1.in", immediateRender: false }, Math.max(c.start + 0.3, c.end - 0.12));
      c.words.forEach(([, on], j) => {
        const next = j < c.words.length - 1 ? c.words[j + 1][1] : Math.max(on + 0.35, c.end - 0.4);
        tl.set(spans[j], { attr: { "data-s": "on" } }, on);
        tl.set(spans[j], { attr: { "data-s": "done" } }, next);
      });
    }

    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;
    window.renderAt = async (t) => {
      tl.time(t, false);
    };
    return tl;
  }

  window.DocumentaryScenes = { build };
})();
