// The drifting photo wall of the finale: four tall columns of the shop's pictures moving in opposite directions while
// the whole wall pushes in. Built from window.__PROMO products; adds its tweens to the scene timeline it is given, so
// the finale composition keeps one timeline. Deterministic (no random), nothing is fetched.
(function () {
  const COLS = 4, W = 300, GAP = 24, H = 540;
  const LOOK = {
    "night-block": { radius: 16, tilt: -7, from: 1.2, to: 1.34, drift: 1100, ease: "none", shadow: "0 18px 40px rgba(0,0,0,.55)" },
    "pastel-band": { radius: 44, tilt: -4, from: 1.1, to: 1.2, drift: 800, ease: "none", shadow: "0 18px 40px rgba(0,0,0,.25)" },
    "pop-sticker": { radius: 40, tilt: 3, from: 1.08, to: 1.18, drift: 820, ease: "none", shadow: "8px 10px 0 rgba(29,16,48,.9)", border: "10px solid #ffffff" },
    "editorial-mono": { radius: 0, tilt: 0, from: 1.0, to: 1.07, drift: 560, ease: "power1.inOut", shadow: "none", gray: true },
    "soft-luxe": { radius: 30, tilt: 0, from: 1.0, to: 1.09, drift: 520, ease: "power1.inOut", shadow: "0 30px 70px rgba(70,48,24,.28)" },
  };

  // Every picture of every product, cut-outs and photos, in a fixed interleaved order (never the same product twice in a row)
  const picturePool = () => {
    const per = PP.products().map((p) => (p.photos || []).slice());
    const out = [];
    for (let i = 0; per.some((l) => i < l.length); i++) for (const l of per) if (i < l.length) out.push(l[i]);
    return out;
  };

  PP.buildWall = (host, tl, { duration }) => {
    const look = PP.look();
    const L = LOOK[look] || LOOK["night-block"];
    const pool = picturePool();
    const wall = document.createElement("div");
    const width = COLS * W + (COLS - 1) * GAP;
    wall.style.cssText = `position:absolute;left:${(1080 - width) / 2}px;top:0;width:${width}px;height:1920px;transform-origin:50% 50%;`;
    host.appendChild(wall);
    const tint = [PP.cssVar("--c3"), PP.cssVar("--c1"), PP.cssVar("--c2"), PP.cssVar("--c4"), PP.cssVar("--cream")];
    const tiles = [];
    for (let c = 0; c < COLS; c++) {
      const col = document.createElement("div");
      const y0 = -(620 + (c % 2 ? 0 : 340));
      col.style.cssText = `position:absolute;left:${c * (W + GAP)}px;top:0;width:${W}px;height:3800px;`;
      // tiles stack down the column: tall for photos, short for cut-outs (a side-on shoe in a tall tile would be tiny)
      let y = 0;
      for (let r = 0; y < 3700; r++) {
        const pic = pool.length ? pool[(c * 2 + r * 3) % pool.length] : null;
        const h = pic && pic.kind === "photo" ? H : 330;
        const tile = document.createElement("div");
        const bg = look === "night-block" ? "linear-gradient(160deg,var(--t6-surface),color-mix(in srgb,var(--t6-accent) 22%,var(--t6-paper)))"
          : look === "soft-luxe" ? "linear-gradient(160deg,#f1e9dc,#decdb4)" : tint[(c + r) % tint.length];
        const frame = look === "editorial-mono" ? "#e6e4de" : bg;
        tile.style.cssText = `position:absolute;left:0;top:${y}px;width:${W}px;height:${h}px;border-radius:${L.radius}px;overflow:hidden;background:${frame};box-shadow:${L.shadow};${L.border ? `border:${L.border};` : ""}`;
        if (pic) {
          const im = PP.img(tile, pic.src, "");
          im.style.cssText = (pic.kind === "photo" ? "width:100%;height:100%;object-fit:cover;" : "width:100%;height:100%;object-fit:contain;padding:14px;") + (L.gray && pic.kind === "photo" ? "filter:grayscale(1) contrast(1.05);" : "");
        }
        col.appendChild(tile); tiles.push(tile);
        y += h + GAP;
      }
      wall.appendChild(col);
      const dir = c % 2 ? 1 : -1;
      tl.fromTo(col, { y: y0 }, { y: y0 + dir * L.drift, duration, ease: L.ease }, 0);
    }
    gsap.set(wall, { rotation: L.tilt });
    if (look === "pop-sticker") tiles.forEach((t, i) => gsap.set(t, { rotation: i % 2 ? 1.6 : -1.6 })); // slightly crooked stickers
    tl.fromTo(wall, { scale: L.from }, { scale: L.to, duration, ease: "none" }, 0);
    // tiles pop in from the middle of the screen outwards
    tl.fromTo(tiles, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.6, ease: "expo.out", stagger: { amount: 0.7, from: "center" } }, 0.05);
    return wall;
  };
})();
