/* fr-scenes.js: Renderers cho 7 cảnh của kit food-recipe:
 * 1. hero (ảnh món thành phẩm full-bleed, frame 0 — bắt buộc)
 * 2. meta (chip "N bước · X phút · Y người")
 * 3. step1 (số bước lớn + câu ≤12 từ + định lượng + thời gian)
 * 4. step2 (số bước lớn + câu ≤12 từ + định lượng + thời gian)
 * 5. step3 (số bước lớn + câu ≤12 từ + định lượng + thời gian)
 * 6. finale (ảnh món góc khác + "ăn nóng")
 * 7. cta ("Lưu để nấu")
 */
(function () {
  const { esc, reg } = window.TB;

  // 1. HERO scene (Frame 0 full bleed)
  reg("hero", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const photo = spec.photo || (Array.isArray(spec.photos) ? spec.photos[0] : null) || "assets/media/dish-hero.jpg";
    const tag = spec.tag || "CÔNG THỨC 3 BƯỚC";
    const dish = spec.dish || spec.title || "Món ăn ngon";
    const sub = spec.sub || "30 GIÂY VÀO BẾP";

    el.innerHTML = `
      <div class="fr-hero-fullbleed" data-layout-allow-overlap="true">
        <img src="${esc(photo)}" class="fr-hero-img" alt="${esc(dish)}" data-layout-allow-overflow="true" data-layout-allow-overlap="true">
        <div class="fr-hero-overlay" data-layout-allow-overlap="true"></div>
      </div>
      <div class="fr-hero-content" data-layout-allow-overlap="true">
        <div class="fr-badge fr-badge-red">${esc(tag)}</div>
        <h1 class="fr-hero-title">${esc(dish)}</h1>
        <div class="fr-hero-sub">${esc(sub)}</div>
      </div>
    `;

    const img = el.querySelector(".fr-hero-img");
    const content = el.querySelector(".fr-hero-content");

    tl.set(img, { autoAlpha: 1, scale: 1.0 }, 0);
    tl.to(img, { scale: 1.06, duration: ctx.end - ctx.start, ease: "none" }, ctx.start);
    tl.fromTo(content, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
  });

  // 2. META scene
  reg("meta", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const dish = spec.dish || "";
    const steps = spec.steps || 3;
    const minutes = spec.minutes || 10;
    const servings = spec.servings || 2;
    const chip = spec.chip || `${steps} BƯỚC · ${minutes} PHÚT · ${servings} NGƯỜI`;

    el.innerHTML = `
      <div class="fr-scene-wrap" data-layout-allow-overlap="true">
        ${dish ? `<div class="fr-dish-header"><span class="fr-dish-name">${esc(dish)}</span></div>` : ""}
        <div class="fr-meta-card" data-layout-allow-overlap="true">
          <div class="fr-meta-mainchip">${esc(chip)}</div>
          <div class="fr-meta-grid">
            <div class="fr-meta-item item-step">
              <div class="fr-meta-icon">🍳</div>
              <div class="fr-meta-val">${steps} Bước</div>
              <div class="fr-meta-lbl">Quy trình</div>
            </div>
            <div class="fr-meta-item item-time">
              <div class="fr-meta-icon">⏱</div>
              <div class="fr-meta-val">${minutes} Phút</div>
              <div class="fr-meta-lbl">Nấu nhanh</div>
            </div>
            <div class="fr-meta-item item-servings">
              <div class="fr-meta-icon">👥</div>
              <div class="fr-meta-val">${servings} Người</div>
              <div class="fr-meta-lbl">Khẩu phần</div>
            </div>
          </div>
        </div>
      </div>
    `;

    const card = el.querySelector(".fr-meta-card");
    const header = el.querySelector(".fr-dish-header");
    const items = el.querySelectorAll(".fr-meta-item");

    if (header) tl.fromTo(header, { autoAlpha: 0, y: -15 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(card, { autoAlpha: 0, y: 25 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.05);
    tl.fromTo(items, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.35, stagger: 0.1, ease: "back.out(1.5)", immediateRender: false }, ctx.start + 0.2);
  });

  // Helper cho các bước step1, step2, step3
  function renderStep(el, spec, ctx, stepNum) {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const title = spec.title || `BƯỚC ${stepNum}`;
    const text = spec.text || "";
    const quantity = spec.quantity || "";
    const time = spec.time || "";

    el.innerHTML = `
      <div class="fr-scene-wrap" data-layout-allow-overlap="true">
        <div class="fr-step-card" data-layout-allow-overlap="true">
          <div class="fr-step-top">
            <div class="fr-step-number">${String(stepNum).padStart(2, "0")}</div>
            <div class="fr-step-badge">${esc(title)}</div>
          </div>
          <div class="fr-step-text">${esc(text)}</div>
          <div class="fr-step-details">
            ${quantity ? `
              <div class="fr-pill fr-pill-quantity">
                <span class="fr-pill-icon">⚖️</span>
                <span class="fr-pill-text">${esc(quantity)}</span>
              </div>
            ` : ""}
            ${time ? `
              <div class="fr-pill fr-pill-time">
                <span class="fr-pill-icon">⏱</span>
                <span class="fr-pill-text">${esc(time)}</span>
              </div>
            ` : ""}
          </div>
        </div>
      </div>
    `;

    const num = el.querySelector(".fr-step-number");
    const badge = el.querySelector(".fr-step-badge");
    const txt = el.querySelector(".fr-step-text");
    const pills = el.querySelectorAll(".fr-pill");

    tl.fromTo(num, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "back.out(1.7)", immediateRender: false }, ctx.start);
    tl.fromTo(badge, { autoAlpha: 0, x: -15 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
    tl.fromTo(txt, { autoAlpha: 0, y: 15 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ctx.start + 0.15);
    if (pills.length) {
      tl.fromTo(pills, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.12, ease: "power2.out", immediateRender: false }, ctx.start + 0.25);
    }
  }

  reg("step1", (el, spec, ctx) => renderStep(el, spec, ctx, spec.n || 1));
  reg("step2", (el, spec, ctx) => renderStep(el, spec, ctx, spec.n || 2));
  reg("step3", (el, spec, ctx) => renderStep(el, spec, ctx, spec.n || 3));

  // 6. FINALE scene
  reg("finale", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const photo = spec.photo || (Array.isArray(spec.photos) && spec.photos[1] ? spec.photos[1] : (spec.photos?.[0] || "assets/media/dish-finale.jpg"));
    const callout = spec.callout || "Ăn nóng với cơm";
    const dish = spec.dish || "Món ngon hoàn thành";
    const tip = spec.tip || "";

    el.innerHTML = `
      <div class="fr-finale-wrap" data-layout-allow-overlap="true">
        <div class="fr-finale-photo-box" data-layout-allow-overlap="true">
          <img src="${esc(photo)}" class="fr-finale-img" alt="${esc(dish)}" data-layout-allow-overflow="true" data-layout-allow-overlap="true">
          <div class="fr-finale-overlay" data-layout-allow-overlap="true"></div>
        </div>
        <div class="fr-finale-card" data-layout-allow-overlap="true">
          <div class="fr-badge fr-badge-hot">${esc(callout)}</div>
          <div class="fr-finale-title">${esc(dish)}</div>
          ${tip ? `<div class="fr-finale-tip" data-layout-allow-overlap="true"><span class="fr-tip-ico">💡</span> ${esc(tip)}</div>` : ""}
        </div>
      </div>
    `;

    const img = el.querySelector(".fr-finale-img");
    const card = el.querySelector(".fr-finale-card");

    tl.fromTo(img, { scale: 1.0 }, { scale: 1.05, duration: ctx.end - ctx.start, ease: "none" }, ctx.start);
    tl.fromTo(card, { autoAlpha: 0, y: 25 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.15);
  });

  // 7. CTA scene
  reg("cta", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const action = spec.action || "Lưu để nấu";
    const sub = spec.sub || "Thử ngay tối nay nhé!";
    const brandName = window.BRAND?.name || "Bếp 30 Giây";
    const brandTagline = window.BRAND?.tagline || "Món ngon 3 bước mỗi ngày";

    el.innerHTML = `
      <div class="fr-scene-wrap fr-cta-wrap" data-layout-allow-overlap="true">
        <div class="fr-cta-card" data-layout-allow-overlap="true">
          <div class="fr-cta-icon-box">🔖</div>
          <h2 class="fr-cta-title">${esc(action)}</h2>
          <p class="fr-cta-sub">${esc(sub)}</p>
          <div class="fr-cta-brand">
            <div class="fr-brand-name">${esc(brandName)}</div>
            <div class="fr-brand-tagline">${esc(brandTagline)}</div>
          </div>
        </div>
      </div>
    `;

    const card = el.querySelector(".fr-cta-card");
    const icon = el.querySelector(".fr-cta-icon-box");

    tl.fromTo(card, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: "back.out(1.4)", immediateRender: false }, ctx.start);
    tl.fromTo(icon, { rotation: -15 }, { rotation: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
  });
})();
