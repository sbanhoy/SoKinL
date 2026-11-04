// Shared helpers for every profile-intro scene (loaded once by index.html, before any sub-composition mounts).
// Data comes from window.__PROFILE (data/profile.json) and window.__SLOTS (scene timing), both injected into
// index.html by scripts/build-profile.mjs — scenes never fetch anything at render time.
// Scenes build and register their timeline synchronously (a sub-composition timeline registered later is never
// bound). Only text fitting waits for fonts: it runs at once and again when the theme fonts have loaded, which is
// safe because font size never feeds a tween (every tween animates transforms/opacity).
(function () {
  const root = () => document.getElementById("root");
  const cssVar = (name) => getComputedStyle(root()).getPropertyValue(name).trim();
  // First family of a CSS font stack ("Be Vietnam Pro", sans-serif -> Be Vietnam Pro)
  const family = (name) => cssVar(name).split(",")[0].replace(/["']/g, "").trim();

  const fitJobs = [];
  let fontsLoaded = null;
  const loadFonts = () => {
    if (fontsLoaded) return fontsLoaded;
    const faces = [["--serif", "500"], ["--serif", "700"], ["--serif", "italic 500"], ["--sans", "900"], ["--sans", "500"], ["--mono", "400"], ["--mono", "700"]]
      .map(([v, w]) => `${w} 40px "${family(v)}"`);
    fontsLoaded = document.fonts
      ? Promise.all(faces.map((f) => document.fonts.load(f, "Aăâđêôơư").catch(() => null))).then(() => document.fonts.ready)
      : Promise.resolve();
    fontsLoaded.then(() => fitJobs.forEach((job) => job()));
    return fontsLoaded;
  };

  const measure = (text, { base, min, maxWidth, weight, fontVar }) => {
    const hf = window.__hyperframes;
    if (!(hf && hf.fitTextFontSize && text)) return base;
    const r = hf.fitTextFontSize(text, { fontFamily: family(fontVar), fontWeight: weight, maxWidth, baseFontSize: base, minFontSize: min });
    return Math.min(base, r.fontSize || base);
  };

  const PI = {
    profile: () => window.__PROFILE || {},
    slots: () => window.__SLOTS || { scenes: [] },
    slot: (id) => (window.__SLOTS?.scenes || []).find((s) => s.id === id) || { start: 0, duration: 0 },
    family,

    // Seeded PRNG (mulberry32): random-looking layouts that render identically every frame.
    rnd(seed) {
      let s = seed | 0;
      return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },

    // Letters as composed graphemes (NFC) so Vietnamese stacked marks never split from their letter.
    chars: (text) => Array.from(String(text || "").normalize("NFC")),

    // Fill el with one <span class="ch"> per letter (spaces become .sp) for mask-rise animations.
    splitChars(el, text) {
      el.textContent = "";
      for (const c of PI.chars(text)) {
        const s = document.createElement("span");
        if (c === " ") s.className = "sp";
        else { s.className = "ch"; s.textContent = c; }
        el.appendChild(s);
      }
      return Array.from(el.querySelectorAll(".ch"));
    },

    // Shrink one or more single-line texts until the widest fits maxWidth (never grows past base); a group shares
    // one size so words set together read as one line of type. Re-runs once the fonts have loaded.
    fit(els, { base, min = Math.round(base * 0.45), maxWidth, weight = 900, fontVar = "--sans", texts } = {}) {
      const list = Array.isArray(els) ? els : [els];
      const job = () => {
        const size = Math.min(...list.map((el, i) => measure((texts && texts[i]) ?? el.textContent, { base, min, maxWidth, weight, fontVar })));
        for (const el of list) el.style.fontSize = `${size}px`;
      };
      job();
      fitJobs.push(job);
      loadFonts();
    },
  };
  window.PI = PI;
})();
