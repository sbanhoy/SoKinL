// gsap-gate: allow G-SEEK-04 window.__timelines duoc dang ky o ../index.html va ../runtime/motion-runtime.js
/* kit-stickman-meme — người que nét tay, 8 giây 1:1, lặp liền mạch, đúng một twist.
   Mọi chữ, đạo cụ, lời thoại đến từ window.STORYBOARD (data/storyboard.json). Không có chữ mẫu nằm cứng ở đây.
   Hợp đồng dữ liệu (đổi tiep31 21/12/2026):
     T  = { duration, fps, aspect }
     SB.set   = "wallet" | "counter"      (bỏ trống: có notes → wallet, không → counter)
     SB.text  = { value, at }             dòng chữ lớn (wallet: nửa dưới; counter: trên cùng)
     SB.cues  = [{ t, act: idle|open|out|twist|back|reset }]   6 nhịp dùng chung cho mọi bối cảnh
     wallet : SB.notes = [{ id, to:[x,y], rot, label? }]
     counter: SB.props = ["door","counter","cup","phone","wifi"]
              SB.lines = [{ who: "a"|"b", text, from, to }]      from/to = tên nhịp hoặc giây
              SB.sign  = { text, at, to }                         biển treo, rơi xuống ở twist, màu nhấn
   Luật: không callback (renderer tua timeline); mọi thứ trả về trạng thái đầu trước giây 8.
   Luật chuyển động (qc motionEnergy): không để khung nào đứng yên quá ~0,8 s; twist phải là chuyển động
   cấu trúc lớn (rơi, nhảy, bật), không chỉ đổi màu. */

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
  const line = (d, w = 11) => svgEl("path", { d, fill: "none", stroke: INK, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" });

  // Chữ lớn co theo độ dài (tiếng Việt có dấu dài hơn mẫu): 1 dòng nếu còn ≥ 64px, không thì 2 dòng.
  function fitHeadline(host, text, maxFs) {
    const len = Math.max(1, [...String(text)].length);
    const one = Math.floor(940 / (0.62 * len));
    if (one >= 64) {
      host.style.fontSize = `${Math.min(maxFs, one)}px`;
      host.style.whiteSpace = "nowrap";
    } else {
      host.style.fontSize = `${Math.max(44, Math.min(72, Math.floor((2 * 900) / (0.62 * len))))}px`;
      host.style.whiteSpace = "normal";
      host.style.lineHeight = "1.08";
    }
  }
  // Cỡ chữ bong bóng theo số ký tự, cho xuống dòng (tối đa ~3 dòng trong bề rộng bong bóng).
  const bubbleFs = (text) => {
    const n = [...String(text)].length;
    return n <= 10 ? 54 : n <= 16 ? 46 : n <= 22 ? 40 : n <= 30 ? 36 : 32;
  };
  // Biển twist là câu chốt: chữ to hơn bong bóng.
  const signFs = (text) => {
    const n = [...String(text)].length;
    return n <= 16 ? 54 : n <= 28 ? 44 : n <= 40 ? 38 : 32;
  };

  function build(T, SB) {
    const stage = document.getElementById("sm-stage");
    const textHost = document.getElementById("sm-text");
    const tl = gsap.timeline({ paused: true });
    const D = Number(T.duration || 8);
    const cue = (act, fb = 0) => Number((SB.cues || []).find((c) => c.act === act)?.t ?? fb);
    const at = (v, fb) => (typeof v === "number" ? v : v ? cue(v, fb) : fb);
    const set = SB.set || ((SB.notes || []).length ? "wallet" : "counter");
    document.getElementById("root")?.classList.add(`set-${set}`);
    if (SB.text?.value) document.title = SB.text.value;

    // ---------- nền thở rất nhẹ (khứ hồi để frame 0 = frame cuối) ----------
    gsap.set(".paper", { x: -14, y: -10 });
    tl.fromTo(".paper", { x: -14, y: -10 }, { x: 14, y: 10, duration: D / 2, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, 0);

    // ---------- chữ lớn: hiện ngay từ frame 0 (vòng lặp phải khớp cả chữ) ----------
    textHost.textContent = SB.text?.value || "";
    fitHeadline(textHost, textHost.textContent, set === "counter" ? 78 : 92);
    gsap.set(textHost, { autoAlpha: 1, scale: 1, rotation: -2 });
    tl.fromTo(textHost, { scale: 1 }, { scale: 1.018, duration: D / 2, ease: "sine.inOut", yoyo: true, repeat: 1, immediateRender: false }, 0);

    const svg = svgEl("svg", { viewBox: "0 0 1080 1080" });
    stage.append(svg);
    if (set === "wallet") buildWallet({ tl, svg, SB, cue, D });
    else buildCounter({ tl, svg, stage, SB, cue, at, D });
    return tl;
  }

  // =====================================================================================
  // Bối cảnh "wallet": mẫu gốc (mở ví, tiền bay, twist đỏ, hút ngược). Hình giữ như cũ.
  // =====================================================================================
  function buildWallet({ tl, svg, SB, cue }) {
    const fig = svgEl("g", {});
    const head = svgEl("circle", { cx: 540, cy: 322, r: 54, fill: "none", stroke: INK, "stroke-width": 11 });
    const body = line("M 540 376 L 540 596");
    const armL = line("M 540 436 L 404 520");
    const armR = line("M 540 436 L 676 508");
    const legL = line("M 540 596 L 462 792");
    const legR = line("M 540 596 L 618 792");
    const face = svgEl("g", {});
    face.append(line("M 516 314 l 14 0", 7), line("M 550 314 l 14 0", 7), line("M 522 348 q 18 16 36 0", 7));
    fig.append(head, face, body, armL, armR, legL, legR);

    const wallet = svgEl("g", {});
    const wBody = svgEl("rect", { x: 690, y: 470, width: 156, height: 104, rx: 12, fill: "#8a6a52", stroke: INK, "stroke-width": 8 });
    const wFlap = svgEl("path", { d: "M 690 470 L 846 470 L 846 512 L 690 512 Z", fill: "#a88266", stroke: INK, "stroke-width": 8, "stroke-linejoin": "round" });
    const wButton = svgEl("circle", { cx: 768, cy: 500, r: 9, fill: "#f4d35e", stroke: INK, "stroke-width": 4 });
    wallet.append(wBody, wFlap, wButton);

    const noteLayer = svgEl("g", {});
    const notes = (SB.notes || []).map((n) => {
      const g = svgEl("g", {});
      const r = svgEl("rect", { x: -48, y: -26, width: 96, height: 52, rx: 8, fill: MONEY, stroke: "#1f3d2c", "stroke-width": 4 });
      const t = svgEl("text", { x: 0, y: 14, "text-anchor": "middle", "font-family": "Be Vietnam Pro", "font-weight": 800, "font-size": 36, fill: "#ffffff" });
      t.textContent = n.label ?? SB.noteLabel ?? "";
      g.append(r, t);
      noteLayer.append(g);
      gsap.set(g, { x: 768, y: 500, rotation: 0, scale: 0.55, autoAlpha: 0 });
      return { g, rect: r, text: t, to: n.to || [540, 300], rot: n.rot || 0 };
    });
    svg.append(fig, wallet, noteLayer);

    tl.to(fig, { y: -7, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
    // chờ mở ví: chân nhịp + nhìn ví (trước đây 0–1,15 s chỉ có nhịp thở 7px → gần như đứng im)
    tl.to(legR, { attr: { d: "M 540 596 L 640 770" }, duration: 0.18, ease: "power1.inOut", yoyo: true, repeat: 3 }, 0.2);
    tl.to(face, { x: 10, duration: 0.3, ease: "power1.out" }, 0.25);
    tl.to(armL, { attr: { d: "M 540 436 L 430 372" }, duration: 0.16, ease: "sine.inOut", yoyo: true, repeat: 3 }, 0.35);

    const open = cue("open");
    tl.to(wFlap, { scaleY: 0.26, rotation: -4, svgOrigin: "690 470", duration: 0.4, ease: "power2.out" }, open);
    tl.to(head, { rotation: -8, svgOrigin: "540 376", duration: 0.35, ease: "power1.out" }, open);
    tl.to(armR, { rotation: -12, svgOrigin: "540 436", duration: 0.35 }, open);
    tl.to(armL, { attr: { d: "M 540 436 L 450 400" }, duration: 0.14, ease: "sine.inOut", yoyo: true, repeat: 3 }, open + 0.3);

    const out = cue("out");
    notes.forEach((n, i) => {
      tl.to(n.g, { autoAlpha: 1, scale: 1, x: n.to[0], y: n.to[1], rotation: n.rot, duration: 0.55, ease: "power3.out" }, out + i * 0.12);
    });
    tl.to(fig, { rotation: -3, svgOrigin: "540 792", duration: 0.4, ease: "power1.out" }, out + 0.1);
    // tiền lơ lửng giữa out và twist (trước đây đứng im ~1,6 s): mỗi tờ trôi lệch pha, khứ hồi đúng 2 lần
    const twist = cue("twist");
    const floatAt = out + 0.55 + notes.length * 0.12;
    const floatLen = Math.max(0.3, (twist - floatAt) / 2);
    notes.forEach((n, i) => {
      tl.to(n.g, { y: n.to[1] - 26 + (i % 2) * 12, rotation: n.rot + (i % 2 ? -8 : 8), duration: floatLen, ease: "sine.inOut", yoyo: true, repeat: 1 }, floatAt);
    });
    tl.to(armL, { attr: { d: "M 540 436 L 420 360" }, duration: 0.3, ease: "back.out(2)", yoyo: true, repeat: 1, repeatDelay: 0.4 }, floatAt + 0.1);

    notes.forEach((n, i) => {
      tl.to(n.rect, { attr: { fill: ACCENT, stroke: "#7d1d10" }, duration: 0.22, ease: "none" }, twist + i * 0.05);
      tl.to(n.text, { attr: { fill: "#ffe9e4" }, duration: 0.22 }, twist + i * 0.05);
      tl.to(n.g, { rotation: n.rot + 22, scale: 1.25, duration: 0.3, ease: "power2.out" }, twist + i * 0.05);
      tl.to(n.g, { scale: 1, duration: 0.3, ease: "power1.in" }, twist + 0.35 + i * 0.05);
    });
    tl.to(head, { scale: 1.08, svgOrigin: "540 322", duration: 0.18, ease: "power2.out" }, twist);
    tl.to(head, { scale: 1, duration: 0.22, ease: "power1.in" }, twist + 0.2);
    tl.to(armL, { attr: { d: "M 540 436 L 420 330" }, duration: 0.2, ease: "back.out(2)" }, twist);
    tl.to(armR, { attr: { d: "M 540 436 L 660 330" }, duration: 0.2, ease: "back.out(2)" }, twist);
    tl.to(armL, { attr: { d: "M 540 436 L 404 520" }, duration: 0.3 }, twist + 0.6);
    tl.to(armR, { attr: { d: "M 540 436 L 676 508" }, duration: 0.3 }, twist + 0.6);

    const back = cue("back");
    notes.forEach((n, i) => {
      tl.to(n.g, { x: 768, y: 500, rotation: 0, scale: 0.4, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, back + i * 0.07);
    });
    tl.to(wFlap, { scaleY: 1, rotation: 0, svgOrigin: "690 470", duration: 0.35, ease: "power2.in" }, back + 0.35);
    tl.to(head, { rotation: 0, svgOrigin: "540 376", duration: 0.3 }, back + 0.35);
    tl.to(armR, { rotation: 0, svgOrigin: "540 436", duration: 0.3 }, back + 0.35);
    tl.to(fig, { rotation: 0, svgOrigin: "540 792", duration: 0.3 }, back + 0.4);
    // ví rung sau khi đóng + mặt quay về: lấp 6,1–6,9 s
    tl.to(wallet, { x: 8, duration: 0.07, ease: "none", yoyo: true, repeat: 5 }, back + 0.75);
    tl.to(face, { x: 0, duration: 0.3, ease: "power1.inOut" }, back + 0.9);
    tl.to(armR, { attr: { d: "M 540 436 L 700 470" }, duration: 0.15, ease: "power1.inOut", yoyo: true, repeat: 3 }, back + 0.75);
    const shrug = cue("reset") + 0.15;
    tl.to(armL, { attr: { d: "M 540 436 L 430 380" }, duration: 0.2, ease: "back.out(2)", yoyo: true, repeat: 1, repeatDelay: 0.15 }, shrug);
    tl.to(armR, { attr: { d: "M 540 436 L 650 380" }, duration: 0.2, ease: "back.out(2)", yoyo: true, repeat: 1, repeatDelay: 0.15 }, shrug);
    tl.to(head, { attr: { cy: 312 }, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.15 }, shrug);
    tl.to(face, { y: -10, duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.15 }, shrug);

    const reset = cue("reset");
    tl.set(notes.map((n) => n.g), { autoAlpha: 0, scale: 0.55, x: 768, y: 500, rotation: 0 }, reset);
    tl.set(notes.map((n) => n.rect), { attr: { fill: MONEY, stroke: "#1f3d2c" } }, reset);
    tl.set(notes.map((n) => n.text), { attr: { fill: "#ffffff" } }, reset);
    tl.set(wFlap, { rotation: 0, scaleY: 1 }, reset);
    tl.set([head, armR, fig], { rotation: 0, scale: 1 }, reset);
    tl.set(wallet, { x: 0 }, reset);
  }

  // =====================================================================================
  // Bối cảnh "counter": 2 người que + quầy (quán, shop, quầy lễ tân). Lời thoại, biển, đạo cụ từ data.
  // Toạ độ người que: gốc ở chân (0,0), đầu ở y = -470; tay/chân là path đổi hình bằng attr d.
  // =====================================================================================
  const POSE = {
    armL: "M 0 -356 L -110 -250", armR: "M 0 -356 L 110 -250",
    armRUp: "M 0 -356 L 96 -452", armsUpL: "M 0 -356 L -130 -480", armsUpR: "M 0 -356 L 130 -480",
    wipeA: "M 0 -356 L -120 -312", wipeB: "M 0 -356 L -180 -306", point: "M 0 -356 L 150 -500",
    legL: "M 0 -196 L -66 0", legR: "M 0 -196 L 66 0",
    strideL: "M 0 -196 L -96 0", strideR: "M 0 -196 L 34 0", strideL2: "M 0 -196 L -28 0", strideR2: "M 0 -196 L 96 0",
    smile: "M -18 -446 q 18 16 36 0", shock: "M -14 -436 q 14 -20 28 0",
  };

  function makeFigure(parent, x, footY, s) {
    const root = svgEl("g", { transform: `translate(${x} ${footY}) scale(${s})` });
    const g = svgEl("g", {});
    const head = svgEl("circle", { cx: 0, cy: -470, r: 54, fill: "#fffdf7", stroke: INK, "stroke-width": 11 });
    const face = svgEl("g", {});
    const mouth = line(POSE.smile, 7);
    face.append(line("M -24 -478 l 14 0", 7), line("M 10 -478 l 14 0", 7), mouth);
    const body = line("M 0 -416 L 0 -196");
    const armL = line(POSE.armL), armR = line(POSE.armR), legL = line(POSE.legL), legR = line(POSE.legR);
    g.append(legL, legR, body, armL, armR, head, face);
    root.append(g);
    parent.append(root);
    return { root, g, head, face, mouth, armL, armR, legL, legR };
  }

  function walk(tl, f, fromX, toX, t0, dur) {
    tl.fromTo(f.g, { x: fromX }, { x: toX, duration: dur, ease: "none", immediateRender: false }, t0);
    const steps = Math.max(2, Math.round(dur / 0.22));
    const st = dur / steps;
    for (let i = 0; i < steps; i++) {
      const a = i % 2 === 0;
      tl.to(f.legL, { attr: { d: a ? POSE.strideL : POSE.strideL2 }, duration: st, ease: "sine.inOut" }, t0 + i * st);
      tl.to(f.legR, { attr: { d: a ? POSE.strideR : POSE.strideR2 }, duration: st, ease: "sine.inOut" }, t0 + i * st);
      tl.to(f.g, { y: -14, duration: st / 2, ease: "sine.out", yoyo: true, repeat: 1 }, t0 + i * st);
    }
    tl.to(f.legL, { attr: { d: POSE.legL }, duration: 0.15 }, t0 + dur);
    tl.to(f.legR, { attr: { d: POSE.legR }, duration: 0.15 }, t0 + dur);
  }

  function buildCounter({ tl, svg, stage, SB, cue, at, D }) {
    const props = new Set(SB.props || ["door", "counter", "cup", "phone"]);
    const A_HOME = 150, A_SPOT = 400, FLOOR = 900;
    const open = cue("open", 1.15), out = cue("out", 1.95), twist = cue("twist", 4.5), back = cue("back", 5.7), reset = cue("reset", 6.9);

    svg.append(line(`M 50 ${FLOOR} L 1030 ${FLOOR + 4}`, 8));
    if (props.has("door")) svg.append(line(`M 70 ${FLOOR} L 70 430 L 236 430 L 236 ${FLOOR}`, 8), line("M 210 670 l 0 34", 9));
    const b = makeFigure(svg, 820, 868, 0.8); // người ở sau quầy
    b.armL.setAttribute("d", POSE.wipeA);
    if (props.has("counter")) {
      svg.append(svgEl("rect", { x: 596, y: 652, width: 420, height: 248, rx: 6, fill: "#d9c7a8", stroke: INK, "stroke-width": 9 }));
      svg.append(svgEl("rect", { x: 580, y: 630, width: 452, height: 30, rx: 8, fill: "#bfa47e", stroke: INK, "stroke-width": 9 }));
    }
    let steam = null;
    if (props.has("cup")) {
      const cup = svgEl("g", {});
      cup.append(svgEl("path", { d: "M 676 572 L 736 572 L 728 630 L 684 630 Z", fill: "#fffdf7", stroke: INK, "stroke-width": 8, "stroke-linejoin": "round" }));
      cup.append(line("M 736 586 q 24 4 0 30", 7));
      steam = line("M 696 556 q -10 -16 0 -30 q 10 -14 0 -28", 6);
      cup.append(steam);
      svg.append(cup);
    }
    const a = makeFigure(svg, 0, FLOOR, 0.85); // người bước vào (x chạy bằng g)
    gsap.set(a.g, { x: A_HOME / 0.85 });
    let phone = null, waves = null;
    if (props.has("phone")) {
      phone = svgEl("g", {});
      phone.append(svgEl("rect", { x: -22, y: -38, width: 44, height: 76, rx: 8, fill: "#fffdf7", stroke: INK, "stroke-width": 7 }));
      if (props.has("wifi")) {
        waves = svgEl("g", {});
        waves.append(line("M -12 -8 q 12 -12 24 0", 5), line("M -20 -18 q 20 -20 40 0", 5), svgEl("circle", { cx: 0, cy: 2, r: 4, fill: INK }));
        phone.append(waves);
      }
      a.g.append(phone);
      gsap.set(phone, { x: 110, y: -250 });
    }

    // ---------- bong bóng thoại (HTML để chữ tự xuống dòng) ----------
    const SLOT = { a: { left: 70, top: 232, width: 470, tail: "68%" }, b: { left: 560, top: 232, width: 450, tail: "58%" } };
    const lines = (SB.lines || []).filter((l) => l && l.text);
    const ends = {};
    const bubbles = lines.map((l) => {
      const who = l.who === "b" ? "b" : "a";
      const s = SLOT[who];
      const n = el("div", `sm-bubble sm-bubble-${who}`, l.text);
      Object.assign(n.style, { left: `${s.left}px`, top: `${s.top}px`, width: `${s.width}px`, fontSize: `${bubbleFs(l.text)}px` });
      n.style.setProperty("--tail-x", s.tail);
      stage.append(n);
      gsap.set(n, { autoAlpha: 0, scale: 0.3, transformOrigin: `${s.tail} 100%` });
      let from = at(l.from, open);
      const to = Math.min(at(l.to, back), reset - 0.1);
      if (ends[who] != null && from < ends[who] + 0.05) from = ends[who] + 0.05; // không chồng 2 bóng cùng một người
      ends[who] = to + 0.18;
      return { n, who, from, to };
    });
    bubbles.forEach(({ n, from, to }) => {
      tl.to(n, { autoAlpha: 1, scale: 1, duration: 0.32, ease: "back.out(2.2)" }, from);
      tl.to(n, { rotation: -1.5, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: Math.max(1, Math.floor((to - from - 0.4) / 0.5)) }, from + 0.32);
      tl.to(n, { autoAlpha: 0, scale: 0.4, rotation: 0, duration: 0.18, ease: "power2.in" }, to);
    });

    // ---------- biển treo: rơi xuống ở twist (cú bẻ lái), màu nhấn duy nhất ----------
    let sign = null;
    if (SB.sign?.text) {
      sign = el("div", "sm-sign");
      if (props.has("wifi")) sign.append(el("div", "sm-sign-icon"));
      sign.append(el("div", "sm-sign-text", SB.sign.text));
      sign.querySelector(".sm-sign-text").style.fontSize = `${signFs(SB.sign.text)}px`;
      stage.append(sign);
      gsap.set(sign, { y: -560, rotation: 0, transformOrigin: "50% -120px" });
    }

    // 0 → open: khách bước vào; người sau quầy lau quầy liên tục (không khung nào đứng yên)
    walk(tl, a, A_HOME / 0.85, A_SPOT / 0.85, 0.15, Math.max(0.5, open - 0.35));
    tl.to(b.armL, { attr: { d: POSE.wipeB }, duration: 0.24, ease: "sine.inOut", yoyo: true, repeat: Math.max(1, Math.floor((out - 0.1) / 0.24) | 1) }, 0);
    if (steam) tl.to(steam, { attr: { d: "M 700 556 q 10 -16 0 -30 q -10 -14 0 -28" }, duration: 0.5, ease: "sine.inOut", yoyo: true, repeat: Math.floor(D / 0.5) - 1 }, 0);

    // open: giơ điện thoại hỏi
    tl.to(a.armR, { attr: { d: POSE.armRUp }, duration: 0.25, ease: "back.out(2)" }, open);
    if (phone) tl.to(phone, { x: 96, y: -452, rotation: 0, duration: 0.25, ease: "back.out(2)" }, open);
    if (waves) tl.to(waves, { autoAlpha: 0.15, duration: 0.2, ease: "none", yoyo: true, repeat: 7 }, open + 0.3);
    tl.to(a.face, { x: 12, duration: 0.2 }, open);
    tl.to(a.g, { y: -24, duration: 0.14, ease: "power2.out", yoyo: true, repeat: 1 }, open + 0.4);

    // out: người sau quầy ngẩng lên, quay về phía khách
    tl.to(b.face, { x: -14, y: -6, duration: 0.25, ease: "power2.out" }, out);
    tl.to(b.g, { y: -26, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1 }, out);
    tl.to(b.armR, { attr: { d: "M 0 -356 L 140 -470" }, duration: 0.15, ease: "sine.inOut", yoyo: true, repeat: 3 }, out + 0.4);
    // giữa out → twist: khách nhún chờ, điện thoại lắc (bắt sóng)
    const mid = out + (twist - out) * 0.5;
    tl.to(a.g, { y: -30, duration: 0.16, ease: "power2.out", yoyo: true, repeat: 3 }, mid - 0.3);
    if (phone) tl.to(phone, { rotation: 14, transformOrigin: "50% 50%", duration: 0.1, ease: "none", yoyo: true, repeat: 5 }, mid + 0.4);
    tl.to(a.g, { x: (A_SPOT + 46) / 0.85, duration: 0.28, ease: "power2.out", yoyo: true, repeat: 1, repeatDelay: 0.1 }, twist - 0.75);

    // twist: biển rơi + bật nảy, người sau quầy chỉ biển, khách giật mình giơ hai tay
    if (sign) {
      tl.to(sign, { y: 0, duration: 0.55, ease: "bounce.out" }, twist);
      tl.to(sign, { rotation: 4, duration: 0.35, ease: "sine.inOut", yoyo: true, repeat: 3 }, twist + 0.55);
    }
    tl.to(b.armR, { attr: { d: POSE.point }, duration: 0.22, ease: "back.out(2)" }, twist + 0.1);
    tl.to(a.armL, { attr: { d: POSE.armsUpL }, duration: 0.2, ease: "back.out(2)" }, twist + 0.35);
    tl.to(a.armR, { attr: { d: POSE.armsUpR }, duration: 0.2, ease: "back.out(2)" }, twist + 0.35);
    if (phone) tl.to(phone, { x: 130, y: -480, rotation: 0, duration: 0.2 }, twist + 0.35);
    tl.to(a.mouth, { attr: { d: POSE.shock }, duration: 0.15 }, twist + 0.35);
    tl.to(a.g, { y: -60, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 }, twist + 0.35);
    tl.to(a.head, { attr: { r: 60 }, duration: 0.15, yoyo: true, repeat: 1 }, twist + 0.4);

    // back: hạ tay, người sau quầy lau tiếp
    tl.to(b.armR, { attr: { d: POSE.armR }, duration: 0.3 }, back);
    tl.to(b.face, { x: 0, y: 0, duration: 0.3 }, back);
    tl.to(b.armL, { attr: { d: POSE.wipeB }, duration: 0.24, ease: "sine.inOut", yoyo: true, repeat: 3 }, back + 0.2);
    tl.to(a.armL, { attr: { d: POSE.armL }, duration: 0.3 }, back + 0.1);
    tl.to(a.armR, { attr: { d: POSE.armR }, duration: 0.3 }, back + 0.1);
    if (phone) tl.to(phone, { x: 110, y: -250, rotation: 0, duration: 0.3 }, back + 0.1);
    tl.to(a.mouth, { attr: { d: POSE.smile }, duration: 0.2 }, back + 0.6);
    tl.to(a.armL, { attr: { d: "M 0 -356 L -40 -530" }, duration: 0.2, ease: "power2.out" }, back + 0.45);
    tl.to(a.armL, { attr: { d: "M 0 -356 L -70 -520" }, duration: 0.12, ease: "sine.inOut", yoyo: true, repeat: 3 }, back + 0.65);
    tl.to(a.armL, { attr: { d: POSE.armL }, duration: 0.2 }, back + 1.15);

    // reset: biển kéo lên, khách lùi ra cửa → trạng thái đầu trước giây 8
    if (sign) tl.to(sign, { y: -560, rotation: 0, duration: 0.45, ease: "power2.in" }, reset);
    tl.to(a.face, { x: -12, duration: 0.2 }, reset);
    walk(tl, a, A_SPOT / 0.85, A_HOME / 0.85, reset + 0.05, Math.max(0.5, D - reset - 0.4));
    tl.to(a.face, { x: 0, duration: 0.15 }, D - 0.3);
    tl.set(b.armL, { attr: { d: POSE.wipeA } }, D - 0.05);
  }

  window.StickmanMemeScenes = { build };
})();
