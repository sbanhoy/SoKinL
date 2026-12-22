/* farm-scenes.js — farm-market v2 motion layer (same DOM as v1, new timing).
 *
 * One curve family: power4.out for entrances (≈ cubic-bezier(0.23,1,0.32,1)), expo.inOut for paper moves,
 * power2.in for exits. No elastic/back overshoot on text, no scale(0).
 *  - entrances start at scale .985 + 24px, 0.36–0.44 s; exits are 0.18 s (leaving is faster than arriving).
 *  - stagger 45 ms on words; never more than 3 steps so the line lands before the next beat.
 *  - photos never hard-cut: 0.5 s cross-fade with 6px→0 blur so the eye reads one surface, not two images.
 *  - pure transform/opacity/clip-path; every tween is seek-safe (fromTo + immediateRender:false).
 * Transitions: `sweep` covers the screen before dropping the old sheet, `lift` fades the old one out in 0.18 s.
 * No `turn`: a rotating sheet leaves the previous scene visible at the edge for the whole move.
 * v2 (2026-11-01) replaced the elastic/back timing of v1; the DOM and data shapes did not change.
 */
(function () {
  const { esc, h, stroke, TICK, itemAt } = window.IK;
  const clip = document.getElementById("clip");
  const CLIP_END = clip ? Number(clip.dataset.duration) || 0 : 0;
  const css = getComputedStyle(document.documentElement);
  const num = (name, fallback) => (css.getPropertyValue(name).trim() === "" ? fallback : parseFloat(css.getPropertyValue(name)));
  const ROT = { tag: num("--tag-rot", -1.2), label: num("--label-rot", 0), stamp: num("--stamp-rot", -7), price: num("--price-rot", 0) };
  const E = { out: "power4.out", soft: "power3.out", inOut: "expo.inOut", in: "power2.in" };
  // Tầng chuyển động 3 cấp (scenes/motion-tiers.js). Thiếu file thì mọi thứ chạy như bản cũ.
  const T = window.MotionTiers || null;
  let numbered = 0;
  let lastTagEl = null; // nhãn của cảnh trước, cho hiệu ứng shared-element

  // Bọc registerScene để MỌI cảnh đều có nhịp phụ 1.2s (Luật 1.2 Giây) và cảnh `climax:true`
  // có camera micro-punch theo phách — không phải nhớ thêm ở từng handler.
  const registerScene = MotionKit.registerScene.bind(MotionKit);
  MotionKit.registerScene = (type, fn) =>
    registerScene(type, (el, s, ctx) => {
      fn(el, s, ctx);
      if (!T) return;
      T.rhythm(ctx.kit, el, ctx.start, ctx.end);
      // Nhấn chữ đúng lúc giọng đọc lên đỉnh (vo-envelope trong TIMING), không phải nhịp đều máy móc.
      const peaks = T.envPeaks(ctx.kit.T.env, ctx.kit.T.fps || 30, ctx.start, ctx.end);
      const target = el.querySelector(".hook-line, .jl-title, .pt-num, .chip span"); // không nhấn vào .tape: các dòng sát nhau, phóng 4,5% là chồng chữ
      if (peaks.length && target) T.envEmphasis(ctx.kit, target, peaks);
      if (s.climax || s.outro) T.punchBeats(ctx.kit, ctx.start, ctx.end, ctx.kit.T.beatLen || 0.5);
    });

  /** One entrance vocabulary: opacity + a short travel + a barely-there scale. */
  const enter = (kit, el, t, o = {}) =>
    kit.tl.fromTo(
      el,
      { autoAlpha: 0, y: o.y ?? 24, x: o.x ?? 0, scale: o.s ?? 0.985, rotation: o.rot ?? 0 },
      { autoAlpha: 1, y: 0, x: 0, scale: 1, rotation: o.to ?? 0, duration: o.d ?? 0.4, ease: o.ease ?? E.out, stagger: o.stagger ?? 0, immediateRender: false },
      t,
    );

  /** Slow push/pan: 9% of travel over the whole window, linear so it never "starts". */
  function kenBurns(kit, img, t0, t1, pan = "in") {
    const from = { in: { scale: 1.09 }, left: { scale: 1.08, x: 42 }, right: { scale: 1.08, x: -42 }, up: { scale: 1.08, y: 52 } }[pan] || { scale: 1.08 };
    const d = Math.max(1, Math.min(t1 - t0 + 0.6, kit.T.duration - t0)); // never push the timeline past the video
    kit.tl.fromTo(img, from, { scale: 1, x: 0, y: 0, duration: d, ease: "none", immediateRender: false }, t0);
  }

  function background(el, ctx, src, { holdAfterClip = false, pan = "in" } = {}) {
    const bg = h("img", "bg", null, el);
    bg.src = src;
    if (holdAfterClip && CLIP_END > ctx.start) {
      ctx.kit.tl.set(bg, { autoAlpha: 0 }, 0);
      ctx.kit.tl.set(bg, { autoAlpha: 1 }, CLIP_END - 0.05);
    } else kenBurns(ctx.kit, bg, ctx.start, ctx.end, pan);
    return bg;
  }

  /** Rubber stamp: comes down fast with a small overshoot, settles in 3 frames (no spring wobble). */
  function stamp(kit, el, t) {
    kit.tl.fromTo(el, { autoAlpha: 0, scale: 1.42, rotation: ROT.stamp - 9 }, { autoAlpha: 1, scale: 1, rotation: ROT.stamp, duration: 0.2, ease: "power3.in", immediateRender: false }, t);
    kit.tl.to(el, { scale: 0.965, duration: 0.06, ease: "power1.out" }, t + 0.2);
    kit.tl.to(el, { scale: 1, duration: 0.26, ease: "back.out(1.2)" }, t + 0.26);
  }

  /** Section header: the 3px accent rule draws first, then the small-caps title rises under it. */
  function sectionHeader(el, spec, ctx) {
    if (!spec.title) return;
    const p = h("div", "plank rv", `<i class="hdr-rule"></i><span>${MotionKit.richText(spec.title)}</span>`, el);
    const t = ctx.at(spec.at?.title, ctx.start + 0.08);
    ctx.kit.tl.fromTo(p, { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, t);
    ctx.kit.tl.fromTo(p.querySelector(".hdr-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.42, ease: E.out, immediateRender: false }, t);
    ctx.kit.tl.fromTo(p.querySelector("span"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: E.out, immediateRender: false }, t + 0.1);  // gsap-gate: allow G-TL-02 mốc t+0.1 đã có immediateRender:false
  }

  /** Name ticket: slides from the edge of the photo; the hole stays pinned so the rotation reads as hanging. */
  function nameTag(el, s, ctx) {
    const tag = h("div", "tag rv", `<i class="tag-hole"></i><span>${MotionKit.richText(s.tag?.text || "")}</span>`, el);
    const tIn = ctx.at(s.tag?.at, ctx.start + 0.15) - 0.12;
    // Shared element (V5 §2.4): nhãn cảnh trước bay sang đúng vị trí nhãn cảnh này thay vì biến mất
    // rồi hiện lại — mắt bám được một vật thể xuyên qua chỗ cắt cảnh.
    if (T && lastTagEl && lastTagEl.isConnected) {
      T.sharedElement(ctx.kit, lastTagEl, tag, tIn - 0.3, { duration: 0.32 });
      ctx.kit.tl.fromTo(tag, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, tIn - 0.3);
      lastTagEl = tag;
      return;
    }
    enter(ctx.kit, tag, tIn, { x: -34, y: 0, s: 0.99, rot: ROT.tag - 1.5, to: ROT.tag, d: 0.44 });
    // marker gạch chân đúng mốc từ (DrawSVG), thay vì chữ chỉ trượt vào rồi đứng im
    if (T) {
      const under = h("i", "mt-underline", null, el);
      under.style.cssText = "position:absolute;left:8%;width:44%;height:3px;background:var(--accent,#c0392b);transform-origin:0 50%;border-radius:2px";
      ctx.kit.tl.fromTo(under, { scaleX: 0, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.4, ease: "power2.out", immediateRender: false }, tIn + 0.3);
    }
    lastTagEl = tag;
    if (s.no) {
      const no = h("div", "no rv", `${s.no}/${numbered}`, el);
      enter(ctx.kit, no, ctx.start + 0.42, { y: 0, s: 0.9, d: 0.34, ease: "back.out(1.25)" });
    }
  }

  /** Notes: each row rises 16px on its spoken word, tick drawn 0.12 s later. */
  function notes(el, s, ctx) {
    const box = h("div", "tapes", null, el);
    (s.notes || []).forEach((n, i, all) => {
      const note = h("div", `tape rv t${i}`, `<b class="tk">${stroke(TICK, { w: 9, color: "var(--leaf)" })}</b><span>${esc(n.text)}</span>`, box);
      const t = itemAt(ctx, n, i, all.length);
      enter(ctx.kit, note, t - 0.1, { y: 16, s: 0.99, d: 0.4 });
      ctx.kit.draw(note.querySelector("path"), t + 0.16, 0.3);
    });
  }

  const illusNote = (el, s, ctx, cls = "") => s.caption && ctx.kit.fadeIn(h("div", `illus-note ${cls} rv`, esc(s.caption), el), ctx.start + 0.85, 0.35);

  MotionKit.registerScene("hook", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg && !CLIP_END) background(el, ctx, s.bg);
    h("div", "shade", null, el);
    const box = h("div", "hook-box", null, el);
    // Real-to-Motion (V5 §4.4): khi cảnh mở màn là CLIP QUAY THẬT, câu hook nằm trong banner
    // cao 20% khung phía trên, để mặt/sản phẩm thật không bị chữ che.
    if (CLIP_END > 0) {
      const banner = h("div", "hook-banner", esc(s.banner || (s.lines && s.lines[0] && s.lines[0].text) || ""), el);
      banner.style.cssText = "position:absolute;left:0;right:0;top:0;height:20%;display:flex;align-items:center;justify-content:center;" +
        "padding:0 60px;z-index:8;background:linear-gradient(180deg,rgba(12,10,8,.86),rgba(12,10,8,.35) 70%,transparent);" +
        "color:#fdf8ef;font-size:52px;font-weight:800;text-align:center;line-height:1.2";
      if (T) T.enterCard(kit, banner, ctx.start + 0.05, { y: -24, rx: 0, d: 0.45 });
      else kit.tl.fromTo(banner, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, ctx.start + 0.05);
    }
    (s.lines || []).forEach((l, i, all) => {
      const line = h("div", "hook-line", MotionKit.richText(l.text), box);
      const words = [...line.childNodes].flatMap((n) => (n.nodeType === 3 ? n.textContent.trim().split(/\s+/).filter(Boolean).map((w) => [w, false]) : [[n.textContent, true]]));
      line.innerHTML = words.map(([w, em]) => `<span class="w rv${em ? " em" : ""}">${esc(w)}</span>`).join(" ");
      const t = itemAt(ctx, l, i, all.length);
      if (T) {
        // từ khoá: đập xuống có lực đàn hồi; chữ dẫn: trồi qua mask từng từ
        const ems = [...line.querySelectorAll(".w.em")];
        const rest = [...line.querySelectorAll(".w")].filter((w) => !w.classList.contains("em"));
        // Tween trên chính các .w.rv: enterText(line) chỉ bật khung dòng, các từ .rv vẫn ẩn → hook vô hình (21/12).
        if (rest.length) kit.tl.fromTo(rest, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.42, ease: E.out, stagger: 0.035, immediateRender: false }, t);
        if (ems.length) T.enterHero(kit, ems, t + 0.08, { from: 1.55 });
      } else {
        kit.tl.fromTo(line.querySelectorAll(".w"), { autoAlpha: 0, y: 28, scale: 0.985 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: E.out, stagger: 0.045, immediateRender: false }, t);
      }
    });
    if (s.sub) {
      const pill = h("div", "kraft-pill rv", esc(s.sub.text), box);
      kit.tl.fromTo(pill, { autoAlpha: 0, clipPath: "inset(0% 0% 100% 0%)", y: 6 }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.46, ease: E.inOut, immediateRender: false }, ctx.at(s.sub.at, ctx.start + 2));
    }
  });

  MotionKit.registerScene("label", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg) background(el, ctx, s.bg, { holdAfterClip: true });
    h("div", "shade soft", null, el);
    const lab = h("div", "jar-label rv", `<div class="jl-top">${esc(s.top || "")}</div><div class="jl-title">${MotionKit.richText(s.title || "")}</div><div class="jl-bottom">${esc(s.bottom || "")}</div>`, el);
    // a printed sheet: wipe up from the bottom edge instead of popping in
    kit.tl.fromTo(lab, { autoAlpha: 0, clipPath: "inset(100% 0% 0% 0%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.52, ease: E.inOut, immediateRender: false }, ctx.at(s.at?.label, ctx.start + 0.2) - 0.12);
    if (s.stamp) stamp(kit, h("div", "stamp rv", `<span>${esc(s.stamp)}</span>`, el), ctx.at(s.at?.stamp, ctx.start + 2) + 0.2);
  });

  MotionKit.registerScene("photo", (el, s, ctx) => {
    const { kit } = ctx;
    const frame = h("div", "photo-frame", null, el);
    if (T) T.enterCard(kit, frame, ctx.start + 0.04, { y: 54, rx: 10, d: 0.6 });

    // Lớp 1 (midground, V5 §2.3): một từ/khoá lớn nằm SAU lưng khung ảnh, trôi chậm ngược hướng
    // camera. Đây là thứ tạo chiều sâu rẻ nhất — mắt thấy 3 lớp thay vì một tấm phẳng.
    const bgWordText = String((s.tag && s.tag.text) || (s.notes && s.notes[0] && s.notes[0].text) || "").trim();
    if (T && bgWordText) {
      const bw = h("div", "bg-word", esc(bgWordText.split(/\s+/).slice(0, 2).join(" ")), el);
      bw.style.cssText = "position:absolute;left:-4%;right:-4%;top:22%;z-index:1;font-size:190px;font-weight:900;line-height:.95;" +
        "letter-spacing:-4px;color:rgba(20,16,10,.10);text-transform:uppercase;pointer-events:none;text-align:center";
      kit.tl.fromTo(bw, { autoAlpha: 0, y: 40, scale: 1.08 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
      kit.tl.to(bw, { y: -34, duration: Math.max(1.4, ctx.end - ctx.start), ease: "sine.inOut" }, ctx.start + 0.9);
    }
    // Hero 3D: nếu có clip xoay 3D (tools/blender-turntable.sh xuất ra) thì đặt làm lớp chủ thể.
    const turntable = window.MEDIA && window.MEDIA.turntable;
    if (T && turntable && ctx.start < 0.01) {
      const vid = document.createElement("video");
      vid.src = turntable;
      vid.muted = true; vid.playsInline = true; vid.autoplay = false;
      vid.style.cssText = "position:absolute;left:10%;right:10%;bottom:6%;width:80%;z-index:5;pointer-events:none;filter:drop-shadow(0 24px 40px rgba(0,0,0,.35))";
      el.appendChild(vid);
      T.enterHero(kit, vid, ctx.start + 0.6, { from: 0.74, y: 30 });
      T.ringSweep(kit, vid, ctx.start + 1.2);
    }
    // Lớp 2.5D (V5 §2.3): chủ thể đã tách nền (tools/vfx/popout.py) nổi lên TRƯỚC khung thẻ,
    // phóng vượt viền + viền sáng ring sweep. Không có cutout thì bỏ qua, cảnh vẫn như bản 2D.
    const pop = (window.MEDIA && window.MEDIA.popouts || [])[0];
    if (pop && T) {
      const cut = h("img", "popout", null, el);
      cut.src = pop.src;
      cut.alt = "";
      cut.style.cssText = "position:absolute;left:6%;right:6%;bottom:-4%;width:88%;height:auto;z-index:4;pointer-events:none;filter:drop-shadow(0 26px 34px rgba(0,0,0,.35))";
      T.enterHero(kit, cut, ctx.start + 0.5, { from: 0.82, y: 34 });
      T.ringSweep(kit, cut, ctx.start + 1.05);
      kit.tl.fromTo(cut, { y: 0 }, { y: -14, duration: Math.max(1.2, ctx.end - ctx.start - 1.2), ease: "sine.inOut", immediateRender: false }, ctx.start + 1.2);
    }
    (s.photos || []).forEach((p, i) => {
      const img = h("img", i ? "bg rv" : "bg", null, frame);
      img.src = p.src;
      const t0 = i ? ctx.at(p.at, ctx.start + 2) : ctx.start;
      if (i) {
        kit.tl.set(img, { autoAlpha: 0 }, 0);
        // blur bridges the two states: without it the eye sees two photos overlapping, not one surface changing
        kit.tl.fromTo(img, { autoAlpha: 0, filter: "blur(6px)" }, { autoAlpha: 1, filter: "blur(0px)", duration: 0.5, ease: E.soft, immediateRender: false }, t0);
      }
      kenBurns(kit, img, t0, ctx.end, p.pan);
    });
    h("div", "shade top", null, el);
    nameTag(el, s, ctx);
    notes(el, s, ctx);
    // Magnifier Zoom (V5 §2.2): phóng vào điểm tâm ảnh đúng mốc word-anchor thứ hai.
    if (T) {
      const focal = (window.MEDIA && window.MEDIA.images && window.MEDIA.images[0] && window.MEDIA.images[0].focal) || [50, 45];
      const anchorWord = (s.notes && s.notes[1] && s.notes[1].at) || (s.tag && s.tag.at);
      const tm = ctx.at(anchorWord, ctx.start + 1.9);
      T.magnifier(kit, frame.querySelector("img"), tm, focal, { scale: 1.35, rest: 1.12 });
    }
  });

  MotionKit.registerScene("illus", (el, s, ctx) => {
    const { kit } = ctx;
    const art = h("img", "illus rv", null, el);
    art.src = s.src;
    kit.tl.fromTo(art, { autoAlpha: 0, y: 26, rotation: 1.5, scale: 0.985 }, { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: E.out, immediateRender: false }, ctx.start + 0.1);
    kit.tl.to(art, { y: -10, duration: Math.max(1, ctx.end - ctx.start), ease: "sine.inOut" }, ctx.start + 0.7);
    illusNote(el, s, ctx);
    nameTag(el, s, ctx);
    notes(el, s, ctx);
  });

  MotionKit.registerScene("howto", (el, s, ctx) => {
    const { kit } = ctx;
    sectionHeader(el, s, ctx);
    const art = h("img", "howto-art rv", null, el);
    art.src = s.src;
    enter(kit, art, ctx.start + 0.26, { y: 22, s: 0.99, d: 0.5 });
    illusNote(el, s, ctx, "howto-note");
    const row = h("div", "chips", null, el);
    (s.steps || []).forEach((st, i, all) => {
      const chip = h("div", "chip rv", `<b>${esc(st.n)}</b><span>${esc(st.text)}</span>`, row);
      enter(kit, chip, itemAt(ctx, st, i, all.length) - 0.06, { y: 18, s: 0.985, d: 0.4 });
    });
  });

  MotionKit.registerScene("tips", (el, s, ctx) => {
    const { kit } = ctx;
    sectionHeader(el, s, ctx);
    const area = h("div", "area tips-area", null, el);
    const card = h("div", "card checklist rv", null, area);
    if (T) T.enterCard(kit, card, ctx.start + 0.3, { y: 64, rx: 14, d: 0.62 });
    else enter(kit, card, ctx.start + 0.3, { y: 24, s: 0.99, d: 0.44 });
    ((s.card || {}).items || []).forEach((it, i, all) => {
      const rowEl = h("div", "check-row rv", `<div class="box">${stroke(TICK, { w: 8, color: "var(--leaf)" })}</div><span>${esc(it.text)}</span>`, card);
      const t = itemAt(ctx, it, i, all.length);
      enter(kit, rowEl, t - 0.1, { x: -18, y: 0, s: 0.99, d: 0.36 });
      kit.draw(rowEl.querySelector("path"), t + 0.14, 0.3);
    });
    if (s.photo) {
      const pol = h("div", "polaroid rv", `<img src="${esc(s.photo)}" alt="">`, el);
      enter(kit, pol, ctx.start + 0.55, { y: 34, s: 0.985, d: 0.5 });
    }
  });

  MotionKit.registerScene("offer", (el, s, ctx) => {
    const { kit } = ctx;
    if (s.bg) background(el, ctx, s.bg);
    h("div", "shade", null, el);
    const t = ctx.at(s.at?.price, ctx.start + 0.8);
    // Video có thể không nêu giá: thiếu price và per thì không vẽ tag rỗng.
    const hasPrice = typeof s.price === "number" || Boolean(s.per);
    if (hasPrice) {
      const tag = h("div", "price-tag rv", `<div class="pt-num"></div><div class="pt-per">${esc(s.per || "")}</div>`, el);
      if (T) T.enterHero(kit, tag, t - 0.34, { from: 1.4 });
      else enter(kit, tag, t - 0.34, { y: 26, s: 0.99, d: 0.46 });
      const out = tag.querySelector(".pt-num");
      const show = (v) => `${Math.round(v).toLocaleString("vi-VN")}${s.unit || ""}`;
      if (typeof s.price === "number") {
        if (T) T.counterRoll(kit, out, t, s.price, show);
        else {
          const box = { v: 0 };
          kit.tl.set(out, { textContent: show(0) }, 0);
          kit.tl.to(box, { v: s.price, duration: 0.85, ease: E.soft, onUpdate: () => (out.textContent = show(box.v)) }, t);
        }
        // vệt sáng quét qua thẻ giá ngay sau khi số chốt
        if (T) T.sheen(kit, tag, t + 0.8);
      } else out.textContent = s.price || "";
    }
    if (s.stamp) stamp(kit, h("div", "stamp offer-stamp rv", `<span>${esc(s.stamp)}</span>`, el), t + 0.42);
    const icon = `<svg viewBox="0 0 24 24" width="38" height="38" aria-hidden="true"><path d="M4 5h16v10H9l-5 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
    const cta = h("div", "cta rv", `${icon}<span>${esc(s.cta || "")}</span>`, el);
    const tc = ctx.at(s.at?.cta, ctx.start + 2.5);
    enter(kit, cta, tc, { y: 18, s: 0.98, d: 0.42 });
    // a press-like pulse, 2.5% — enough to read as "tap", not enough to wobble the frame
    for (let k = tc + 0.9; k < ctx.end - 1.2; k += kit.T.beatLen * 4) kit.bump(cta, k, 1.025);
  });

  const board = window.STORYBOARD?.scenes || [];
  numbered = board.filter((s) => s.no).length;

  window.FarmScenes = {
    // the label opens over the still-running clip, so it cuts in; every other scene uses a paper move
    pickTransition: (spec, i, prev) => {
      if (i === 0 || spec.type === "label") return "none";
      // 4 kiểu ăn khớp hình học (V5 §2.4): vuốt giấy, xuyên qua con số, nhấc lên, quất ngang camera,
      // lật thẻ. Không lặp lại kiểu vừa dùng để mắt không thấy hai lần giống nhau liền nhau.
      const cycle = spec.transition ? [spec.transition] : ["sweep", "zoomThrough", "lift", "whipPan", "flipMorph", "splitWipe"];
      let k = cycle[i % cycle.length];
      if (k === prev) k = cycle[(i + 1) % cycle.length];
      return k;
    },
    transitions: {
      none: (el, t) => window.__timelines.main.set(el, { autoAlpha: 1 }, t),
      // a sheet of paper sliding across: clip-path, not a moving box (compositor-only, no reflow)
      sweep: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.62, ease: E.inOut, immediateRender: false }, t),
      lift: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 0, y: 34, scale: 0.995 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: E.soft, immediateRender: false }, t),
      turn: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, rotationY: 10, transformPerspective: 2400, transformOrigin: "0% 50%" }, { autoAlpha: 1, rotationY: 0, duration: 0.55, ease: E.soft, immediateRender: false }, t),
      // Phóng xuyên qua con số: cảnh mới mở ra từ phía trong (0.28s), không phải trượt tới.
      zoomThrough: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 0, scale: 0.55, filter: "blur(6px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.3, ease: "power4.out", immediateRender: false }, t),
      // Quất ngang camera: vào từ mép, kéo giãn trục X 1.06 rồi trả về — đọc như tay quay nhanh.
      whipPan: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, xPercent: 42, scaleX: 1.06, filter: "blur(4px)" }, { autoAlpha: 1, xPercent: 0, scaleX: 1, filter: "blur(0px)", duration: 0.34, ease: "power4.out", immediateRender: false }, t),
      // Lật thẻ: nửa vòng quanh trục dọc, mép trái làm bản lề.
      flipMorph: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 0, rotationY: -78, transformPerspective: 1800, transformOrigin: "0% 50%" }, { autoAlpha: 1, rotationY: 0, duration: 0.52, ease: "expo.out", immediateRender: false }, t),
      // Split-screen wipe: mở từ đường giữa ra hai phía (trên/xuống), đọc như hai nửa khung hình tách ra.
      splitWipe: (el, t) => window.__timelines.main.fromTo(el, { autoAlpha: 1, clipPath: "polygon(0% 50%, 100% 50%, 100% 50%, 0% 50%)" }, { autoAlpha: 1, clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.5, ease: "expo.inOut", immediateRender: false }, t),
    },
    // exits are faster than entrances; a paper move keeps the old sheet until the new one covers it
    outro: (el, t1, next) => {
      const tl = window.__timelines.main;
      if (next === "none") tl.set(el, { autoAlpha: 0 }, t1);
      else if (next === "sweep") tl.set(el, { autoAlpha: 0 }, t1 + 0.62); // the new sheet has covered it by then
      else if (next === "zoomThrough") tl.to(el, { scale: 1.6, autoAlpha: 0, duration: 0.26, ease: "power3.in" }, t1);
      else if (next === "whipPan") tl.to(el, { xPercent: -38, autoAlpha: 0, duration: 0.22, ease: "power3.in" }, t1);
      else if (next === "flipMorph") tl.to(el, { rotationY: 78, autoAlpha: 0, transformPerspective: 1800, transformOrigin: "100% 50%", duration: 0.3, ease: "power2.in" }, t1);
      else if (next === "splitWipe") tl.to(el, { clipPath: "polygon(0% 50%, 100% 50%, 100% 50%, 0% 50%)", duration: 0.34, ease: "expo.inOut" }, t1);
      else tl.to(el, { autoAlpha: 0, duration: 0.18, ease: E.in }, t1 + 0.02); // fade: leave before the new one arrives
    },
  };
})();

