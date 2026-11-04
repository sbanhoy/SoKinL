/* SoKinL AI frontend — vanilla JS, no build step. */
const state = {
  view: "projects",
  projects: [],
  kits: [],
  preflight: null,
  selectedId: null,
  detail: null,
  tab: "pipeline", // 4 cohesive tabs: pipeline | edit | gates | inputs
  editSubTab: "scenes", // for edit tab: 'scenes' | 'editor'
  searchQuery: "",
  deepLink: null,
  job: null,
  es: null,
  route: null,
  showExamples: false,
  edit: null,
};

const $ = (sel) => document.querySelector(sel);
const el = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmtMB = (n) => (n ? (n / 1048576).toFixed(1) + " MB" : "");
const fmtDuration = (s) => (s ? `${Number(s).toFixed(1)}s` : "—");
const timeAgo = (iso) => {
  if (!iso) return "—";
  const d = (Date.now() - Date.parse(iso)) / 1000;
  if (d < 60) return "vừa xong";
  if (d < 3600) return `${Math.round(d / 60)} phút trước`;
  if (d < 86400) return `${Math.round(d / 3600)} giờ trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
};

// 6 kit — badge label + colours (CSS: .badge.<kit>)
const KIT_BADGE = { farm: "FARM", tech: "TECH", comic: "COMIC", "option-compare": "OPTION", explainer: "EXPLAINER", "product-promo": "PROMO", "big-canvas": "MINDMAP" };
const KIT_BADGE_LONG = { farm: "FARM MARKET", tech: "TECH BRIEF", comic: "COMIC HYPE", "option-compare": "OPTION COMPARE", explainer: "EXPLAINER AI", "product-promo": "PRODUCT PROMO", "big-canvas": "BIG CANVAS MIND MAP" };
const kitBadgeLabel = (kit, name) => KIT_BADGE[kit] || String(name || kit || "").toUpperCase().slice(0, 12);

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: opts.body && !(opts.body instanceof Blob) ? { "Content-Type": "application/json" } : undefined,
    ...opts,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) throw new Error(data?.error || text || `Mã lỗi HTTP ${res.status}`);
  return data;
}

function toast(msg, isErr = false) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.className = `toast show${isErr ? " err" : ""}`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.className = "toast"), 3400);
}

/* ------------------------------------------------------------------ boot */
async function boot() {
  try {
    const [kits, projects, preflight] = await Promise.all([
      api("/api/kits"),
      api("/api/projects"),
      api("/api/preflight").catch(() => null),
    ]);
    state.kits = kits;
    state.projects = projects.projects;
    state.preflight = preflight;
    renderSidebar();
    const qp = new URLSearchParams(location.search).get("project");
    if (qp && state.projects.some((x) => x.id === qp)) await selectProject(qp);
    else if (!state.selectedId && state.projects.length) await selectProject(state.projects[0].id);
    else {
      renderMain();
      applyHash();
    }
    const prefilled = new URLSearchParams(location.search).get("route");
    if (prefilled) {
      openRouteModal();
      $("#route-text").value = prefilled;
      analyzeRoute();
    }
    if (preflight && !preflight.ok) toast("Máy chủ còn thiếu công cụ — mở tab 'Kiểm tra máy chủ' để xem hướng dẫn", true);
  } catch (err) {
    $("#content").innerHTML = `<div class="empty-state"><p>Không tải được dữ liệu: ${esc(err.message)}</p></div>`;
  }
}

function renderSidebar() {
  const list = $("#project-list");
  if (!list) return;
  if (!state.projects.length) {
    list.innerHTML = `<div class="muted" style="padding:14px 10px;text-align:center">Chưa có video nào. Bấm '+ Dựng video mới'.</div>`;
    return;
  }
  const q = (state.searchQuery || "").toLowerCase().trim();
  const visible = state.projects.filter((p) => {
    if (!state.showExamples && (p.id.startsWith("demo-") || p.id === "tech-brief-wifi7-9x16")) return false;
    if (!q) return true;
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.id || "").toLowerCase().includes(q) ||
      (p.kit || "").toLowerCase().includes(q) ||
      (p.brand || "").toLowerCase().includes(q) ||
      (p.kitName || "").toLowerCase().includes(q)
    );
  });
  if (!visible.length) {
    list.innerHTML = `<div class="muted" style="padding:16px 10px;text-align:center;font-size:12px">Không tìm thấy dự án khớp "${esc(q)}"</div>`;
    return;
  }
  list.innerHTML = "";
  for (const p of visible) {
    const g = p.gates || {};
    const gauges = ["A", "B", "C"]
      .map((k) => `<span class="gauge ${g[k]?.state || "missing"}" title="Chặng ${k}: ${g[k]?.state || "chưa duyệt"}">${k}</span>`)
      .join("");
    const node = el(`
      <button class="pcard ${p.id === state.selectedId ? "active" : ""}" data-project="${esc(p.id)}">
        <div class="pcard-top">
          <span class="badge ${p.kit}">${kitBadgeLabel(p.kit, p.kitName)}</span>${p.sample ? `<span class="badge sample">MẪU</span>` : ""}
          <span class="gauges">${gauges}</span>
        </div>
        <div class="pcard-title">${esc(p.title)}</div>
        <div class="pcard-meta">
          <span>${esc(p.brand || p.id)}</span>
          <span>·</span>
          <span>${p.style || "—"}</span>
          <span>·</span>
          <span>${fmtDuration(p.duration)}</span>
        </div>
      </button>`);
    list.appendChild(node);
  }
}

async function selectProject(id) {
  state.selectedId = id;
  state.view = "projects";
  renderSidebar();
  $("#content").innerHTML = `<div class="empty-state"><div class="spin">◌</div></div>`;
  try {
    state.detail = await api(`/api/projects/${id}`);
    const cur = await api(`/api/projects/${id}/current-job`).catch(() => ({ job: null }));
    state.job = cur.job || null;
    if (state.job && state.job.state === "running") {
      openLog(state.job, `Đang chạy: ${state.job.action}`);
      subscribeLog(state.job.id);
    }
    renderMain();
    applyHash();
  } catch (err) {
    $("#content").innerHTML = `<div class="empty-state"><p>Lỗi: ${esc(err.message)}</p></div>`;
  }
}

/* -------------------------------------------------------------- rendering */
function applyHash() {
  const h = (location.hash || "").replace(/^#/, "");
  if (h === "preflight") {
    state.view = "preflight";
    renderMain();
    return;
  }
  if (h === "3d-showcase") {
    state.view = "3d-showcase";
    renderMain();
    return;
  }
  if (h === "new") {
    openWizard();
    return;
  }
  if (h === "route") {
    openRouteModal();
    return;
  }
  // Mapping for 4 cohesive tabs + backward compatibility aliases
  if (h === "scenes") {
    state.tab = "edit";
    state.editSubTab = "scenes";
  } else if (h === "edit") {
    state.tab = "edit";
    state.editSubTab = "editor";
  } else if (h === "files") {
    state.tab = "gates";
  } else if (h === "notes") {
    state.tab = "inputs";
  } else if (["pipeline", "gates", "inputs"].includes(h)) {
    state.tab = h;
  }
  if (state.detail) {
    state.view = "projects";
    renderMain();
  }
}

function goTab(tab) {
  state.tab = tab;
  location.hash = tab;
  renderMain();
}

function renderMain() {
  document.querySelectorAll(".navbtn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === state.view));
  if (state.view === "preflight") {
    renderPreflight();
    return;
  }
  if (state.view === "3d-showcase") {
    render3DShowcase();
    return;
  }
  if (!state.detail) {
    $("#content").innerHTML = `<div class="empty-state"><p>Chọn một dự án video ở cột bên trái, hoặc bấm nút để tạo video mới.</p></div>`;
    return;
  }
  renderDetail();
}

function render3DShowcase() {
  $("#content").innerHTML = `
    <div class="pd-head">
      <div>
        <div class="pd-badges"><span class="badge" style="background:#52d6a4;color:#080d10;font-weight:700">3D WEBGL</span><span class="badge" style="border:1px solid #52d6a4;color:#52d6a4">$0 API COST</span></div>
        <div class="pd-title">Mô hình 3D &amp; Procedural Mesh</div>
        <div class="muted">Tương tác trực quan với các mô hình 3D procedural WebGL Three.js chạy 100% local trên Mac. Tối ưu tỉ lệ dọc 9:16 và kết xuất sang video Remotion không tốn credit AI.</div>
      </div>
      <div class="pd-actions">
        <button class="btn" id="adv-3d-tech-btn">Tạo video Tech Brief</button>
        <button class="btn primary" id="adv-3d-promo-btn">Tạo video Product Promo</button>
      </div>
    </div>

    <div class="showcase-3d-adv-layout">
      <div class="adv-3d-stage-box">
        <div class="adv-3d-presets" role="tablist" aria-label="Chọn mẫu 3D">
          <button type="button" class="btn-chip active" data-adv-preset="hard-case">Vali Chống Sốc</button>
          <button type="button" class="btn-chip" data-adv-preset="tech-gadget">Thiết Bị IoT</button>
          <button type="button" class="btn-chip" data-adv-preset="cosmetic-bottle">Chai Mỹ Phẩm</button>
          <button type="button" class="btn-chip" data-adv-preset="parametric-crystal">Khối Tinh Thể</button>
        </div>
        <div class="adv-3d-viewport-wrap">
          <div id="adv-threejs-stage" class="adv-threejs-stage"></div>
          <div class="adv-3d-badge" id="adv-stage-badge">HARD-CASE · PROCEDURAL 3D</div>
        </div>
        <div class="adv-3d-toolbar">
          <div class="toolbar-btns">
            <button type="button" class="stage-btn active" id="adv-btn-rotate">🔄 Tự động xoay</button>
            <button type="button" class="stage-btn" id="adv-btn-wire">🕸️ Khung dây</button>
            <button type="button" class="stage-btn" id="adv-btn-reset">🎯 Đặt lại góc</button>
          </div>
          <div class="color-palette">
            <span class="palette-label">Màu điểm nhấn:</span>
            <button type="button" class="color-dot active" data-color="#52d6a4" title="Mint" style="--dot-color:#52d6a4"></button>
            <button type="button" class="color-dot" data-color="#ffc21a" title="Gold" style="--dot-color:#ffc21a"></button>
            <button type="button" class="color-dot" data-color="#38bdf8" title="Cyber" style="--dot-color:#38bdf8"></button>
          </div>
        </div>
      </div>

      <div class="adv-3d-sidebar-box">
        <div class="panel">
          <div class="panel-head"><span>Tích hợp bộ dựng video</span></div>
          <div class="adv-kit-card">
            <div class="adv-kit-title">Bộ dựng Product Promo (Kit 06)</div>
            <p class="muted">Tạo video quảng cáo nhịp dồn dập cho sản phẩm 3D. Sử dụng chuyển động xoay 360° kết hợp các dải màu pastel hoặc khối tối giản.</p>
            <button class="btn btn-sm" id="adv-card-promo-btn" style="margin-top:8px">Dựng video với Product Promo →</button>
          </div>
          <div class="adv-kit-card" style="margin-top:16px">
            <div class="adv-kit-title">Bộ dựng Tech Brief (Kit 03)</div>
            <p class="muted">Minh hoạ thiết bị công nghệ, bo mạch hoặc khối module với hiệu ứng wireframe và chú thích chỉ số chi tiết.</p>
            <button class="btn btn-sm" id="adv-card-tech-btn" style="margin-top:8px">Dựng video với Tech Brief →</button>
          </div>
        </div>

        <div class="panel" style="margin-top:14px">
          <div class="panel-head"><span>Đặc tả kỹ thuật $0 API</span></div>
          <ul class="adv-spec-list">
            <li><b>WebGL Three.js:</b> Khởi tạo procedural mesh không cần nạp file 3D nặng.</li>
            <li><b>Khổ dọc 9:16:</b> Tỉ lệ 1080×1920 tiêu chuẩn cho TikTok, Reels, Shorts.</li>
            <li><b>$0 Chi phí API:</b> Tạo lập và dựng frame 100% bằng code JavaScript/Node local.</li>
            <li><b>Remotion Ready:</b> Kết xuất deterministic theo từng frame, không giật lag.</li>
          </ul>
        </div>
      </div>
    </div>
  `;

  let ViewerClass = window.ThreeJsViewer;
  const initAdvViewer = async () => {
    if (!ViewerClass) {
      try {
        const mod = await import("./components/ThreeJsViewer.js");
        ViewerClass = mod.ThreeJsViewer;
      } catch {
        for (let i = 0; i < 20; i++) {
          if (window.ThreeJsViewer) {
            ViewerClass = window.ThreeJsViewer;
            break;
          }
          await new Promise((r) => setTimeout(r, 100));
        }
      }
    }
    const stage = document.getElementById("adv-threejs-stage");
    if (!stage || !ViewerClass) return;

    const viewer = new ViewerClass(stage, {
      preset: "hard-case",
      accentColor: "#52d6a4",
      secondaryColor: "#ffc21a",
      backgroundColor: "#080d10",
      wireframe: false,
      autoRotate: true,
      showControls: false,
      showGrid: true,
    });

    const badge = document.getElementById("adv-stage-badge");
    const updateBadge = (name) => {
      if (badge) badge.textContent = `${name.toUpperCase()} · PROCEDURAL 3D`;
    };

    const chips = document.querySelectorAll("[data-adv-preset]");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        const preset = chip.dataset.advPreset;
        viewer.loadPreset(preset);
        updateBadge(preset);
      });
    });

    const rotBtn = document.getElementById("adv-btn-rotate");
    if (rotBtn) {
      rotBtn.addEventListener("click", () => {
        viewer.options.autoRotate = !viewer.options.autoRotate;
        rotBtn.classList.toggle("active", viewer.options.autoRotate);
      });
    }

    const wireBtn = document.getElementById("adv-btn-wire");
    if (wireBtn) {
      wireBtn.addEventListener("click", () => {
        viewer.options.wireframe = !viewer.options.wireframe;
        wireBtn.classList.toggle("active", viewer.options.wireframe);
        viewer.loadPreset(viewer.options.preset);
      });
    }

    const resetBtn = document.getElementById("adv-btn-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        viewer.rotation = { x: 0.1, y: 0 };
        if (viewer.currentModelGroup) viewer.currentModelGroup.rotation.set(0.1, 0, 0);
        if (viewer.camera) viewer.camera.position.set(0, 1.2, viewer.options.cameraDistance);
      });
    }

    const dots = document.querySelectorAll(".showcase-3d-adv-layout .color-dot");
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        dots.forEach((d) => d.classList.remove("active"));
        dot.classList.add("active");
        const color = dot.dataset.color;
        viewer.options.accentColor = color;
        viewer.loadPreset(viewer.options.preset);
      });
    });

    const triggerPromo = () => openWizard("product-promo");
    const triggerTech = () => openWizard("tech");

    document.getElementById("adv-3d-promo-btn")?.addEventListener("click", triggerPromo);
    document.getElementById("adv-card-promo-btn")?.addEventListener("click", triggerPromo);
    document.getElementById("adv-3d-tech-btn")?.addEventListener("click", triggerTech);
    document.getElementById("adv-card-tech-btn")?.addEventListener("click", triggerTech);
  };

  initAdvViewer();
}

function renderPreflight() {
  const pf = state.preflight;
  const rows = (pf?.checks || [])
    .map(
      (c) => `<div class="pf-item ${c.ok ? "ok" : "bad"}">
        <div class="pf-mark">${c.ok ? "✓" : "✗"}</div>
        <div>
          <div class="pf-label">${esc(c.label)}</div>
          <div class="pf-detail">${esc(c.detail)}</div>
          ${c.ok ? "" : `<div class="pf-hint">→ ${esc(c.hint)}</div>`}
        </div>
      </div>`,
    )
    .join("");
  $("#content").innerHTML = `
    <div class="pd-head"><div>
      <div class="pd-badges"><span class="badge tech">MÁY CHỦ</span></div>
      <div class="pd-title">Môi trường dựng video</div>
      <div class="muted">Công cụ thu âm giọng đọc, canh nhịp phụ đề, khung hình HyperFrames, thư viện Python và ImageMagick. Nếu thiếu mục nào, hãy bấm 'Quét lại môi trường' và làm theo hướng dẫn.</div>
    </div>
    <div class="pd-actions"><button class="btn" data-action="recheck">Quét lại môi trường</button></div></div>
    <div class="panel" style="margin-top:18px"><div class="pf-list">${rows || "<div class='muted'>Chưa kiểm tra.</div>"}</div></div>`;
}

function gateBadge(stateName) {
  const labels = { pass: "ĐẠT", fail: "CẦN SỬA", stale: "CHỜ DUYỆT LẠI", missing: "CHƯA DUYỆT" };
  return `<span class="badge gate-${stateName}">${labels[stateName] || stateName}</span>`;
}

function getSmartCTA(d) {
  const g = d.gates || {};
  const gateAPass = g.A?.state === "pass";
  const gateBPass = g.B?.state === "pass";
  const gateCPass = g.C?.state === "pass";
  if (!d.hasVideo && (!gateAPass || !gateBPass)) {
    return {
      label: "▶ Dựng đến bước duyệt (Gate B)",
      action: "run",
      step: "pipeline",
      title: "Chạy các bước tạo khung hình để sẵn sàng soát duyệt Gate A và Gate B",
    };
  }
  if (!d.hasVideo && gateAPass && gateBPass) {
    return {
      label: "★ Xuất video MP4",
      action: "run",
      step: "render",
      title: "Chặng A & B đã đạt chuẩn — bấm để xuất video hoàn chỉnh",
    };
  }
  if (d.hasVideo && !gateCPass) {
    return {
      label: "✓ Soát duyệt Gate C",
      action: "go-tab",
      tab: "gates",
      title: "Đã có video MP4 — tiến hành soát duyệt chất lượng cuối cùng",
    };
  }
  return {
    label: "★ Xuất lại video MP4",
    action: "run",
    step: "render",
    title: "Chạy lại tiến trình xuất video hoàn chỉnh",
  };
}

function renderDetail() {
  const d = state.detail;
  const g = d.gates || {};
  const kitBadge = `<span class="badge ${d.kit}">${KIT_BADGE_LONG[d.kit] || kitBadgeLabel(d.kit, d.kitName)}</span>`;
  const sampleBadge = d.sample ? `<span class="badge sample">MẪU / THỬ NGHIỆM</span>` : "";

  // Smart primary CTA
  const smartCTA = getSmartCTA(d);
  const sampleBtn = ["comic", "option-compare", "explainer", "product-promo"].includes(d.kit)
    ? `<button class="btn ghost" data-action="sample-draft" title="Tạo dữ liệu nháp mẫu">✨ Nháp mẫu</button>`
    : "";
  const renderBtn = smartCTA.step !== "render"
    ? `<button class="btn ghost" data-action="run" data-step="render" title="Xuất video MP4 hoàn chỉnh">🎞 Xuất video</button>`
    : "";

  // 4 Cohesive Tab Groups
  const tabs = [
    ["pipeline", "Dây chuyền & Tiến trình"],
    ["edit", "Kịch bản & Phân cảnh"],
    ["gates", "Kiểm duyệt & Bàn giao"],
    ["inputs", "Nguồn liệu & Ghi chú"],
  ];
  const tabButtons = tabs
    .map(([id, label]) => `<button class="tab ${state.tab === id ? "active" : ""}" data-tab="${id}">${label}</button>`)
    .join("");

  // Compact Horizontal Specs Strip
  const specs = [
    { k: "Bộ dựng", v: d.kitName, s: d.outputLength },
    { k: "Kiểu dáng", v: d.style, s: (d.styles || []).map((s) => s.id).join(" / ") },
    { k: "Thời lượng", v: fmtDuration(d.duration), s: `${d.captionCount || 0} câu · ${d.storyboardSceneCount || 0} cảnh` },
    { k: "Giọng đọc", v: d.voice || "Không voice", s: d.language?.toUpperCase() },
    { k: "Chặng A/B/C", v: ["A", "B", "C"].map((k) => `<span class="gauge ${g[k]?.state || "missing"}" title="Chặng ${k}: ${g[k]?.state || "chưa duyệt"}">${k}</span>`).join(" "), isRaw: true, s: "người duyệt độc lập" },
    { k: "Tệp bàn giao", v: `${d.outFiles?.length || 0} tệp out`, s: d.hasVideo ? "Đã sẵn sàng" : "Chưa render" },
  ];
  const specsHtml = specs
    .map((s) => `
      <div class="spec-item">
        <div class="spec-k">${esc(s.k)}</div>
        <div class="spec-v">${s.isRaw ? s.v : esc(s.v)}</div>
        <div class="spec-s">${esc(s.s || "")}</div>
      </div>`)
    .join("");

  $("#content").innerHTML = `
    <div class="pd-head">
      <div>
        <div class="pd-badges">
          ${kitBadge}${sampleBadge}
          <span class="badge tech">${esc(d.style)}</span>
          ${gateBadge(g.C?.state || "missing")}
          <span class="muted" style="font-size:11.5px">cập nhật ${timeAgo(d.updatedAt)}</span>
        </div>
        <div class="pd-title">${esc(d.title)}</div>
        <div class="muted">${esc(d.id)}${d.brand && d.brand !== d.id ? ` · ${esc(d.brand)}` : ""}</div>
      </div>
      <div class="pd-actions">
        ${sampleBtn}
        <button class="btn primary" data-action="${smartCTA.action}" ${smartCTA.step ? `data-step="${smartCTA.step}"` : ""} ${smartCTA.tab ? `data-tab="${smartCTA.tab}"` : ""} title="${esc(smartCTA.title)}">${smartCTA.label}</button>
        ${renderBtn}
        <button class="btn ghost" data-action="open" title="Mở thư mục dự án trên máy">📁 Mở thư mục</button>
        <button class="btn ghost" data-action="refresh" title="Quét lại dữ liệu dự án">↻ Quét lại</button>
      </div>
    </div>
    <div class="specs-strip">${specsHtml}</div>
    <div class="tabs">${tabButtons}</div>
    <div id="tab-body"></div>`;
  renderTab();
}

function renderTab() {
  const d = state.detail;
  const body = $("#tab-body");
  if (!d || !body) return;
  const fn = {
    pipeline: tabPipeline,
    edit: tabEdit,
    gates: tabGates,
    inputs: tabInputs,
  }[state.tab];
  body.innerHTML = fn ? fn(d) : "";
  if (state.tab === "pipeline") bindPipeline();
  if (state.tab === "edit" && state.editSubTab === "editor") bindEdit();
  if (state.tab === "gates") bindGates();
  if (state.tab === "inputs") bindInputs();
}

function stepStatus(d, id) {
  const job = state.job;
  if (!job) return "pending";
  const step = (job.steps || []).find((s) => s.id === id);
  return step?.state || "pending";
}

/* ------------------------------------------------------------- 1. Pipeline Tab */
function tabPipeline(d) {
  const steps = d.steps
    .filter((s) => !["gateA", "gateB"].includes(s.id))
    .map((s, i) => {
      const st = stepStatus(d, s.id);
      const extras = s.id === "render"
        ? "Yêu cầu chặng A và B đã duyệt đạt"
        : s.id === "deliver"
          ? (["explainer", "product-promo"].includes(d.kit) ? "Thư mục out/ + ảnh bìa poster + kiểm tra" : "Thư mục out/ + ảnh bìa poster + phụ đề SRT + kiểm tra")
          : "";
      return `<div class="step ${st}">
        <div class="num">${st === "done" ? "✓" : st === "failed" ? "✕" : i + 1}</div>
        <div>
          <div class="step-label">${esc(s.label)}${s.optional ? ' <span class="muted" style="font-weight:400">(tuỳ chọn)</span>' : ""}</div>
          <div class="step-sub">${esc(extras || s.id)}</div>
        </div>
        <div class="step-actions"><button class="btn small" data-action="run" data-step="${esc(s.id)}">Chạy</button></div>
      </div>`;
    })
    .join("");
  const ing = d.kit === "farm" ? `<button class="btn" data-action="run" data-step="ingest">▶ Xử lý ảnh và clip (assets/raw)</button>` : "";
  const buildSteps = d.steps
    .filter((s) => !["gateA", "gateB", "render", "deliver"].includes(s.id))
    .map((s) => s.label.split(" — ")[0])
    .join(" → ");

  const videoBox = d.hasVideo
    ? `<div class="video-card">
        <video controls playsinline preload="metadata" poster="${d.poster ? `/api/projects/${d.id}/file?path=${encodeURIComponent(d.poster)}` : ""}" src="/api/projects/${d.id}/video"></video>
        <div class="video-card-meta">
          <div class="video-meta-tag">1080×1920 (9:16)</div>
          <div class="video-meta-tag">${fmtDuration(d.duration)}</div>
          <a class="video-meta-link" href="/api/projects/${d.id}/video" download="${esc(d.id)}.mp4" target="_blank">Tải MP4 ↓</a>
        </div>
      </div>`
    : `<div class="video-card">
        <div class="video-empty">
          <div class="video-empty-inner">
            <div class="video-empty-glyph">▶</div>
            <div class="video-empty-title">Chưa xuất video MP4</div>
            <div class="video-empty-desc">Chạy các bước dây chuyền bên cạnh, soát duyệt Gate A & B, rồi bấm <b>Xuất video</b>.</div>
          </div>
        </div>
      </div>`;

  return `
    <div class="pipeline-grid">
      <div class="pipeline-preview-col">
        <div class="section-tag">Khung hình video (9:16)</div>
        ${videoBox}
      </div>
      <div class="pipeline-steps-col">
        <div class="section-tag">Dây chuyền các bước</div>
        <div class="panel">
          <div class="step lead">
            <div class="num">01</div>
            <div>
              <div class="step-label">Dựng đến bước duyệt hình ảnh: ${esc(buildSteps || "các bước của bộ dựng")}</div>
              <div class="step-sub">Sau khi chạy xong, sang tab Kiểm duyệt & Bàn giao để đọc báo cáo và ký duyệt, rồi bấm Xuất video.</div>
            </div>
            <div class="step-actions"><button class="btn primary small" data-action="run" data-step="pipeline">Chạy</button></div>
          </div>
          <div class="step gate-row">
            <div class="num">02</div>
            <div>
              <div class="step-label">Gate A — Soát nội dung kịch bản</div>
              <div class="step-sub">${d.kit === "explainer" ? "review-script.py" : "review-motion-script.py"} → báo cáo lưu tại review/content-review.md</div>
            </div>
            <div class="step-actions"><button class="btn amber small" data-action="run" data-step="gateA">Chạy</button></div>
          </div>
          <div class="step gate-row">
            <div class="num">03</div>
            <div>
              <div class="step-label">Gate B — Soát từng khung hình</div>
              <div class="step-sub">${d.kit === "explainer" ? "review-ui.py --capture → báo cáo lưu tại review/ui-review.md" : "chụp ảnh từng khung hình HyperFrames → review-ui.py"}</div>
            </div>
            <div class="step-actions"><button class="btn amber small" data-action="run" data-step="gateB">Chạy</button></div>
          </div>
          ${ing}
          ${steps}
        </div>
      </div>
    </div>
    <div class="panel" style="margin-top:20px" id="pipeline-jobs-panel">
      <div class="section-tag" style="margin-bottom:10px">Lịch sử job</div>
      <div id="project-jobs-list">
        <div style="font-size:12px;color:var(--muted);padding:8px 0">Đang tải lịch sử…</div>
      </div>
    </div>`;
}

async function loadProjectJobs(projectId) {
  const container = $("#project-jobs-list");
  if (!container) return;
  try {
    const data = await api(`/api/projects/${encodeURIComponent(projectId)}/jobs`);
    const jobs = (data.jobs || []).slice(0, 20);
    if (!jobs.length) {
      container.innerHTML = '<div style="font-size:12.5px;color:var(--muted);padding:6px 0">Chưa có lượt chạy nào trong nhật ký.</div>';
      return;
    }
    container.innerHTML = `
      <div class="jobs-table" style="display:flex;flex-direction:column;gap:6px">
        ${jobs.map((j) => {
          const canResume = j.state === "failed" || j.state === "interrupted";
          const time = j.startedAt ? new Date(j.startedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "";
          const stateColor = j.state === "done" ? "var(--accent)" : canResume ? "var(--brick)" : "var(--muted)";
          return `
            <div class="job-row" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:var(--surface);border:1px solid var(--line);border-radius:6px;font-size:12px">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
                <span class="dot ${esc(j.state)}"></span>
                <span style="font-family:var(--mono);font-size:11px;color:var(--muted)">${esc((j.id || "").slice(0, 8))}</span>
                <span style="font-weight:600">${esc(j.action || "pipeline")}</span>
                ${j.step ? `<span style="color:var(--muted)">(${esc(j.step)})</span>` : ""}
                <span style="color:${stateColor};font-weight:500">${esc(j.state)}</span>
                ${time ? `<span style="color:var(--muted)">${time}</span>` : ""}
                ${j.error ? `<span style="color:var(--brick);max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(j.error)}">${esc(j.error)}</span>` : ""}
              </div>
              <div>
                ${canResume ? `<button class="btn small primary" data-action="resume-job" data-job-id="${esc(j.id)}">Chạy tiếp</button>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div style="font-size:12px;color:var(--brick)">Lỗi tải lịch sử job: ${esc(err.message)}</div>`;
  }
}

function bindPipeline() {
  if (state.detail && state.detail.id) {
    loadProjectJobs(state.detail.id);
  }
}

/* ------------------------------------------------------------- 2. Edit Tab */
function renderVisualScenes(d) {
  const rows = (d.scenes || [])
    .map(
      (s) => `<div class="scene">
        <div class="sn">${String(s.index).padStart(2, "0")}</div>
        <div>
          <div class="st">
            ${s.type ? `<span class="type">${esc(s.type)}</span>` : ""}
            ${s.label ? `<span class="slabel">${esc(s.label)}</span>` : ""}
            ${s.outro ? `<span class="badge amber" style="color:var(--amber)">KẾT THÚC</span>` : ""}
            ${s.start != null ? `<span class="tm">${Number(s.start).toFixed(2)}–${Number(s.end).toFixed(2)}s</span>` : ""}
          </div>
          <div class="lines">${(s.lines || []).map((l) => `“${esc(l)}”`).join("<br/>")}</div>
        </div>
      </div>`,
    )
    .join("");
  const extra = ["renders/scene-strip.jpg", "renders/contact-sheet.jpg", "snapshots/contact-sheet-1.jpg"].filter((p) => (d.files || []).includes(p));
  const imgs = extra
    .map((p) => `<a href="/api/projects/${d.id}/file?path=${encodeURIComponent(p)}" target="_blank"><img src="/api/projects/${d.id}/file?path=${encodeURIComponent(p)}" style="max-width:100%;border:1px solid var(--line);border-radius:var(--r-1)" /></a>`)
    .join("");
  return rows || imgs
    ? `<div class="scene-list">${rows}</div>${imgs ? `<div style="margin-top:12px">${imgs}</div>` : ""}`
    : `<div class="muted" style="padding:16px 0">Chưa có dữ liệu phân cảnh kịch bản data/script.json</div>`;
}

function tabEdit(d) {
  const canEditScript = d.kit !== "explainer" && d.kit !== "product-promo";
  if (!canEditScript) {
    return `
      <div class="panel">
        <div class="note">
          <b>Bộ dựng ${esc(d.kitName)}:</b> ${d.kit === "explainer" ? "Kịch bản được cấu hình tại <code>script.json</code> ở thư mục gốc (chỉ dùng nhạc nền, không lồng tiếng)." : "Thông tin sản phẩm được định cấu hình tại <code>data/product.json</code> (tên món, giá niêm yết, ảnh chụp của sản phẩm)."}
        </div>
        ${renderVisualScenes(d)}
      </div>`;
  }

  const subNav = `
    <div class="tab-subnav">
      <button class="sub-tab ${state.editSubTab === "scenes" ? "active" : ""}" data-subtab="scenes">Phân cảnh trực quan (${d.scenes?.length || 0} cảnh)</button>
      <button class="sub-tab ${state.editSubTab === "editor" ? "active" : ""}" data-subtab="editor">✎ Biên tập kịch bản (JSON / Form)</button>
    </div>`;

  if (state.editSubTab === "editor") {
    if (!state.edit || state.edit.projectId !== d.id) {
      setTimeout(() => loadEdit(d.id), 0);
      return `<div class="panel">${subNav}<div class="muted" style="padding:20px 0;text-align:center">Đang tải kịch bản và phân cảnh...</div></div>`;
    }
    return `<div class="panel">${subNav}<div id="edit-body-inner">${renderEditInnerHtml()}</div></div>`;
  }

  return `
    <div class="panel">
      ${subNav}
      <div class="scenes-toolbar">
        <div class="scenes-summary">
          <span><b>${d.scenes?.length || 0}</b> phân cảnh</span>
          <span>·</span>
          <span>Thời lượng: <b>${fmtDuration(d.duration)}</b></span>
          <span>·</span>
          <span><b>${d.captionCount || 0}</b> câu phụ đề</span>
        </div>
        <button class="btn small primary" data-action="open-editor">✎ Mở biên tập kịch bản JSON / Form</button>
      </div>
      ${renderVisualScenes(d)}
    </div>`;
}

async function loadEdit(id) {
  try {
    const data = await api(`/api/projects/${id}/edit`);
    state.edit = {
      projectId: id,
      script: data.script,
      storyboard: data.storyboard,
      validation: data.validation,
      backend: data.backend,
      mode: { script: "form", storyboard: "json" },
      text: { script: JSON.stringify(data.script, null, 2), storyboard: JSON.stringify(data.storyboard, null, 2) },
    };
    renderEditBody();
    scheduleValidate();
  } catch (err) {
    const body = $("#tab-body");
    if (body) body.innerHTML = `<div class="panel"><div class="notice red">${esc(err.message)}</div></div>`;
  }
}

function renderEditInnerHtml() {
  const e = state.edit;
  if (!e) return "";
  const val = e.validation || { ok: true, errors: [], warnings: [] };
  const valList = (list, cls) => list.map((x) => `<div class="val-${cls}">${cls === "err" ? "✖" : "⚠"} ${esc(x)}</div>`).join("");
  return `
    <div class="notice ${val.ok ? "mint" : "red"}">
      ${val.ok ? "✓ Kịch bản và phân cảnh hợp lệ" : "✖ Kịch bản còn lỗi — chưa lưu được vào đĩa"} · ${esc(val.counts?.scenes ?? 0)} cảnh kịch bản / ${esc(val.counts?.storyboardScenes ?? 0)} phân cảnh đồ hoạ
      ${e.backend ? ` · kiểm duyệt AI: ${esc(e.backend.label)}` : " · kiểm duyệt AI: chưa cấu hình"}
    </div>
    <div class="edit-grid">
      <div class="edit-col">
        <div class="edit-head">
          <div class="edit-title">data/script.json</div>
          <div class="seg-tabs">
            <button class="btn small ${e.mode.script === "form" ? "primary" : ""}" data-edit-action="mode" data-file="script" data-mode="form">Biểu mẫu</button>
            <button class="btn small ${e.mode.script === "json" ? "primary" : ""}" data-edit-action="mode" data-file="script" data-mode="json">Mã JSON</button>
          </div>
        </div>
        ${e.mode.script === "form" ? renderScriptForm(e) : `<textarea id="edit-script-json" class="json-area" rows="26" spellcheck="false">${esc(e.text.script)}</textarea>`}
      </div>
      <div class="edit-col">
        <div class="edit-head">
          <div class="edit-title">data/storyboard.json</div>
          <div class="seg-tabs">
            <button class="btn small ${e.mode.storyboard === "json" ? "primary" : ""}" data-edit-action="mode" data-file="storyboard" data-mode="json">Mã JSON</button>
          </div>
        </div>
        <textarea id="edit-storyboard-json" class="json-area" rows="26" spellcheck="false">${esc(e.text.storyboard)}</textarea>
        <div class="hint">Quy tắc liên kết: từ neo phải xuất hiện trong lời đọc của cảnh đó. Tệp hình ảnh phải có thật trong thư mục dự án. Mã phân cảnh phải trùng khớp với kịch bản theo đúng thứ tự.</div>
      </div>
    </div>
    <div class="edit-validation">
      <div class="val-col"><div class="val-title">Lỗi cú pháp (${val.errors.length})</div>${valList(val.errors, "err") || `<div class="hint">Không có lỗi nào.</div>`}</div>
      <div class="val-col"><div class="val-title">Cảnh báo (${val.warnings.length})</div>${valList(val.warnings, "warn") || `<div class="hint">Không có cảnh báo nào.</div>`}</div>
    </div>
    <div class="pd-actions" style="margin-top:12px;flex-wrap:wrap">
      <button class="btn primary" data-edit-action="save" ${val.ok ? "" : "disabled"}>Lưu kịch bản và phân cảnh</button>
      <button class="btn" data-edit-action="reset">Tải lại từ tệp gốc</button>
      <button class="btn" data-action="run" data-step="gateA">Kiểm tra Chặng A</button>
      <button class="btn" data-action="run" data-step="gateB">Kiểm tra Chặng B</button>
      <span class="hint" style="flex:1;min-width:260px">Sau khi lưu, kết quả duyệt ở Chặng A và B sẽ chuyển sang chờ kiểm tra lại. Bản sao lưu tự động ghi vào thư mục review/backup/.</span>
    </div>`;
}

function renderEditBody() {
  const inner = $("#edit-body-inner");
  if (inner) {
    inner.innerHTML = renderEditInnerHtml();
    bindEdit();
  } else {
    renderTab();
  }
}

function bindEdit() {
  const e = state.edit;
  if (!e) return;
  if (e.mode.script === "form") bindScriptForm();
  else $("#edit-script-json")?.addEventListener("input", onScriptJsonInput);
  $("#edit-storyboard-json")?.addEventListener("input", onStoryboardJsonInput);
}

function lineRow(sceneIdx, lineIdx, l) {
  return `<div class="line-row" data-scene="${sceneIdx}" data-line="${lineIdx}">
    <input class="line-text" value="${esc(l.text || "")}" placeholder="nội dung chữ (hiển thị)" />
    <input class="line-say" value="${esc(l.say || "")}" placeholder="cách phát âm (nếu có từ đặc biệt)" />
    <button class="btn small" data-edit-action="del-line">×</button>
  </div>`;
}

function renderScriptForm(e) {
  const s = e.script || {};
  const scenes = s.scenes || [];
  const head = `<div class="form-grid" style="margin-bottom:8px">
    <div class="form-row"><label>Tiêu đề video</label><input id="edit-title" value="${esc(s.title || "")}" /></div>
    <div class="form-row"><label>Nguồn tư liệu (facts)</label><input id="edit-source" value="${esc(s.source || "")}" /></div>
    <div class="form-row"><label>Ngôn ngữ</label><select id="edit-language"><option value="vi" ${s.language === "vi" ? "selected" : ""}>Tiếng Việt (vi)</option><option value="en" ${s.language === "en" ? "selected" : ""}>Tiếng Anh (en)</option></select></div>
    <div class="form-row"><label>Khớp chữ</label><input value="${esc(s.align || "auto")}" disabled /></div>
  </div>`;
  const sceneCards = scenes.map((sc, i) => `<div class="scene-edit" data-scene="${i}">
    <div class="scene-edit-head">
      <input class="scene-id" value="${esc(sc.id || "")}" />
      <label class="hint"><input type="checkbox" class="scene-outro" ${sc.outro ? "checked" : ""}/> cảnh kết thúc (outro)</label>
      <button class="btn small" data-edit-action="del-scene">xoá cảnh</button>
    </div>
    <div class="line-list">${(sc.lines || []).map((l, j) => lineRow(i, j, l)).join("")}</div>
    <button class="btn small" data-edit-action="add-line">+ thêm dòng chữ</button>
  </div>`).join("");
  return `<div class="script-form">${head}${sceneCards}<div class="pd-actions" style="margin-top:8px"><button class="btn" data-edit-action="add-scene">+ thêm cảnh mới</button></div></div>`;
}

function readScriptJsonToForm() {
  const src = $("#edit-script-json");
  if (!src) return;
  try {
    state.edit.script = JSON.parse(src.value);
    state.edit.text.script = src.value;
  } catch (err) {
    toast("Lỗi cú pháp JSON trong kịch bản: " + err.message, true);
  }
}

function readScriptForm() {
  const e = state.edit;
  if (!e) return;
  const s = e.script || {};
  const scenes = [];
  document.querySelectorAll(".scene-edit").forEach((card) => {
    const lines = [];
    card.querySelectorAll(".line-row").forEach((row) => {
      const text = row.querySelector(".line-text")?.value ?? "";
      const say = row.querySelector(".line-say")?.value ?? "";
      lines.push(say.trim() ? { text, say } : { text });
    });
    scenes.push({ id: card.querySelector(".scene-id")?.value?.trim(), lines, ...(card.querySelector(".scene-outro")?.checked ? { outro: true } : {}) });
  });
  e.script = { ...s, title: $("#edit-title")?.value ?? s.title, source: $("#edit-source")?.value ?? s.source, language: $("#edit-language")?.value ?? s.language, scenes };
  e.text.script = JSON.stringify(e.script, null, 2);
  return e.script;
}

function bindScriptForm() {
  $("#tab-body")?.addEventListener("input", () => { readScriptForm(); scheduleValidate(); });
}

function onScriptJsonInput(ev) {
  try {
    state.edit.script = JSON.parse(ev.target.value);
    state.edit.text.script = ev.target.value;
    scheduleValidate();
  } catch (err) {
    state.edit.validation = { ok: false, errors: ["Lỗi cú pháp JSON: " + err.message], warnings: [], counts: state.edit.validation?.counts };
    updateValidationBox();
  }
}
function onStoryboardJsonInput(ev) {
  try {
    state.edit.storyboard = JSON.parse(ev.target.value);
    state.edit.text.storyboard = ev.target.value;
    scheduleValidate();
  } catch (err) {
    state.edit.validation = { ok: false, errors: ["Lỗi cú pháp JSON: " + err.message], warnings: [], counts: state.edit.validation?.counts };
    updateValidationBox();
  }
}

let validateTimer = null;
function scheduleValidate() {
  clearTimeout(validateTimer);
  validateTimer = setTimeout(runValidate, 450);
}
async function runValidate() {
  const e = state.edit;
  if (!e) return;
  try {
    const val = await api(`/api/projects/${state.selectedId}/edit/validate`, {
      method: "POST",
      body: JSON.stringify({ script: e.script, storyboard: e.storyboard }),
    });
    e.validation = val;
    updateValidationBox();
  } catch (err) {
    e.validation = { ok: false, errors: [err.message], warnings: [] };
    updateValidationBox();
  }
}

function updateValidationBox() {
  const e = state.edit;
  if (!e || state.tab !== "edit" || state.editSubTab !== "editor") return;
  const val = e.validation || { ok: true, errors: [], warnings: [] };
  const box = document.querySelector(".edit-validation");
  if (box) {
    box.innerHTML = `<div class="val-col"><div class="val-title">Lỗi cú pháp (${val.errors.length})</div>${val.errors.map((x) => `<div class="val-err">✖ ${esc(x)}</div>`).join("") || `<div class="hint">Không có lỗi nào.</div>`}</div>
      <div class="val-col"><div class="val-title">Cảnh báo (${val.warnings.length})</div>${val.warnings.map((x) => `<div class="val-warn">⚠ ${esc(x)}</div>`).join("") || `<div class="hint">Không có cảnh báo nào.</div>`}</div>`;
  }
  const save = document.querySelector('[data-edit-action="save"]');
  if (save) save.disabled = !val.ok;
  const notice = document.querySelector("#tab-body .notice");
  if (notice) {
    notice.className = `notice ${val.ok ? "mint" : "red"}`;
    notice.innerHTML = `${val.ok ? "✓ Kịch bản và phân cảnh hợp lệ" : "✖ Kịch bản còn lỗi — chưa lưu được vào đĩa"} · ${esc(val.counts?.scenes ?? e.script?.scenes?.length ?? 0)} cảnh kịch bản / ${esc(val.counts?.storyboardScenes ?? e.storyboard?.scenes?.length ?? 0)} phân cảnh đồ hoạ ${e.backend ? " · kiểm duyệt AI: " + esc(e.backend.label) : " · kiểm duyệt AI: chưa cấu hình"}`;
  }
}

async function saveEdit() {
  const e = state.edit;
  if (!e) return;
  try {
    const res = await api(`/api/projects/${state.selectedId}/edit`, { method: "PUT", body: JSON.stringify({ script: e.script, storyboard: e.storyboard }) });
    e.validation = res.validation;
    updateValidationBox();
    toast("Đã lưu — chặng A và B chuyển sang chờ duyệt lại trước khi xuất video");
    state.detail = await api(`/api/projects/${state.selectedId}`);
  } catch (err) {
    toast(err.message, true);
  }
}

async function resetEdit() {
  await loadEdit(state.selectedId);
  toast("Đã tải lại dữ liệu từ tệp gốc");
}

/* ------------------------------------------------------------- 3. Gates Tab */
function tabGates(d) {
  const names = { A: "A — Soát nội dung", B: "B — Soát khung hình", C: "C — Soát video MP4 hoàn chỉnh" };
  const desc = {
    A: "Mọi con số và lời khẳng định trên khung hình phải đối chiếu được trong facts.md; tên thương hiệu nhất quán; đoạn mở đầu rõ ràng; không hứa hẹn phi thực tế.",
    B: "Mở bảng tổng hợp và xem kỹ từng khung hình: chữ không bị cắt phạm viền, dấu tiếng Việt hiển thị đủ nét, phụ đề ngắn gọn 1 dòng, chừa 1/3 góc dưới để không bị che nút trên mạng xã hội.",
    C: "Xem lại video xuất: kiểm tra đoạn mở đầu, đoạn giữa và phần kết; đối chiếu đúng khung hình đã duyệt ở Gate B; phụ đề khớp từng tiếng đọc.",
  };

  const cards = ["A", "B", "C"]
    .map((g) => {
      const s = d.gates?.[g] || { state: "missing" };
      const runBtn = g === "A" ? "gateA" : g === "B" ? "gateB" : "render";
      const report = g === "A" ? "review/content-review.md" : g === "B" ? "review/ui-review.md" : null;
      const stampDisabled = g === "C" && !d.hasVideo ? "disabled" : "";

      return `
        <div class="gate-card ${s.state}">
          <div class="gate-head">
            <div class="gate-title">Gate ${esc(names[g])}</div>
            ${gateBadge(s.state)}
          </div>
          <div class="gate-desc">${esc(desc[g])}</div>
          <div class="gate-reviewer-info">
            ${s.reviewer ? `Đã xác nhận: <b>${esc(s.reviewer)}</b> (${esc(s.reviewerKind || "—")}) · <span class="muted">${timeAgo(s.at)}</span>` : '<span class="muted">Chưa có xác nhận — người duyệt phải độc lập với người dựng.</span>'}
            ${s.reason ? `<div class="gate-warning">⚠ ${esc(s.reason)}</div>` : ""}
          </div>
          ${s.notes ? `<div class="gate-notes">${esc(s.notes.slice(0, 900))}</div>` : ""}
          <div class="gate-card-actions">
            <button class="btn small" data-action="run" data-step="${runBtn}">${g === "C" ? "Xuất lại video" : "Tạo báo cáo"}</button>
            ${report ? `<a class="btn small ghost" href="/api/projects/${d.id}/file?path=${encodeURIComponent(report)}" target="_blank">Mở báo cáo ↗</a>` : ""}
            <button class="btn small primary" data-action="toggle-stamp" data-gate="${g}" ${stampDisabled}>✍ Ký duyệt đạt</button>
            ${s.artifact ? `<span class="gate-artifact muted">tệp: ${esc(s.artifact.split("/").pop())}</span>` : ""}
          </div>
          <div class="gate-sign-form hidden" id="gate-form-${g}">
            <div class="gate-sign-row">
              <input placeholder="Tên người duyệt (khác người dựng)" data-stamp-reviewer="${g}" ${stampDisabled}/>
              <select data-stamp-kind="${g}" ${stampDisabled}>
                <option value="human">người duyệt (human)</option>
                <option value="subagent">trợ lý phụ (subagent)</option>
                <option value="model">mô hình AI (model)</option>
              </select>
            </div>
            <input placeholder="Ghi chú xác nhận (bắt buộc nếu còn cảnh báo)" data-stamp-notes="${g}" ${stampDisabled} class="gate-notes-input" />
            <div class="gate-sign-buttons">
              <button class="btn small primary" data-action="stamp" data-gate="${g}" ${stampDisabled}>Xác nhận duyệt đạt</button>
              <button class="btn small ghost" data-action="toggle-stamp" data-gate="${g}">Đóng lại</button>
            </div>
          </div>
        </div>`;
    })
    .join("");

  const group = (title, files) => {
    if (!files?.length) return "";
    const rows = files
      .map((f) => {
        const rel = f.name;
        return `<div class="file-row">
          <a class="file-name" href="/api/projects/${d.id}/file?path=${encodeURIComponent(rel)}" target="_blank">${esc(rel)}</a>
          <span class="file-size">${fmtMB(f.size)} · ${timeAgo(f.mtime)}</span>
        </div>`;
      })
      .join("");
    return `<div class="files-group"><h4>${esc(title)}</h4>${rows}</div>`;
  };

  const filesSection = `
    <div class="gate-files-section">
      <div class="section-tag" style="margin-top:18px">Tệp xuất bàn giao & Báo cáo</div>
      <div class="files-grid">
        ${group("out/ — tệp bàn giao hoàn chỉnh", d.outFiles)}
        ${group("review/ — báo cáo kiểm tra và ảnh chụp", d.reviewFiles)}
        ${group("renders/ — tệp dựng trung gian", d.renderFiles)}
        ${group("data/ — tư liệu và kịch bản", d.dataFiles)}
      </div>
    </div>`;

  return `
    <div class="panel">
      <div class="notice mint" style="font-size:12px;line-height:1.55">
        <b>Quy tắc độc lập:</b> Người dựng không tự duyệt bản mình làm. Hãy bấm <b>Tạo báo cáo</b> để người duyệt đọc kỹ rồi bấm <b>Ký duyệt đạt</b>. Lệnh xuất video chỉ chạy khi cả hai chặng A và B đã duyệt đạt trên đúng tệp hiện tại.
      </div>
      <div class="gates-grid">${cards}</div>
      <div class="pd-actions" style="margin-top:12px;flex-wrap:wrap;align-items:center">
        <button class="btn amber" data-action="ai-review" data-gates="A,B">Người duyệt AI (A+B)</button>
        <button class="btn" data-action="ai-review" data-gates="C" ${d.hasVideo ? "" : "disabled"}>Người duyệt AI (C)</button>
        <button class="btn small" data-action="gate-status">Xem trạng thái lệnh</button>
        <span class="hint" style="flex:1;min-width:260px">Người duyệt AI chạy ở tiến trình độc lập rồi ký duyệt. Nếu chưa cấu hình, hệ thống sẽ tạo báo cáo để bạn tự xem.</span>
      </div>
      <details class="gate-status-details" id="gate-status-details">
        <summary class="gate-status-summary">▶ Xem chi tiết nhật ký kiểm duyệt (gate-status)</summary>
        <pre id="gate-status-out" class="log-body gate-status-out"></pre>
      </details>
      ${filesSection}
    </div>`;
}

function bindGates() {}

/* ------------------------------------------------------------- 4. Inputs Tab */
function tabInputs(d) {
  let kitInputArea = "";
  if (d.kit === "farm") {
    kitInputArea = `
      <div class="note">Ảnh và clip gốc của người bán được đặt vào thư mục <code>assets/raw/</code> (kéo thả vào ô bên dưới), sau đó bấm <b>Xử lý nguồn liệu</b>. Dây chuyền sẽ tự động cắt về tỷ lệ 9:16 (1080×1920), trích khung ảnh tĩnh của clip và lập bảng dữ liệu media.json.</div>
      <div class="dropzone" id="dropzone">
        <input type="file" id="file-input" multiple accept="image/*,video/*" style="display:none" />
        Kéo thả ảnh hoặc clip vào đây, hoặc bấm để chọn tệp từ máy.<br/>
        <span class="muted">Hiện có ${d.rawCount || 0} tệp trong assets/raw/</span>
      </div>
      <div class="upload-list" id="upload-list"></div>
      <div class="pd-actions" style="margin-top:8px"><button class="btn primary" data-action="run" data-step="ingest">▶ Xử lý nguồn liệu assets/raw</button></div>
      <div class="note">Gợi ý từ người dựng: Chọn 3–8 ảnh chụp rõ nét kèm tối đa 1 clip 5–15 giây. Ảnh chụp cần có cạnh ngắn từ 1200px trở lên, không dính hình mờ bản quyền. Mỗi video tạo một dự án riêng.</div>`;
  } else if (d.kit === "tech") {
    kitInputArea = `
      <div class="note">Bộ dựng Tech brief yêu cầu <b>lập bảng dữ liệu facts.md trước</b>: mỗi con số và mốc thời gian trên màn hình đều phải có đường dẫn nguồn tài liệu kèm ngày truy cập. Bạn có thể chụp ảnh trang web tài liệu bằng biểu mẫu bên dưới, rồi khai báo phân cảnh <code>shot</code> trong <code>data/storyboard.json</code>.</div>
      <div class="capture-form">
        <input id="cap-url" placeholder="https://trang-cong-khai/vi-du (đường dẫn tài liệu nguồn)" />
        <input id="cap-name" placeholder="tên tệp: thong-cao-bao-chi" value="shot" />
        <button class="btn primary" data-action="capture">Chụp và lưu tệp</button>
      </div>
      <div class="note">Chỉ chụp các trang tài liệu công khai. Chú thích nguồn hiển thị theo cú pháp: 'Nguồn: tên trang, ngày tháng'. Không chụp các trang yêu cầu đăng nhập hoặc có mã bảo vệ — hãy dùng phân cảnh dạng chữ hoặc biểu đồ tự vẽ thay thế.</div>
      <div class="note">Nhạc nền sử dụng giai điệu tổng hợp được biên soạn sẵn (bản quyền mở CC0). Nếu có khoá dịch vụ <code>SONIOX_API_KEY</code>, bạn có thể đặt <code>"align": "soniox"</code> trong script.json để phụ đề khớp từng phần trăm giây.</div>`;
  } else {
    kitInputArea = `
      <div class="note">Bộ dựng <b>${esc(d.kitName)}</b> — ${esc(d.kitSubtitle)}</div>
      <div class="note">Nguồn liệu đầu vào: ${(d.inputs || []).map((x) => esc(x)).join(" · ")}. Thời lượng dự kiến: ${esc(d.outputLength || "—")}.</div>
      <div class="note">${d.kit === "explainer"
        ? "Chỉnh sửa file <code>script.json</code> ở thư mục gốc dự án theo cấu trúc kịch bản phân cảnh; bộ dựng này chỉ dùng nhạc nền, không lồng tiếng hay phụ đề."
        : d.kit === "product-promo"
          ? "Điền thông tin vào <code>data/product.json</code> (tên món, giá niêm yết, ảnh chụp của 1–6 sản phẩm); bộ dựng chỉ dùng nhạc nền, không lồng tiếng hay phụ đề."
          : "Viết tư liệu <code>data/facts.md</code> → kịch bản <code>data/script.json</code> → phân cảnh <code>data/storyboard.json</code>; giai điệu sắp xếp theo <code>data/music-arrangement.json</code>."}</div>
      <div class="note">Các bước của bộ dựng: ${(d.steps || []).map((s) => esc(s.label)).join(" → ")}.</div>`;
  }

  const quickDocs = `
    <div class="quick-docs-card">
      <div class="section-tag" style="margin-top:12px">Tài liệu dự án liên quan</div>
      <div class="docs-links-grid">
        <a class="doc-link-card" href="/api/projects/${d.id}/file?path=brief.md" target="_blank">
          <div class="doc-title">brief.md ↗</div>
          <div class="doc-sub">Bản tóm tắt định hướng và yêu cầu video</div>
        </a>
        <a class="doc-link-card" href="/api/projects/${d.id}/file?path=shotlist.md" target="_blank">
          <div class="doc-title">shotlist.md ↗</div>
          <div class="doc-sub">Bảng phân cảnh khung hình và nhịp điệu</div>
        </a>
        <a class="doc-link-card" href="/api/projects/${d.id}/file?path=data/facts.md" target="_blank">
          <div class="doc-title">data/facts.md ↗</div>
          <div class="doc-sub">Tư liệu gốc và bằng chứng xác thực số liệu</div>
        </a>
        <a class="doc-link-card" href="/api/projects/${d.id}/file?path=README.md" target="_blank">
          <div class="doc-title">README.md ↗</div>
          <div class="doc-sub">Hướng dẫn sử dụng và lệnh thao tác máy chủ</div>
        </a>
      </div>
    </div>`;

  const notesList = (d.notes || []).length
    ? `<div class="section-tag" style="margin-top:16px">Ghi chú kỹ thuật bổ sung</div>
       <div class="note-list">${(d.notes || []).map((n) => `<div class="note">${esc(n)}</div>`).join("")}</div>`
    : "";

  return `
    <div class="panel">
      <div class="section-tag">Nguồn liệu đầu vào</div>
      ${kitInputArea}
      ${quickDocs}
      ${notesList}
    </div>`;
}

function bindInputs() {
  const d = state.detail;
  if (!d || d.kit !== "farm") return;
  const dz = $("#dropzone");
  const input = $("#file-input");
  if (!dz || !input) return;
  dz.addEventListener("click", () => input.click());
  input.addEventListener("change", () => uploadFiles([...input.files]));
  ["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
  dz.addEventListener("drop", (e) => uploadFiles([...(e.dataTransfer?.files || [])]));
}

async function uploadFiles(files) {
  const d = state.detail;
  const list = $("#upload-list");
  if (!d || !list || !files.length) return;
  for (const f of files) {
    const row = el(`<div class="upload-item"><span>${esc(f.name)}</span><span>đang tải lên...</span></div>`);
    list.appendChild(row);
    try {
      await fetch(`/api/projects/${d.id}/raw/${encodeURIComponent(f.name)}`, { method: "POST", body: f });
      row.querySelector("span:last-child").textContent = "✓ đã lưu vào đĩa";
    } catch (err) {
      row.querySelector("span:last-child").textContent = "✗ " + err.message;
    }
  }
  toast("Đã thêm tệp vào assets/raw — bấm 'Xử lý nguồn liệu' để đưa vào dựng.");
  state.detail = await api(`/api/projects/${d.id}`);
  renderTab();
}

/* ------------------------------------------------------------ actions/jobs */
async function runAction(step, label, extra = {}) {
  const d = state.detail;
  if (!d) return;
  try {
    const res = await api(`/api/projects/${d.id}/run`, { method: "POST", body: JSON.stringify({ ...extra, action: step }) });
    state.job = res.job;
    openLog(res.job, label || `${d.id} · ${step}`);
    subscribeLog(res.job.id);
    renderTab();
  } catch (err) {
    toast(err.message, true);
  }
}

function openLog(job, title) {
  const drawer = $("#log-drawer");
  if (!drawer) return;
  drawer.classList.remove("hidden");
  $("#log-title").textContent = `${title} · ${job.id.slice(0, 8)}`;
  $("#log-dot").className = `dot ${job.state}`;
  $("#log-body").innerHTML = "";
  $("#log-cancel").style.display = job.state === "running" ? "" : "none";
  const oldCard = $("#log-error-card");
  if (oldCard) oldCard.remove();
  job.logs?.forEach(appendLogLine);
}

function renderDrawerErrorCard(job) {
  const drawer = $("#log-drawer");
  if (!drawer) return;
  drawer.classList.remove("hidden");
  let card = $("#log-error-card");
  if (!card) {
    card = document.createElement("div");
    card.id = "log-error-card";
    const body = $("#log-body");
    drawer.insertBefore(card, body);
  }
  const explain = job.explain || {};
  const title = explain.title || ("Tác vụ gặp lỗi: " + (job.error || job.state));
  const detail = explain.detail || job.error || "";
  const actions = (explain && explain.actions) || ["resume_job", "rescue_zip", "open_folder"];

  card.className = "notice red";
  card.style.margin = "10px 14px 4px";
  card.style.padding = "10px 12px";
  card.innerHTML = `
    <div style="font-weight:600;font-size:13.5px;margin-bottom:4px">${esc(title)}</div>
    ${detail ? `<div style="font-size:12px;margin-bottom:8px;opacity:0.9">${esc(detail)}</div>` : ""}
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <button class="btn primary small" id="drawer-resume-btn">Chạy tiếp</button>
      <a class="btn small" id="drawer-rescue-btn" href="/api/projects/${encodeURIComponent(state.selectedId)}/rescue.zip">Tải bản cứu hộ</a>
      <button class="btn ghost small" id="drawer-open-btn">Mở thư mục</button>
    </div>
  `;
  card.querySelector("#drawer-resume-btn")?.addEventListener("click", () => {
    runAction("resume", "Chạy tiếp", { jobId: job.id });
  });
  card.querySelector("#drawer-open-btn")?.addEventListener("click", async () => {
    try {
      await api(`/api/projects/${encodeURIComponent(state.selectedId)}/open`, { method: "POST" });
      toast("Đã mở thư mục dự án trên máy");
    } catch (err) {
      toast(err.message, true);
    }
  });
}

function appendLogLine(entry) {
  const body = $("#log-body");
  if (!body) return;
  const cls = entry.stream === "error" ? "err" : entry.stream === "system" ? "system" : "";
  const line = document.createElement("div");
  line.className = `log-line ${cls}`;
  line.textContent = entry.line;
  body.appendChild(line);
  body.scrollTop = body.scrollHeight;
}

function subscribeLog(jobId) {
  if (state.es) state.es.close();
  const es = new EventSource(`/api/jobs/${jobId}/stream`);
  state.es = es;
  es.addEventListener("log", (e) => appendLogLine(JSON.parse(e.data)));
  es.addEventListener("snapshot", (e) => {
    const job = JSON.parse(e.data);
    state.job = job;
    $("#log-dot").className = `dot ${job.state}`;
  });
  es.addEventListener("done", async (e) => {
    const job = JSON.parse(e.data);
    state.job = job;
    $("#log-dot").className = `dot ${job.state}`;
    $("#log-cancel").style.display = "none";
    appendLogLine({ stream: job.state === "done" ? "system" : "error", line: `— tiến trình ${job.state}: ${job.error || "thành công"}` });
    es.close();
    state.es = null;
    if (state.selectedId) {
      const [detail, projects] = await Promise.all([api(`/api/projects/${state.selectedId}`), api("/api/projects")]);
      state.detail = detail;
      state.projects = projects.projects;
      renderSidebar();
      renderMain();
      if (job.state === "done") {
        toast("Đã hoàn thành bước: " + job.action);
        const oldCard = $("#log-error-card");
        if (oldCard) oldCard.remove();
      } else {
        renderDrawerErrorCard(job);
      }
    }
  });
  es.onerror = () => {
    es.close();
    state.es = null;
  };
}

/* -------------------------------------------------------------- stamp flow */
async function stampGate(gate) {
  const d = state.detail;
  const reviewer = document.querySelector(`[data-stamp-reviewer="${gate}"]`)?.value?.trim();
  const kind = document.querySelector(`[data-stamp-kind="${gate}"]`)?.value || "human";
  const notes = document.querySelector(`[data-stamp-notes="${gate}"]`)?.value?.trim() || "";
  if (!reviewer) return toast("Bạn cần nhập tên người duyệt (người dựng không tự duyệt bản mình làm)", true);
  try {
    const res = await api(`/api/projects/${d.id}/stamp`, { method: "POST", body: JSON.stringify({ gate, reviewer, kind, verdict: "pass", notes }) });
    toast(`Đã xác nhận chặng ${gate} đạt chuẩn`);
    state.detail = res.detail;
    renderMain();
    $("#tab-body") && renderTab();
  } catch (err) {
    toast(err.message, true);
  }
}

/* --------------------------------------------------------------- auto-route */
function openRouteModal() {
  $("#modal").classList.remove("hidden");
  $("#modal-card").innerHTML = `
    <h2>Chọn nhanh bộ dựng (Auto-route)</h2>
    <div class="sub">Mô tả yêu cầu video bằng ngôn ngữ thông thường. Hệ thống sẽ phân tích để chọn bộ dựng phù hợp, gợi ý kiểu giao diện, thời lượng, giọng đọc và giải thích rõ lý do.</div>
    <div class="form-row" style="margin-bottom:10px">
      <textarea id="route-text" rows="3" placeholder="Ví dụ: Làm video bán mật ong hoa rừng Tây Bắc cho nhà vườn, có 6 ảnh chụp thật và 1 clip rót mật 10 giây; giá 250k/hũ; cần giọng đọc ấm áp."></textarea>
    </div>
    <div class="form-row" style="margin-bottom:10px">
      <label style="font-size:12px;color:var(--muted);display:block;margin-bottom:4px">Chọn sẵn bộ dựng nếu muốn cố định:</label>
      <select id="route-kit" class="field">
        <option value="">Tự động phân tích (Khuyên dùng)</option>
        ${(state.kits || []).map((k) => `<option value="${k.id}">${esc(k.name)} (${esc(k.aspect || "9:16")})</option>`).join("")}
      </select>
    </div>
    <div class="route-checks">
      <label><input type="checkbox" id="route-files" /> Đã có sẵn ảnh hoặc clip của sản phẩm</label>
      <label><input type="checkbox" id="route-links" /> Đã có đường dẫn tài liệu nguồn (bài báo, trang chủ, thông số)</label>
      <label><input type="checkbox" id="route-refs" /> Đã có ảnh mẫu nhân vật hoặc bối cảnh cho xưởng Flow</label>
    </div>
    <div class="modal-actions"><button class="btn ghost" data-action="close-modal">Huỷ bỏ</button><button class="btn primary" data-action="route-analyze">Phân tích yêu cầu</button></div>
    <div id="route-result"></div>`;
}

async function analyzeRoute() {
  const request = $("#route-text").value.trim();
  const kit = $("#route-kit")?.value || undefined;
  if (!request && !kit) return toast("Bạn hãy nhập mô tả yêu cầu trước", true);
  try {
    const res = await api("/api/route", {
      method: "POST",
      body: JSON.stringify({ request, kit, hasFiles: $("#route-files").checked, hasLinks: $("#route-links").checked, refs: $("#route-refs").checked }),
    });
    state.route = { request, ...res.route };
    renderRouteResult();
  } catch (err) { toast(err.message, true); }
}

function renderRouteResult() {
  const r = state.route;
  const box = $("#route-result");
  if (!r || !box) return;
  const pct = Math.round(r.confidence);
  const missing = r.missing.map((m) => `<li>${esc(m)}</li>`).join("");
  const next = r.nextActions.map((m) => `<li>${esc(m)}</li>`).join("");
  box.innerHTML = `
    <div class="route-card">
      <div class="route-head">
        <div>
          <div class="route-mode">${esc(r.label)}</div>
          <div class="muted" style="font-size:12px">Bộ dựng=${esc(r.kit || "flow")} · kiểu dáng=${esc(r.style)} · ${r.runtime}s · ${esc(r.language?.toUpperCase?.() || r.language)} · giọng=${esc(r.voice || "chỉ nhạc nền")}</div>
        </div>
        <div class="route-confidence ${pct < 60 ? "low" : ""}">${pct}% phù hợp</div>
      </div>
      <div class="route-why"><b>Lý do chọn:</b> ${r.reasons.map(esc).join(" · ")}<br/><b>Nhạc nền:</b> ${esc(r.music)}</div>
      ${r.ask ? `<div class="notice" style="margin:10px 0">${esc(r.ask)}</div>` : ""}
      <div class="grid2" style="margin-top:8px">
        <div><div class="route-sub">Nguồn liệu còn thiếu</div><ul>${missing}</ul></div>
        <div><div class="route-sub">Bước cần làm tiếp theo</div><ol>${next}</ol></div>
      </div>
      <div class="modal-actions">
        <button class="btn primary" data-action="route-create">Tạo dự án ${esc(r.mode === "flow" ? "trong xưởng SoKinL Flow" : `(${r.mode})`)}</button>
      </div>
    </div>`;
}

async function createFromRoute() {
  const r = state.route;
  if (!r) return;
  try {
    const res = await api("/api/route/create", {
      method: "POST",
      body: JSON.stringify({ request: r.request, kit: r.kit, hasFiles: $("#route-files").checked, hasLinks: $("#route-links").checked, refs: $("#route-refs").checked }),
    });
    if (!res.created) {
      toast(res.message || "Chưa tạo được dự án", true);
      if (res.url) window.open(res.url, "_blank");
      return;
    }
    $("#modal").classList.add("hidden");
    if (res.app === "sokinl-flow") {
      toast("Đã tạo dự án bên xưởng SoKinL Flow");
      window.open(res.url, "_blank");
      return;
    }
    const projects = await api("/api/projects");
    state.projects = projects.projects;
    renderSidebar();
    await selectProject(res.project.id);
    toast(`Đã tạo dự án ${res.project.id} (${res.route.kit}/${res.route.style})`);
  } catch (err) { toast(err.message, true); }
}

/* -------------------------------------------------------------- new project */
function openWizard(preselectedKit) {
  const modal = $("#modal");
  modal.classList.remove("hidden");
  const card = $("#modal-card");
  const kits = state.kits;
  card.innerHTML = `
    <h2>Tạo dự án video mới</h2>
    <div class="sub">Chọn một bộ dựng phù hợp — mỗi bộ dựng áp dụng quy chuẩn phân cảnh, kiểu chữ và nhịp điệu riêng.</div>
    <div class="kit-choices" id="kit-choices">
      ${kits
        .map(
          (k, i) => `<button class="kit-choice ${i === 0 ? "active" : ""}" data-kit="${k.id}">
            <b>${esc(k.name)}</b><p>${esc(k.subtitle)}<br/><span class="muted">${k.outputLength} · ${k.inputs.join(" + ")}</span></p>
          </button>`,
        )
        .join("")}
    </div>
    <div class="form-grid" style="margin-top:14px">
      <div class="form-row"><label>Tên thư mục (viết thường không dấu, dùng dấu gạch ngang)</label><input id="w-slug" placeholder="vi-du: mat-ong-hoa-rung-tay-bac" value="${suggestSlug()}" /></div>
      <div class="form-row"><label>Kiểu giao diện màu sắc</label><select id="w-style"></select></div>
      <div class="form-row"><label>Giọng đọc</label><select id="w-voice"></select></div>
      <div class="form-row"><label>Ngôn ngữ</label><select id="w-lang"><option value="vi" selected>Tiếng Việt (vi)</option><option value="en">Tiếng Anh (en)</option></select></div>
    </div>
    <div class="modal-actions"><button class="btn ghost" data-action="close-modal">Huỷ bỏ</button><button class="btn primary" data-action="create">Tạo dự án mới</button></div>`;
  const sync = (kitId) => {
    const kit = kits.find((k) => k.id === kitId);
    $("#w-style").innerHTML = kit.styles.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
    $("#w-voice").innerHTML = kit.voices.length
      ? kit.voices.map((v) => `<option value="${esc(v)}" ${v === kit.voices[0] ? "selected" : ""}>${esc(v)}</option>`).join("")
      : `<option value="">Không thu âm (chỉ dùng nhạc nền)</option>`;
    card.querySelectorAll(".kit-choice").forEach((b) => b.classList.toggle("active", b.dataset.kit === kitId));
    card.dataset.kit = kitId;
  };
  card.querySelectorAll(".kit-choice").forEach((b) => b.addEventListener("click", () => sync(b.dataset.kit)));
  sync(preselectedKit && kits.some((k) => k.id === preselectedKit) ? preselectedKit : kits[0].id);
}

function suggestSlug() {
  const base = "video-moi";
  const used = new Set(state.projects.map((p) => p.id));
  if (!used.has(base)) return base;
  let i = 2;
  while (used.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

async function createProject() {
  const card = $("#modal-card");
  const kit = card.dataset.kit || state.kits[0].id;
  const body = {
    kit,
    slug: $("#w-slug").value.trim(),
    style: $("#w-style").value,
    voice: $("#w-voice").value,
    language: $("#w-lang").value,
  };
  try {
    const res = await api("/api/projects", { method: "POST", body: JSON.stringify(body) });
    $("#modal").classList.add("hidden");
    toast("Đã tạo dự án " + res.project.id);
    const projects = await api("/api/projects");
    state.projects = projects.projects;
    renderSidebar();
    await selectProject(res.project.id);
  } catch (err) {
    toast(err.message, true);
  }
}

/* --------------------------------------------------------------- capture UI */
async function captureShot() {
  const d = state.detail;
  const url = $("#cap-url")?.value?.trim();
  const name = $("#cap-name")?.value?.trim() || "shot";
  if (!url) return toast("Bạn hãy dán đường dẫn trang web công khai cần chụp", true);
  try {
    toast("Đang chụp ảnh trang web... (thường mất 20–40 giây)");
    const res = await api(`/api/projects/${d.id}/capture`, { method: "POST", body: JSON.stringify({ url, name }) });
    toast("Đã lưu ảnh chụp: " + res.file);
    state.detail = await api(`/api/projects/${d.id}`);
    renderTab();
  } catch (err) {
    toast(err.message, true);
  }
}

/* ----------------------------------------------------------------- events */
document.addEventListener("click", async (e) => {
  const nav = e.target.closest("[data-view]");
  if (nav) {
    state.view = nav.dataset.view;
    if (state.view === "preflight") {
      location.hash = "preflight";
      renderMain();
    } else if (state.view === "3d-showcase") {
      location.hash = "3d-showcase";
      renderMain();
    } else {
      location.hash = state.tab || "pipeline";
      selectProject(state.selectedId);
    }
    return;
  }
  const pc = e.target.closest("[data-project]");
  if (pc) return selectProject(pc.dataset.project);

  const tab = e.target.closest("[data-tab]");
  if (tab) return goTab(tab.dataset.tab);

  const subTab = e.target.closest("[data-subtab]");
  if (subTab) {
    state.editSubTab = subTab.dataset.subtab;
    renderTab();
    return;
  }

  const act = e.target.closest("[data-action]");
  if (act) {
    const a = act.dataset.action;
    if (a === "go-tab") return goTab(act.dataset.tab);
    if (a === "open-editor") {
      state.editSubTab = "editor";
      renderTab();
      return;
    }
    if (a === "toggle-stamp") {
      const gate = act.dataset.gate;
      const form = $(`#gate-form-${gate}`);
      if (form) form.classList.toggle("hidden");
      return;
    }
    if (a === "run") return runAction(act.dataset.step);
    if (a === "resume-job") return runAction("resume", "Chạy tiếp", { jobId: act.dataset.jobId });
    if (a === "refresh") return selectProject(state.selectedId);
    if (a === "open") {
      try {
        await api(`/api/projects/${state.detail.id}/open`, { method: "POST" });
        toast("Đã mở thư mục dự án trên máy");
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }
    if (a === "stamp") return stampGate(act.dataset.gate);
    if (a === "ai-review") return runAction("ai-review", "Người duyệt AI " + (act.dataset.gates || "A+B"), { gates: (act.dataset.gates || "A,B").split(",") });
    if (a === "gate-status") {
      try {
        const res = await api(`/api/projects/${state.detail.id}/gate-status`);
        const details = $("#gate-status-details");
        if (details) details.open = true;
        const out = $("#gate-status-out");
        if (out) out.textContent = (res.output || "") + "\n";
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }
    if (a === "recheck") {
      state.preflight = await api("/api/preflight");
      renderMain();
      return;
    }
    if (a === "capture") return captureShot();
    if (a === "sample-draft") {
      try {
        const res = await api(`/api/projects/${state.detail.id}/sample-draft`, { method: "POST" });
        state.detail = res.project;
        const projects = await api("/api/projects");
        state.projects = projects.projects;
        renderSidebar();
        renderMain();
        toast("Đã tạo bản nháp mẫu — hãy kiểm tra lại bảng facts rồi bấm Dựng ở tab Dây chuyền & Tiến trình");
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }
    if (a === "route-analyze") return analyzeRoute();
    if (a === "route-create") return createFromRoute();
    if (a === "close-modal") return $("#modal").classList.add("hidden");
    if (a === "create") return createProject();
  }

  const editAct = e.target.closest("[data-edit-action]");
  if (editAct) {
    const ea = editAct.dataset.editAction;
    const eState = state.edit;
    if (ea === "save") return saveEdit();
    if (ea === "reset") return resetEdit();
    if (ea === "mode") {
      const file = editAct.dataset.file;
      const mode = editAct.dataset.mode;
      if (eState && file) {
        if (file === "script" && mode === "form" && eState.mode.script === "json") {
          readScriptJsonToForm();
        } else if (file === "script" && mode === "json" && eState.mode.script === "form") {
          readScriptForm();
        }
        eState.mode[file] = mode;
        renderEditBody();
      }
      return;
    }
    if (ea === "del-line") {
      const row = editAct.closest(".line-row");
      if (row) {
        row.remove();
        readScriptForm();
        scheduleValidate();
      }
      return;
    }
    if (ea === "add-line") {
      const card = editAct.closest(".scene-edit");
      const list = card?.querySelector(".line-list");
      if (card && list) {
        const sceneIdx = Number(card.dataset.scene);
        const lineIdx = list.querySelectorAll(".line-row").length;
        const newRow = el(lineRow(sceneIdx, lineIdx, { text: "" }));
        list.appendChild(newRow);
        readScriptForm();
        scheduleValidate();
      }
      return;
    }
    if (ea === "del-scene") {
      const card = editAct.closest(".scene-edit");
      if (card) {
        card.remove();
        readScriptForm();
        renderEditBody();
        scheduleValidate();
      }
      return;
    }
    if (ea === "add-scene") {
      if (eState?.script) {
        readScriptForm();
        const scenes = eState.script.scenes || [];
        const nextId = `scene-${scenes.length + 1}`;
        scenes.push({ id: nextId, lines: [{ text: "Nội dung cảnh mới" }] });
        eState.text.script = JSON.stringify(eState.script, null, 2);
        renderEditBody();
        scheduleValidate();
      }
      return;
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("#modal").classList.add("hidden");
});

$("#btn-new")?.addEventListener("click", openWizard);
const examplesToggle = document.createElement("button");
examplesToggle.className = "icon-btn";
examplesToggle.textContent = "Ví dụ mẫu";
examplesToggle.title = "Hiện hoặc ẩn các video mẫu";
examplesToggle.style.width = "auto";
examplesToggle.style.padding = "0 8px";
examplesToggle.addEventListener("click", () => {
  state.showExamples = !state.showExamples;
  renderSidebar();
  examplesToggle.textContent = state.showExamples ? "Ẩn ví dụ mẫu" : "Xem ví dụ mẫu";
});
const sideHead = document.querySelector(".side-head");
if (sideHead) sideHead.appendChild(examplesToggle);

const searchInput = $("#project-search");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderSidebar();
  });
}

$("#btn-route")?.addEventListener("click", openRouteModal);
$("#btn-refresh")?.addEventListener("click", async () => {
  state.projects = (await api("/api/projects")).projects;
  renderSidebar();
  toast("Đã quét lại danh sách thư mục dự án");
});
$("#log-close")?.addEventListener("click", () => $("#log-drawer").classList.add("hidden"));
$("#log-cancel")?.addEventListener("click", async () => {
  if (!state.job) return;
  await api(`/api/jobs/${state.job.id}/cancel`, { method: "POST" }).catch(() => {});
});

boot();
