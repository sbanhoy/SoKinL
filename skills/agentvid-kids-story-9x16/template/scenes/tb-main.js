/* tb-main.js: wires the tech-brief theme (TB.build(kit)).
 * One continuous stage, no hard cuts: the dark background with its teal glow never changes (the glow drifts +-40 px over the whole video),
 * a scene change fades the old board out (opacity + scale .98, .35 s) while the new board rises 14 px (power2.out, .5 s).
 * Layers: #stage-bg < #stage (boards) < #hdr (kept headers) < #wordmark < #captions < #fade. Scene renderers: tb-scene-*.js. */
(function () {
  function build(kit) {
    const { tl, T } = kit;
    MotionKit.brand(kit);
    const wm = document.getElementById("wordmark");
    // wordmark = [logo image] + name. Default SoKinL Studio brand: wordmark + logo. Buyer brand with a logo: logo (48 px high) + name,
    // or the logo alone when brand.json has "wordmarkLogoOnly": true. wordmarkMulti (one colour per letter) applies to the name.
    if (wm) {
      const B = window.BRAND || {};
      const name = B.name ?? wm.textContent;
      const style = document.getElementById("root")?.dataset.style;
      const logo = TB.brandLogo(B, style);
      const nameHtml = window.STORYBOARD?.wordmarkMulti ? [...name].map((c) => `<i>${TB.esc(c)}</i>`).join("") : TB.esc(name);
      if (logo) {
        wm.classList.add("has-logo");
        wm.innerHTML = `<img class="wm-logo" src="${TB.esc(logo)}" alt="">` + (B.wordmarkLogoOnly === true ? "" : `<span class="wm-name">${nameHtml}</span>`);
      } else if (window.STORYBOARD?.wordmarkMulti) wm.innerHTML = nameHtml;
    }
    const accent = window.STORYBOARD?.accent;
    if (accent) document.documentElement.style.setProperty("--accent", accent);
    tl.fromTo("#glow", { x: -40, y: -26 }, { x: 40, y: 26, duration: T.duration, ease: "none", immediateRender: false }, 0);
    tl.fromTo("#wordmark", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power1.out", immediateRender: false }, 0.1);

    const rise = (el, t) => tl.fromTo(el, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, t);
    MotionKit.buildStoryboard(kit, {
      host: "#stage",
      transitions: {
        none: (el, t) => tl.set(el, { autoAlpha: 1 }, t),
        rise,
        fade: (el, t) => tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power1.inOut", immediateRender: false }, t),
      },
      outro: (el, t1) => tl.to(el, { autoAlpha: 0, scale: 0.98, duration: 0.35, ease: "power1.in" }, Math.max(0, t1 - 0.12)),
      pickTransition: () => "rise",
    });
    if (window.STORYBOARD?.captions !== false) TB.captions(kit); // "captions": false = no caption line (reference whiteboard videos have none)
    TB.mascot(kit);
    kit.finish({ fadeIn: 0.3, fadeOut: 0.9 });
  }
  window.TB.build = build;
})();
