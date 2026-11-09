// Narrated explainer engine: builds the DOM from window.SCRIPT and one seekable timeline timed by window.PLAN
// (section starts/durations + word timings, see sync-narration.py). Fixed zones reused by every scene:
// title block, main card (drawn by a registered widget), "before" note, "after" note, mascot, caption band.
// Each theme picks its own signature from window.THEME: intro, scene transition, caption style, outro (hook files
// widgets/intro-*.js, transition-*.js, caption-*.js, outro-*.js); defaults are the robot-sketch ones.
(function () {
  const K = window.ExplainerKit;
  const { tl, h, clock, fadeUp, wipe } = K;
  const T = Object.assign({ titleImage: null, poses: { intro: "map", outro: "cheer" }, captionHighlight: "#a24d15",
    intro: "terminal", transition: "rise", caption: "pill", outro: "plank" }, K.theme);
  const S = window.SCRIPT;
  const P = window.PLAN;
  const sec = (id) => P.sections.find((x) => x.id === id);
  const stage = document.getElementById("stage");
  K.layout.setup();

  function titleBox(parent, text, badge) {
    const wrap = h("div", "title-box", parent);
    if (T.titleImage) h("img", "title-img", wrap).src = T.titleImage;
    h("div", "title-text", wrap, text);
    if (badge) h("div", "badge", parent, badge);
    return wrap;
  }

  // Themes with runtime.fitHooks keep their full-canvas intro/outro hooks; the layout fits them into the safe bounds.
  function hookStage(s) {
    if (!K.layout.enabled || !T.fitHooks) return stage;
    const box = h("div", "hook-fit", stage);
    K.layout.fitLater(() => K.layout.fitHook(box, s));
    return box;
  }

  // ---------- intro ----------
  const si = sec("intro");
  // script.json intro.hook.kind picks one of the extra intros a theme ships (theme.json "extra_hooks"); default = the theme's own.
  const introKind = (S.intro && S.intro.hook && S.intro.hook.kind) || T.intro;
  K.hook("intro", introKind)(hookStage(si), { S, T, s: si, at: clock(si, 7), titleBox });

  // ---------- scenes ----------
  const transition = K.hook("transition", T.transition);
  S.scenes.forEach((sc, i) => {
    const s = sec(`scene-${i + 1}`);
    const at = clock(s, 8);
    const root = h("div", `scene layout-${sc.layout || T.layout || "notes"}`, stage);
    root.dataset.section = `scene-${i + 1}`;
    // Per-scene palette swap (project data/style.json, kit-edition pilots only): a scene with no `style` keeps the
    // theme's own look untouched, so a default script.json (no scene ever sets `style`) renders byte-identical.
    if (sc.style) root.setAttribute("data-style", sc.style);
    K.show(root, s.start);
    const title = h("div", "scene-title", root);
    titleBox(title, sc.title, `${i + 1}/${S.scenes.length}`);
    tl.fromTo(title, K.layout.enabled ? { opacity: 0, y: 20, rotation: 0 } : { opacity: 0, y: -60, rotation: -3 },
      { opacity: 1, y: 0, rotation: 0, duration: 0.55, ease: K.layout.enabled ? "power2.out" : "back.out(1.6)" }, s.start);

    const card = h("div", "card", root);
    // Safe-zone themes bring the card in just before its first content (widgets start at 0.8) so it never sits empty.
    tl.fromTo(card, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }, at(K.layout.enabled ? 0.7 : 0.45));
    const w = sc.widget || {};
    if (sc.prop) {
      const prop = h("img", `prop prop-${w.kind}`, card);
      prop.src = `assets/prop-${sc.prop}.png`;
      fadeUp(prop, at(0.8), 0.5, 12);
    }
    const build = K.widgets[w.kind];
    if (!build) throw new Error(`Unknown widget kind "${w.kind}" in scene ${i + 1}. Installed: ${Object.keys(K.widgets).join(", ")}`);
    build(card, sc, at);

    const notes = K.layout.enabled ? h("div", "note-stack", root) : root;
    const before = h("div", "note note-before", notes);
    h("div", "note-label", before, S.labels.before);
    h("div", "note-text", before, sc.before);
    const dur = s.dur || 8;
    if (K.layout.enabled) tl.fromTo(title, { scale: 0.94 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, at(dur * 0.18));
    tl.fromTo(card, { boxShadow: "0 0 0 0 rgba(199,62,62,0)" }, { boxShadow: "0 0 0 10px rgba(199,62,62,0.18)", duration: 0.45, yoyo: true, repeat: 1, ease: "sine.inOut" }, at(dur * 0.43));
    wipe(before, at(dur * 0.30));
    const after = h("div", "note note-after", notes);
    h("div", "note-label accent", after, S.labels.after);
    h("div", "note-text", after, sc.after);
    if (K.layout.enabled) notes.dataset.field = "before/after";
    K.layout.fitLater(() => K.layout.fitFlow(notes, [...notes.querySelectorAll(".note-text")], notes.clientHeight, 28));
    wipe(after, at(dur * 0.56));
    const m = h("img", "mascot scene-mascot", root);
    m.src = `assets/mascot-${sc.pose}.png`;
    tl.fromTo(m, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.6)" }, at(sc.mascotAt != null ? sc.mascotAt : dur * 0.70)); // mascotAt (base seconds): a scene whose card leaves the right column empty can show the mascot earlier
    tl.fromTo(title, { rotation: -1.5 }, { rotation: -0.4, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, at(dur * 0.85));
    transition(root, s);
  });

  // ---------- outro ----------
  const so = sec("outro");
  const outroBox = hookStage(so);
  K.hook("outro", T.outro)(outroBox, { S, T, s: so, at: clock(so, 7), titleBox });
  // Nhịp cuối: outro giữ lâu nên cho GIẤY nền trôi chậm (camera pan trên giấy) — giấy không bị audit safe-zone,
  // nội dung đứng yên nên không đẩy chữ/ảnh ra ngoài khung an toàn.
  const paper = document.getElementById("paper");
  if (paper && so) {
    const total = so.start + so.dur;
    tl.fromTo(paper, { scale: 1.04, x: 0, y: 0 }, { scale: 1.10, x: -14, y: -10, duration: total, ease: "none" }, 0);
  }

  // ---------- captions: narration words -> lines of <= 30 chars with show/hide times; no narration -> none ----------
  const band = h("div", `captions captions-${T.caption}`, stage);
  const MAX_CHARS = 30;
  const lines = [];
  const chunkOpts = { max: MAX_CHARS, smart: T.captionChunk === "smart", noBreak: (S.captions && S.captions.noBreak) || [] };
  P.sections.forEach((s) => {
    const own = K.captionLines(s.words, chunkOpts);
    own.forEach((ln, k) => {
      const t0 = ln[0].t0 - 0.12;
      const t1 = k + 1 < own.length ? own[k + 1][0].t0 - 0.12 : ln[ln.length - 1].t1 + 0.35;
      lines.push({ words: ln, t0, t1, section: s.id });
    });
  });
  K.diagnostics.setCaptionCues(lines);
  if (lines.length) K.hook("caption", T.caption)(band, lines, T);

  window.ExplainerTimeline = tl;
  window.ExplainerReady = K.diagnostics.ready();
})();
