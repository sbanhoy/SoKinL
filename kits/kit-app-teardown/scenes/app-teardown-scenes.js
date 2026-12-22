/* kit-app-teardown — 5 cảnh bung máy 3D, chỉ nhạc.
   Hợp đồng dữ liệu:
     window.TIMING    = { duration, fps, scenes:{id:{start,end}} }
     window.STORYBOARD= { meta:{device,source}, scenes:[{ id, type, at, dur, ... }] }
     window.BRAND     = { name, logoMark, url, ... }
   Máy 3D: assets/vendor/teardown3d (nguồn three-src/). Chữ: timeline GSAP. Cả hai là hàm của thời gian tua,
   không Date, không rAF, không CSS animation. */

(function () {
  const SAMPLE_SHOT = "assets/packshot/device-core.png";
  const NS = "http://www.w3.org/2000/svg";
  const el = (parent, tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  };

  // ---------- màu: đọc biến CSS đang có hiệu lực, tính phần còn lại để chữ luôn đủ tương phản ----------
  const parse = (value) => {
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    probe.fillStyle = "#888";
    probe.fillStyle = String(value || "").trim() || "#888";
    probe.fillRect(0, 0, 1, 1);
    return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const hex = (c) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const lum = (c) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const readable = (from, to, bg, min) => { // kéo dần màu về phía `to` tới khi đủ tương phản
    for (let k = 0; k <= 1; k += 0.05) if (contrast(mix(from, to, k), bg) >= min) return mix(from, to, k);
    return to;
  };
  function readLook(root) {
    const css = getComputedStyle(root);
    const role = (name) => parse(css.getPropertyValue(`--${name}`) || css.getPropertyValue(`--kit-${name}`));
    const [paper, ink, accent] = ["paper", "ink", "accent"].map(role);
    const dark = lum(paper) < 0.22;
    const max = Math.max(...paper, 1);
    const low = dark ? mix(paper, [0, 0, 0], 0.25) : paper.map((v) => (v * v * 0.985) / max);
    const bg = [mix(paper, [255, 255, 255], dark ? 0.09 : 0.46), paper, low];
    const worst = dark ? bg[0] : low; // chữ nằm trên cả dải nền: tính với đoạn khó đọc nhất
    return { bg: bg.map(hex), ink: hex(ink), sub: hex(readable(mix(ink, paper, 0.22), ink, worst, 5.2)), accent: hex(accent), accentText: hex(readable(accent, ink, worst, 5)), dark };
  }

  // ---------- chữ ----------
  // Ước lượng bề rộng theo số ký tự (font có thể chưa nạp lúc dựng nên không đo DOM); hạ cỡ tới khi gói vừa số dòng.
  const fitLines = (text, { width = 820, sizes, em, maxLines = 2 }) => {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    for (const size of sizes) {
      const per = width / (em * size);
      let lines = 1;
      let cur = 0;
      let ok = true;
      for (const w of words) {
        if (w.length > per) { ok = false; break; }
        if (cur && cur + 1 + w.length > per) { lines += 1; cur = w.length; }
        else cur += (cur ? 1 : 0) + w.length;
      }
      if (ok && lines <= maxLines) return size;
    }
    return sizes[sizes.length - 1];
  };
  const SERIF = 0.45; // Instrument Serif VN: bề rộng trung bình mỗi ký tự / cỡ chữ
  const SANS = 0.6; // Be Vietnam Pro đậm
  const title = (parent, text, sizes, maxLines) => {
    const node = el(parent, "div", "at-title", text);
    node.style.fontSize = `${fitLines(text, { sizes, em: SERIF, maxLines })}px`;
    return node;
  };
  // chữ Studio điền hay viết hoa toàn bộ: đưa về chữ thường (giữ từ viết tắt không dấu như CPU)
  const calm = (text) => {
    const s = String(text || "").trim();
    const shouting = s.length > 2 && s === s.toUpperCase() && /[^\x00-\x7F]|\s/.test(s);
    return shouting ? s[0] + s.slice(1).toLowerCase() : s;
  };
  // readout dạng «SOI / NỒI HƠI»: bỏ nhãn máy; trùng dòng nhỏ phía trên thì thay câu chung
  const readoutText = (text, kicker) => {
    const s = calm(String(text || "").replace(/^\s*soi\s*\/\s*/i, ""));
    return s && s.toLowerCase() === String(kicker || "").trim().toLowerCase() ? "Ai làm việc gì" : s;
  };
  // nhãn lớp: «short» là tên, phần còn lại của «label» là vai trò; không in lại tên hai lần
  const splitLabel = (L) => {
    const label = String(L.label || "").trim();
    const short = String(L.short || "").trim();
    if (!short) return [label, ""];
    const same = label.toLowerCase().startsWith(short.toLowerCase());
    const rest = same ? label.slice(short.length).replace(/^[\s,:;.–—-]+/, "") : label;
    return [same ? label.slice(0, short.length) : calm(short), rest];
  };

  function build(T, board, brand) {
    const root = document.getElementById("root");
    const stage = document.getElementById("at-stage");
    const canvas = document.getElementById("at-canvas");
    const lines = document.getElementById("at-lines");
    const scenes = (board.scenes || []).slice().sort((a, b) => a.at - b.at);
    const D = T.duration;
    const look = readLook(root);
    for (const [k, v] of [["--sub", look.sub], ["--accent-text", look.accentText]]) root.style.setProperty(k, v);

    const hero = scenes.find((s) => s.type === "at-hero") || {};
    // nguồn số liệu chỉ đúng cho đúng thiết bị nó mô tả: đổi tên máy là dòng nguồn và số in trên nắp tự ẩn
    const source = board.meta?.source;
    const sourced = source && source.for === hero.name;
    const world = window.Teardown3D.create({ canvas, look, board: { ...board, scenes }, timing: T, factLines: sourced ? source.plate || [] : [] });
    const beats = world.beats;

    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const enter = (nodes, t, step = 0.08) => [].concat(nodes).filter(Boolean).forEach((n, i) =>
      tl.fromTo(n, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power4.out" }, t + i * step));
    const leave = (node, t) => tl.to(node, { autoAlpha: 0, y: -18, duration: 0.22, ease: "power1.in" }, t);

    let labels = [];
    let machineFrom = 0; // có ảnh thật che phía trước thì máy 3D chỉ hiện từ lúc ảnh rời đi
    scenes.forEach((spec, index) => {
      const start = T.scenes?.[spec.id]?.start ?? spec.at;
      const end = scenes[index + 1] ? T.scenes?.[scenes[index + 1].id]?.start ?? scenes[index + 1].at : D;
      const section = el(stage, "section", `scene at-scene-${spec.type}`);
      section.id = `sc-${spec.id}`;
      const head = el(section, "div", "at-head");
      const kicker = spec.kicker && spec.type !== "at-outro" ? el(head, "div", "at-kicker", spec.kicker) : null;

      // ---------- 1. máy nguyên khối, nắp hé ----------
      if (spec.type === "at-hero") {
        // tên dài: ưu tiên một dòng cỡ vừa, hết cách mới hai dòng (hai dòng thì chữ dễ chạm máy)
        const oneLine = fitLines(spec.name, { sizes: [136, 122, 108, 96, 1], em: SERIF, maxLines: 1 }) > 1;
        title(head, spec.name, oneLine ? [136, 122, 108, 96] : [104, 96, 84], oneLine ? 1 : 2);
        if (spec.category) {
          const c = el(head, "div", "at-line", spec.category);
          c.style.fontSize = `${fitLines(spec.category, { sizes: [66, 60, 54], em: 0.41, maxLines: 1 })}px`;
        }
        if (spec.price) el(head, "div", "at-price", spec.price);
        const shot = spec.shot || board.meta?.shot;
        if (shot && shot !== SAMPLE_SHOT) {
          const card = el(section, "div", "at-photo");
          const img = el(card, "img");
          img.src = shot;
          img.alt = spec.name || "";
          tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 1.7, ease: "power1.out" }, start);
          machineFrom = Math.max(start + 1.2, end - 0.95);
          tl.to(card, { autoAlpha: 0, scale: 0.94, y: -60, duration: 0.4, ease: "power2.in" }, machineFrom);
        }
        leave(head, end - 0.3); // khung đầu đã đủ chữ: dùng làm ảnh bìa được
      }

      // ---------- 2. bung từng lớp, nhãn có đường chỉ bám vào bộ phận ----------
      if (spec.type === "at-exploded") {
        const name = title(head, hero.name || board.meta?.device || "", [76, 68, 60, 52], 1);
        enter([kicker, name], start + 0.02);
        labels = (spec.layers || []).slice(0, 6).map((L) => {
          const node = el(section, "div", "at-lab");
          const [a, b] = splitLabel(L);
          const big = el(node, "b", null, a);
          const sizeA = fitLines(a, { width: 304, sizes: [40, 36, 32, 28], em: SANS + 0.02, maxLines: a.length > 14 ? 2 : 1 });
          big.style.fontSize = `${sizeA}px`;
          if (b) el(node, "span", null, b);
          const rows = Math.ceil(b.length / 17);
          const path = document.createElementNS(NS, "path");
          path.setAttribute("fill", "none");
          path.setAttribute("stroke", look.ink);
          path.setAttribute("stroke-width", "2.5");
          const dot = document.createElementNS(NS, "circle");
          dot.setAttribute("r", "7");
          dot.setAttribute("fill", look.accent);
          lines.append(path, dot);
          return { node, path, dot, tall: sizeA * 1.15 * (a.length > 14 ? 2 : 1) + rows * 37 };
        });
        if (world.illustrative) enter(el(section, "div", "at-note", "Hình 3D minh hoạ, không theo tỉ lệ"), start + 1.1);
        leave(section, end - 0.45);
      }

      // ---------- 3. máy chạy, bốn thông số ----------
      if (spec.type === "at-hud") {
        // chữ điền lặp một ý cho mọi ô («bên trong» ×4) thì không nói được gì: chỉ giữ tên bộ phận
        const all = (spec.specs || []).slice(0, 4);
        const said = new Set(all.map((s) => `${s.value || ""} ${s.unit || ""}`.trim().toLowerCase()));
        const hollow = all.length > 1 && said.size === 1;
        const headline = hollow ? "Có gì bên trong" : readoutText(spec.readout, spec.kicker);
        const read = headline ? title(head, headline, [96, 84, 72, 62], 1) : null;
        enter([kicker, read], start + 0.42);
        const wrap = el(section, "div", "at-specs");
        // chữ hoa mang dấu (Ổ, Ế, Á) cao chạm nhãn nhỏ phía trên: có một ô như vậy thì cả bốn ô viết thường cho đều
        const tall = all.some((s) => /^[A-ZĐ]\p{M}/u.test(String(s.value || "").normalize("NFD")));
        const soft = (v) => (/^\p{Lu}\p{Ll}/u.test(v) ? v[0].toLowerCase() + v.slice(1) : v);
        const specs = hollow ? all.map((s) => ({ value: calm(s.label) })) : tall ? all.map((s) => ({ ...s, value: soft(String(s.value || "").normalize("NFC")) })) : all;
        const fitVal = (s) => fitLines(s.value, { width: Math.max(150, 396 - (s.unit ? String(s.unit).length * 19 + 12 : 0)), sizes: [112, 100, 88, 76, 66, 58], em: SERIF, maxLines: /\d/.test(s.value || "") ? 1 : 2 });
        const same = Math.min(...specs.map(fitVal)); // bốn ô cùng một cỡ
        specs.forEach((s, i) => {
          const row = el(wrap, "div", `at-spec${s.hero ? " hero" : ""}`);
          if (s.label) el(row, "div", "lab", s.label);
          const val = el(row, "div", "val", s.value || "");
          val.style.fontSize = `${same}px`;
          if (s.unit) el(val, "em", null, s.unit);
          enter(row, start + 0.62 + i * 0.17);
        });
        leave(section, end - 0.24);
      }

      // ---------- 4. hai cận cảnh ----------
      if (spec.type === "at-detail") {
        const cuts = (spec.cuts || []).slice(0, 2);
        enter(kicker, start + 0.05);
        const size = Math.min(...cuts.map((c) => fitLines(c.title, { sizes: [128, 114, 100, 88, 76], em: SERIF, maxLines: 1 })));
        cuts.forEach((cut, i) => {
          const from = i ? beats.m2 : start;
          const to = i || cuts.length < 2 ? end : beats.m2;
          const group = el(head, "div", "at-cut");
          group.style.cssText = "position:absolute;left:0;top:36px;width:820px";
          const a = el(group, "div", "at-title", cut.title || "");
          a.style.fontSize = `${size}px`;
          const b = cut.desc ? el(group, "div", "at-line", cut.desc) : null;
          enter([a, b], from + 0.08);
          if (i === cuts.length - 1 && Array.isArray(spec.meta) && spec.meta.length) { // số đo phụ chỉ khi dữ liệu có
            const m = el(group, "div", "at-meta");
            spec.meta.forEach((r) => {
              const [k, v] = Array.isArray(r) ? r : [r.k || r.label || "", r.v || r.value || ""];
              const line = el(m, "div", null, `${k} `);
              el(line, "b", null, v);
            });
          }
          leave(group, to - 0.2);
        });
        if (kicker) leave(kicker, end - 0.2);
      }

      // ---------- 5. máy vẫn chạy, chữ kết ----------
      if (spec.type === "at-outro") {
        const badge = spec.badge ? el(head, "div", "at-kicker", spec.badge) : null;
        const name = title(head, spec.kicker || brand.name || "SoKinL AI", [128, 112, 96], 1);
        const tag = spec.tagline ? el(head, "div", "at-line", spec.tagline) : null;
        enter([badge, name, tag], start + (world.illustrative ? 0.85 : 0.18)); // máy ghép chung: chờ nắp đậy xong
        const foot = el(section, "div", "at-foot");
        const logo = el(foot, "img");
        logo.src = brand.logoMark || "assets/brand/logo-mark.png";
        logo.alt = brand.name || "";
        const side = el(foot, "div");
        if (spec.url) el(side, "div", "url", spec.url);
        [sourced ? source.text : "", spec.credit].filter(Boolean).forEach((line) => el(side, "div", "credit", line));
        enter(foot, start + (world.illustrative ? 1.1 : 0.5));
      }
    });

    // ---------- vẽ: máy 3D, rồi đặt nhãn theo vị trí thật của từng bộ phận ----------
    const GAP = 20;
    // Lúc trang còn đang tải, runtime của hyperframes tua cả phim 60 khung/giây để dò mốc. Chưa ai thấy hình nên chỉ
    // tính vị trí; tô 3D cả trăm lần ở đây làm trang tải mất 20 s. Tải xong thì vẽ khung đang đứng.
    const nav = performance.getEntriesByType("navigation")[0];
    let ready = document.readyState === "complete" || (nav && nav.domContentLoadedEventStart > 0); // "interactive" vẫn là đang tải
    let painted = null;
    const draw = (t, force = false) => {
      if (ready && !force && painted === t) return; // time() gọi totalTime() bên trong: đừng vẽ một khung hai lần
      painted = ready ? t : null;
      world.draw(t, t >= machineFrom, ready);
      const on = t > beats.x + 0.4 && t < beats.u + 0.05;
      lines.style.visibility = on ? "visible" : "hidden";
      if (!labels.length) return;
      const pts = world.anchors();
      const ys = labels.map((L, i) => (pts[i] ? pts[i][1] : 600) - 24);
      ys.forEach((_, i) => { if (i) ys[i] = Math.max(ys[i], ys[i - 1] + labels[i - 1].tall + GAP); });
      let floor = world.illustrative ? 1572 : 1620; // dồn lên nếu nhãn cuối vượt vùng an toàn
      for (let i = labels.length - 1; i >= 0; i -= 1) {
        ys[i] = Math.min(ys[i], floor - labels[i].tall);
        floor = ys[i] - GAP;
      }
      labels.forEach(({ node, path, dot }, i) => {
        const k = world.out(t, beats.x + 0.75 + i * 0.13, 0.5) * (1 - world.ease(t, beats.u - 0.45, beats.u - 0.2));
        node.style.opacity = k;
        node.style.visibility = on && k > 0.001 ? "visible" : "hidden";
        node.style.top = `${ys[i].toFixed(2)}px`;
        node.style.transform = `translateX(${((1 - k) * 28).toFixed(2)}px)`;
        const [x, y] = pts[i] || [540, 600];
        const ty = ys[i] + 25;
        const bend = Math.max(x + 6, 544);
        const len = Math.hypot(bend - x, ty - y) + Math.max(0, 582 - bend);
        path.setAttribute("d", `M${x.toFixed(2)} ${y.toFixed(2)} L${bend.toFixed(2)} ${ty.toFixed(2)} L582 ${ty.toFixed(2)}`);
        path.setAttribute("stroke-dasharray", len.toFixed(2));
        path.setAttribute("stroke-dashoffset", (len * (1 - k)).toFixed(2));
        path.style.opacity = dot.style.opacity = Math.min(1, k * 2.5);
        dot.setAttribute("cx", x.toFixed(2));
        dot.setAttribute("cy", y.toFixed(2));
      });
    };

    tl.set({}, {}, D);
    // Máy dựng tua bằng totalTime(t, suppressEvents) nên onUpdate không chạy: bọc mọi đường tua để vẽ lại sau mỗi lần tua.
    const now = tl.time.bind(tl);
    ["seek", "time", "totalTime", "progress", "totalProgress", "pause", "play", "resume", "restart"].forEach((name) => {
      const orig = tl[name];
      if (typeof orig !== "function") return;
      tl[name] = function (...args) {
        const result = orig.apply(tl, args);
        if (args.length || name === "restart") draw(now());
        return result;
      };
    });
    tl.eventCallback("onUpdate", () => draw(now()));
    window.renderAt = (t) => { tl.time(t, false); return Promise.resolve(); };
    draw(0);
    if (!ready) document.addEventListener("DOMContentLoaded", () => { ready = true; draw(now(), true); }, { once: true });
    // chữ trên nhãn dán của máy cần font: nạp xong thì vẽ lại khung đang đứng
    Promise.all(["700 40px 'Be Vietnam Pro'", "600 40px 'Be Vietnam Pro'"].map((f) => document.fonts.load(f, "Ổ đĩa"))).then(() => draw(now(), true));
    return tl;
  }

  window.AppTeardownScenes = { build };
})();
