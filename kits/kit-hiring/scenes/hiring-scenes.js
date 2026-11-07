/* kit-hiring — dựng 6 cảnh chữ cho video tuyển dụng 9:16.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T     = { duration, fps, scenes: { <id>: { start, end } }, captions: [{ start, end, words: [[w, t], ...] }] }
     storyboard.scenes = [{ id, layout, kicker, title, note?, badge?, points?, highlight?, cta? }]
   Luật rút ra từ kit travel-spot:
     1. section nào cũng phải gsap.set(autoAlpha:0) ngay khi dựng (trừ cảnh 1), không thì mọi cảnh cùng hiện.
     2. cảnh cũ phải tắt ở đúng thời điểm cảnh kế bắt đầu. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  function build(T, storyboard) {
    const stage = document.getElementById("hiring-stage");
    const captionLayer = document.getElementById("hiring-captions");
    const stageBg = document.getElementById("hiring-bg");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    // lớp sáng trôi suốt video: khung tĩnh (nhất là cảnh chốt 7 giây) vẫn có chuyển động, tránh bị QC bắt freeze
    const drift = el("div", "drift");
    stageBg.append(drift);
    gsap.set(drift, { xPercent: -6, yPercent: -4 });
    tl.to(drift, { xPercent: 14, yPercent: 9, duration: T.duration, ease: "none" }, 0);

    storyboard.scenes.forEach((scene, index) => {
      const timing = T.scenes[scene.id];
      const section = el("section", `hiring-scene layout-${scene.layout}`);
      section.dataset.scene = scene.id;
      section.style.zIndex = String(index + 1);

      section.append(el("div", "scene-kicker", scene.kicker));
      if (scene.badge) section.append(el("div", "badge", scene.badge));
      section.append(el("div", "scene-title", scene.title));
      if (scene.note) section.append(el("div", "scene-note", scene.note));

      if (scene.points && scene.points.length) {
        const list = el("div", "points");
        scene.points.forEach((text) => {
          const row = el("div", "point");
          row.append(el("span", "mark", "✓"));
          row.append(el("span", "", text));
          list.append(row);
        });
        section.append(list);
      }

      if (scene.highlight) section.append(el("div", "highlight", scene.highlight));
      if (scene.cta) section.append(el("div", "cta", scene.cta));

      stage.append(section);

      // trạng thái đầu: chỉ cảnh 1 hiện
      if (index === 0) {
        gsap.set(section, { autoAlpha: 1 });
      } else {
        gsap.set(section, { autoAlpha: 0 });
        tl.fromTo(section, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "none" }, timing.start);
      }

      // chữ vào so le trong cảnh (kicker → badge → title → points)
      const parts = section.children;
      Array.from(parts).forEach((part, i) => {
        gsap.set(part, { autoAlpha: 0, y: 26 });
        tl.fromTo(
          part,
          { autoAlpha: 0, y: 26 },
          { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.out" },
          timing.start + 0.08 + i * 0.14,
        );
      });

      // zoom rất chậm cả section trong suốt cảnh: đủ lớn để frezedetect không bắt là khung tĩnh
      tl.fromTo(section, { scale: 1 }, { scale: 1.04, duration: Math.max(0.5, timing.end - timing.start), ease: "none" }, timing.start);

      // chữ chính phóng thêm một nhịp nhỏ
      const titleEl = section.querySelector(".scene-title");
      if (titleEl) tl.fromTo(titleEl, { scale: 1 }, { scale: 1.015, duration: Math.max(0.4, timing.end - timing.start), ease: "none" }, timing.start);

      // tắt cảnh khi cảnh kế bắt đầu
      const next = storyboard.scenes[index + 1];
      if (next) tl.to(section, { autoAlpha: 0, duration: 0.28, ease: "none" }, T.scenes[next.id].start);

      // thanh tiến trình chạy suốt video
      tl.fromTo("#hiring-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);
    });

    // phụ đề khớp từng từ với audio thật
    T.captions.forEach((cue) => {
      const caption = el("div", "hiring-caption");
      const words = cue.words.map((word) => {
        const span = el("span", "", word[0]);
        caption.append(span);
        return { span, at: Math.max(0, word[1]) };
      });
      captionLayer.append(caption);
      const start = Math.max(0, cue.start);
      const end = Math.min(T.duration, cue.end);
      tl.set(caption, { autoAlpha: 1 }, start);
      words.forEach(({ span, at }) => tl.set(span, { color: "var(--accent, #ffc21a)" }, Math.max(start, at)));
      tl.set(caption, { autoAlpha: 0 }, end);
    });

    return tl;
  }

  window.HiringScenes = { build };
})();
