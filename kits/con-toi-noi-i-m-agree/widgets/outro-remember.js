// Outro "remember" (English learning): a big sticky note "Remember:" with the takeaway words, the two closing lines
// under it, and the parrot cheering. Fields: outro.line3 (on the note), line1, line2, credit. THEME.outroHeader.
(function () {
  const K = window.ExplainerKit;
  const { tl, h, fadeUp, show } = K;
  K.css(`
    .or-note { position: absolute; left: 130px; top: 300px; width: 820px; height: 560px; box-sizing: border-box; padding: 70px 60px;
      background: var(--surface, var(--hl)); border-radius: 4px 4px 40px 4px; box-shadow: 10px 16px 0 var(--shadow); transform: rotate(2deg); display: block; }
    .or-note::before { content: ""; position: absolute; left: 50%; top: -26px; width: 220px; height: 52px; margin-left: -110px;
      background: rgba(255,255,255,0.65); border: 2px solid rgba(0,0,0,0.08); transform: rotate(-3deg); }
    .or-head { font: 400 64px/1.1 var(--font-display); color: var(--accent); }
    .or-main { margin-top: 50px; font: 400 76px/1.2 var(--font-display); color: var(--ink); text-align: center; }
    .or-lines { position: absolute; left: 60px; right: 60px; top: 960px; text-align: center; display: block; }
    .or-l1 { font: 400 70px/1.15 var(--font-display); color: var(--ink); }
    .or-l2 { margin-top: 12px; font: 400 56px/1.2 var(--font-display); color: var(--muted); }
    .or-mascot { position: absolute; left: 400px; top: 1250px; width: 280px; }
  `);
  K.registerHook("outro", "remember", (stage, { S, T, s, at }) => {
    const outro = h("div", "scene", stage);
    show(outro, s.start);
    const note = h("div", "or-note", outro);
    h("div", "or-head", note, T.outroHeader || "Remember:");
    const main = h("div", "or-main", note, S.outro.line3);
    const lines = h("div", "or-lines", outro);
    const l1 = h("div", "or-l1", lines, S.outro.line1);
    const l2 = h("div", "or-l2", lines, S.outro.line2);
    const parrot = h("img", "mascot or-mascot", outro);
    parrot.src = `assets/mascot-${T.poses.outro}.png`;
    const credit = h("div", "credit", outro, S.outro.credit || "");
    tl.fromTo(note, { opacity: 0, scale: 0.6, rotation: 10 }, { opacity: 1, scale: 1, rotation: 2, duration: 0.55, ease: "back.out(1.7)" }, at(0.2));
    fadeUp(main, at(0.9), 0.5);
    fadeUp(l1, at(1.7), 0.5);
    fadeUp(l2, at(2.3), 0.5);
    tl.fromTo(parrot, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.6, ease: "back.out(1.6)" }, at(2.7));
    fadeUp(credit, at(3.4), 0.5, 10);
  });
})();
