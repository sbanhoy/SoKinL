/* page-flip.js — Template `page-turn` cho kit kids-story (TASK DSH-04).
 *
 * Một cuốn sách 900x1560 trong khung 1080x1920: gáy bên trái, giấy kem, số trang + tên truyện in nhỏ ở chân.
 * Đơn vị trang là CỬA SỔ THỜI GIAN chứ không phải cảnh: cảnh 9-14s tự chia 1-2 trang, mỗi trang <= 28 từ,
 * cắt ở ranh giới cụm từ trong TIMING.captions nên không bao giờ cắt giữa từ.
 * Chữ trên trang = NGUYÊN VĂN lời đọc của đúng cửa sổ đó (bé nghe và đọc khớp nhau); dải karaoke #captions giữ nguyên.
 * Ảnh trang là ảnh dọc 9:16 (Flow / nano-pro 2K), tràn 62% chiều cao trang, chữ nằm dưới ảnh.
 * Lật trang: gấp 3D rotateY(-178deg), transform-origin left center, 0.85s power2.inOut, bóng đổ chạy theo mép giấy.
 *
 * Nguồn ảnh (theo thứ tự): spec.art.file -> spec.pages[i].art -> data/art.json (window.FLOW_ART) -> assets/illustrations/<sceneId>.png.
 * Thiếu ảnh thì trả cảnh về renderer cũ của kids-scenes.js (khối hình học SVG) — không bao giờ ra trang trắng.
 */
