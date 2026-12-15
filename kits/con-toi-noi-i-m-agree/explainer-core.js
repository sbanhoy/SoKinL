// Shared runtime for the explainer: one paused GSAP timeline, DOM/motion helpers and the widget registry.
// Load order in index.html: theme.js -> project-data.js -> explainer-core.js -> widgets/*.js -> explainer-engine.js.
// Every helper adds tweens to the same timeline, so the whole video stays a pure function of time (seek-safe).
(function () {
  const tl = gsap.timeline({ paused: true });

  // Typography glue with no-break spaces (U+00A0): a number stays with its unit or label ("37 nghìn", "Điều 6", "NĐ 356"),
  // and a text of 3+ words keeps its last two words together, so a block never ends on one lonely word.
  const NB = "\u00a0";
  function glue(text) {
    let t = String(text).replace(/(\d[\d.,:/]*%?) (?=[\p{L}%]{1,7}(?!\p{L}))/gu, "$1" + NB)
      .replace(/(^|\s)([\p{L}.]{1,6}) (?=\d)/gu, "$1$2" + NB);
    const words = t.trim().split(" ");
    if (words.length >= 3) {
      const last = words[words.length - 1], prev = words[words.length - 2];
      if (last.length <= 10 && last.length + prev.length <= 18) t = t.replace(/ (\S+)\s*$/, NB + "$1");
    }
    return t;
  }

  function h(tag, cls, parent, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = glue(text);
    if (parent) parent.appendChild(n);
    return n;
  }
  // Scene choreography is authored on a base length; the returned `at(x)` stretches it to the real section length.
  function clock(section, base) {
    const k = Math.min(1.7, Math.max(0.8, section.dur / base));
    return (x) => section.start + x * k;
  }
  // Typewriter via proxy tween (text is a pure function of tween progress, so seeking works).
  function type(el, text, at, dur) {
    const p = { n: 0 };
    el.textContent = "";
    tl.to(p, { n: text.length, duration: dur, ease: "none", onUpdate: () => { el.textContent = text.slice(0, Math.round(p.n)); } }, at);
  }
  const fadeUp = (el, at, d = 0.45, y = 24) => tl.fromTo(el, { opacity: 0, y }, { opacity: 1, y: 0, duration: d, ease: "power2.out" }, at);
  const pop = (el, at) => tl.fromTo(el, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at);
  const wipe = (el, at, d = 0.35) => {
  tl.fromTo(el, { opacity: 0, x: -18 }, { opacity: 1, duration: 0.01 }, at);
  return tl.to(el, { x: 0, duration: d, ease: "power2.out" }, at);
};
  const out = (el, at) => tl.to(el, { opacity: 0, y: -20, duration: 0.4, ease: "power1.in" }, at);
  const show = (el, at) => tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.01 }, at);

  // Widgets inject their CSS at the top of <head> so theme.css (linked later) can override it.
  function css(text) {
    const s = document.createElement("style");
    s.textContent = text;
    document.head.insertBefore(s, document.head.firstChild);
  }

  // Registry: widget files call ExplainerKit.register(kind, fn); fn(card, scene, at) builds one scene's card.
  const widgets = {};
  const register = (kind, fn) => { widgets[kind] = fn; };
  // Theme signature hooks (files in widgets/ named intro-*.js, transition-*.js, caption-*.js, outro-*.js):
  //   intro(stage, ctx) / outro(stage, ctx): ctx = { S, T, s: section, at: clock(s, base), titleBox }
  //   transition(root, s): exit (and optional entry) of one scene root, timed on its section s
  //   caption(band, lines, T): lines = [{ words: [{w, t0, t1}], t0, t1 }] with show/hide times already computed
  const hooks = { intro: {}, outro: {}, transition: {}, caption: {} };
  const registerHook = (type, kind, fn) => { hooks[type][kind] = fn; };
  function hook(type, kind) {
    const fn = hooks[type][kind];
    if (!fn) throw new Error(`Unknown ${type} "${kind}". Installed: ${Object.keys(hooks[type]).join(", ")}`);
    return fn;
  }

  // Shared diagnostics sample actual reveal/count-up times; a single initial scan misses dynamic span text.

  // Output language (script.json `language`): "en" switches number formats and the few built-in labels; "vi" and
  // "mixed" keep the Vietnamese ones. num() = locale-formatted number, say(vi, en) = pick the built-in label.
  const lang = window.SCRIPT && window.SCRIPT.language === "en" ? "en" : "vi";
  const num = (v, d = 0) => v.toLocaleString(lang === "en" ? "en-US" : "vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
  const say = (vi, en) => (lang === "en" ? en : vi);

  // ---------- caption lines: narration words [{w, t0, t1}] -> lines of at most `max` characters ----------
  // Default (greedy): fill each line, and a one-word last line borrows the word before it. `smart` (theme runtime.captionChunk = "smart")
  // keeps the same width limit but picks the breaks with a small dynamic programme so a line never ends on a word that needs its
  // neighbour: a preposition / auxiliary / conjunction ("từ | ngày", "đã | nghỉ", "Trong |"), a compound ("ví | dụ", "đơn | hàng"),
  // a number ("37 | nghìn") or a lone capital before a one-letter word ("bản | B"). Breaking after a comma or full stop is preferred.
  // Extra compounds per video: script.json captions.noBreak = ["tỉ lệ chốt", ...]; the words of each entry stay on one line.
  const NO_BREAK_AFTER = new Set(["và", "là", "của", "cho", "với", "ở", "trong", "từ", "đã", "sẽ", "đang", "được", "bị", "không", "hay", "nhưng",
    "mà", "thì", "nếu", "khi", "để", "vì", "như", "cũng", "rất", "các", "những", "một", "mỗi", "cái", "mới", "chỉ", "còn", "vẫn", "tại", "bởi",
    "do", "theo", "trên", "dưới", "sau", "trước", "giữa", "qua", "đến", "về", "ra", "vào", "cả", "mọi", "nên", "rồi", "sẽ", "phải", "cần"]);
  const NO_BREAK_PAIRS = ["ví dụ", "đơn hàng", "khách hàng", "cửa hàng", "giỏ hàng", "sản phẩm", "chi phí", "lợi nhuận", "giảm giá", "mã giảm giá",
    "tỉ lệ", "tỷ lệ", "thanh toán", "vận chuyển", "đóng gói", "hoàn đơn", "hoàn tiền", "doanh thu", "người bán", "người mua", "trang web",
    "điện thoại", "nghìn đồng", "triệu đồng", "phí ship", "tiền ship"];
  const bare = (w) => w.w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  function greedyLines(words, max) {
    const own = [];
    let line = [];
    words.forEach((w) => {
      const len = line.reduce((a, x) => a + x.w.length + 1, 0);
      if (line.length && len + w.w.length > max) { own.push(line); line = []; }
      line.push(w);
    });
    if (line.length) own.push(line);
    const n = own.length;  // No orphan: a one-word last line borrows the previous line's last word.
    if (n > 1 && own[n - 1].length === 1 && own[n - 2].length > 2) own[n - 1].unshift(own[n - 2].pop());
    return own;
  }
  function smartLines(words, max, extra) {
    const n = words.length;
    if (!n) return [];
    const names = words.map(bare);
    const keep = new Array(n).fill(false);  // keep[i]: a break between word i and word i+1 splits a compound
    [...NO_BREAK_PAIRS, ...extra].forEach((phrase) => {
      const parts = String(phrase).toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (parts.length < 2) return;
      for (let i = 0; i + parts.length <= n; i++) {
        if (parts.every((x, k) => names[i + k] === x)) for (let k = 0; k < parts.length - 1; k++) keep[i + k] = true;
      }
    });
    const punct = (i) => /[,.;:!?…]$/.test(words[i].w);
    const afterCost = (i) => {  // cost of ending a line on word i (i < n - 1)
      let c = 0;
      if (keep[i]) c += 1000;
      if (!punct(i) && NO_BREAK_AFTER.has(names[i])) c += 800;
      if (/^[\p{Lu}\p{N}]$/u.test(words[i + 1].w)) c += 900;
      if (!punct(i) && /^\d[\d.,]*%?$/.test(words[i].w)) c += 600;
      if (punct(i)) c -= 150;
      return c;
    };
    const best = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(0);
    best[0] = 0;
    for (let j = 1; j <= n; j++) {
      let width = -1;
      for (let i = j - 1; i >= 0; i--) {
        width += words[i].w.length + 1;
        if (width > max && i < j - 1) break;
        const slack = Math.max(0, max - width);
        const cost = j === n ? (j - i === 1 && n > 1 ? 300 : 0) : (slack * slack) / 9 + afterCost(j - 1);
        if (best[i] + cost < best[j]) { best[j] = best[i] + cost; from[j] = i; }
      }
    }
    const lines = [];
    for (let j = n; j > 0; j = from[j]) lines.unshift(words.slice(from[j], j));
    return lines;
  }
  function captionLines(words, opts = {}) {
    const max = opts.max || 30;
    return opts.smart ? smartLines(words, max, opts.noBreak || []) : greedyLines(words, max);
  }

  window.ExplainerKit = { captionLines, tl, h, glue, lang, num, say, clock, type, fadeUp, pop, wipe, out, show, css, widgets, register, registerHook, hook, theme: window.THEME || {} };
})();
