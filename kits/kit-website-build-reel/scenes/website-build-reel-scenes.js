// website-build-reel-scenes.js — engine "trang web tự dựng lên".
// Mọi khung hình chỉ phụ thuộc t: window.renderAt(t) / tl.time(t) → renderFrame(t).
// Cấu hình nằm ở window.REEL (index.html): SEC, STAGGER, CAM, CURS, CTA_CLICK, DURATION, BRUSH, HL.
// API: window.WebsiteBuildReelScenes.build(TIMING, STORYBOARD, BRAND) → timeline paused (seek-safe).
(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (p) => { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  const out = (p) => 1 - Math.pow(1 - clamp(p), 3);
  const back = (p) => { p = clamp(p); const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const rand = (s) => { const x = Math.sin(s * 9301 + 49297) * 233280; return x - Math.floor(x); };

  let R, D, CLICK, GATHER, CTA_ID;
  let page, stage, els = [], blocks = [], stops = [], curEls = [], rendered = 0;

  const camY = (t) => {
    const C = R.CAM;
    for (let i = 0; i < C.length - 1; i++) {
      const [t0, y0] = C[i], [t1, y1] = C[i + 1];
      if (t <= t1) return y0 + (y1 - y0) * ease((t - t0) / (t1 - t0));
    }
    return C[C.length - 1][1];
  };

  function buildCursorEls() {
    curEls = (R.CURS || []).map(([n, c]) => {
      const d = document.createElement('div');
      d.className = 'cur';
      d.innerHTML = `<svg width="34" height="38" viewBox="0 0 34 38"><path d="M2 2 L2 32 L10 24 L16 36 L22 33 L16 21 L28 21 Z" fill="${c}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg><span style="background:${c}">${n}</span>`;
      stage.appendChild(d);
      return d;
    });
  }

  const buildAt = (s, k) => R.SEC[s] + k * R.STAGGER[s];

  function layout() {
    if (!page) return;
    // đo lại từ đầu: bỏ wireframe cũ (fonts có thể đổi kích thước chữ sau lần đo đầu)
    page.querySelectorAll('.wire').forEach((w) => w.remove());
    const pr = page.getBoundingClientRect();

    if (R.BRUSH) {
      const node = document.getElementById(R.BRUSH.id);
      if (node) {
        const r = node.getBoundingClientRect();
        const x0 = r.left - pr.left + 4, x1 = r.right - pr.left - 6, y = r.bottom - pr.top + 2;
        const path = document.getElementById('brushp');
        if (path) path.setAttribute('d', `M${x0} ${y + 6} C ${x0 + 120} ${y - 4}, ${x1 - 200} ${y + 10}, ${x1} ${y - 2}`);
      }
    }

    const sec = {};
    blocks = els.map((el, i) => {
      const s = +el.dataset.s;
      sec[s] = (sec[s] || 0) + 1;
      const br = el.getBoundingClientRect();
      const b = buildAt(s, sec[s] - 1);
      const w = document.createElement('div');
      w.className = 'wire';
      w.innerHTML = `<i></i><i></i><i></i><i></i><b>${Math.round(br.width)} × ${Math.round(br.height)}</b>`;
      Object.assign(w.style, {
        left: br.left - pr.left - 6 + 'px',
        top: br.top - pr.top - 6 + 'px',
        width: br.width + 12 + 'px',
        height: br.height + 12 + 'px'
      });
      page.appendChild(w);
      return { el, x: br.left - pr.left, y: br.top - pr.top, w: br.width, h: br.height, b, cur: i % R.CURS.length, wire: w, id: i };
    });

    stops = [];
    (R.CURS || []).forEach((_, c) => {
      stops[c] = blocks.filter((bl) => bl.cur === c).sort((a, b) => a.b - b.b);
    });
  }

  function cursorPos(c, t) {
    const st = stops[c] || [], cy = camY(t);
    const target = (bl) => ({ x: bl.x + Math.min(bl.w * 0.62, bl.w - 30), y: bl.y + Math.min(bl.h * 0.55, bl.h - 20) - cy });
    const home = { x: 300 + c * 330, y: 1000 };

    if (t > GATHER) {
      const cta = blocks.find((bl) => bl.el.id === CTA_ID);
      if (!cta) return home;
      const last = st.length ? target(st[st.length - 1]) : home;
      const OFF = (R.OFF || [[0, 0], [-150, 96], [150, 108], [470, 96], [800, 104]])[c] || [100 * c, 100];
      const g = { x: cta.x + cta.w * 0.55 + OFF[0], y: cta.y + cta.h * 0.55 - cy + OFF[1] };
      const p = ease((t - GATHER) / 0.8);
      return { x: last.x + (g.x - last.x) * p, y: last.y + (g.y - last.y) * p, press: c === 0 ? clamp(1 - Math.abs(t - CLICK) / 0.12) : 0 };
    }

    let prev = { x: -120 - c * 60, y: 200 + c * 160 }, prevT = 0.2 + c * 0.12;
    for (const bl of st) {
      const arrive = bl.b + 0.3, leave = bl.b + 0.62;
      if (t < arrive) {
        const p = ease((t - Math.max(prevT, arrive - 1.1)) / Math.min(1.1, Math.max(0.01, arrive - prevT)));
        const tg = target(bl), bend = (rand(bl.id) - 0.5) * 160 * Math.sin(p * Math.PI);
        return { x: prev.x + (tg.x - prev.x) * p + bend, y: prev.y + (tg.y - prev.y) * p - bend * 0.4, press: 0 };
      }
      if (t < leave) return { ...target(bl), press: clamp(1 - Math.abs(t - (bl.b + 0.42)) / 0.1) };
      prev = target(bl);
      prevT = leave;
    }
    return { x: prev.x + 20 * Math.sin(t + c), y: prev.y + 14 * Math.cos(t * 1.3 + c), press: 0 };
  }

  function renderFrame(t) {
    rendered = t;
    if (!page) return;
    page.style.transform = `translateY(${-camY(t)}px)`;

    const nav = document.getElementById('nav');
    if (nav) {
      const pn = out((t - 0.05) / 0.45);
      nav.style.opacity = pn.toFixed(3);
      nav.style.transform = `translateY(${(-24 * (1 - pn)).toFixed(1)}px)`;
    }

    for (const bl of blocks) {
      const c0 = bl.b + 0.42;
      const pw = clamp((t - bl.b) / 0.3), pc = clamp((t - c0) / 0.38), wireOut = clamp((t - c0 - 0.15) / 0.3);
      bl.wire.style.opacity = (pw * (1 - wireOut)).toFixed(3);
      bl.wire.style.clipPath = `inset(0 ${(1 - out(pw)) * 100}% ${(1 - out(pw)) * 100}% 0)`;
      if (!bl.el.dataset.rot) {
        bl.el.dataset.rot = (bl.el.style.transform || '').replace(/scale\([^)]*\)/, '').trim() || ' ';
      }
      // ẩn hẳn khi chưa dựng: opacity 0 vẫn bị check tương phản đo (false positive)
      const vis = pc < 0.02;
      bl.el.style.visibility = vis ? 'hidden' : 'visible';
      bl.el.style.opacity = '1';
      bl.el.style.transform = `${bl.el.dataset.rot.trim()} scale(${(0.92 + 0.08 * back(pc)).toFixed(4)})`;
      bl.el.style.transformOrigin = '50% 60%';
      const n = bl.el.querySelector('[data-count]');
      if (n) {
        n.textContent = Math.round(+n.dataset.count * out((t - c0) / 1.3)).toLocaleString(R.LOCALE || 'vi-VN') + (n.dataset.suffix || '');
      }
    }

    if (R.BRUSH) {
      const bp = document.getElementById('brushp');
      if (bp) { const L = 900; bp.style.strokeDasharray = L; bp.style.strokeDashoffset = L * (1 - out((t - R.BRUSH.t) / 0.5)); }
    }
    if (R.HL) {
      const hl = document.getElementById(R.HL.id);
      if (hl) hl.style.setProperty('--hlw', (100 * out((t - R.HL.t) / 0.45)).toFixed(1) + '%');
    }

    const cta = document.getElementById(CTA_ID);
    if (cta) {
      const pressP = clamp(1 - Math.abs(t - CLICK) / 0.14);
      if (t > CLICK - 0.36) cta.style.transform = `scale(${(1 - 0.06 * pressP).toFixed(3)})`;
      cta.style.boxShadow = t > CLICK
        ? `0 0 0 ${(18 * out((t - CLICK) / 0.5)).toFixed(1)}px color-mix(in srgb, var(--wb-accent) 35%, transparent)`
        : 'none';
    }

    curEls.forEach((d, c) => {
      const p = cursorPos(c, t);
      d.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${(1 - 0.18 * p.press).toFixed(3)})`;
      d.style.opacity = clamp((t - 0.15 - c * 0.12) / 0.4).toFixed(3);
    });

    const scan = document.getElementById('scan');
    if (scan) scan.style.transform = `translateY(${((t * 150) % 1090).toFixed(1)}px)`;

    const fade = document.getElementById('fade');
    if (fade) fade.style.opacity = (clamp((t - (D - 0.9)) / 0.9) * 0.92).toFixed(3);
  }

  function build(TIMING) {
    R = window.REEL || {};
    page = document.getElementById('page');
    stage = document.getElementById('stage');
    CTA_ID = R.CTA_ID || 'cta';
    CLICK = R.CTA_CLICK;
    D = (TIMING && TIMING.duration) || R.DURATION || 20;
    GATHER = CLICK - 0.91;
    els = page ? [...page.querySelectorAll('.el')].filter((el) => !el.hasAttribute('data-skip')) : [];

    // đặt style đã chọn từ theme (Studio ghi data-style lên #root)
    buildCursorEls();
    layout();
    window.renderFrame = renderFrame;
    renderFrame(0);
    window.READY = true;

    // đo lại sau khi font/ảnh tải xong (chữ đổi kích thước → wireframe phải khớp)
    const imgs = [...document.images].map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()));
    Promise.all([document.fonts ? document.fonts.ready : Promise.resolve(), ...imgs]).then(() => {
      layout();
      renderFrame(rendered);
    });

    const tl = {
      paused: true,
      duration: () => D,
      time: (t) => {
        if (typeof t === 'number') { renderFrame(clamp(t, 0, D)); return tl; }
        return rendered;
      },
      seek: (t) => tl.time(t),
      totalTime: (t) => tl.time(t),
      progress: () => rendered / D
    };
    return tl;
  }

  window.WebsiteBuildReelScenes = { build };
})();
