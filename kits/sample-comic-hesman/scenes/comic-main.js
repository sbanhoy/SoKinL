/* comic-main.js: wires the comic world around the storyboard scenes: universe cross-fades per scene, sunburst,
 * skyline, halftone tone pulses, misregistration kicks on beats, cut flashes + speed lines, glitch/dots/flip/slam
 * transitions, drop hits, the comic-book HUD, captions, signature. Call ComicTheme.build(kit). */
(function () {
  const { on2, skyline } = window.CX;
  const UNIVERSES = ["cyan", "sun", "punk", "red"];
  const ROTATION = ["slam", "glitch", "dots", "flip"];

  function transitions(kit) {
    const { tl, shake } = kit;
    return {
      none: (el, t) => tl.set(el, { autoAlpha: 1 }, t),
      slam: (el, t) => (tl.fromTo(el, { autoAlpha: 1, scale: 1.3 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "power4.in", immediateRender: false }, t), shake(t + 0.25, 0.7)),
      glitch: (el, t) => {
        tl.fromTo(el, { autoAlpha: 1, x: -40 }, { autoAlpha: 1, x: 0, duration: 0.28, ease: "steps(6)", immediateRender: false }, t);
        tl.fromTo("#glitch-bars", { opacity: 1 }, { opacity: 0, duration: 0.28, ease: "steps(4)", immediateRender: false }, t);
        tl.fromTo(document.documentElement, { "--rx": "22px" }, { "--rx": "0px", duration: 0.3, ease: "steps(5)", immediateRender: false }, t);
      },
      dots: (el, t) => {
        // the wipe layer only exists while it runs, so it never counts as covering text
        tl.set("#dots-wipe", { visibility: "visible" }, t - 0.2);
        tl.to("#dots-wipe", { "--r": "34px", duration: 0.2, ease: "steps(4)" }, t - 0.2);
        tl.set(el, { autoAlpha: 1 }, t);
        tl.to("#dots-wipe", { "--r": "0px", duration: 0.26, ease: "steps(5)" }, t);
        tl.set("#dots-wipe", { visibility: "hidden" }, t + 0.27);
      },
      flip: (el, t) => tl.fromTo(el, { autoAlpha: 1, rotationY: 88, transformPerspective: 1800, transformOrigin: "0% 50%" },
        { autoAlpha: 1, rotationY: 0, duration: 0.42, ease: on2("power3.out", 0.42), immediateRender: false }, t),
      fade: (el, t) => tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.0, ease: "power1.inOut", immediateRender: false }, t),
    };
  }

  function build(kit) {
    const { T, tl, B, isKick, beatAt, flash, shake, $, $$ } = kit;
    MotionKit.brand(kit);
    $("#skyline").innerHTML = skyline(3);
    // glitch bars: three coloured slices at seeded heights
    const r = kit.rng(5);
    ["#19d3ff", "#ff2e9a", "#ffd21f"].forEach((c) => $("#glitch-bars").insertAdjacentHTML("beforeend", `<i style="top:${Math.round(r() * 1700)}px;background:${c}"></i>`));

    const board = window.STORYBOARD.scenes;
    const { features } = MotionKit.buildStoryboard(kit, {
      host: "#stage",
      featureTypes: ["power"],
      transitions: transitions(kit),
      // the drop statement enters behind a halftone dots wipe (a hard flash cut read as an edit glitch)
      pickTransition: (spec, i, prev) =>
        i === 0 ? "none" : spec.type === "outro" ? "fade" : spec.type === "statement" ? "dots" : ROTATION.filter((k) => k !== prev && k !== "dots")[i % 3],
      outro: (el, t1) => tl.set(el, { autoAlpha: 0 }, t1),
      onCut: (t, i) => {
        if (!i) return;
        const kick = isKick(beatAt(t));
        flash(t, kick ? 0.45 : 0.2);
        tl.fromTo("#speed", { opacity: kick ? 0.9 : 0.5 }, { opacity: 0, duration: 0.45, ease: "steps(5)", immediateRender: false }, t);
      },
    });

    // worlds: each scene picks a universe (spec.universe or a rotation), cover/statement/outro show the skyline
    let current = "night";
    board.forEach((spec, i) => {
      const sc = T.scenes[spec.id];
      if (!sc) return;
      const uni = spec.universe || (spec.type === "outro" || spec.type === "cover" ? "night" : UNIVERSES[i % UNIVERSES.length]);
      if (uni !== current) {
        tl.to(`#u-${current}`, { opacity: 0, duration: 0.2 }, sc.start);
        tl.to(`#u-${uni}`, { opacity: 1, duration: 0.2 }, sc.start);
        current = uni;
      }
      const sky = spec.skyline ?? ["cover", "statement", "outro"].includes(spec.type);
      tl.set("#skyline", { opacity: sky ? 1 : 0 }, sc.start);
      if (spec.type === "outro") tl.to("#rays", { opacity: 0.06, duration: 1.5 }, sc.start);
    });

    // drops: big flash, shake, full speed lines
    T.drops.map(B).forEach((t) => {
      flash(t, 0.85);
      shake(t, 1.3);
      tl.fromTo("#speed", { opacity: 1 }, { opacity: 0, duration: 0.8, ease: "steps(8)", immediateRender: false }, t);
    });

    // beat texture: misregistration kick every other beat, tone pulse, rays turning, stage pulse on downbeats
    for (let n = 0; B(n) < T.duration && n < T.outroBeat; n++) {
      if (!isKick(n)) continue;
      if (n % 2 === 0) tl.fromTo(document.documentElement, { "--rx": "7px" }, { "--rx": "0px", duration: 0.25, ease: "steps(3)", immediateRender: false }, B(n));
      tl.fromTo("#tone", { opacity: 0.34, scale: 1.03 }, { opacity: 0.22, scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, B(n));
    }
    tl.to("#rays", { rotation: 140, duration: T.duration, ease: "none" }, 0);
    tl.to("#tags", { backgroundPositionX: "-360px", duration: T.duration, ease: "none" }, 0);
    kit.beatPulse("#pulse", 0.012);

    // HUD: "<BRAND> COMICS / No. 03 / 05" from the first to the last power
    if (features.length) {
      const hud = $("#hud");
      $(".strip", hud).textContent = `${((window.BRAND || {}).hudLabel || "").toUpperCase()} COMICS`;
      $(".count", hud).innerHTML = `<small>No.</small> <b>01</b><small> / ${String(features.length).padStart(2, "0")}</small>`;
      features.forEach(() => $(".segs", hud).append(Object.assign(document.createElement("div"), { className: "seg" })));
      const first = T.scenes[features[0].id];
      const last = T.scenes[features.at(-1).id];
      kit.tl.fromTo(hud, { autoAlpha: 0, rotation: 12 }, { autoAlpha: 1, rotation: 2, duration: 0.3, ease: on2("back.out(2)", 0.3), immediateRender: false }, first.start + 0.15);
      tl.set(hud, { autoAlpha: 0 }, last.end);
      features.forEach((f, i) => {
        const t = T.scenes[f.id].start + 0.1;
        tl.set($("b", hud), { textContent: String(i + 1).padStart(2, "0") }, t);
        tl.set($$(".seg", hud)[i], { attr: { "data-on": "1" } }, t);
      });
    }

    MotionKit.captions(kit);
    kit.finish({ fadeOut: 0.8 });
  }

  window.ComicTheme = { build };
})();
