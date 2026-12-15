/* engine.js — kit10-study-roadmap "Lộ trình học" (1080x1920, 30 fps, 30 giây).
 * 5 khối theo shotlist.md: hook 0–3 → Ngày 30 (3–10) → Ngày 60 (10–17) → Ngày 90 (17–24) → CTA (24–30).
 * Deterministic: thời điểm lấy từ hằng số SCENES/CAPTIONS; chỉ tween trên timeline paused;
 * renderer seek window.__timelines.main từng frame. Caption burn-in khớp ../captions.srt. */
window.StudyRoadmapEngine = (() => {
  const DURATION = 30;

  // [on, off, text] — sao chép đúng ../captions.srt (23 cue, mỗi cue 2–5 từ)
  const CAPTIONS = [
    [0.0, 0.8, "Bận đi làm?"],
    [0.8, 1.8, "Thử lộ trình"],
    [1.8, 3.0, "tiếng Anh 90 ngày."],
    [3.0, 4.4, "Ngày 30, luyện"],
    [4.4, 5.8, "phản xạ câu hỏi"],
    [5.8, 7.1, "cơ bản: chào hỏi,"],
    [7.1, 8.5, "giới thiệu và"],
    [8.5, 10.0, "trả lời ngắn."],
    [10.0, 11.3, "Ngày 60, tập"],
    [11.3, 12.7, "hội thoại công việc:"],
    [12.7, 14.0, "trình bày việc"],
    [14.0, 15.2, "đang làm, hỏi"],
    [15.2, 17.0, "và xác nhận thông tin."],
    [17.0, 18.2, "Ngày 90, thử"],
    [18.2, 19.5, "thuyết trình hai phút"],
    [19.5, 20.7, "về chủ đề"],
    [20.7, 22.2, "quen thuộc, ghi hình"],
    [22.2, 24.0, "rồi tự xem lại."],
    [24.0, 25.5, "Tiến độ tùy"],
    [25.5, 27.0, "nhịp luyện tập."],
    [27.0, 28.0, "Lưu lộ trình"],
    [28.0, 29.0, "và bắt đầu"],
    [29.0, 30.0, "từ mốc đầu tiên."],
  ];

  // timeline strip: track 300→940 (640px), nút tại 373 / 620 / 867
  const NODES = [
    { id: "n30", label: "30", x: 373, fillTo: 0.114, on: 3 },
    { id: "n60", label: "60", x: 620, fillTo: 0.5, on: 10 },
    { id: "n90", label: "90", x: 867, fillTo: 0.886, on: 17 },
  ];
  const FILLS = [[0, 3, 0, 0.114], [3, 10, 0.114, 0.5], [10, 17, 0.5, 0.886], [17, 24, 0.886, 1]];

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  const graphicChat = () => `
    <svg width="440" height="280" viewBox="0 0 440 280">
      <g id="g30-main">
        <rect x="24" y="30" width="280" height="180" rx="44" fill="#d8ece5" stroke="#12996b" stroke-width="8"/>
        <circle class="g30-dot" cx="104" cy="120" r="18" fill="#12996b"/>
        <circle class="g30-dot" cx="164" cy="120" r="18" fill="#12996b"/>
        <circle class="g30-dot" cx="224" cy="120" r="18" fill="#12996b"/>
      </g>
      <g id="g30-reply">
        <rect x="242" y="150" width="176" height="104" rx="34" fill="#fffdf8" stroke="#12996b" stroke-width="8"/>
        <rect x="274" y="188" width="112" height="12" rx="6" fill="#12996b" opacity="0.85"/>
        <rect x="274" y="214" width="72" height="12" rx="6" fill="#12996b" opacity="0.5"/>
      </g>
    </svg>`;

  const graphicBubbles = () => `
    <svg width="460" height="280" viewBox="0 0 460 280">
      <g id="g60-left">
        <rect x="20" y="28" width="200" height="150" rx="40" fill="#d8ece5" stroke="#12996b" stroke-width="8"/>
        <rect x="52" y="72" width="136" height="12" rx="6" fill="#12996b"/>
        <rect x="52" y="106" width="100" height="12" rx="6" fill="#12996b" opacity="0.7"/>
        <rect x="52" y="140" width="72" height="12" rx="6" fill="#12996b" opacity="0.45"/>
      </g>
      <g id="g60-right">
        <rect x="240" y="104" width="200" height="150" rx="40" fill="#fffdf8" stroke="#12996b" stroke-width="8"/>
        <rect x="272" y="148" width="136" height="12" rx="6" fill="#12996b" opacity="0.9"/>
        <rect x="272" y="182" width="100" height="12" rx="6" fill="#12996b" opacity="0.6"/>
        <rect x="272" y="216" width="72" height="12" rx="6" fill="#12996b" opacity="0.4"/>
      </g>
    </svg>`;

  const graphicPhone = () => `
    <svg width="260" height="290" viewBox="0 0 260 290">
      <g id="g90-phone">
        <rect x="40" y="8" width="180" height="274" rx="36" fill="#fffdf8" stroke="#12996b" stroke-width="8"/>
        <rect x="60" y="42" width="140" height="178" rx="18" fill="#d8ece5"/>
        <path d="M130 74 a56 56 0 1 1 -52 35" fill="none" stroke="#12996b" stroke-width="8" stroke-linecap="round"/>
        <path d="M66 88 l12 24 20 -16 z" fill="#12996b"/>
        <circle id="g90-play" cx="130" cy="150" r="38" fill="#12996b"/>
        <path d="M118 130 L156 150 L118 170 Z" fill="#14231e"/>
        <rect x="100" y="248" width="60" height="10" rx="5" fill="#12996b" opacity="0.6"/>
      </g>
    </svg>`;

  const graphicLogo = () => `<img class="cta-logo" src="assets/brand/logo-light-bg.png" alt="SoKinL Studio">`;

  const SCENES = [
    { id: "sc-hook", start: 0, big: false,
      words: ["TIẾNG", "ANH", "GIAO", "TIẾP", "<em>90</em>", "<em>NGÀY</em>"],
      sub: "3 mốc kiểm tra", graphic: null },
    { id: "sc-30", start: 3, big: true,
      words: ["NGÀY", "<em>30</em>"], sub: "Phản xạ câu hỏi cơ bản", graphic: graphicChat },
    { id: "sc-60", start: 10, big: true,
      words: ["NGÀY", "<em>60</em>"], sub: "Hội thoại công việc", graphic: graphicBubbles },
    { id: "sc-90", start: 17, big: true,
      words: ["NGÀY", "<em>90</em>"], sub: "Thuyết trình 2 phút", graphic: graphicPhone },
    { id: "sc-cta", start: 24, big: true,
      words: ['<span class="amber">LƯU</span>', '<span class="amber">LỘ</span>', '<span class="amber">TRÌNH</span>'],
      sub: "Bắt đầu từ mốc đầu tiên", graphic: graphicLogo },
  ];

  function buildScene(stage, s) {
    const scene = el("div", "scene" + (s.big ? " big" : ""));
    scene.id = s.id;
    const h = el("h1", "headline" + (s.big ? " big" : ""));
    const htext = el("span", "htext", s.words.map((w) => `<span class="w">${w}</span>`).join(" "));
    h.append(htext);
    scene.append(h, el("p", "sub", s.sub));
    if (s.graphic) scene.append(el("div", "graphic", s.graphic()));
    stage.append(scene);
    return scene;
  }

  function buildTimelineStrip(root) {
    root.append(el("div", "tl-label", "NGÀY"));
    const track = el("div", "tl-track");
    track.append(el("div", "tl-fill"));
    root.append(track);
    for (const n of NODES) {
      const node = el("div", "node");
      node.id = n.id;
      node.style.left = `${n.x}px`;
      node.innerHTML = `
        <svg class="node-off" width="76" height="76" viewBox="0 0 76 76">
          <circle cx="38" cy="38" r="32" fill="#fffdf8" stroke="rgba(18,153,107,0.55)" stroke-width="5"/>
          <text x="38" y="39" fill="#5a7d72">${n.label}</text>
        </svg>
        <svg class="node-on" width="76" height="76" viewBox="0 0 76 76">
          <circle cx="38" cy="38" r="36" fill="rgba(18,153,107,0.16)"/>
          <circle cx="38" cy="38" r="30" fill="#12996b"/>
          <text x="38" y="39" fill="#14231e">${n.label}</text>
        </svg>`;
      root.append(node);
    }
  }

  function buildCaptions(root) {
    for (const [, , text] of CAPTIONS) {
      const c = el("div", "cap", text);
      root.append(c);
    }
  }

  function build() {
    const tl = gsap.timeline({ paused: true });
    const stage = document.getElementById("stage");
    const tlRoot = document.getElementById("timeline");
    const capRoot = document.getElementById("captions");

    const scenes = SCENES.map((s) => buildScene(stage, s));
    buildTimelineStrip(tlRoot);
    buildCaptions(capRoot);

    const fill = document.querySelector(".tl-fill");
    const caps = Array.from(document.querySelectorAll(".cap"));
    const sig = document.getElementById("sig");
    const fade = document.getElementById("fade");
    const nodes = NODES.map((n) => document.getElementById(n.id));

    // ---- trạng thái đầu (seek về 0 vẫn đúng) ----
    tl.set(scenes, { autoAlpha: 0 }, 0);
    tl.set(caps, { autoAlpha: 0 }, 0);
    tl.set(nodes, { autoAlpha: 0, scale: 0.6 }, 0);
    tl.set(document.querySelectorAll(".node-off"), { autoAlpha: 1 }, 0);
    tl.set(document.querySelectorAll(".node-on"), { autoAlpha: 0 }, 0);
    tl.set(sig, { autoAlpha: 0 }, 0);
    tl.set(fill, { scaleX: 0 }, 0);
    tl.fromTo(fade, { opacity: 1 }, { opacity: 0, duration: 0.25, ease: "power1.out", immediateRender: false }, 0);

    // ---- timeline strip: nút 30/60/90 + fill ăn khớp lúc kích hoạt ----
    NODES.forEach((n, i) => {
      tl.fromTo(nodes[i], { autoAlpha: 0, scale: 0.6 },
        { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2.2)", immediateRender: false }, 0.25 + i * 0.15);
      tl.set(nodes[i].querySelector(".node-off"), { autoAlpha: 0 }, n.on);
      tl.set(nodes[i].querySelector(".node-on"), { autoAlpha: 1 }, n.on);
      tl.fromTo(nodes[i], { scale: 1.18 }, { scale: 1, duration: 0.35, ease: "back.out(2)", immediateRender: false }, n.on);
    });
    FILLS.forEach(([t0, t1, f0, f1]) => {
      tl.fromTo(fill, { scaleX: f0 }, { scaleX: f1, duration: t1 - t0, ease: "none", immediateRender: false }, t0);
    });

    // ---- chữ ký brand: hiện từ ~1 giây, giữ tới outro ----
    tl.fromTo(sig, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power1.out", immediateRender: false }, 1.0);

    // ---- 5 khối: cut giữa khối + chuyển động trong khối ----
    SCENES.forEach((s, i) => {
      const scene = scenes[i];
      const t0 = s.start;
      const t1 = i + 1 < SCENES.length ? SCENES[i + 1].start : DURATION;
      tl.set(scene, { autoAlpha: 1 }, t0);
      tl.set(scene, { autoAlpha: 0 }, t1);

      const words = scene.querySelectorAll(".headline .w");
      tl.fromTo(words, { autoAlpha: 0, y: 36 },
        { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.06, immediateRender: false }, t0 + 0.05);
      tl.fromTo(scene.querySelector(".sub"), { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", immediateRender: false }, t0 + 0.35);
    });

    // hook: timeline tự dựng đã pop ở trên
    // mốc 30: bong bóng hội thoại + ba chấm
    tl.fromTo("#g30-main", { autoAlpha: 0, scale: 0.85 },
      { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.8)", immediateRender: false, transformOrigin: "50% 50%" }, 3.45);
    tl.fromTo(".g30-dot", { scale: 0 },
      { scale: 1, duration: 0.3, ease: "back.out(2.4)", stagger: 0.1, immediateRender: false, transformOrigin: "50% 50%" }, 3.7);
    tl.fromTo("#g30-reply", { autoAlpha: 0, scale: 0.8 },
      { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)", immediateRender: false, transformOrigin: "50% 50%" }, 3.9);

    // mốc 60: hai bong bóng thoại
    tl.fromTo("#g60-left", { autoAlpha: 0, x: -60 },
      { autoAlpha: 1, x: 0, duration: 0.5, ease: "power3.out", immediateRender: false }, 10.45);
    tl.fromTo("#g60-right", { autoAlpha: 0, x: 60 },
      { autoAlpha: 1, x: 0, duration: 0.5, ease: "power3.out", immediateRender: false }, 10.6);

    // mốc 90: khung điện thoại ghi hình + nút phát lại
    tl.fromTo("#g90-phone", { autoAlpha: 0, y: 60 },
      { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out", immediateRender: false }, 17.45);
    tl.fromTo("#g90-play", { scale: 1 },
      { scale: 1.14, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false, transformOrigin: "50% 50%" }, 18.2);

    // CTA: logo + nhịp nhấn headline
    tl.fromTo(".cta-logo", { autoAlpha: 0, scale: 0.92 },
      { autoAlpha: 1, scale: 1, duration: 0.6, ease: "power2.out", immediateRender: false }, 24.4);
    [25.2, 27.6].forEach((t) => {
      tl.fromTo("#sc-cta .headline", { scale: 1 },
        { scale: 1.03, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1, immediateRender: false }, t);
    });

    // ---- caption burn-in theo captions.srt ----
    CAPTIONS.forEach(([on, off,], i) => {
      const c = caps[i];
      tl.fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08, ease: "none", immediateRender: false }, on);
      tl.fromTo(c, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.08, ease: "none", immediateRender: false }, Math.max(on + 0.02, off - 0.08));
    });

    tl.set({}, {}, DURATION); // neo thời lượng timeline = 30s
    return tl;
  }

  return { build };
})();
