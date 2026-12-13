/* generic-scenes.js — renderer cho 12 loại cảnh còn lại trong bộ 19 loại chuyển động.
 *
 * Kit nào cũng có sẵn hook/label/photo/illus/howto/tips/offer (hoặc bộ riêng của nó). 12 loại
 * dưới đây trước đây chỉ là từ vựng trong prompt, gặp là rơi về cảnh gần nhất. File này vẽ thật:
 *   stats · figure · formula · compare · choice · stairs · balance · power · feature · statement · reveal · outro
 *
 * Không phụ thuộc engine cụ thể: dùng document.createElement + window.MotionTiers, nên farm,
 * tech-brief và option-compare nạp cùng một file. Mọi tween đều fromTo + immediateRender:false,
 * seek tuyệt đối theo GSAP-CONTRACT.
 */
(function () {
  const MK = window.MotionKit;
  const T = window.MotionTiers;
  if (!MK || typeof MK.registerScene !== "function" || MK.__genericScenes) return;
  MK.__genericScenes = true;

  const el = (tag, cls, parent, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plain = (s) => String(s || "").replace(/[*_`]/g, "").trim();
  const card = (root, kind) => {
    const c = el("div", `card generic-card gc-${kind}`, root);
    c.style.cssText = "position:absolute;left:6%;right:6%;top:26%;padding:34px 30px;border-radius:22px;background:rgba(252,249,242,.94);box-shadow:0 18px 40px rgba(0,0,0,.18);color:#1b1b1b";
    return c;
  };
  const title = (c, text) => {
    const t = el("div", "gc-title", c, esc(plain(text)));
    t.style.cssText = "font-size:42px;font-weight:800;line-height:1.15;margin-bottom:18px";
    return t;
  };
  const line = (c, text, size = 30) => {
    const t = el("div", "gc-line", c, esc(plain(text)));
    t.style.cssText = `font-size:${size}px;line-height:1.35;margin-top:10px;opacity:.92`;
    return t;
  };
  const big = (c, text) => {
    const t = el("div", "gc-big", c, esc(plain(text)));
    t.style.cssText = "font-size:104px;font-weight:900;line-height:1;letter-spacing:-1px";
    return t;
  };
  /**
   * Chuẩn hoá spec cảnh: các builder (farm/tech/option) đặt dữ liệu ở chỗ khác nhau
   * (title/card.items/text/notes/photos…), nên handler đọc qua một lớp chung thay vì đoán.
   */
  function norm(s) {
    const item = (s.card && Array.isArray(s.card.items) && s.card.items[0] && s.card.items[0].text) || "";
    const rawItems = s.items || s.options || s.steps || s.features || (s.card && s.card.items) || s.notes || [];
    const items = Array.isArray(rawItems) ? rawItems : [];
    const numMatch = /^\s*([\d.,]+\s*[kKmMđđ%]?)/.exec(String(item || s.on_screen_text || s.text || ""));
    return {
      title: String(s.title || (s.card && s.card.label) || "").trim(),
      text: String(s.text || s.on_screen_text || item || s.title || "").trim(),
      number: String(s.number || s.value || (numMatch ? numMatch[1] : item) || "").trim(),
      label: String(s.label || s.caption || s.bottom || item || "").trim(),
      items,
      raw: s,
    };
  }

  /** Nhịp vào chung: thẻ nghiêng nhẹ, dòng chữ trồi từng từ. */
  const intro = (kit, c, s, ctx, lines) => {
    if (T) T.enterCard(kit, c, ctx.start + 0.08, { y: 52, rx: 12, d: 0.58 });
    lines.forEach((n, i) => {
      if (!n) return;
      if (T) T.enterText(kit, n, ctx.start + 0.28 + i * 0.16, { d: 0.45, stagger: 0.03 });
      else kit.tl.fromTo(n, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, ctx.start + 0.28 + i * 0.16);
    });
  };

  MK.registerScene("stats", (root, s, ctx) => {
    const c = card(root, "stats");
    const D = norm(s);
    const n = big(c, D.number);
    const lab = line(c, D.label || D.title, 32);
    intro(ctx.kit, c, s, ctx, [n, lab]);
    if (T) T.sheen(ctx.kit, c, ctx.start + 1.1);
  });

  MK.registerScene("figure", (root, s, ctx) => {
    const c = card(root, "figure");
    const D = norm(s);
    const head = title(c, D.title || "Con số");
    const n = big(c, D.number);
    const sub = line(c, D.label, 28);
    intro(ctx.kit, c, s, ctx, [head, n, sub]);
    if (T) T.anchorStroke(ctx.kit, n, ctx.at(s.at, ctx.start + 1.2));
  });

  MK.registerScene("formula", (root, s, ctx) => {
    const c = card(root, "formula");
    const D = norm(s);
    const head = title(c, D.title || "Công thức");
    const f = el("div", "gc-formula", c, `${esc(plain(s.left || "A"))} <b>→</b> ${esc(plain(s.right || s.result || "B"))}`);
    f.style.cssText = "font-size:52px;font-weight:800;margin-top:8px";
    const sub = line(c, s.caption || "", 26);
    intro(ctx.kit, c, s, ctx, [head, f, sub]);
    const r = f.querySelector("b");
    if (r && T) T.enterHero(ctx.kit, r, ctx.start + 1.1, { from: 1.6 });
  });

  MK.registerScene("compare", (root, s, ctx) => {
    const c = card(root, "compare");
    const D = norm(s);
    const head = title(c, D.title || "So sánh");
    const row = el("div", "gc-row", c);
    row.style.cssText = "display:flex;gap:18px;margin-top:12px";
    const mk = (side, color) => {
      const b = el("div", "gc-col", row);
      b.style.cssText = `flex:1;padding:22px 18px;border-radius:16px;background:${color}`;
      el("div", null, b, esc(plain(side?.label || ""))).style.cssText = "font-size:24px;opacity:.75";
      el("div", null, b, esc(plain(side?.value || ""))).style.cssText = "font-size:46px;font-weight:900;margin-top:6px";
      return b;
    };
    const left = mk(s.left || { label: s.leftLabel, value: s.leftValue }, "rgba(192,57,43,.10)");
    const right = mk(s.right || { label: s.rightLabel, value: s.rightValue }, "rgba(46,125,50,.12)");
    intro(ctx.kit, c, s, ctx, [head, left, right]);
  });

  MK.registerScene("choice", (root, s, ctx) => {
    const c = card(root, "choice");
    const D = norm(s);
    const head = title(c, D.title || "Chọn cái nào?");
    intro(ctx.kit, c, s, ctx, [head]);
    (D.items.length ? D.items : []).slice(0, 3).forEach((o, i) => {
      const row = el("div", "gc-opt", c, `${esc(plain(o.text || o))}`);
      const pick = Boolean(o.pick);
      row.style.cssText = `margin-top:14px;padding:18px 22px;border-radius:14px;font-size:32px;font-weight:700;` +
        `background:${pick ? "rgba(232,163,23,.22)" : "rgba(0,0,0,.05)"};border:2px solid ${pick ? "#b5530f" : "transparent"}`;
      const t = ctx.at(o.at, ctx.start + 0.6 + i * 0.5);
      if (T) T.enterCard(ctx.kit, row, t, { y: 28, rx: 6, d: 0.4 });
      else ctx.kit.tl.fromTo(row, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, t);
      if (pick && T) T.enterHero(ctx.kit, row, t + 0.35, { from: 1.12 });
    });
  });

  MK.registerScene("stairs", (root, s, ctx) => {
    const c = card(root, "stairs");
    const D = norm(s);
    const head = title(c, D.title || "Từng bước");
    intro(ctx.kit, c, s, ctx, [head]);
    (D.items.length ? D.items : []).slice(0, 3).forEach((st, i) => {
      const row = el("div", "gc-step", c, `${i + 1}. ${esc(plain(st.text || st))}`);
      row.style.cssText = `margin-top:12px;font-size:32px;font-weight:700;margin-left:${i * 26}px`;
      const t = ctx.at(st.at, ctx.start + 0.6 + i * 0.5);
      if (T) T.enterText(ctx.kit, row, t, { d: 0.4 });
      else ctx.kit.tl.fromTo(row, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, t);
    });
  });

  MK.registerScene("balance", (root, s, ctx) => {
    const c = card(root, "balance");
    const D = norm(s);
    const head = title(c, D.title || "Đánh đổi");
    const row = el("div", "gc-bal", c);
    row.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-top:14px;font-size:34px;font-weight:800";
    el("span", null, row, esc(plain(s.left || "Được")));
    el("span", null, row, "⇄").style.cssText = "font-size:44px;opacity:.5";
    el("span", null, row, esc(plain(s.right || "Mất")));
    const sub = line(c, s.caption || "", 26);
    intro(ctx.kit, c, s, ctx, [head, row, sub]);
  });

  MK.registerScene("power", (root, s, ctx) => {
    const c = card(root, "power");
    const D = norm(s);
    const head = big(c, D.text);
    head.style.cssText += ";font-size:96px;color:var(--accent,#c0392b)";
    intro(ctx.kit, c, s, ctx, [head]);
    if (T) T.enterHero(ctx.kit, head, ctx.start + 0.3, { from: 1.6 });
  });

  MK.registerScene("feature", (root, s, ctx) => {
    const c = card(root, "feature");
    const D = norm(s);
    const head = title(c, D.title || "Điểm chính");
    intro(ctx.kit, c, s, ctx, [head]);
    (D.items.length ? D.items : []).slice(0, 3).forEach((f, i) => {
      const row = el("div", "gc-feat", c, `• ${esc(plain(f.text || f))}`);
      row.style.cssText = "margin-top:12px;font-size:31px;line-height:1.35";
      const t = ctx.at(f.at, ctx.start + 0.55 + i * 0.45);
      if (T) T.enterText(ctx.kit, row, t, { d: 0.4 });
      else ctx.kit.tl.fromTo(row, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: false }, t);
    });
  });

  MK.registerScene("statement", (root, s, ctx) => {
    const c = card(root, "statement");
    const D = norm(s);
    const q = el("div", "gc-quote", c, `“${esc(plain(D.text))}”`);
    q.style.cssText = "font-size:46px;font-weight:800;line-height:1.3";
    intro(ctx.kit, c, s, ctx, [q]);
  });

  MK.registerScene("reveal", (root, s, ctx) => {
    const c = card(root, "reveal");
    const D = norm(s);
    const head = title(c, D.title || s.before || "Sự thật");
    const body = line(c, s.after || D.text, 32);
    intro(ctx.kit, c, s, ctx, [head, body]);
    if (T) T.anchorStroke(ctx.kit, body, ctx.at(s.at, ctx.start + 1.0));
  });

  MK.registerScene("outro", (root, s, ctx) => {
    const c = card(root, "outro");
    const D = norm(s);
    const head = title(c, s.cta || D.text || "Lưu lại nhé");
    const sub = line(c, s.channel || D.label, 28);
    intro(ctx.kit, c, s, ctx, [head, sub]);
    if (T) {
      T.enterHero(ctx.kit, head, ctx.start + 0.5, { from: 1.25 });
      T.punchBeats(ctx.kit, ctx.start, ctx.end, (ctx.kit.T && ctx.kit.T.beatLen) || 0.5);
    }
  });
})();
