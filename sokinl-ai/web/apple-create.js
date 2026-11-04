/* ============================================================================
   APPLE CREATE PAGE — hành vi (không đụng logic dựng video của studio)
   - tô màu theo kit đang mở (accent → CTA đủ tương phản)
   - thanh điều hướng dính: chỉ hiện hairline khi đã cuộn
   - kéo-thả ảnh/clip thật (đổ vào input file của studio rồi phát change)
   - nghiêng nhẹ ảnh mẫu theo con trỏ (spring, tắt khi reduced-motion)
   ========================================================================== */
(() => {
  "use strict";

  const VIEW = document.getElementById("view");
  const SCROLLER = document.getElementById("main");
  if (!VIEW) return;

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  const done = new WeakSet();

  /* ---------------------------------------------------------- màu theo kit */
  const hexToRgb = (hex) => {
    let h = String(hex || "").trim().replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  };
  const rgbToHsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  };
  const hsl = (h, s, l) => `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;

  function tintKit(ap) {
    const cs = getComputedStyle(document.body);
    const raw = (cs.getPropertyValue("--accent2") || "").trim() || (cs.getPropertyValue("--accent") || "").trim();
    const rgb = hexToRgb(raw) || hexToRgb("#0071e3");
    const [h, s, l] = rgbToHsl(rgb);

    // Màu quá nhạt thì kéo xuống cho chữ trắng đủ tương phản; gần như vô sắc thì dùng đen Apple.
    const neutral = s < 0.12;
    const strong = neutral ? "#1d1d1f" : hsl(h, Math.min(s, 0.72), Math.min(l, 0.42));
    const ink = neutral ? "#fff" : l <= 0.52 ? "#fff" : "#0b0b0c";

    ap.style.setProperty("--ap-accent", raw || "#0071e3");
    ap.style.setProperty("--ap-accent-strong", strong);
    ap.style.setProperty("--ap-accent-ink", ink);
  }

  /* ------------------------------------------------------ thanh dính trên */
  let scrollBound = false;
  function bindSticky(ap) {
    if (scrollBound || !SCROLLER) return;
    scrollBound = true;
    let raf = 0;
    SCROLLER.addEventListener(
      "scroll",
      () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const bar = VIEW.querySelector(".ap-bar");
          if (!bar) return;
          bar.classList.toggle("is-stuck", SCROLLER.scrollTop > 6);
        });
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------------- kéo thả */
  function bindDrop(ap) {
    const zone = ap.querySelector("#gdAttach");
    const input = ap.querySelector("#wsFileInput");
    if (!zone || !input) return;

    const stop = (e) => { e.preventDefault(); e.stopPropagation(); };
    let depth = 0;

    zone.addEventListener("dragenter", (e) => { stop(e); depth++; zone.classList.add("is-over"); });
    zone.addEventListener("dragover", (e) => { stop(e); e.dataTransfer.dropEffect = "copy"; zone.classList.add("is-over"); });
    zone.addEventListener("dragleave", (e) => {
      stop(e);
      depth = Math.max(0, depth - 1);
      if (!depth) zone.classList.remove("is-over");
    });
    zone.addEventListener("drop", (e) => {
      stop(e);
      depth = 0;
      zone.classList.remove("is-over");
      const files = Array.from(e.dataTransfer?.files || []);
      if (!files.length) return;
      try {
        const transfer = new DataTransfer();
        for (const f of Array.from(input.files || [])) transfer.items.add(f);
        for (const f of files) transfer.items.add(f);
        input.files = transfer.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      } catch {
        /* trình duyệt cũ: bỏ qua, người dùng vẫn bấm chọn tệp được */
      }
    });
  }

  /* ---------------------------------------------- nghiêng ảnh mẫu theo chuột */
  function bindTilt(ap) {
    const stage = ap.querySelector(".ap-hero-visual");
    const shot = ap.querySelector(".ap-shot");
    if (!stage || !shot) return;

    const reset = () => { shot.style.transform = ""; };
    stage.addEventListener("pointermove", (e) => {
      if (REDUCED.matches || e.pointerType === "touch") return;
      const r = stage.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      shot.style.transform = `rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg)`;
    });
    stage.addEventListener("pointerleave", reset);
    stage.addEventListener("pointercancel", reset);
  }

  /* --------------------------------------------------- chip câu mẫu + focus */
  function bindIdeas(ap) {
    const input = ap.querySelector("#wsPrompt");
    const chips = Array.from(ap.querySelectorAll("[data-idea]"));
    if (!input || !chips.length) return;

    const sync = () => {
      const v = input.value.trim();
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.idea === v)));
    };
    input.addEventListener("input", sync);
    chips.forEach((c) => c.addEventListener("click", () => requestAnimationFrame(sync)));
    sync();
  }

  /* ------------------------------------------------- huy hiệu trạng thái dựng */
  function bindStatus(ap) {
    const box = ap.querySelector("#wsReply");
    const badge = ap.querySelector(".ap-ready");
    if (!box || !badge) return;
    let label = badge.querySelector(".ap-ready-text");
    const setLabel = (txt, cls) => {
      badge.className = "ap-ready" + (cls ? " " + cls : "");
      if (!label) {
        label = document.createElement("span");
        label.className = "ap-ready-text";
        badge.appendChild(label);
      }
      // bỏ text node lạc (nếu markup cũ còn sót chữ) để không bị "Sẵn sàng · Đang dựng"
      Array.from(badge.childNodes).forEach((n) => {
        if (n.nodeType === 3 && n.textContent.trim()) n.remove();
      });
      if (label.textContent !== txt) label.textContent = txt;
    };
    const sync = () => {
      if (!box.classList.contains("show")) return setLabel("Sẵn sàng", "");
      if (box.querySelector(".bld-fail")) return setLabel("Có lỗi", "is-error");
      if (box.querySelector(".bld-done")) return setLabel("Đã xong", "is-done");
      if (box.querySelector(".bld")) return setLabel("Đang dựng", "is-busy");
      return setLabel("Sẵn sàng", "");
    };
    new MutationObserver(sync).observe(box, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    sync();
  }

  /* ------------------------------------------------ cuộn tới khối tạo video */
  function bindHeroCta(ap) {
    const link = ap.querySelector('[data-scroll-composer]');
    const target = ap.querySelector("#ap-composer");
    if (!link || !target) return;
    link.addEventListener("click", (e) => {
      e.preventDefault();
      target.scrollIntoView({ behavior: REDUCED.matches ? "auto" : "smooth", block: "start" });
      const input = target.querySelector("#wsPrompt");
      if (input) setTimeout(() => input.focus({ preventScroll: true }), REDUCED.matches ? 0 : 480);
    });
  }

  /* ---------------------------------------------------------------- setup */
  function setup() {
    const ap = VIEW.querySelector(".ap");
    const home = VIEW.querySelector(".chat .chatbar") ? VIEW.querySelector(".stage-box") : null;
    document.body.classList.toggle("ap-mode", !!ap);
    document.body.classList.toggle("ap-home", !ap && !!home);
    if (!ap || done.has(ap)) return;
    done.add(ap);
    tintKit(ap);
    bindSticky(ap);
    bindDrop(ap);
    bindTilt(ap);
    bindIdeas(ap);
    bindHeroCta(ap);
    bindStatus(ap);
    const bar = ap.querySelector(".ap-bar");
    if (bar && SCROLLER) bar.classList.toggle("is-stuck", SCROLLER.scrollTop > 6);
  }

  const schedule = () => requestAnimationFrame(setup);
  new MutationObserver(schedule).observe(VIEW, { childList: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule);
  else schedule();
})();
