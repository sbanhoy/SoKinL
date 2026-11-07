/* cinematic-scenes.js — Template `cinematic` cho kit kids-story (TASK DSH-04).
 *
 * Dựng như phim hoạt hình: ảnh tràn khung, không khung sách.
 *  - Camera Ken Burns 3-5% + parallax 2 lớp (hậu cảnh mờ trôi ngược chiều tiền cảnh), hướng trôi theo diễn biến:
 *    xuống khi cảnh buồn/căng, lên khi cảnh vui/reo.
 *  - Cảnh `impressive: true` chèn clip Veo i2v: độ dài chọn theo cảnh (4|6|8s, <= 80% thời lượng cảnh),
 *    cắt vào ở 25% cảnh để cao trào nằm giữa cảnh. Clip mute, VO + nhạc giữ nguyên.
 *  - Chữ on-screen tối thiểu: badge + karaoke (bỏ pill caption trùng với karaoke).
 *  - Chỉ 1-2 cảnh/truyện bật clip; mặc định TẮT để không tốn credit.
 *
 * File này bọc renderer hiện có (kids-scenes.js -> page-flip.js) nên load SAU page-flip.js trong index.html.
 */
(function () {
  const esc = (s) => (window.TB && window.TB.esc ? window.TB.esc(s) : String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  const TYPES = ["hook-character", "problem", "beat-1", "beat-2", "beat-3", "refrain", "moral", "credit"];
  const DOWN_SCENES = new Set(["problem", "moral", "credit"]);
  const CLIP_CHOICES = [8, 6, 4];

  const resolveTemplate = (spec) => (window.KidsTemplate && window.KidsTemplate.resolve ? window.KidsTemplate.resolve(spec) : "page-turn");

  function artForScene(spec) {
    if (window.KidsTemplate && window.KidsTemplate.artFor) return window.KidsTemplate.artFor(spec);
    return (spec.art && (spec.art.file || spec.art)) || `assets/illustrations/${spec.id}.png`;
  }

  // Clip chỉ dùng khi cảnh khai báo impressive + có đường dẫn; mặc định không tốn credit.
  function clipForScene(spec, sceneLen) {
    if (spec.impressive !== true) return null;
    const declared = (spec.motion && spec.motion.clip) || null;
    const videos = (window.FLOW_ART && window.FLOW_ART.videos) || [];
    const hit = videos.find((v) => v.id === spec.id || String(v.file || "").includes(spec.id));
    const src = declared || (hit && hit.file) || null;
    if (!src) return null;
    const maxByScene = CLIP_CHOICES.find((d) => d <= sceneLen * 0.8); // 4|6|8s, <= 80% cảnh
    return maxByScene ? { src, duration: maxByScene } : null;
  }

  function buildCinematic(el, spec, ctx) {
    const { tl } = ctx.kit;
    const sceneLen = Math.max(0.5, ctx.end - ctx.start);
    const art = artForScene(spec);
    const dir = (spec.motion && spec.motion.camera) || (DOWN_SCENES.has(spec.type) ? "down" : "up");
    const dz = dir === "down" ? 1 : -1; // >0: trôi xuống (nặng, buồn) | <0: trôi lên (nhẹ, vui)
    const clip = clipForScene(spec, sceneLen);
    const badge = spec.badge || (spec.type === "moral" ? "BÀI HỌC CHO BÉ" : "BÉ LẮNG NGHE NHÉ");

    el.setAttribute("data-layout-allow-overlap", "true");
    el.classList.add("is-cinematic");
    el.innerHTML = `
      <figure class="cn-frame" data-layout-allow-overlap="true">
        <div class="cn-bg" style="background-image:url('${esc(art || "")}')" aria-hidden="true"></div>
        <img class="cn-fg" src="${esc(art || "")}" alt="" draggable="false">
        ${clip ? `<video class="cn-clip" src="${esc(clip.src)}" muted playsinline preload="auto" data-duration="${clip.duration}"></video>` : ""}
        <div class="cn-veil" aria-hidden="true"></div>
        <div class="cn-grain" aria-hidden="true"></div>
      </figure>
      <div class="cn-badge kids-badge badge-mint" data-layout-allow-overlap="true">${esc(badge)}</div>`;

    const frame = el.querySelector(".cn-frame");
    const bg = el.querySelector(".cn-bg");
    const fg = el.querySelector(".cn-fg");

    tl.fromTo(frame, { autoAlpha: 0, scale: 1.02 }, { autoAlpha: 1, scale: 1, duration: 0.55, ease: "power1.out", immediateRender: false }, ctx.start);
    tl.fromTo(el.querySelector(".cn-badge"), { autoAlpha: 0, y: -18 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ctx.start + 0.1);

    // Ken Burns 3-5%: ảnh chính 1.04 -> 1.085, đẩy theo hướng kể.
    // Ảnh Flow có viền giấy ~15% trên/dưới + 4% hai bên; 1.40 phóng đúng vào khung tranh, không lộ viền.
    tl.fromTo(fg, { scale: 1.4, y: 0 }, { scale: 1.44, y: 18 * dz, duration: sceneLen, ease: "none", immediateRender: false }, ctx.start);
    // Parallax lớp sau: mờ, trôi ngược chiều, chậm hơn, +8% scale để không hở mép.
    tl.fromTo(bg, { scale: 1.18, y: -10 * dz }, { scale: 1.24, y: 26 * dz, duration: sceneLen, ease: "none", immediateRender: false }, ctx.start);

    // Ảnh lỗi -> giữ nền giấy, không hiện icon vỡ ảnh.
    tl.call(
      () => {
        if (fg && (!fg.complete || fg.naturalWidth === 0)) el.classList.add("is-no-art");
      },
      null,
      ctx.start + 0.03,
    );

    // Clip Veo: vào ở 25% cảnh, seek theo timeline (deterministic khi render từng frame).
    const video = el.querySelector(".cn-clip");
    if (video && clip) {
      const at = ctx.start + sceneLen * 0.25;
      const dur = Math.min(clip.duration, sceneLen * 0.8);
      tl.set(video, { autoAlpha: 0 }, 0);
      tl.fromTo(video, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: "power1.out", immediateRender: false }, at);
      tl.fromTo(video, { currentTime: 0 }, { currentTime: dur, duration: dur, ease: "none", immediateRender: false }, at);
      tl.to(video, { autoAlpha: 0, duration: 0.32, ease: "power1.in" }, at + dur - 0.32);
      tl.call(() => {
        try {
          video.pause();
        } catch {}
      }, null, at + dur);
    }
  }

  /* Karaoke của kit vốn màu chữ đậm cho nền giấy sáng; trên nền ảnh tràn khung thì phải đảo sang chữ sáng.
   * Chỉ đảo khi CẢ VIDEO chạy template cinematic (project default), để bản page-turn không bị mất tương phản. */
  if (resolveTemplate({}) === "cinematic") document.documentElement.dataset.template = "cinematic";

  /* Bọc renderer: cinematic thì dựng mới, còn lại nhường nguyên chuỗi phía trước (page-turn -> kids fallback). */
  const MK = window.MotionKit;
  TYPES.forEach((type) => {
    const prev = MK.getSceneRenderer(type);
    MK.registerScene(type, (el, spec, ctx) => {
      if (resolveTemplate(spec) !== "cinematic") return prev ? prev(el, spec, ctx) : undefined;
      buildCinematic(el, spec, ctx);
    });
  });
})();
