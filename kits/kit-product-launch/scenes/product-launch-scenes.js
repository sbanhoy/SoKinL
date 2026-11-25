/* kit-product-launch — teaser ra mắt 15 giây, 9:16.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end, lines } }, captions: [{ start, end, words: [[w, t], ...] }] }
     storyboard.scenes = [{ id, layout, kicker, title, note?, badge?, points?, cta? }]
   Năm nhịp cố định (playbook §3): hook pain → friction → reveal + lợi ích → giá → 1 CTA.
   Luật: chỉ cảnh 1 hiện lúc dựng, cảnh cũ tắt đúng lúc cảnh kế bắt đầu, mỗi cảnh có chuyển động nền. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  function build(T, storyboard) {
    const stage = document.getElementById("pl-stage");
    const captionLayer = document.getElementById("pl-captions");
    const stageBg = document.getElementById("pl-bg");
    const pips = Array.from(document.querySelectorAll("#pl-rail .pip"));
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const drift = el("div", "drift");
    stageBg.append(drift);
    gsap.set(drift, { xPercent: -8, yPercent: -6 });
    tl.to(drift, { xPercent: 12, yPercent: 11, duration: T.duration, ease: "none" }, 0);

    // 15 giây: pip chạy theo cảnh, không dùng thanh tiến trình liền (nhịp 5 bước đọc được)
    pips.forEach((pip, i) => {
      gsap.set(pip, { scaleX: 0 });
      if (i >= storyboard.scenes.length) pip.style.display = "none"; // cảnh được bỏ khi người bán không nêu ý
    });

    storyboard.scenes.forEach((scene, index) => {
      const timing = T.scenes[scene.id];
      const section = el("section", `pl-scene layout-${scene.layout}`);
      section.dataset.scene = scene.id;
      section.style.zIndex = String(index + 1);

      section.append(el("div", "scene-kicker", scene.kicker));
      section.append(el("div", "scene-title", scene.title));
      if (scene.note) section.append(el("div", "scene-note", scene.note));
      if (scene.badge) section.append(el("div", "badge", scene.badge));

      if (scene.points && scene.points.length) {
        const list = el("div", "points");
        scene.points.forEach((text, i) => {
          const row = el("div", "point");
          row.append(el("span", "idx", String(i + 1)));
          row.append(el("span", "", text));
          list.append(row);
        });
        section.append(list);
      }
      if (scene.cta) section.append(el("div", "cta", scene.cta));

      stage.append(section);

      if (index === 0) {
        gsap.set(section, { autoAlpha: 1 });
      } else {
        gsap.set(section, { autoAlpha: 0 });
        tl.fromTo(section, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.24, ease: "none" }, timing.start);
      }

      // chữ vào nhanh hơn kit khác: 0,10 s mỗi cụm, tổng vào xong trước 0,7 s
      Array.from(section.children).forEach((part, i) => {
        gsap.set(part, { autoAlpha: 0, y: 34 });
        tl.fromTo(part, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.34, ease: "power3.out" },
          timing.start + 0.06 + i * 0.1);
      });

      // giá nảy một nhịp: đúng cảnh bán hàng, mắt phải dừng ở con số
      const badgeEl = section.querySelector(".badge");
      if (badgeEl) {
        tl.fromTo(badgeEl, { scale: 0.86 }, { scale: 1, duration: 0.26, ease: "back.out(2.4)" }, timing.start + 0.42);
        tl.to(badgeEl, { scale: 1.02, duration: Math.max(0.3, timing.end - timing.start - 0.6), ease: "none" }, timing.start + 0.7);
      }

      tl.fromTo(section, { scale: 1.02 }, { scale: 1, duration: Math.max(0.4, timing.end - timing.start), ease: "none" }, timing.start);

      if (pips[index]) {
        tl.fromTo(pips[index], { scaleX: 0, backgroundColor: "rgba(255,246,236,.16)" },
          { scaleX: 1, backgroundColor: "#ff7a1a", duration: Math.min(0.5, Math.max(0.2, timing.end - timing.start)), ease: "power2.out" },
          timing.start);
      }

      const next = storyboard.scenes[index + 1];
      if (next) tl.to(section, { autoAlpha: 0, duration: 0.22, ease: "none" }, T.scenes[next.id].start);
    });

    T.captions.forEach((cue) => {
      const caption = el("div", "pl-caption");
      const words = cue.words.map((word) => {
        const span = el("span", "", word[0]);
        caption.append(span);
        return { span, at: Math.max(0, word[1]) };
      });
      captionLayer.append(caption);
      const start = Math.max(0, cue.start);
      const end = Math.min(T.duration, cue.end);
      tl.set(caption, { autoAlpha: 1 }, start);
      words.forEach(({ span, at }) => tl.set(span, { color: "var(--accent, #ff7a1a)" }, Math.max(start, at)));
      tl.set(caption, { autoAlpha: 0 }, end);
    });

    return tl;
  }

  window.ProductLaunchScenes = { build };
})();
