/* kit-english-listening — bài nghe một lượt: câu Anh đọc chậm, nghĩa Việt hiện sau, rồi 1 câu hỏi tự kiểm.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end, lines: [{ on, off, words: [[key, on, off], ...] }] } } }
     storyboard.scenes = [{ id, layout, kicker, title, note?, badge?, en?, vi?, options?, answer?, cta? }]
   Khác kit khác: câu tiếng Anh nằm ngay trong thân cảnh và tự sáng theo từng từ (karaoke tại chỗ), nên
   lớp caption dưới đáy để trống — không hiện cùng một câu hai lần trên một khung.
   Luật: chỉ cảnh 1 hiện lúc dựng, cảnh cũ tắt đúng lúc cảnh kế bắt đầu, mỗi cảnh có chuyển động nền. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  /** Chia câu thành từ, mỗi từ một span, và trả về mốc thời gian sáng cho từng span. */
  function makeSentence(text, line, sceneStart) {
    const box = el("div", "sentence");
    const parts = text.split(/\s+/).filter(Boolean);
    const spans = parts.map((word) => {
      const span = el("span", "w", word);
      box.append(span);
      return span;
    });
    // mốc thật từ align; số từ lệch thì chia đều trong khoảng on–off của dòng
    const timed = line?.words || [];
    const at = spans.map((_, i) => {
      if (timed.length === spans.length && timed[i]) return Math.max(0, timed[i][1]);
      const from = line ? line.on : sceneStart;
      const to = line ? line.off : sceneStart + 2;
      return from + ((to - from) * i) / Math.max(1, spans.length);
    });
    return { box, spans, at };
  }

  function build(T, storyboard) {
    const stage = document.getElementById("el-stage");
    const captionLayer = document.getElementById("el-captions");
    const stageBg = document.getElementById("el-bg");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const drift = el("div", "drift");
    stageBg.append(drift);
    gsap.set(drift, { xPercent: -6, yPercent: -5 });
    tl.to(drift, { xPercent: 15, yPercent: 11, duration: T.duration, ease: "none" }, 0);

    storyboard.scenes.forEach((scene, index) => {
      const timing = T.scenes[scene.id];
      const line = timing.lines && timing.lines[0];
      const section = el("section", `el-scene layout-${scene.layout}`);
      section.dataset.scene = scene.id;
      section.style.zIndex = String(index + 1);

      section.append(el("div", "scene-kicker", scene.kicker));
      if (scene.badge) section.append(el("div", "scene-kicker", scene.badge));
      section.append(el("div", "scene-title", scene.title));
      if (scene.note) section.append(el("div", "scene-note", scene.note));

      let sentence = null;
      if (scene.en) {
        sentence = makeSentence(scene.en, line, timing.start);
        section.append(sentence.box);
      }
      if (scene.vi) section.append(el("div", "vi", scene.vi));

      if (scene.options && scene.options.length) {
        const list = el("div", "options");
        scene.options.forEach((opt, i) => {
          const row = el("div", "option");
          row.append(el("span", "key", "ABCD"[i] || String(i + 1)));
          row.append(el("span", "", opt));
          list.append(row);
        });
        section.append(list);
      }
      if (scene.answer) section.append(el("div", "answer", scene.answer));
      if (scene.cta) section.append(el("div", "cta", scene.cta));

      stage.append(section);

      if (index === 0) {
        gsap.set(section, { autoAlpha: 1 });
      } else {
        gsap.set(section, { autoAlpha: 0 });
        tl.fromTo(section, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: "none" }, timing.start);
      }

      // khung vào so le; nghĩa Việt để riêng, hiện sau khi câu đọc xong
      Array.from(section.children).forEach((part, i) => {
        if (part.classList.contains("vi")) return;
        gsap.set(part, { autoAlpha: 0, y: 26 });
        tl.fromTo(part, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
          timing.start + 0.08 + i * 0.12);
      });

      // karaoke tại chỗ: từ sáng đúng lúc giọng đọc tới từ đó
      if (sentence) {
        sentence.spans.forEach((span, i) => {
          tl.set(span, { color: "var(--paper, #f2f7ff)" }, Math.max(timing.start, sentence.at[i]));
        });
        // câu đọc xong thì hạ sáng cả câu về màu nền để mắt chuyển xuống nghĩa Việt
        if (line) tl.to(sentence.box, { color: "#c3d3e2", duration: 0.3 }, Math.min(timing.end - 0.25, line.off + 0.15));
      }

      const viEl = section.querySelector(".vi");
      if (viEl) {
        const atVi = line ? Math.min(timing.end - 0.45, line.off + 0.12) : timing.start + 1.2;
        gsap.set(viEl, { autoAlpha: 0, y: 18 });
        tl.fromTo(viEl, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, Math.max(timing.start + 0.4, atVi));
      }

      tl.fromTo(section, { scale: 1 }, { scale: 1.04, duration: Math.max(0.5, timing.end - timing.start), ease: "none" }, timing.start);
      tl.fromTo("#el-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);

      const next = storyboard.scenes[index + 1];
      if (next) tl.to(section, { autoAlpha: 0, duration: 0.26, ease: "none" }, T.scenes[next.id].start);
    });

    // lớp caption để trống có chủ đích (câu đã karaoke trong thân cảnh), nhưng vẫn khai báo để khung không nhảy.
    captionLayer.style.display = "none";

    return tl;
  }

  window.EnglishListeningScenes = { build };
})();
