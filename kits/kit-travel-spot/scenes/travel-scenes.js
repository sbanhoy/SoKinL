(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  function build(T, storyboard) {
    const stage = document.getElementById("travel-stage");
    const captionLayer = document.getElementById("travel-captions");
    const cta = document.getElementById("travel-cta");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    storyboard.scenes.forEach((scene, index) => {
      const timing = T.scenes[scene.id];
      const section = el("section", `travel-scene layout-${scene.layout}`);
      section.dataset.scene = scene.id;
      section.style.zIndex = String(index + 1);
      const photo = el("img", "travel-photo");
      photo.src = scene.photo;
      photo.alt = scene.title;
      const shade = el("div", "travel-shade");
      const copy = el("div", "scene-copy");
      copy.append(el("div", "scene-eyebrow", scene.eyebrow));
      copy.append(el("div", "scene-title", scene.title));
      copy.append(el("div", "scene-note", scene.note));
      if (scene.detail) copy.append(el("div", "scene-detail", scene.detail));
      const number = el("div", "scene-number", `${String(index + 1).padStart(2, "0")} / 07`);
      const credit = el("div", "scene-credit", scene.credit);
      section.append(photo, shade, copy, number, credit);
      stage.append(section);

      if (index === 0) {
        gsap.set(section, { autoAlpha: 1 });
      } else {
        // Trạng thái ĐẦU phải đặt ngay, không đợi tween bắt đầu: fromTo chỉ áp giá trị "from" khi tới thời điểm chạy,
        // nên trước đó cả 7 section cùng hiện và cảnh cuối đè lên tất cả.
        gsap.set(section, { autoAlpha: 0 });
        gsap.set(copy, { autoAlpha: 0, y: 34 });
        tl.fromTo(section, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.32, ease: "none" }, timing.start);
        tl.fromTo(copy, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power1.out" }, timing.start + 0.08);
      }
      gsap.set(photo, { scale: 1.055, xPercent: -scene.pan.x * 0.35, yPercent: -scene.pan.y * 0.35 });
      tl.to(photo, {
        scale: scene.pan.scale,
        xPercent: scene.pan.x,
        yPercent: scene.pan.y,
        duration: timing.end - timing.start,
        ease: "none"
      }, timing.start);
      tl.fromTo(number, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "none" }, timing.start + 0.12);

      // Phải tắt cảnh cũ khi cảnh kế bắt đầu, không thì 7 section chồng lên nhau và checker báo overlap khắp video.
      const next = storyboard.scenes[index + 1];
      if (next) {
        tl.to(section, { autoAlpha: 0, duration: 0.3, ease: "none" }, T.scenes[next.id].start);
      }
    });

    const last = storyboard.scenes[storyboard.scenes.length - 1];
    const closeCopy = stage.querySelector(`[data-scene="${last.id}"] .scene-copy`);
    // Thẻ CTA vào đúng lúc giọng đọc câu kêu gọi («Lưu…»/«Theo dõi…»). Trước đây ghim cứng giây 42 của lời mẫu:
    // lời khác độ dài thì thẻ hiện mờ chồng lên cảnh cuối. Không có câu kêu gọi thì dành 3 giây cuối.
    const lastTiming = T.scenes[last.id];
    const ctaLine = (lastTiming.lines || []).find((line, i) => i > 0 && /^(lưu|theo)$/i.test(String(line.words?.[0]?.[0] || "")));
    const ctaAt = Math.max(lastTiming.start + 1, ctaLine ? ctaLine.on : T.duration - 3);
    tl.to(closeCopy, { autoAlpha: 0, y: -24, duration: 0.25, ease: "none" }, ctaAt - 0.25);
    tl.fromTo(cta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: "none" }, ctaAt);
    tl.fromTo(".cta-title", { scale: 0.94 }, { scale: 1, duration: Math.max(0.5, T.duration - ctaAt - 0.1), ease: "none" }, ctaAt + 0.1);

    T.captions.forEach((cue) => {
      const caption = el("div", "travel-caption");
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

    tl.fromTo("#travel-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);
    tl.fromTo("#travel-atmosphere", { xPercent: -5, yPercent: -2 }, { xPercent: 5, yPercent: 2, duration: T.duration, ease: "none" }, 0);
    tl.to("#travel-brand", { opacity: 0.78, duration: 1.2, yoyo: true, repeat: 36, ease: "sine.inOut" }, 0);
    return tl;
  }

  window.TravelScenes = { build };
})();
