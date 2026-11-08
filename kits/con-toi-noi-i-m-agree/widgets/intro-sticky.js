// Intro "sticky" (English learning): the wrong sentence on a tilted sticky note gets struck out by a red marker and a
// big ✗ pops, the hook lines follow with a highlighter swipe, then the title note + subtitle. Fields: intro.prompt (the
// wrong sentence), line1, line2a, line2b (highlighted).
(function () {
  const K = window.ExplainerKit;
  const { tl, h, fadeUp, out, show } = K;
  K.css(`
    .ist-note { position: absolute; left: 150px; top: 250px; width: 780px; height: 400px; box-sizing: border-box; padding: 60px 50px;
      display: flex; align-items: center; justify-content: center; background: var(--hl); border-radius: 4px 4px 34px 4px;
      box-shadow: 8px 14px 0 var(--shadow); transform: rotate(-3deg); }
    .ist-note::before { content: ""; position: absolute; left: 50%; top: -24px; width: 200px; height: 48px; margin-left: -100px;
      background: rgba(255,255,255,0.65); border: 2px solid rgba(0,0,0,0.08); transform: rotate(2deg); }
    .ist-text { position: relative; font: 400 70px/1.15 var(--font-display); color: var(--ink); text-align: center; display: block;
      max-width: 100%; overflow-wrap: break-word; word-break: normal; hyphens: auto; }
    .ist-strike { position: absolute; left: 0; right: 0; top: 52%; height: 12px; border-radius: 6px; background: var(--bad);
      transform-origin: left center; transform: rotate(-3deg); display: block; }
    .ist-x { position: absolute; right: -40px; top: -60px; width: 130px; height: 130px; border-radius: 50%; border: 8px solid var(--bad);
      color: var(--bad); font: 700 84px/112px var(--font-display); text-align: center; background: var(--surface); display: block; }
    .ist-hook { position: absolute; left: 60px; right: 60px; top: 800px; text-align: center; display: block; }
    .ist-l1 { font: 400 92px/1.1 var(--font-display); color: var(--ink); }
    .ist-l2 { margin-top: 20px; font: 400 66px/1.2 var(--font-display); color: var(--ink); }
    .ist-hl { position: relative; display: inline-block; z-index: 0; }
    .ist-bar { position: absolute; left: -10px; right: -10px; bottom: 6px; height: 42%; background: var(--hl); z-index: -1;
      transform-origin: left center; display: block; }
    .ist-mascot { position: absolute; left: 80px; top: 1180px; width: 270px; }
  `);
  K.registerHook("intro", "sticky", (stage, { S, T, s, at, titleBox }) => {
    const intro = h("div", "scene", stage);
    show(intro, s.start);
    const note = h("div", "ist-note", intro);
    const text = h("div", "ist-text", note, S.intro.prompt);
    const strike = h("i", "ist-strike", text);
    const x = h("div", "ist-x", note, "✗");
    const hook = h("div", "ist-hook", intro);
    const l1 = h("div", "ist-l1", hook, S.intro.line1);
    const l2 = h("div", "ist-l2", hook);
    h("span", "", l2, `${S.intro.line2a} `);
    const hl = h("span", "ist-hl accent", l2, S.intro.line2b);
    const bar = h("i", "ist-bar", hl);
    const parrot = h("img", "mascot ist-mascot", intro);
    parrot.src = `assets/mascot-${T.poses.intro}.png`;
    const titleWrap = h("div", "intro-title", intro);
    titleBox(titleWrap, S.title);
    h("div", "intro-sub", titleWrap, S.subtitle || `${S.scenes.length} lỗi hay gặp`);

    tl.fromTo(note, { opacity: 0, scale: 0.7, rotation: -12 }, { opacity: 1, scale: 1, rotation: -3, duration: 0.5, ease: "back.out(1.7)" }, at(0.1));
    tl.fromTo(strike, { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: "power2.inOut" }, at(1.2));
    tl.fromTo(x, { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.4)" }, at(1.7));
    fadeUp(l1, at(2.2), 0.5);
    fadeUp(l2, at(2.7), 0.5);
    tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, at(3.1));
    tl.fromTo(parrot, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.6)" }, at(1.9));
    [note, hook, parrot].forEach((el) => out(el, at(4.2)));
    fadeUp(titleWrap, at(4.6), 0.6, 40);
    out(titleWrap, s.start + s.dur - 0.45);
  });
})();
