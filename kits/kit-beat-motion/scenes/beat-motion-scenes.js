/* kit-beat-motion — mọi thứ rơi vào lưới beat: beat = 60/BPM, beat n ở T.beat0 + n*T.beatLen.
   Hợp đồng dữ liệu:
     T = { duration, fps, beat0, beatLen, outroBeat, drops: [beat,...] }
     storyboard.cues = [{ beat, section, text, kicker?, credit? }]  (text dùng "\n" để xuống dòng)
   Luật: cắt/đổi ở beat, nhấn mỗi 4 beat, ≤ 4 từ mỗi khung, không fade dài. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  function build(T, storyboard) {
    const stage = document.getElementById("bm-stage");
    const bg = document.getElementById("bm-bg");
    const grid = document.getElementById("bm-grid");
    const scan = document.getElementById("bm-scan");
    const block = document.getElementById("bm-block");
    const dots = document.getElementById("bm-dots");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const beatT = (n) => Math.max(0, T.beat0 + n * T.beatLen);
    const end = T.duration;

    // ---------- lưới + quét dọc ----------
    for (let x = 0; x <= 1080; x += 90) {
      const line = el("i", "v");
      line.style.left = `${x}px`;
      grid.append(line);
    }
    for (let y = 60; y <= 1920; y += 120) {
      const line = el("i", "h");
      line.style.top = `${y}px`;
      grid.append(line);
    }
    gsap.set(grid, { x: 0, y: 0 });
    tl.to(grid, { y: -60, duration: end, ease: "none" }, 0);
    tl.fromTo(scan, { y: -200 }, { y: 1920, duration: end * 0.85, ease: "none" }, 0);

    // ---------- khung hình chậm: khung đứng yên tuyệt đối là qc bắt freeze ----------
    tl.fromTo(stage, { scale: 1.0 }, { scale: 1.035, duration: end, ease: "none" }, 0);

    // ---------- khối đỏ nhảy mỗi 4 beat ----------
    // khối đỏ chỉ nhảy ở dải trên (240–460) và dải dưới (1420–1640): vùng chữ 560–1330 để trống,
    // không thì khối đè lên chữ khi cả hai cùng vào beat.
    const spots = [
      [800, 250], [90, 250], [690, 1420], [360, 1420], [860, 1420], [180, 1420], [520, 1430], [40, 250],
    ];
    gsap.set(block, { x: spots[0][0], y: spots[0][1] });
    for (let b = 4; b * T.beatLen < end; b += 4) {
      const [x, y] = spots[(b / 4) % spots.length];
      tl.set(block, { x, y }, beatT(b));
      tl.fromTo(block, { scale: 1.14 }, { scale: 1, duration: 0.22, ease: "power4.out" }, beatT(b));
    }

    // ---------- 4 chấm beat ----------
    const dotEls = [0, 1, 2, 3].map(() => {
      const d = el("span");
      dots.append(d);
      return d;
    });
    for (let b = 0; b * T.beatLen < end; b += 1) {
      tl.set(dotEls[b % 4], { backgroundColor: "#e8402a" }, beatT(b));
      tl.set(dotEls[(b + 3) % 4], { backgroundColor: "rgba(242,242,238,0.22)" }, beatT(b));
    }

    // ---------- chữ từng khung: vào đúng beat, cắt ngay khi khung sau tới ----------
    const cues = (storyboard.cues || []).slice().sort((a, b) => a.beat - b.beat);
    cues.forEach((cue, index) => {
      const start = beatT(cue.beat);
      const next = cues[index + 1];
      const stop = next ? beatT(next.beat) : end;

      const section = el("section", "bm-cue");
      section.dataset.cue = String(cue.beat);
      section.style.zIndex = String(index + 1);

      section.append(el("div", "bm-kicker", cue.kicker || ""));
      const bar = el("div", "bm-bar");
      section.append(bar);

      const text = el("div", "bm-text");
      const lines = String(cue.text).split("\n");
      const widest = Math.max(...lines.map((l) => l.length));
      if (widest > 9) text.classList.add("small");
      if (widest <= 6) text.classList.add("short");
      if (cue.section === "outro") text.classList.add("short");
      text.textContent = lines.join("\n");
      section.append(text);

      if (cue.credit) section.append(el("div", "bm-credit", cue.credit));
      ["tl", "tr", "bl", "br"].forEach((c) => section.append(el("div", `bm-mark ${c}`)));
      stage.append(section);

      // trạng thái đầu
      gsap.set(section, { autoAlpha: index === 0 ? 1 : 0 });
      gsap.set([bar, text], { y: 40, autoAlpha: 0 });
      gsap.set(bar, { scaleX: 0, transformOrigin: "0 50%" });

      if (index > 0) tl.set(section, { autoAlpha: 1 }, start);
      tl.to(bar, { scaleX: 1, duration: 0.18, ease: "power4.out" }, start);
      tl.to(bar, { autoAlpha: 1, duration: 0.1 }, start);
      tl.to(text, { y: 0, autoAlpha: 1, duration: 0.2, ease: "power4.out" }, start + T.beatLen * 0.5);
      tl.set(section, { autoAlpha: 0 }, stop);
    });

    // ---------- nhấn ở drop: một nháy sáng ngắn (không nháy nhanh hơn 3 lần/giây) ----------
    (T.drops || []).forEach((b) => {
      const flash = el("div", "bm-flash");
      flash.style.cssText = "position:absolute;inset:0;background:#f2f2ee;opacity:0;z-index:50;";
      bg.append(flash);
      tl.set(flash, { opacity: 0.12 }, beatT(b));
      tl.to(flash, { opacity: 0, duration: 0.28, ease: "power2.out" }, beatT(b) + 0.02);
    });

    return tl;
  }

  window.BeatMotionScenes = { build };
})();
