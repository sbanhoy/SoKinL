// gsap-gate: allow G-SEEK-04 window.__timelines duoc dang ky o ../index.html va ../runtime/motion-runtime.js
/* kit-stickman-meme — người que nét tay, 8 giây 1:1, lặp liền mạch, đúng một twist.
   Hợp đồng dữ liệu với build-loop.mjs:
     T = { duration, fps, aspect }
     storyboard.text  = { value, at }
     storyboard.cues  = [{ t, act: idle|open|out|twist|back|reset }]
     storyboard.notes = [{ id, to:[x,y], rot }]
   Luật: không callback (renderer tua timeline); mọi thứ trả về trạng thái đầu trước giây 8. */

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#2b2b2b";
  const ACCENT = "#e5482f";
  const MONEY = "#245c3a";

  const svgEl = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    return n;
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function build(T, SB) {
    const stage = document.getElementById("sm-stage");
    const textHost = document.getElementById("sm-text");
    const tl = gsap.timeline({ paused: true });

    const D = Number(T.duration || 8);
    const cue = (act) => Number((SB.cues || []).find((c) => c.act === act)?.t ?? 0);

    const svg = svgEl("svg", { viewBox: "0 0 1080 1080" });

    // ---------- người que: đầu, thân, tay, chân, mỗi bộ phận một nét rời ----------
    const fig = svgEl("g", {});
    const head = svgEl("circle", { cx: 540, cy: 322, r: 54, fill: "none", stroke: INK, "stroke-width": 11 });
    const body = svgEl("path", { d: "M 540 376 L 540 596", fill: "none", stroke: INK, "stroke-width": 11, "stroke-linecap": "round" });
    const armL = svgEl("path", { d: "M 540 436 L 404 520", fill: "none", stroke: INK, "stroke-width": 11, "stroke-linecap": "round" });
    const armR = svgEl("path", { d: "M 540 436 L 676 508", fill: "none", stroke: INK, "stroke-width": 11, "stroke-linecap": "round" });
    const legL = svgEl("path", { d: "M 540 596 L 462 792", fill: "none", stroke: INK, "stroke-width": 11, "stroke-linecap": "round" });
    const legR = svgEl("path", { d: "M 540 596 L 618 792", fill: "none", stroke: INK, "stroke-width": 11, "stroke-linecap": "round" });
    const face = svgEl("g", {});
    face.append(svgEl("path", { d: "M 516 314 l 14 0", stroke: INK, "stroke-width": 7, "stroke-linecap": "round" }));
    face.append(svgEl("path", { d: "M 550 314 l 14 0", stroke: INK, "stroke-width": 7, "stroke-linecap": "round" }));
    face.append(svgEl("path", { d: "M 522 348 q 18 16 36 0", fill: "none", stroke: INK, "stroke-width": 7, "stroke-linecap": "round" }));
    fig.append(head, face, body, armL, armR, legL, legR);

    // ---------- ví: thân ví + nắp mở ra ----------
    const wallet = svgEl("g", {});
    const wBody = svgEl("rect", { x: 690, y: 470, width: 156, height: 104, rx: 12, fill: "#8a6a52", stroke: INK, "stroke-width": 8 });
    const wFlap = svgEl("path", { d: "M 690 470 L 846 470 L 846 512 L 690 512 Z", fill: "#a88266", stroke: INK, "stroke-width": 8, "stroke-linejoin": "round" });
    const wButton = svgEl("circle", { cx: 768, cy: 500, r: 9, fill: "#f4d35e", stroke: INK, "stroke-width": 4 });
    wallet.append(wBody, wFlap, wButton);

    // ---------- tờ tiền: mỗi tờ một nhóm, vị trí/độ xoay do storyboard quyết ----------
    const noteLayer = svgEl("g", {});
    const notes = (SB.notes || []).map((n) => {
      const g = svgEl("g", {});
      const r = svgEl("rect", { x: -48, y: -26, width: 96, height: 52, rx: 8, fill: MONEY, stroke: "#1f3d2c", "stroke-width": 4 });
      const t = svgEl("text", { x: 0, y: 14, "text-anchor": "middle", "font-family": "Be Vietnam Pro", "font-weight": 800, "font-size": 36, fill: "#ffffff" });
      t.textContent = "₫";
      g.append(r, t);
      noteLayer.append(g);
      gsap.set(g, { x: 768, y: 500, rotation: 0, scale: 0.55, autoAlpha: 0 });
      return { g, rect: r, text: t, to: n.to || [540, 300], rot: n.rot || 0 };
    });

    svg.append(fig, wallet, noteLayer);
    stage.append(svg);

    // ---------- nền thở rất nhẹ: khung không bao giờ đứng yên ----------
    // trôi khứ hồi để frame 0 và frame cuối trùng nhau (vòng lặp không giật)
    gsap.set(".paper", { x: -14, y: -10 });
    tl.fromTo(".paper", { x: -14, y: -10 }, { x: 14, y: 10, duration: D / 2, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, 0);
    tl.to(fig, { y: -7, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);

    // ---------- chữ: một dòng, hiện ở 0,3s ----------
    textHost.textContent = SB.text?.value || "";
    // chữ hiện ngay từ frame 0: vòng lặp phải khớp cả chữ, không chỉ hình
    gsap.set(textHost, { autoAlpha: 1, scale: 1, rotation: -2 });
    tl.fromTo(textHost, { scale: 1 }, { scale: 1.018, duration: D / 2, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, 0);

    // ---------- nhịp 1: mở ví ----------
    const open = cue("open");
    tl.to(wFlap, { scaleY: 0.26, rotation: -4, svgOrigin: "690 470", duration: 0.4, ease: "power2.out" }, open);
    tl.to(head, { rotation: -8, svgOrigin: "540 376", duration: 0.35, ease: "power1.out" }, open);
    tl.to(armR, { rotation: -12, svgOrigin: "540 436", duration: 0.35 }, open);

    // ---------- nhịp 2: tiền bay ra ----------
    const out = cue("out");
    notes.forEach((n, i) => {
      tl.to(n.g, { autoAlpha: 1, scale: 1, x: n.to[0], y: n.to[1], rotation: n.rot, duration: 0.55, ease: "power3.out" }, out + i * 0.12);
    });
    tl.to(fig, { rotation: -3, svgOrigin: "540 792", duration: 0.4, ease: "power1.out" }, out + 0.1);

    // ---------- nhịp 3: twist, tờ tiền đổi màu rồi bị hút về ví ----------
    const twist = cue("twist");
    notes.forEach((n, i) => {
      tl.to(n.rect, { attr: { fill: ACCENT, stroke: "#7d1d10" }, duration: 0.22, ease: "none" }, twist + i * 0.05);
      tl.to(n.text, { attr: { fill: "#ffe9e4" }, duration: 0.22 }, twist + i * 0.05);
      tl.to(n.g, { rotation: n.rot + 22, duration: 0.3, ease: "power2.out" }, twist + i * 0.05);
    });
    tl.to(head, { scale: 1.08, svgOrigin: "540 322", duration: 0.18, ease: "power2.out" }, twist);
    tl.to(head, { scale: 1, duration: 0.22, ease: "power1.in" }, twist + 0.2);

    // ---------- nhịp 4: tiền quay ngược vào ví ----------
    const back = cue("back");
    notes.forEach((n, i) => {
      tl.to(n.g, { x: 768, y: 500, rotation: 0, scale: 0.4, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, back + i * 0.07);
    });
    tl.to(wFlap, { scaleY: 1, rotation: 0, svgOrigin: "690 470", duration: 0.35, ease: "power2.in" }, back + 0.35);
    tl.to(head, { rotation: 0, svgOrigin: "540 376", duration: 0.3 }, back + 0.35);
    tl.to(armR, { rotation: 0, svgOrigin: "540 436", duration: 0.3 }, back + 0.35);
    tl.to(fig, { rotation: 0, svgOrigin: "540 792", duration: 0.3 }, back + 0.4);

    // ---------- chốt vòng lặp: trả mọi thứ về trạng thái 0s trước giây thứ 8 ----------
    const reset = cue("reset");
    tl.set(notes.map((n) => n.g), { autoAlpha: 0, scale: 0.55, x: 768, y: 500, rotation: 0 }, reset);
    tl.set(notes.map((n) => n.rect), { attr: { fill: MONEY, stroke: "#1f3d2c" } }, reset);
    tl.set(notes.map((n) => n.text), { attr: { fill: "#ffffff" } }, reset);
    tl.set(wFlap, { rotation: 0, scaleY: 1 }, reset);
    tl.set([head, armR, fig], { rotation: 0, scale: 1 }, reset);

    return tl;
  }

  window.StickmanMemeScenes = { build };
})();