(function () {
  const esc = (s) => (window.TB && window.TB.esc ? window.TB.esc(s) : String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  const cfg = (window.TIMING && window.TIMING.aspect) || { width: 1080, height: 1920 };
  const TYPES = ["hook-character", "problem", "beat-1", "beat-2", "beat-3", "refrain", "moral", "credit"];

  /* ---------- 1. Chọn template: cờ KIT_TEMPLATE thắng mọi khai báo ---------- */
  function resolveTemplate(spec) {
    const flag = String(window.KIT_TEMPLATE || "").trim().toLowerCase();
    if (flag === "page-turn" || flag === "cinematic") return flag;
    if (spec && (spec.template === "page-turn" || spec.template === "cinematic")) return spec.template;
    const board = window.STORYBOARD || {};
    if (board.template === "page-turn" || board.template === "cinematic") return board.template;
    // data/template.json = {"default":"page-turn"} — mặc định của cả project.
    const proj = window.KIT_TEMPLATE_DEFAULT || (window.KIT_TEMPLATE_FILE && window.KIT_TEMPLATE_FILE.default);
    if (proj === "cinematic" || proj === "page-turn") return proj;
    return "page-turn";
  }

  /* ---------- 2. Dữ liệu Flow: build-timeline.mjs inject sẵn từ data/{art,flow-plan,template}.json ----------
   * Không fetch lúc render: file chưa có thì không có block, tránh 404 giả trong `hyperframes check`. */
  window.FLOW_ART = window.FLOW_ART || null;
  window.FLOW_PLAN = window.FLOW_PLAN || null;
  window.KIT_TEMPLATE_FILE = window.KIT_TEMPLATE_FILE || null;

  function artForScene(spec) {
    if (spec.art && typeof spec.art === "string") return spec.art;
    if (spec.art && spec.art.file) return spec.art.file;
    if (spec.pages && spec.pages[0] && spec.pages[0].art) return spec.pages[0].art;
    const images = (window.FLOW_ART && window.FLOW_ART.images) || null;
    if (Array.isArray(images)) {
      const hit = images.find((i) => i.id === spec.id || i.id === `img-${spec.id}` || String(i.file || "").includes(spec.id));
      return hit && hit.file ? hit.file : null; // art.json có nhưng chưa sinh cảnh này -> kids-scenes.js vẽ fallback
    }
    // Không có art.json: chỉ dùng ảnh đặt tay khi storyboard bật cờ `art` (tránh 404 hàng loạt).
    const board = window.STORYBOARD || {};
    if (board.art === true || typeof board.art === "string") {
      const base = typeof board.art === "string" ? board.art.replace(/\/$/, "") : "assets/illustrations";
      return `${base}/${spec.id}.png`;
    }
    return null;
  }

  /* ---------- 3. Chia cảnh thành trang (cửa sổ thời gian) ---------- */
  function wordsOfScene(sid) {
    const sc = window.TIMING && window.TIMING.scenes && window.TIMING.scenes[sid];
    if (!sc) return [];
    const out = [];
    for (const line of sc.lines || []) for (const w of line.words || []) out.push({ text: w[0], on: w[1], off: w[2] });
    return out;
  }

  function autoPages(spec, ctx) {
    const words = wordsOfScene(spec.id);
    if (!words.length) return [{ from: 0, to: 0, text: esc(spec.caption || spec.title || ""), start: ctx.start, end: ctx.end }];
    const span = Math.max(0.1, ctx.end - ctx.start);
    // cảnh 9-14s -> 1-2 trang; cảnh dày chữ thì thêm trang để mỗi trang <= 26 từ (chữ 34px vừa 4 dòng).
    const count = Math.max(span > 8.6 ? 2 : 1, Math.ceil(words.length / 26));
    const perPage = Math.ceil(words.length / count);
    const pages = [];
    let at = 0;
    for (let p = 0; p < count; p++) {
      const target = Math.min(words.length, at + Math.min(28, perPage));
      let end = target;
      // cắt ở ranh giới cụm: lùi về cuối cụm gần nhất có dấu câu, hoặc chỗ nghỉ >= 0.18s
      if (p < count - 1) {
        for (let i = Math.max(at + 1, target - 6); i <= Math.min(words.length - 1, target + 6); i++) {
          const gap = (words[i + 1] ? words[i + 1].on : ctx.end) - words[i].off;
          if (gap >= 0.18) {
            end = i + 1;
            break;
          }
        }
      }
      const slice = words.slice(at, end);
      if (!slice.length) break;
      pages.push({
        from: at,
        to: end - 1,
        text: slice.map((w) => w.text).join(" "),
        start: Math.max(ctx.start, slice[0].on - 0.25),
        end: p === count - 1 ? ctx.end : Math.min(ctx.end, slice[slice.length - 1].off + 0.35),
      });
      at = end;
      if (at >= words.length) break;
    }
    return pages;
  }

  function pagesOfScene(spec, ctx) {
    if (Array.isArray(spec.pages) && spec.pages.length) {
      const words = wordsOfScene(spec.id);
      return spec.pages.map((pg, i) => {
        const from = Math.max(0, Math.min(words.length - 1, Number(pg.fromWord) || 0));
        const to = Math.max(from, Math.min(words.length - 1, pg.toWord != null ? Number(pg.toWord) : from + 11));
        const slice = words.slice(from, to + 1);
        const even = (ctx.end - ctx.start) / spec.pages.length;
        return {
          from,
          to,
          text: pg.text || slice.map((w) => w.text).join(" "),
          art: pg.art,
          start: ctx.start + even * i,
          end: i === spec.pages.length - 1 ? ctx.end : ctx.start + even * (i + 1),
        };
      });
    }
    return autoPages(spec, ctx);
  }

  const capFirst = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  /* ---------- 4. Dựng + animation ---------- */
  function buildPageTurn(el, spec, ctx) {
    const { tl } = ctx.kit;
    const story = (window.BRAND && window.BRAND.name) || "Vườn Cổ Tích";
    const pages = pagesOfScene(spec, ctx);
    const art0 = artForScene(spec);
    el.setAttribute("data-layout-allow-overlap", "true");
    el.classList.add("is-page-turn");

    // Cấu trúc DOM khớp styles/page-turn.css (Fix #4): khung sách + gáy khâu chỉ + xấp giấy 3 lớp,
    // mỗi trang là một .storybook-sheet có mặt sau (.storybook-sheet-back) + vệt sáng cong + bóng hắt xuống trang dưới.
    el.innerHTML = `
      <div class="sb-wrap" data-layout-allow-overlap="true">
        <div class="sb-badge kids-badge badge-mint" data-layout-allow-overlap="true">${esc(spec.badge || "BÉ LẮNG NGHE NHÉ")}</div>
        <div class="storybook-frame" data-layout-allow-overlap="true">
          <div class="storybook-spine" aria-hidden="true"></div>
          <div class="sb-pages">
            ${pages
              .map((pg, i) => {
                const src = pg.art || (i === 0 ? art0 : artForScene(spec));
                return `
              <article class="storybook-sheet" data-i="${i}" data-layout-allow-overlap="true" style="z-index:${40 - i}">
                <div class="sb-front">
                  <div class="storybook-art-box">
                    <img class="sb-img" src="${esc(src || "")}" alt="" draggable="false">
                  </div>
                  <p class="storybook-page-text">${esc(capFirst(pg.text))}</p>
                  <div class="storybook-footer"><span class="sb-story">${esc(story)}</span><span class="sb-no">${i + 1} / ${pages.length}</span></div>
                </div>
                <span class="page-curl-highlight" aria-hidden="true"></span>
                <span class="storybook-sheet-back" aria-hidden="true"></span>
                <span class="page-under-shadow" aria-hidden="true"></span>
              </article>`;
              })
              .join("")}
          </div>
        </div>
      </div>`;

    const book = el.querySelector(".storybook-frame");
    const badge = el.querySelector(".sb-badge");
    const pageEls = [...el.querySelectorAll(".storybook-sheet")];

    tl.fromTo(badge, { autoAlpha: 0, y: -18 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start);
    tl.fromTo(book, { autoAlpha: 0, y: 24, scale: 0.985 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.62, ease: "power2.out", immediateRender: false }, ctx.start + 0.05);

    let prevFold = null; // mốc lật của trang trước -> trang dưới phải hiện sẵn ngay lúc đó
    pageEls.forEach((page, i) => {
      const pg = pages[i];
      const inAt = Math.max(ctx.start, pg.start);
      const foldAt = Math.max(inAt + 0.4, pg.end - 0.85);
      const isLast = i === pageEls.length - 1;

      // Trang 0 nằm trên cùng; các trang sau nằm DƯỚI (z thấp hơn) và chỉ hiện đúng lúc
      // trang phía trên bắt đầu lật — không phải lúc chính nó sắp lật (sẽ thành trang trắng).
      if (i > 0) {
        tl.set(page, { autoAlpha: 0 }, 0);
        tl.set(page, { autoAlpha: 1 }, (prevFold ?? inAt) - 0.04);
      } else {
        tl.fromTo(page, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power1.out", immediateRender: false }, inAt);
      }

      // Ken Burns rất nhẹ: trang sách đứng yên, ảnh trôi 2% để không thành slideshow.
      const img = page.querySelector(".sb-img");
      if (img) {
        tl.fromTo(img, { scale: 1 }, { scale: 1.02, duration: Math.max(1.2, pg.end - inAt), ease: "none", immediateRender: false }, inAt);
        // ảnh lỗi (chưa sinh) -> để lộ nền giấy + khối màu, không hiện icon vỡ ảnh
        tl.call(
          () => {
            const im = page.querySelector(".sb-img");
            if (im && (!im.complete || im.naturalWidth === 0)) page.classList.add("is-no-art");
          },
          null,
          inAt + 0.02,
        );
      }

      if (!isLast) {
        // Lật trang vật lý: gấp 3D quanh gáy trái, vệt sáng cong chạy trên giấy,
        // bóng hắt xuống tờ giấy mới đang chờ bên dưới rồi tan dần.
        // Mặt trước/mặt sau đổi nhau đúng lúc tờ giấy qua 90 độ (nửa thời gian ease power2.inOut)
        // — không dựa vào backface-visibility vì overflow:hidden làm phẳng 3D.
        const next = pageEls[i + 1];
        const front = page.querySelector(".sb-front");
        const backFace = page.querySelector(".storybook-sheet-back");
        const curl = page.querySelector(".page-curl-highlight");
        const underShadow = next ? next.querySelector(".page-under-shadow") : null;
        tl.set(page, { transformOrigin: "left center", transformPerspective: 1400 }, 0);
        tl.set(backFace, { autoAlpha: 0 }, 0);
        tl.to(page, { rotationY: -178, duration: 0.9, ease: "power2.inOut" }, foldAt);
        tl.set(front, { autoAlpha: 0 }, foldAt + 0.45);
        tl.set(backFace, { autoAlpha: 1 }, foldAt + 0.45);
        if (curl) {
          tl.fromTo(curl, { opacity: 0 }, { opacity: 0.55, duration: 0.34, ease: "power1.out", immediateRender: false }, foldAt);
          tl.to(curl, { opacity: 0, duration: 0.42, ease: "power1.in" }, foldAt + 0.38);
        }
        if (underShadow) {
          tl.fromTo(underShadow, { opacity: 0 }, { opacity: 0.62, duration: 0.3, ease: "power1.out", immediateRender: false }, foldAt + 0.06);
          tl.to(underShadow, { opacity: 0, duration: 0.55, ease: "power1.in" }, foldAt + 0.5);
        }
        tl.set(page, { autoAlpha: 0 }, foldAt + 0.9);
        tl.call(() => {
          const no = el.querySelector(".sb-no");
          if (no) no.textContent = `${i + 2} / ${pageEls.length}`;
        }, null, foldAt + 0.91);
        prevFold = foldAt;
      }
    });
  }

  /* ---------- 5. Bọc renderer: template page-turn, còn lại nhường bản cũ ---------- */
  const MK = window.MotionKit;
  const baseSet = {};
  TYPES.forEach((type) => {
    const prev = MK.getSceneRenderer(type);
    baseSet[type] = prev;
    MK.registerScene(type, (el, spec, ctx) => {
      const tpl = resolveTemplate(spec);
      if (tpl !== "page-turn") return prev ? prev(el, spec, ctx) : fallbackPlain(el, spec, ctx);
      if (!artForScene(spec)) return prev ? prev(el, spec, ctx) : fallbackPlain(el, spec, ctx);
      buildPageTurn(el, spec, ctx);
    });
  });

  function fallbackPlain(el, spec, ctx) {
    el.innerHTML = `<div class="pt-wrap"><p class="pt-text pt-text-solo">${esc(spec.caption || spec.title || "")}</p></div>`;
    ctx.kit.tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: "power1.out", immediateRender: false }, ctx.start);
  }

  window.KidsTemplate = Object.assign(window.KidsTemplate || {}, {
    resolve: resolveTemplate,
    artFor: artForScene,
    pagesOf: pagesOfScene,
    size: { width: cfg.width, height: cfg.height },
    baseRenderers: baseSet,
  });
})();
