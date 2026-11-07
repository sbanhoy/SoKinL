/* kit-myth-busting — dựng các cảnh gỡ hiểu lầm, 9:16.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T     = { duration, fps, scenes: { <id>: { start, end, lines } }, captions: [{ start, end, words: [[w, t], ...] }] }
     storyboard.scenes = [{ id, layout, kicker, title, note?, badge?, rumor?, evidence?, claim?, source?, cta? }]
   Luật rút ra từ kit travel-spot (giữ nguyên, đừng bỏ):
     1. section nào cũng phải gsap.set(autoAlpha:0) ngay khi dựng (trừ cảnh 1), không thì mọi cảnh cùng hiện.
     2. cảnh cũ phải tắt ở đúng thời điểm cảnh kế bắt đầu.
     3. mỗi cảnh phải có chuyển động nền (zoom chậm + drift), nếu không qc báo freeze. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  function build(T, storyboard) {
    const stage = document.getElementById("mb-stage");
    const captionLayer = document.getElementById("mb-captions");
    const stageBg = document.getElementById("mb-bg");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const drift = el("div", "drift");
    stageBg.append(drift);
    gsap.set(drift, { xPercent: -7, yPercent: -5 });
    tl.to(drift, { xPercent: 13, yPercent: 10, duration: T.duration, ease: "none" }, 0);

    storyboard.scenes.forEach((scene, index) => {
      const timing = T.scenes[scene.id];
      const section = el("section", `mb-scene layout-${scene.layout}`);
      section.dataset.scene = scene.id;
      section.style.zIndex = String(index + 1);

      section.append(el("div", "scene-kicker", scene.kicker));
      if (scene.badge) section.append(el("div", "badge", scene.badge));
      section.append(el("div", "scene-title", scene.title));
      if (scene.note) section.append(el("div", "scene-note", scene.note));

      // thẻ lời đồn: nêu đúng 1 lần, chữ nhỏ, có tem SAI
      if (scene.rumor) {
        const card = el("div", "rumor");
        card.append(el("span", "label", scene.rumor.label || "LỜI ĐỒN"));
        card.append(el("div", "text", scene.rumor.text));
        const stamp = el("div", "stamp", scene.rumor.stamp || "SAI");
        card.append(stamp);
        section.append(card);
      }

      // thẻ bằng chứng: số to + câu khẳng định thuận + nguồn
      if (scene.evidence) {
        const row = el("div", "evidence");
        row.append(el("span", "value", scene.evidence.value));
        if (scene.evidence.unit) row.append(el("span", "unit", scene.evidence.unit));
        section.append(row);
      }
      if (scene.claim) section.append(el("div", "claim", scene.claim));
      if (scene.source) section.append(el("div", "source", scene.source));

      if (scene.points && scene.points.length) {
        const list = el("div", "points");
        scene.points.forEach((text) => list.append(el("div", "point", text)));
        section.append(list);
      }
      if (scene.cta) section.append(el("div", "cta", scene.cta));

      stage.append(section);

      if (index === 0) {
        gsap.set(section, { autoAlpha: 1 });
      } else {
        gsap.set(section, { autoAlpha: 0 });
        tl.fromTo(section, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "none" }, timing.start);
      }

      // chữ vào so le trong cảnh (kicker → badge → title → phần thân)
      Array.from(section.children).forEach((part, i) => {
        gsap.set(part, { autoAlpha: 0, y: 28 });
        tl.fromTo(part, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.42, ease: "power2.out" },
          timing.start + 0.08 + i * 0.13);
      });

      // tem SAI dán xuống sau khi thẻ lời đồn đã hiện: đúng nhịp "đính chính", không phải trang trí
      const stampEl = section.querySelector(".stamp");
      if (stampEl) {
        const at = timing.start + 0.08 + Array.from(section.children).indexOf(section.querySelector(".rumor")) * 0.13 + 0.5;
        tl.fromTo(stampEl, { autoAlpha: 0, scale: 1.6, rotate: -11 },
          { autoAlpha: 1, scale: 1, duration: 0.26, ease: "back.out(2)" }, Math.min(at, timing.end - 0.5));
      }

      tl.fromTo(section, { scale: 1 }, { scale: 1.045, duration: Math.max(0.5, timing.end - timing.start), ease: "none" }, timing.start);
      const titleEl = section.querySelector(".scene-title");
      if (titleEl) tl.fromTo(titleEl, { scale: 1 }, { scale: 1.015, duration: Math.max(0.4, timing.end - timing.start), ease: "none" }, timing.start);

      const next = storyboard.scenes[index + 1];
      if (next) tl.to(section, { autoAlpha: 0, duration: 0.28, ease: "none" }, T.scenes[next.id].start);

      tl.fromTo("#mb-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);
    });

    T.captions.forEach((cue) => {
      const caption = el("div", "mb-caption");
      const words = cue.words.map((word) => {
        const span = el("span", "", word[0]);
        caption.append(span);
        return { span, at: Math.max(0, word[1]) };
      });
      captionLayer.append(caption);
      const start = Math.max(0, cue.start);
      const end = Math.min(T.duration, cue.end);
      tl.set(caption, { autoAlpha: 1 }, start);
      words.forEach(({ span, at }) => tl.set(span, { color: "var(--accent, #ffce4d)" }, Math.max(start, at)));
      tl.set(caption, { autoAlpha: 0 }, end);
    });

    return tl;
  }

  window.MythBustingScenes = { build };
})();
