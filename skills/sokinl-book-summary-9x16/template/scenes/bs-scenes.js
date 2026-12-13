/* bs-scenes.js: Renderers cho 4 nhịp của kit book-summary:
 * 1. hook (mở bằng 1 câu trích của sách, không mở bằng câu hỏi, tên tác giả + nguồn)
 * 2. stakes (nỗi đau người xem, 1 câu)
 * 3. idea (3 ý, mỗi ý: khái niệm + ví dụ + việc làm)
 * 4. action (1 việc làm trong 24h + CTA lưu + credit)
 */
(function () {
  const { esc, reg } = window.TB;

  // 1. HOOK scene (Mở bằng 1 câu trích của sách, ≤ 25 từ)
  reg("hook", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const quote = spec.quote || spec.text || "Trích dẫn sách";
    const author = spec.author || "Tác giả";
    const source = spec.source || spec.chapter || spec.page || "";
    const title = spec.title || "Tác phẩm";

    el.innerHTML = `
      <div class="bs-scene-wrap" data-layout-allow-overlap="true">
        <div class="bs-badge bs-badge-navy" data-layout-allow-overlap="true">TRÍCH DẪN ĐẮT GIÁ</div>
        <div class="bs-hook-card" data-layout-allow-overlap="true">
          <div class="bs-hook-quote" data-layout-allow-overlap="true">“${esc(quote)}”</div>
          <div class="bs-hook-meta" data-layout-allow-overlap="true">
            <div class="bs-hook-author" data-layout-allow-overlap="true">— ${esc(author)}</div>
            ${source ? `<div class="bs-hook-source" data-layout-allow-overlap="true">${esc(source)} · ${esc(title)}</div>` : `<div class="bs-hook-source" data-layout-allow-overlap="true">${esc(title)}</div>`}
          </div>
        </div>
      </div>
    `;

    const card = el.querySelector(".bs-hook-card");
    const badge = el.querySelector(".bs-badge");

    tl.fromTo(badge, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(card, { autoAlpha: 0, scale: 0.96, y: 20 }, { autoAlpha: 1, scale: 1.0, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
  });

  // 2. STAKES scene (Nỗi đau người xem)
  reg("stakes", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const tag = spec.tag || "THỰC TẾ CUỘC SỐNG";
    const stakes = spec.stakes || spec.text || "Nỗi đau bạn đang đối mặt";

    el.innerHTML = `
      <div class="bs-scene-wrap" data-layout-allow-overlap="true">
        <div class="bs-badge bs-badge-light" data-layout-allow-overlap="true">${esc(tag)}</div>
        <div class="bs-stakes-card" data-layout-allow-overlap="true">
          <div class="bs-stakes-icon" data-layout-allow-overlap="true">⚡</div>
          <div class="bs-stakes-text" data-layout-allow-overlap="true">${esc(stakes)}</div>
        </div>
      </div>
    `;

    const card = el.querySelector(".bs-stakes-card");
    const badge = el.querySelector(".bs-badge");

    tl.fromTo(badge, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(card, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
  });

  // 3. IDEA scene (1 trong 3 ý: Khái niệm + Ví dụ + Việc làm)
  reg("idea", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const n = spec.n || 1;
    const numLabel = spec.numLabel || `Ý 0${n} / 03`;
    const concept = spec.concept || "";
    const example = spec.example || "";
    const action = spec.action || "";

    el.innerHTML = `
      <div class="bs-scene-wrap" data-layout-allow-overlap="true">
        <div class="bs-idea-card" data-layout-allow-overlap="true">
          <div class="bs-idea-header" data-layout-allow-overlap="true">
            <span class="bs-idea-num" data-layout-allow-overlap="true">${esc(numLabel)}</span>
            <span class="bs-idea-tag" data-layout-allow-overlap="true">Tóm tắt cốt lõi</span>
          </div>
          <div class="bs-idea-block block-concept" data-layout-allow-overlap="true">
            <div class="bs-block-label" data-layout-allow-overlap="true">💡 Khái niệm</div>
            <div class="bs-block-text" data-layout-allow-overlap="true">${esc(concept)}</div>
          </div>
          <div class="bs-idea-block block-example" data-layout-allow-overlap="true">
            <div class="bs-block-label" data-layout-allow-overlap="true">🔍 Ví dụ thực tế</div>
            <div class="bs-block-text" data-layout-allow-overlap="true">${esc(example)}</div>
          </div>
          <div class="bs-idea-block block-action" data-layout-allow-overlap="true">
            <div class="bs-block-label" data-layout-allow-overlap="true">⚡ Hành động ngay</div>
            <div class="bs-block-text" data-layout-allow-overlap="true">${esc(action)}</div>
          </div>
        </div>
      </div>
    `;

    const card = el.querySelector(".bs-idea-card");
    const blocks = el.querySelectorAll(".bs-idea-block");

    tl.fromTo(card, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ctx.start);
    blocks.forEach((b, i) => {
      tl.fromTo(b, { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, ctx.start + 0.15 + i * 0.12);
    });
  });

  // 4. ACTION scene (Hành động 24h + CTA lưu + Credit)
  reg("action", (el, spec, ctx) => {
    const { tl } = ctx.kit;
    el.setAttribute("data-layout-allow-overlap", "true");
    const tag = spec.tag || "HÀNH ĐỘNG 24H TỚI";
    const doThis = spec.doThis || spec.action || "Thực hiện ngay hôm nay";
    const cta = spec.cta || "Lưu video để áp dụng nhé";
    const bookTitle = spec.bookTitle || spec.title || "Tác phẩm";
    const author = spec.author || "Tác giả";

    el.innerHTML = `
      <div class="bs-scene-wrap" data-layout-allow-overlap="true">
        <div class="bs-badge bs-badge-navy" data-layout-allow-overlap="true">${esc(tag)}</div>
        <div class="bs-action-card" data-layout-allow-overlap="true">
          <div class="bs-action-box" data-layout-allow-overlap="true">
            <div class="bs-action-title" data-layout-allow-overlap="true">Việc cần làm hôm nay</div>
            <div class="bs-action-content" data-layout-allow-overlap="true">${esc(doThis)}</div>
          </div>
          <div class="bs-action-cta" data-layout-allow-overlap="true">🔖 ${esc(cta)}</div>
          <div class="bs-action-footer" data-layout-allow-overlap="true">Nguồn sách: <b>${esc(bookTitle)}</b> — ${esc(author)}</div>
        </div>
      </div>
    `;

    const card = el.querySelector(".bs-action-card");
    const badge = el.querySelector(".bs-badge");

    tl.fromTo(badge, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(card, { autoAlpha: 0, scale: 0.96, y: 20 }, { autoAlpha: 1, scale: 1.0, y: 0, duration: 0.55, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);
  });
})();
