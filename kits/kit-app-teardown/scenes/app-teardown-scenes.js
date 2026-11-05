/* kit-app-teardown — 5 cảnh bóc máy phần cứng, chỉ nhạc.
   Hợp đồng dữ liệu:
     window.TIMING    = { duration, fps, beat0, beatLen, aspect:{safe} }
     window.STORYBOARD= { meta:{bpm,style}, scenes:[{ id, type, at, dur, ... }] }
     window.BRAND     = { name, logoMark, url, ... }
   Luật template gốc: R1 hold exploded ≥0,8s + outro ≥1,0s; R4 hiệu ứng toàn màn hình ≤3 lần;
   Q3 cấm rung handheld; Q4 spotlight sheen 1 lần; camera Z-axis bằng CSS 3D thuần.
   Mọi thời điểm lấy từ TIMING/storyboard.at; không Date, không rAF, không CSS animation. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  // LCG tất định: cùng seed → cùng bố cục hạt, render lại vẫn khớp từng frame.
  const rng = (seed) => {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  };

  const FONT_STEPS = [
    [8, 156],
    [11, 122],
    [14, 100],
    [18, 86],
  ];
  const fitSize = (text, preset = FONT_STEPS) => {
    const n = String(text || "").length;
    for (const [max, size] of preset) if (n <= max) return size;
    return preset[preset.length - 1][1];
  };

  function build(T, board, brand) {
    const root = document.getElementById("root");
    const style = root.dataset.style || board.meta?.style || "lab-steel";
    const stage = document.getElementById("at-stage");
    const grid = document.getElementById("at-grid");
    const scan = document.getElementById("at-scan");
    const flashEl = document.getElementById("at-flash");

    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const D = T.duration;
    const B = (n) => T.beat0 + T.beatLen * n;
    const warm = style === "studio-warm";
    const neon = style === "neon-teardown";

    // ---------- nền: lưới trôi + quầng quét + camera đẩy rất nhẹ suốt phim ----------
    for (let x = 0; x <= 1140; x += 90) {
      const i = el("i", "v");
      i.style.left = `${x}px`;
      grid.append(i);
    }
    for (let y = 0; y <= 1980; y += 90) {
      const i = el("i", "h");
      i.style.top = `${y}px`;
      grid.append(i);
    }
    tl.fromTo(grid, { y: 0 }, { y: -90, duration: D, ease: "none" }, 0);
    tl.fromTo(scan, { y: -320 }, { y: 1980, duration: D * 0.92, ease: "none" }, 0);
    tl.fromTo(stage, { scale: 1 }, { scale: 1.015, duration: D, ease: "none" }, 0);

    // ---------- hạt trợ giúp ----------
    const fadeIn = (node, t, o = {}) =>
      tl.fromTo(node, { autoAlpha: 0, y: o.y ?? 26 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.45, ease: o.ease ?? "power3.out", stagger: o.stagger ?? 0 }, t);
    const riseIn = (node, t, o = {}) => {
      tl.set(node, { yPercent: o.from ?? 112, autoAlpha: 1 }, 0);
      return tl.fromTo(node, { yPercent: o.from ?? 112 }, { yPercent: 0, duration: o.d ?? 0.6, ease: o.ease ?? "expo.out" }, t);
    };
    const fullFlash = (t, a = 0.14) => tl.fromTo(flashEl, { opacity: a }, { opacity: 0, duration: 0.2, ease: "power2.out", immediateRender: false }, t);

    // ---------- 5 cảnh ----------
    const scenes = (board.scenes || []).slice().sort((a, b) => a.at - b.at);
    scenes.forEach((spec, index) => {
      const start = spec.at;
      const next = scenes[index + 1];
      const end = next ? next.at : D;
      const section = el("section", `scene at-scene-${spec.type}`);
      section.id = `sc-${spec.id}`;
      stage.append(section);
      gsap.set(section, { autoAlpha: index === 0 ? 1 : 0 });
      // cảnh sau phải được bật đúng mốc cắt, nếu không nó nằm lại autoAlpha 0 và khung trống
      if (index > 0) tl.set(section, { autoAlpha: 1 }, start);

      if (spec.kicker) section.append(el("div", "at-kicker", spec.kicker));

      // ---------- 1. hero macro ----------
      if (spec.type === "at-hero") {
        const plate = el("div", "at-plate");
        const shot = el("img", "at-shot");
        shot.src = spec.shot || "assets/packshot/device-core.png";
        shot.alt = spec.name || "device";
        const sheen = el("div", "at-sheen");
        plate.append(shot, sheen);
        section.append(plate);

        const mask = el("div", "at-name-mask");
        const name = el("span", "at-name", spec.name || "");
        name.style.fontSize = `${fitSize(spec.name, [[11, 124], [16, 100], [22, 84], [30, 72]])}px`;
        mask.append(name);
        section.append(mask);
        if (spec.category) section.append(el("div", "at-cat", spec.category));
        if (spec.price) section.append(el("div", "at-price", spec.price));

        tl.set(plate, { autoAlpha: 0, scale: 1.14, y: 120 }, 0);
        tl.to(plate, { autoAlpha: 1, scale: 1, y: 0, duration: 1.05, ease: "power3.out" }, start);
        tl.fromTo(plate, { scale: 1 }, { scale: 1.045, duration: end - start, ease: "none", immediateRender: false }, start + 1.05);
        // Q4: sheen chỉ 1 lần cho chủ thể chính
        tl.fromTo(sheen, { backgroundPosition: "128% 0" }, { backgroundPosition: "-28% 0", duration: 0.85, ease: "power2.inOut" }, start + 0.42);
        riseIn(name, start + 0.5, { d: warm ? 0.72 : 0.58 });
        if (spec.category) fadeIn(section.querySelector(".at-cat"), start + 0.78, { d: 0.4, y: 20 });
        if (spec.price) fadeIn(section.querySelector(".at-price"), start + 0.94, { d: 0.34, y: 16 });
      }

      // ---------- 2. exploded view ----------
      if (spec.type === "at-exploded") {
        const rig = el("div", "at-rig");
        const tilt = el("div", "at-tilt");
        rig.append(tilt);
        section.append(rig);

        const layers = (spec.layers || []).slice().sort((a, b) => b.z - a.z);
        const plates = layers.map((L) => {
          const plate = el("div", "at-layer");
          const w = L.w || 640;
          const h = Math.round(w * 0.64);
          plate.style.width = `${w}px`;
          plate.style.height = `${h}px`;
          plate.style.marginLeft = `${-w / 2}px`;
          plate.style.marginTop = `${-h / 2}px`;
          if (L.shot) {
            const img = el("img", "at-layer-shot");
            img.src = L.shot;
            img.alt = L.label || "layer";
            plate.append(img);
          }
          if (L.kind === "chip") {
            const chip = el("div", "at-chip");
            chip.style.cssText = "position:absolute;left:50%;top:50%;width:210px;height:210px;margin:-105px 0 0 -105px;border:2px solid var(--accent);border-radius:6px;background:color-mix(in srgb, var(--accent) 12%, var(--surface));";
            plate.append(chip);
          }
          const tag = el("div", "at-layer-tag", `${L.index || ""} ${L.short || ""}`.trim());
          tag.dataset.layoutAllowOverlap = ""; // nhãn nằm trên từng lớp 3D, chồng nhau là chủ ý
          tag.dataset.layoutAllowOcclusion = ""; // lớp dưới che một phần nhãn lớp trên khi bung Z
          plate.append(tag);
          tilt.append(plate);
          return { node: plate, spec: L };
        });

        const calls = el("div", "at-calls");
        layers.forEach((L) => {
          const row = el("div", "at-call");
          row.append(el("i", null, L.index || ""), el("span", null, L.label || ""), el("b", null, L.short || ""));
          calls.append(row);
        });
        section.append(calls);

        // đóng khớp: mọi lớp nằm cùng mặt phẳng, nhìn như một khối máy nguyên vẹn
        plates.forEach(({ node }) => tl.set(node, { z: 0, y: 0, autoAlpha: 1 }, 0));
        // nghiêng sang góc trục đo rồi bung theo Z
        tl.fromTo(tilt, { rotateX: 0, rotateZ: 0, scale: 1 }, { rotateX: 54, rotateZ: -32, scale: 0.86, duration: 0.55, ease: "power2.inOut", immediateRender: false }, start + 0.06);
        plates.forEach(({ node, spec: L }, i) => {
          if (!L.z) return;
          tl.to(node, { z: L.z * 0.62, y: -L.z * 0.12, duration: 0.6, ease: "power2.out" }, start + 0.5 + i * 0.07);
          tl.to(node, { autoAlpha: i === plates.length - 1 ? 1 : 0.94, duration: 0.4, ease: "power1.out" }, start + 0.5 + i * 0.07);
        });
        tl.fromTo(calls.children, { autoAlpha: 0, x: -26 }, { autoAlpha: 1, x: 0, duration: 0.34, ease: "power2.out", stagger: 0.07 }, start + 0.86);
        // HOLD tĩnh ≥0,8s (R1): từ 1,5s tới 3,0s không có gì chuyển động trên khối máy
        tl.to(tilt, { rotateX: 54, rotateZ: -32, duration: 0.01 }, start + 1.5);
        // đóng khớp dứt khoát, hạ chấn cục bộ trên khối máy (R4: không rung toàn màn hình)
        plates.forEach(({ node, spec: L }) => {
          if (!L.z) return;
          tl.to(node, { z: 0, y: 0, duration: 0.26, ease: "power4.in" }, start + 3.0);
        });
        tl.to(tilt, { rotateX: 0, rotateZ: 0, scale: 1, duration: 0.24, ease: "power3.in" }, start + 3.0);
        tl.fromTo(tilt, { scale: 1 }, { scale: warm ? 1.02 : 1.035, duration: 0.08, ease: "power2.out", immediateRender: false }, start + 3.26);
        tl.to(tilt, { scale: 1, duration: 0.12, ease: "power1.out" }, start + 3.34);
        fullFlash(start + 3.26, 0.1);
        tl.to(calls, { autoAlpha: 0, duration: 0.2, ease: "power1.in" }, start + 2.98);
      }

      // ---------- 3. hud telemetry ----------
      if (spec.type === "at-hud") {
        const shot = el("img", "at-hud-shot");
        shot.src = "assets/packshot/device-core.png";
        shot.alt = spec.readout || "device";
        section.append(shot);

        const frame = el("div", "at-frame");
        ["tl", "tr", "bl", "br"].forEach((k) => frame.append(el("div", `at-corner ${k}`)));
        frame.append(el("div", "at-cross h"), el("div", "at-cross v"));
        section.append(frame);
        if (spec.readout) section.append(el("div", "at-readout", spec.readout));

        const specsWrap = el("div", "at-specs");
        (spec.specs || []).forEach((s) => {
          const row = el("div", `at-spec${s.hero ? " hero" : ""}`);
          const raw = `${s.value || ""} ${s.unit || ""}`.trim();
          const val = el("div", "val", s.value || "");
          // giá trị dài (vd "Buồng hơi kép") phải hạ cỡ, nếu không nó tràn mép phải 900px
          if (!s.hero) val.style.fontSize = `${raw.length > 12 ? 54 : raw.length > 9 ? 64 : 74}px`;
          if (s.unit) {
            const unit = el("em", null, s.unit);
            val.append(unit);
          }
          row.append(el("div", "lab", s.label || ""), val);
          specsWrap.append(row);
        });
        section.append(specsWrap);

        // reticle lao vào khóa tâm
        tl.set(frame, { autoAlpha: 0 }, 0);
        tl.set(shot, { autoAlpha: 0, scale: 0.9 }, 0);
        fadeIn(shot, start, { d: 0.4, y: 0 });
        const corners = frame.querySelectorAll(".at-corner");
        tl.fromTo(corners, { autoAlpha: 0, scale: 1.5, x: -70, y: -70 }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.42, ease: "power3.out", stagger: 0.05 }, start + 0.1);
        tl.to(frame, { autoAlpha: 1, duration: 0.01 }, start + 0.1);
        tl.fromTo(frame.querySelectorAll(".at-cross"), { scaleX: 0, scaleY: 0, autoAlpha: 0 }, { scaleX: 1, scaleY: 1, autoAlpha: 1, duration: 0.3, ease: "power2.out" }, start + 0.34);

        // 4 thông số hiện theo nhịp dứt khoát
        const rows = specsWrap.children;
        tl.fromTo(rows, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power3.out", stagger: 0.24 }, start + 0.55);
        // thông số đỉnh giáng xuống bằng slam entrance (1 lần toàn màn hình)
        const heroRow = specsWrap.querySelector(".at-spec.hero .val");
        if (heroRow) {
          tl.fromTo(heroRow, { scale: 1.42, autoAlpha: 0.4 }, { scale: 1, autoAlpha: 1, duration: 0.3, ease: "power4.out", immediateRender: false }, start + 1.52);
          fullFlash(start + 1.52, 0.16);
        }
        // cả khung trôi rất chậm để không đứng hình
        tl.fromTo(section, { y: 0 }, { y: -18, duration: end - start, ease: "none" }, start);
      }

      // ---------- 4. macro detail cuts ----------
      if (spec.type === "at-detail") {
        const macro = el("div", "at-macro");
        const shot = el("img", "at-macro-shot");
        shot.src = spec.shot || "assets/packshot/device-core.png";
        shot.alt = "macro";
        const laser = el("div", "at-laser");
        laser.style.top = "760px";
        const b1 = el("div", "at-bracket tl");
        const b2 = el("div", "at-bracket br");
        macro.append(shot, laser, b1, b2);
        section.append(macro);

        const meta = el("div", "at-meta");
        [["MACRO", "4×"], ["TOL", "±0.02 mm"], ["LENS", "100mm f/2.8"]].forEach(([k, v]) => {
          const row = el("b", null, `${k} `);
          const em = el("em", null, v);
          row.append(em);
          meta.append(row);
        });
        section.append(meta);

        const title = el("div", "at-cut-title");
        const desc = el("div", "at-cut-desc");
        section.append(title, desc);

        const cuts = spec.cuts && spec.cuts.length ? spec.cuts : [{ title: "", desc: "", zoom: 2, x: 0, y: 0 }];
        const cutAt = (i) => start + (i === 0 ? 0 : (end - start) * 0.5);
        cuts.forEach((cut, i) => {
          const t = cutAt(i);
          if (i > 0) {
            tl.to([title, desc], { autoAlpha: 0, duration: 0.1, ease: "power1.in" }, t - 0.08);
          }
          // crash zoom 6 frame: bung cận cảnh rồi khựng lại
          const zoom = Math.min(cut.zoom || 2, 1.7);
          tl.fromTo(shot, { scale: zoom * 1.22, x: cut.x * 0.35, y: cut.y * 0.4 }, { scale: zoom, x: cut.x * 0.3, y: cut.y * 0.35, duration: 0.2, ease: "power3.out", immediateRender: false }, t);
          tl.set(title, { textContent: cut.title || "" }, 0);
          tl.set(desc, { textContent: cut.desc || "" }, 0);
          title.style.fontSize = `${fitSize(cut.title, [[12, 88], [18, 74], [26, 62], [34, 54]])}px`;
          fadeIn(title, t + 0.12, { d: 0.26, y: 26 });
          fadeIn(desc, t + 0.2, { d: 0.24, y: 18 });
          tl.fromTo(laser, { y: -520, autoAlpha: 0.9 }, { y: 560, autoAlpha: 0.9, duration: 0.42, ease: "power2.inOut", immediateRender: false }, t + 0.18);
          tl.to(laser, { autoAlpha: 0, duration: 0.12 }, t + 0.58);
          tl.fromTo([b1, b2], { autoAlpha: 0, scale: 1.4 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power3.out", immediateRender: false }, t + 0.06);
        });
        // khung macro trôi nhẹ giữa 2 cú cắt
        tl.fromTo(shot, { y: 0 }, { y: -10, duration: end - start, ease: "none" }, start);
      }

      // ---------- 5. outro ----------
      if (spec.type === "at-outro") {
        const parts = el("div", "at-particles");
        const rand = rng(20261106);
        const P = [];
        for (let i = 0; i < 26; i += 1) {
          const p = el("i", "at-p");
          const ang = rand() * Math.PI * 2;
          const rad = 380 + rand() * 480;
          p.style.left = `${540 + Math.cos(ang) * rad}px`;
          p.style.top = `${790 + Math.sin(ang) * rad * 0.9}px`;
          const s = 6 + Math.round(rand() * 8);
          p.style.width = `${s}px`;
          p.style.height = `${s}px`;
          parts.append(p);
          P.push({ node: p, dx: Math.cos(ang) * rad, dy: Math.sin(ang) * rad * 0.9 });
        }
        section.append(parts);

        const logo = el("img", "at-logo");
        logo.src = brand.logoMark || "assets/brand/logo-mark.png";
        logo.alt = brand.name || "SoKinL AI";
        section.append(logo);

        if (spec.badge) section.append(el("div", "at-outro-badge", spec.badge));
        section.append(el("div", "at-outro-name", spec.kicker || brand.name || "SoKinL AI"));
        if (spec.tagline) section.append(el("div", "at-outro-tag", spec.tagline));
        if (spec.url) section.append(el("div", "at-outro-url", spec.url));
        if (spec.credit) section.append(el("div", "at-credit", spec.credit));

        tl.set(logo, { autoAlpha: 0, scale: 0.72 }, 0);
        P.forEach(({ node, dx, dy }, i) => {
          tl.fromTo(node, { autoAlpha: 0, x: dx, y: dy }, { autoAlpha: 1, x: dx * 0.72, y: dy * 0.72, duration: 0.4, ease: "power2.out", immediateRender: false }, start + 0.02 + (i % 9) * 0.03);
          tl.to(node, { autoAlpha: 0, x: 0, y: 0, scale: 0.4, duration: 0.42, ease: "power3.in" }, start + 0.5 + (i % 7) * 0.02);
        });
        tl.to(logo, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "back.out(1.6)" }, start + 0.56);
        // R1: logo + tên + tagline đứng yên ≥1,0s trước khi cắt
        const nameEl = section.querySelector(".at-outro-name");
        riseIn(nameEl, start + 0.8, { d: 0.5, ease: "expo.out" });
        if (spec.badge) fadeIn(section.querySelector(".at-outro-badge"), start + 0.72, { d: 0.32, y: 14 });
        if (spec.tagline) fadeIn(section.querySelector(".at-outro-tag"), start + 1.02, { d: 0.36, y: 18 });
        if (spec.url) fadeIn(section.querySelector(".at-outro-url"), start + 1.16, { d: 0.32, y: 14 });
        if (spec.credit) fadeIn(section.querySelector(".at-credit"), start + 1.3, { d: 0.3, y: 12 });
      }

      // lối ra: cắt thẳng (neon) hoặc trượt nhẹ
      if (next) {
        if (neon) tl.set(section, { autoAlpha: 0 }, end);
        else tl.to(section, { autoAlpha: 0, y: -22, duration: 0.2, ease: "power1.in" }, end - 0.2);
      }
    });

    // ---------- chốt timeline ----------
    tl.fromTo("#at-vignette", { opacity: 0.9 }, { opacity: warm ? 0.5 : 0.72, duration: 0.8, ease: "power1.out", immediateRender: false }, 0);
    tl.to("#at-fade", { opacity: 1, duration: 0.9, ease: "power1.in" }, D - 0.9);
    tl.set({}, {}, D);
    return tl;
  }

  window.AppTeardownScenes = { build };
})();
