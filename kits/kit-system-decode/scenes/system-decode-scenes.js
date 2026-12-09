/* kit-system-decode — băng chuyền 5 trạm, 9:16.
   Hợp đồng dữ liệu với build-timeline.mjs:
     T = { duration, fps, scenes: { <id>: { start, end } }, captions: [{ start, end, words: [[w,t],...] }] }
     storyboard.stations = [{ n, label, sub, scene, bottleneck? }]
     storyboard.scenes   = [{ id, layout, kicker, title, note?, cta? }]
   Luật rút ra từ kit learning-path:
     1. section nào cũng phải gsap.set(autoAlpha:0) ngay khi dựng (trừ cảnh 1), không thì mọi cảnh cùng hiện.
     2. cảnh cũ phải tắt đúng lúc cảnh kế bắt đầu.
     3. mọi trạng thái đổi bằng gsap (seek được), không dùng class + CSS transition: renderer tua timeline, callback không chắc chạy. */

(function () {
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  const GHOST = 0.14;
  const ACCENT = "#52a8ff";
  const OK = "#4ade9b";
  const WARN = "#ff5f56";
  const LINE = "rgba(96,146,204,0.22)";

  function build(T, storyboard) {
    const stage = document.getElementById("sd-stage");
    const bg = document.getElementById("sd-bg");
    const chain = document.getElementById("sd-chain");
    const captionLayer = document.getElementById("sd-captions");
    const tl = gsap.timeline({ paused: true });
    window.__timelines = window.__timelines || {};
    window.__timelines.main = tl;

    const at = (id, plus = 0) => (T.scenes[id] ? T.scenes[id].start + plus : 0);

    // ---------- nền trôi: khung tĩnh vẫn có chuyển động, tránh QC bắt freeze ----------
    const drift = el("div", "drift");
    bg.append(drift);
    gsap.set(drift, { xPercent: -8, yPercent: -6 });
    tl.to(drift, { xPercent: 12, yPercent: 9, duration: T.duration, ease: "none" }, 0);

    // ---------- băng chuyền 5 trạm: một lớp bền, sáng dần theo lời đọc ----------
    // khung trôi rất chậm: cảnh hook 5 giây mà mọi pixel đứng yên là qc bắt freeze
    const wrap = document.getElementById("sd-chain-wrap");
    tl.fromTo(wrap, { y: 0 }, { y: -16, duration: 5.5, ease: "sine.inOut", yoyo: true, repeat: -1 }, 0);
    const rows = {};
    storyboard.stations.forEach((station, i) => {
      const row = el("div", "sd-row");
      const num = el("div", "num", station.n);
      const body = el("div", "body");
      body.append(el("div", "label", station.label));
      body.append(el("div", "sub", station.sub));
      const dot = el("div", "dot");
      row.append(num, body, dot);
      if (station.bottleneck) row.append(el("div", "sd-queue"));
      chain.append(row);
      rows[station.n] = { row, num, body, dot };

      gsap.set(row, { autoAlpha: GHOST, x: -18 });
      tl.to(row, { autoAlpha: 0.42, x: 0, duration: 0.5, ease: "power2.out" }, Math.max(0, at(station.scene, 0.05) - 0.35));
      tl.to(row, { autoAlpha: 1, duration: 0.35, ease: "none" }, at(station.scene, 0.22) + i * 0.05);
      tl.to(row, { borderColor: "rgba(82,168,255,0.85)", duration: 0.35, ease: "none" }, at(station.scene, 0.22) + i * 0.05);
      tl.to(num, { backgroundColor: ACCENT, color: "#04121f", duration: 0.35, ease: "none" }, at(station.scene, 0.22) + i * 0.05);
      tl.to(dot, { backgroundColor: ACCENT, borderColor: ACCENT, duration: 0.35, ease: "none" }, at(station.scene, 0.22) + i * 0.05);
    });

    // trạm đã đi qua: hạ sáng, đổi chip sang xanh lá (đầu ra đã có)
    const passed = [
      ["01", "s03-tram2"],
      ["02", "s04-tram34"],
      ["03", "s05-tram5"],
      ["04", "s06-sai-thu-tu"],
      ["05", "s07-vi-sao"],
    ];
    passed.forEach(([n, sceneId], i) => {
      const r = rows[n];
      const t = at(sceneId, 0.05 + i * 0.02);
      tl.to(r.row, { autoAlpha: 0.62, borderColor: LINE, duration: 0.3, ease: "none" }, t);
      tl.to(r.num, { backgroundColor: "rgba(74,222,155,0.18)", color: OK, duration: 0.3, ease: "none" }, t);
      tl.to(r.dot, { backgroundColor: OK, borderColor: OK, duration: 0.3, ease: "none" }, t);
    });

    // ---------- cảnh "sai thứ tự": cả băng chuyền nháy đỏ một nhịp ----------
    const flick = at("s06-sai-thu-tu", 0.3);
    tl.to(chain, { x: -12, duration: 0.07, ease: "none" }, flick);
    tl.to(chain, { x: 12, duration: 0.1, ease: "none" }, flick + 0.07);
    tl.to(chain, { x: 0, duration: 0.12, ease: "power2.out" }, flick + 0.17);

    // ---------- cảnh "chỗ hỏng": khung 04 đỏ, zoom vào, kiện xếp hàng ----------
    const broken = rows["04"];
    const tBroken = at("s07-vi-sao", 0.15);
    tl.to(broken.row, { borderColor: WARN, duration: 0.4, ease: "none" }, tBroken);
    tl.to(broken.num, { backgroundColor: WARN, color: "#2a0605", duration: 0.4, ease: "none" }, tBroken);
    tl.to(broken.dot, { backgroundColor: WARN, borderColor: WARN, duration: 0.4, ease: "none" }, tBroken);
    const badge = el("div", "sd-badge", (storyboard.stations.find((x) => x.n === "04") || {}).badge || "KẸT");
    broken.row.append(badge);
    gsap.set(badge, { autoAlpha: 0, scale: 0.6 });
    tl.to(badge, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, tBroken + 0.15);
    tl.to(badge, { scale: 1.08, duration: 0.6, yoyo: true, repeat: 12, ease: "sine.inOut" }, tBroken + 0.5);

    // kiện hàng xếp hàng chờ chuyến: từng ô vuông hiện dần trong khung 04
    const queue = broken.row.querySelector(".sd-queue");
    for (let i = 0; i < 3; i++) {
      const box = el("span", "parcel");
      queue.append(box);
      gsap.set(box, { autoAlpha: 0, y: 12 });
      tl.to(box, { autoAlpha: 1, y: 0, duration: 0.26, ease: "power2.out" }, tBroken + 0.7 + i * 0.55);
    }

    // đèn rọi vào trạm 04: trạm 04 phóng nhẹ + quầng đỏ, các trạm khác mờ đi.
    // Không zoom cả băng chuyền: scale quanh tâm đẩy mép trên lên đè vào dòng ghi chú.
    tl.to(broken.row, { scale: 1.05, transformOrigin: "50% 50%", duration: 0.6, ease: "power2.inOut" }, tBroken + 0.2);
    tl.to(broken.row, { boxShadow: "0 0 0 2px rgba(255,95,86,0.35), 0 24px 60px rgba(255,95,86,0.28)", duration: 0.6, ease: "none" }, tBroken + 0.2);
    ["01", "02", "03", "05"].forEach((n) => tl.to(rows[n].row, { autoAlpha: 0.22, duration: 0.5, ease: "none" }, tBroken + 0.3));

    // ---------- chốt: trả zoom, cả băng chuyền xanh, CTA ----------
    const tClose = at("s08-chot", 0.1);
    tl.to(broken.row, { scale: 1, duration: 0.6, ease: "power2.inOut" }, tClose);
    ["01", "02", "03", "05"].forEach((n) => tl.to(rows[n].row, { autoAlpha: 0.78, duration: 0.5, ease: "none" }, tClose + 0.1));
    tl.to(chain, { scale: 1.015, duration: Math.max(0.6, T.duration - tClose - 0.8), ease: "none" }, tClose + 0.8);

    // ---------- chữ từng cảnh ----------
    storyboard.scenes.forEach((scene, index) => {
      const timing = T.scenes[scene.id];
      const section = el("section", `sd-scene layout-${scene.layout || "action"}`);
      section.dataset.scene = scene.id;
      section.style.zIndex = String(index + 1);

      section.append(el("div", "sd-kicker", scene.kicker));
      section.append(el("div", "sd-title", scene.title));
      if (scene.note) section.append(el("div", "sd-note", scene.note));
      if (scene.cta) section.append(el("div", "sd-cta", scene.cta));
      stage.append(section);

      if (index === 0) gsap.set(section, { autoAlpha: 1 });
      else {
        gsap.set(section, { autoAlpha: 0 });
        tl.fromTo(section, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.26, ease: "none" }, timing.start);
      }

      const parts = Array.from(section.children);
      if (index > 0) gsap.set(parts, { autoAlpha: 0, y: 30 });
      parts.forEach((part, i) => {
        tl.fromTo(part, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.44, ease: "power2.out" }, timing.start + 0.06 + i * 0.13);
      });

      const next = storyboard.scenes[index + 1];
      if (next) tl.to(section, { autoAlpha: 0, duration: 0.24, ease: "none" }, T.scenes[next.id].start);
    });

    // ---------- phụ đề khớp từng từ ----------
    T.captions.forEach((cue) => {
      const caption = el("div", "sd-caption");
      const words = cue.words.map((word) => {
        const span = el("span", "", word[0]);
        caption.append(span);
        return { span, at: Math.max(0, word[1]) };
      });
      captionLayer.append(caption);
      const start = Math.max(0, cue.start);
      const end = Math.min(T.duration, cue.end);
      tl.set(caption, { autoAlpha: 1 }, start);
      words.forEach(({ span, at: t }) => tl.set(span, { color: "#ffd166" }, Math.max(start, t)));
      tl.set(caption, { autoAlpha: 0 }, end);
    });

    // ---------- thanh tiến trình ----------
    tl.fromTo("#sd-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: T.duration, ease: "none" }, 0);

    return tl;
  }

  window.SystemDecodeScenes = { build };
})();
