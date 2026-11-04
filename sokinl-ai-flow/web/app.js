/* SoKinL AI · Flow v4 frontend — storyboard-first UI on top of the local server */
const LOGIN_CMD = "gflow auth login --browser chrome";
const EDITOR_URL = "http://127.0.0.1:4317";

const state = {
  flow: null,
  gate: null,
  login: null,
  loginWatch: null,
  projects: [],
  selectedId: null,
  project: null,
  view: "home",
  tab: "brief",
  es: null,
};

const FORMATS = [["auto", "Tự động"], ["product", "Quảng cáo sản phẩm"], ["film", "Phim ngắn"], ["mood", "Mood film"], ["fashion", "Fashion lookbook"], ["ugc", "UGC"]];
const RUNTIMES = [15, 20, 30, 45, 60];
const ASPECTS = [["9:16", "9:16 (dọc)"], ["16:9", "16:9 (ngang)"]];
const REF_ROLES = [["product", "product"], ["character", "character"], ["style", "style"], ["environment", "environment"]];
const MODELS_FALLBACK = {
  "veo-lite": { label: "Veo 3.1 Lite", credits: 10, durations: [4, 6, 8], refCap: 3, r2v: true },
  "veo-fast": { label: "Veo 3.1 Fast", credits: 20, durations: [4, 6, 8], refCap: 3, r2v: true },
  "veo-quality": { label: "Veo 3.1 Quality", credits: 100, durations: [8], refCap: 0, r2v: false },
  "omni-flash": { label: "Gemini Omni Flash", credits: 12, durations: [4, 6, 8, 10], refCap: 7, r2v: true },
  "veo-lite-lp": { label: "Veo 3.1 Lite LP", credits: 10, durations: [4, 6, 8], refCap: 3, r2v: true },
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const el = (h) => { const t = document.createElement("template"); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const fmtTime = (iso) => { if (!iso) return "—"; const d = (Date.now() - Date.parse(iso)) / 1000; return d < 60 ? "vừa xong" : d < 3600 ? `${Math.round(d / 60)} phút trước` : `${Math.round(d / 3600)} giờ trước`; };
const fmtSize = (n) => (!n ? "" : n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.round(n / 1024) + " KB");
const models = () => (state.project?.models && Object.keys(state.project.models).length ? state.project.models : MODELS_FALLBACK);
const authOk = () => Boolean(state.gate?.ok);

async function api(path, opts = {}) {
  const res = await fetch(path, { ...opts, headers: opts.body && !(opts.body instanceof Blob) ? { "Content-Type": "application/json" } : undefined });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!res.ok) {
    const err = new Error(data?.error || text || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = data?.code;
    err.payload = data;
    throw err;
  }
  return data;
}
function toast(msg, err = false) {
  const t = $("#toast"); t.textContent = msg; t.className = `toast show${err ? " err" : ""}`;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = "toast"), 4200);
}
async function copyText(text, label) {
  try { await navigator.clipboard.writeText(text); toast(`Đã copy ${label || "vào clipboard"}`); }
  catch { toast("Không copy được — mở file trực tiếp", true); }
}
const fileUrl = (id, rel) => `/api/projects/${id}/file?path=${encodeURIComponent(rel)}`;

/* ------------------------------------------------------------------ boot */
async function boot() {
  renderAuthPill("wait");
  try {
    const [flow, projects] = await Promise.all([
      api("/api/flow/status").catch((e) => ({ flow: null, gate: { code: "auth_unknown", message: e.message } })),
      api("/api/projects"),
    ]);
    state.flow = flow.flow;
    state.gate = flow.gate;
    state.login = flow.login || null;
    state.projects = projects.projects;
    $("#flow-root").textContent = projects.root;
    renderAuthPill();
    renderProjects();
    const wanted = new URLSearchParams(location.search).get("project");
    if (wanted && state.projects.some((p) => p.id === wanted)) await selectProject(wanted, { history: false });
    else renderHome();
  } catch (err) {
    $("#content").innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}
function renderAuthPill(mode) {
  const p = $("#auth-pill"); if (!p) return;
  const btn = $("#btn-login");
  if (mode === "wait") { p.className = "auth-pill wait"; p.textContent = "Đang kiểm tra Flow…"; return; }
  const g = state.gate;
  const credits = state.flow?.credits;
  const waiting = state.login?.state === "opening" || state.login?.state === "waiting";
  if (g?.ok) { p.className = "auth-pill ok"; p.textContent = `Flow đã đăng nhập${credits != null ? ` · ${credits} cr` : ""}`; }
  else if (waiting) { p.className = "auth-pill wait"; p.textContent = "Đang chờ đăng nhập Google…"; }
  else if (g?.code === "needs_login") { p.className = "auth-pill bad"; p.textContent = "Cần đăng nhập Flow"; }
  else if (g?.code === "gflow_missing") { p.className = "auth-pill wait"; p.textContent = "Chưa có gflow CLI"; }
  else { p.className = "auth-pill wait"; p.textContent = "Flow: chưa rõ — bấm để kiểm tra"; }
  if (btn) {
    btn.disabled = Boolean(g?.ok || waiting);
    btn.textContent = g?.ok ? "Flow đã đăng nhập" : waiting ? "Đang chờ đăng nhập…" : "Đăng nhập Google Flow";
  }
}
const emptyState = () => `<div class="empty-state"><div><div class="spin">◌</div><p>Chọn project hoặc tạo mới.</p></div></div>`;

function renderProjects() {
  const list = $("#project-list");
  if (!list) return;
  if (!state.projects.length) { list.innerHTML = `<div class="muted" style="padding:8px">Chưa có dự án.</div>`; return; }
  list.innerHTML = "";
  for (const p of state.projects) {
    list.appendChild(el(`
      <button class="pcard ${p.id === state.selectedId ? "active" : ""}" data-project="${esc(p.id)}">
        <div class="pcard-top">
          <span class="badge mint">${esc(p.format || "auto")}</span>
          <span class="badge ${p.clips ? "amber" : "grey"}">${p.clips ? p.clips + " clip" : "chưa clip"}</span>
        </div>
        <div class="pcard-title">${esc(p.title)}</div>
        <div class="pcard-meta"><span>${p.runtime || "?"}s</span><span>${esc(p.model || "")}</span><span>${p.credits ?? "?"} cr</span><span>${p.hasMaster ? "master" : p.approved ? "SB duyệt" : "brief"}</span></div>
      </button>`));
  }
}

/* ------------------------------------------------------------ home view */
const STEP_DOCS = [
  ["Brief", "Chốt chủ thể, bối cảnh, runtime, model và budget. Bước này không tốn credit."],
  ["Storyboard", "Sinh ảnh still 9:16 bằng nano-pro, soát nhãn, tay, địa hình rồi duyệt."],
  ["Hero", "Animate đúng một clip hero và xem motion trước khi chạy batch."],
  ["Batch", "Chạy các segment còn lại, một generation cho mỗi clip."],
  ["QC", "Đối chiếu frame, âm thanh, độ dài. Lỗi thì dừng, không retry mù."],
  ["Master", "Ghép 9:16 và xuất master, poster, QC report."],
];

function projectPips(p) {
  const on = [true, p.storyboard > 0, Boolean(p.hero), p.clips > 0, Boolean(p.hasMaster && p.clips), Boolean(p.hasMaster)];
  return on.map((v, i) => `<span class="pip ${v ? "on" : ""}" title="${esc(STEP_DOCS[i][0])}"></span>`).join("");
}

function renderHome() {
  state.view = "home";
  state.project = null;
  state.selectedId = null;
  document.body.dataset.view = "home";
  document.title = "SoKinL Flow — storyboard trước, clip sau";
  history.replaceState(null, "", "?home=1");
  renderProjects();
  const list = state.projects || [];
  const clips = list.reduce((n, p) => n + (p.clips || 0), 0);
  const masters = list.filter((p) => p.hasMaster).length;
  const credits = state.flow?.credits;
  const rows = list.map((p) => `
    <button class="project-row" data-project="${esc(p.id)}">
      <span>
        <span class="pr-title">${esc(p.title)}</span>
        <span class="pr-meta">${esc(p.id)} · ${p.runtime || "?"}s · ${esc(p.model || "")} · ${p.credits ?? "?"} cr</span>
      </span>
      <span class="pr-pips">${projectPips(p)}</span>
      <span class="pr-state ${p.hasMaster ? "done" : ""}">${p.hasMaster ? "master" : p.clips ? "đang dựng" : p.approved ? "SB duyệt" : "brief"}</span>
    </button>`).join("");
  $("#content").innerHTML = `
    <section class="home">
      <div class="home-hero">
        <p class="eyebrow">Google Flow · Veo 3.1 · nano-pro</p>
        <h1>Storyboard trước.<br/>Clip sau. Master cuối.</h1>
        <p class="home-lede">Mỗi dự án đi qua sáu bước có kiểm soát. Ảnh still và prompt không tốn credit video; clip chỉ chạy khi storyboard đã duyệt và budget đã đặt. Lỗi thì dừng, không đốt credit để thử lại.</p>
        <div class="home-actions">
          <button class="btn primary" data-action="new-flow">Tạo dự án Flow</button>
          <button class="btn" data-action="refresh-home">Quét lại tài khoản</button>
          <a class="btn" href="/">Mở Studio editor</a>
        </div>
        <dl class="home-facts">
          <div><dt>Dự án</dt><dd>${list.length}</dd></div>
          <div><dt>Clip đã có</dt><dd>${clips}</dd></div>
          <div><dt>Master</dt><dd>${masters}</dd></div>
          <div><dt>Credit khả dụng</dt><dd>${credits != null ? esc(String(credits)) : "—"}<small>${state.gate?.ok ? "đã đăng nhập" : "chưa đăng nhập"}</small></dd></div>
        </dl>
      </div>
      ${authBanner()}
      <section class="home-section">
        <div class="section-head"><h2>Sáu bước</h2><span>credit chỉ trừ ở bước 3–6</span></div>
        <ol class="step-index">${STEP_DOCS.map(([title, desc], i) => `
          <li><span class="si-num">${String(i + 1).padStart(2, "0")}</span><span class="si-title">${esc(title)}</span><span class="si-desc">${esc(desc)}</span></li>`).join("")}</ol>
      </section>
      <section class="home-section">
        <div class="section-head"><h2>Dự án</h2><span>${list.length ? `${list.length} dự án` : "chưa có"}</span></div>
        ${rows ? `<div class="project-table">${rows}</div>` : `<p class="home-empty">Chưa có dự án Flow nào. Tạo dự án đầu tiên để đi qua sáu bước.</p>`}
      </section>
    </section>`;
}

async function selectProject(id, opts = {}) {
  state.view = "project";
  state.selectedId = id;
  document.body.dataset.view = "project";
  if (opts.history !== false) history.replaceState(null, "", `?project=${encodeURIComponent(id)}${location.hash || ""}`);
  renderProjects();
  $("#content").innerHTML = `<div class="empty-state"><div class="spin">◌</div></div>`;
  try {
    const data = await api(`/api/projects/${id}`);
    state.project = data.project;
    document.title = `${data.project.brief?.title || id} · SoKinL Flow`;
    applyHash();
    renderMain();
  } catch (err) {
    $("#content").innerHTML = `<div class="empty-state"><p>${esc(err.message)}</p></div>`;
  }
}
function applyHash() {
  const h = (location.hash || "").replace(/^#/, "");
  if (["brief", "storyboard", "plan", "generate", "tool", "files"].includes(h)) state.tab = h;
}
const goTab = (t) => { state.tab = t; if (location.hash !== `#${t}`) location.hash = t; renderMain(); };

async function refreshAll() {
  try {
    const [list, flow] = await Promise.all([api("/api/projects"), api("/api/flow/status").catch(() => null)]);
    state.projects = list.projects;
    if (flow) {
      state.flow = flow.flow;
      state.gate = flow.gate;
      state.login = flow.login || null;
      if (flow.gate?.ok) stopLoginWatch();
    }
    if (state.selectedId) {
      const data = await api(`/api/projects/${state.selectedId}`);
      state.project = data.project;
    }
    renderAuthPill(); renderProjects();
    if (state.view === "home") renderHome();
    else renderMain();
  } catch (err) { toast(err.message, true); }
}
async function refreshFlow(force = false) {
  try {
    const data = await api(`/api/flow/status${force ? "?force=1" : ""}`);
    state.flow = data.flow; state.gate = data.gate; state.login = data.login || null;
    if (data.gate?.ok) stopLoginWatch();
    renderAuthPill();
    if (state.project) renderMain();
    else if (state.view === "home") renderHome();
    toast(data.gate?.ok ? "Flow session OK" : data.gate?.message || "Chưa đăng nhập Flow");
  } catch (err) { toast(err.message, true); }
}

/* Poll account state while a login is being completed in Terminal/Chrome. */
function stopLoginWatch() {
  if (state.loginWatch) { clearInterval(state.loginWatch); state.loginWatch = null; }
}
function startLoginWatch() {
  stopLoginWatch();
  const started = Date.now();
  state.loginWatch = setInterval(async () => {
    try {
      const data = await api("/api/flow/status");
      state.flow = data.flow; state.gate = data.gate; state.login = data.login || state.login;
      renderAuthPill();
      const banner = document.querySelector(".auth-banner");
      if (banner) banner.outerHTML = authBanner() || "";
      const lg = state.login;
      const done = !lg || ["success", "failed", "manual"].includes(lg.state);
      if (data.gate?.ok || done || Date.now() - started > 6 * 60 * 1000) {
        stopLoginWatch();
        if (data.gate?.ok) await refreshAll();
        else if (state.project) renderMain();
      }
    } catch { /* server probing gflow — keep watching */ }
  }, 3000);
}

/* --------------------------------------------------------------- render */
function renderMain() {
  const p = state.project;
  if (!p) { $("#content").innerHTML = emptyState(); return; }
  const b = p.brief || {};
  const plan = p.plan || {};
  const h = p.handoff || { steps: [], doneCount: 0, total: 6 };
  const next = h.next ? (h.steps || []).find((s) => s.id === h.next) : null;
  const tabs = [["brief", "Brief & refs"], ["storyboard", "Storyboard"], ["plan", "Segment map & prompt"], ["generate", "Generate (Flow)"], ["tool", "Flow Tool v4"], ["files", "Files"]]
    .map(([id, label]) => `<button class="tab ${state.tab === id ? "active" : ""}" data-tab="${id}">${label}</button>`).join("");
  $("#content").innerHTML = `
    <div class="pd-head">
      <div>
        <div class="pd-crumb"><button class="crumb-link" data-action="home">Dự án Flow</button> / ${esc(p.id)}</div>
        <div class="pd-badges">
          <span class="badge mint">Flow v4</span><span class="badge amber">${esc(b.format || "auto")}</span>
          <span class="badge grey">${plan.runtime || b.runtime || "?"}s</span><span class="badge grey">${esc(b.aspect || "9:16")}</span>
          <span class="badge grey">${esc(plan.modelLabel || b.model || "")}</span>
          <span class="badge ${Number(p.credits?.budget || 0) > 0 ? "amber" : "red"}">budget ${p.credits?.budget ?? 0} cr</span>
          <span class="muted" style="font-size:10px">${fmtTime(p.updatedAt)}</span>
        </div>
        <h1 class="pd-title">${esc(b.title || p.id)}</h1>
        <div class="pd-sub">${(p.files || []).length} file · ${p.state?.flowProjectId ? `Flow project ${esc(String(p.state.flowProjectId).slice(0, 8))}…` : "chưa tạo Flow project"}</div>
      </div>
      <div class="pd-actions">
        <button class="btn primary" data-action="save-brief">Lưu brief</button>
        <button class="btn" data-action="copy-pack">Copy prompt pack</button>
        <button class="btn" data-action="dry-pack">Xuất prompt pack (0 cr)</button>
        <button class="btn" data-action="regen">Regen plan</button>
        ${p.hasMaster ? `<a class="btn mint" href="${EDITOR_URL}" target="_blank" rel="noopener">Mở editor 4317</a>` : ""}
      </div>
    </div>
    ${stepBar(h)}
    <div class="next-step">${next
      ? `<span class="badge ${next.status === "warn" ? "amber" : "mint"}">Bước tiếp theo</span> <b>${esc(next.label)}</b> — ${esc(next.hint)} <button class="btn small" data-step-tab="${esc(next.tab)}">Đi tới</button>`
      : `<span class="badge mint">Đủ 6 bước</span> master đã có${p.hasMaster ? ` — <a href="${EDITOR_URL}" target="_blank" rel="noopener">mở editor 4317</a>` : ""}.`}</div>
    ${authBanner()}
    <div class="tabs">${tabs}</div>
    <div id="tab-body"></div>`;
  renderTab();
}

function stepBar(h) {
  const steps = h.steps || [];
  return `<div class="stepbar">${steps.map((s, i) => `
    <button class="step ${s.status}" data-step-tab="${esc(s.tab)}" title="${esc(s.hint)}">
      <span class="step-num">${String(i + 1).padStart(2, "0")}</span>
      <span class="step-text"><span class="step-label">${esc(s.label)}</span>${s.detail ? `<span class="step-detail">${esc(s.detail)}</span>` : ""}</span>
    </button>`).join("")}<span class="step-count">${h.doneCount || 0}/${h.total || 6}</span></div>`;
}

function authBanner() {
  const g = state.gate;
  if (!g) return "";
  const credits = state.flow?.credits;
  const lg = state.login;
  if (g.ok) {
    return `<div class="auth-banner ok"><b>Flow session OK</b>${credits != null ? ` · ${esc(String(credits))} credit khả dụng` : ""} · generate mở khoá, nhưng vẫn qua storyboard + budget gate.</div>`;
  }
  if (lg && (lg.state === "opening" || lg.state === "waiting")) {
    return `<div class="auth-banner wait">
      <div><b>Đang chờ đăng nhập Google Flow…</b> ${esc(lg.message || "Làm xong trong cửa sổ Terminal/Chrome vừa mở.")}</div>
      <div class="hint">App tự kiểm tra lại mỗi 3 giây. Chọn đúng tài khoản có Flow/Veo credits. Nếu Chrome báo profile bị khoá: đóng cửa sổ Chrome do gflow mở rồi bấm thử lại.</div>
      <div class="auth-cmd"><code>${esc(lg.command || LOGIN_CMD)}</code>
        <button class="btn small" data-action="copy-login">Copy lệnh</button>
        <button class="btn small ghost" data-action="recheck">Kiểm tra lại</button>
      </div>
    </div>`;
  }
  const title = g.code === "needs_login" ? "Flow chưa đăng nhập — generate bị chặn."
    : g.code === "gflow_missing" ? "Chưa thấy gflow CLI trong PATH."
    : "Chưa xác thực được Flow session.";
  const lastError = lg && (lg.state === "failed" || lg.state === "manual") && lg.message
    ? `<div class="hint"><b>Lần trước:</b> ${esc(lg.message)}</div>` : "";
  return `<div class="auth-banner bad">
    <div><b>${esc(title)}</b> ${esc(g.message || "")}</div>
    ${lastError}
    <div class="auth-cmd"><code>${esc(g.command || LOGIN_CMD)}</code>
      <button class="btn small" data-action="copy-login">Copy lệnh</button>
      <button class="btn small amber" data-action="${state.project ? "login" : "login-global"}">Đăng nhập Google Flow</button>
      <button class="btn small ghost" data-action="recheck">Kiểm tra lại</button>
    </div>
    <div class="hint">${esc(g.guidance || "")}<br/>0 credit, không cần login: brief, segment map, still + clip prompts, storyboard.txt, agent brief, credit estimate.</div>
  </div>`;
}

function renderTab() {
  const body = $("#tab-body"); const p = state.project; if (!body || !p) return;
  if (state.tab === "brief") body.innerHTML = tabBrief(p);
  if (state.tab === "storyboard") body.innerHTML = tabStoryboard(p);
  if (state.tab === "plan") body.innerHTML = tabPlan(p);
  if (state.tab === "generate") body.innerHTML = tabGenerate(p);
  if (state.tab === "tool") body.innerHTML = tabTool(p);
  if (state.tab === "files") body.innerHTML = tabFiles(p);
  if (state.tab === "brief") bindBrief();
}

const optionList = (items, value) => items.map((i) => {
  const [v, label] = Array.isArray(i) ? i : [i, i];
  return `<option value="${esc(v)}" ${String(value) === String(v) ? "selected" : ""}>${esc(label)}</option>`;
}).join("");

function modelOptions(selected) {
  return Object.entries(models()).map(([id, m]) => {
    const parts = [`${m.credits} cr/clip`, `${(m.durations || []).join("/")}s`, m.refCap ? `${m.refCap} ref` : "no ref"];
    return `<option value="${esc(id)}" ${id === selected ? "selected" : ""}>${esc(m.label)} — ${parts.join(" · ")}</option>`;
  }).join("");
}

function tabBrief(p) {
  const b = p.brief || {};
  const plan = p.plan || {};
  const model = models()[b.model] || {};
  const handles = new Map((plan.refs || []).map((r) => [r.path, r.handle]));
  return `<div class="panel">
    <div class="grid2">
      <div class="panel">
        <div class="form-grid">
          <div class="form-row full"><label>Tiêu đề</label><input id="b-title" value="${esc(b.title || "")}" /></div>
          <div class="form-row"><label>Format</label><select id="b-format">${optionList(FORMATS, b.format)}</select></div>
          <div class="form-row"><label>Runtime (giây)</label><select id="b-runtime">${optionList(RUNTIMES, b.runtime)}</select></div>
          <div class="form-row"><label>Aspect</label><select id="b-aspect">${optionList(ASPECTS, b.aspect)}</select></div>
          <div class="form-row"><label>Model video</label><select id="b-model">${modelOptions(b.model)}</select></div>
          <div class="form-row full"><div class="hint">${esc(model.label || "")}: ${(model.durations || []).join("/")}s · ${model.refCap || 0} ref/shot · ${model.r2v ? "R2V có" : "không R2V"} · ${esc(model.note || "")}</div></div>
          <div class="form-row"><label>Budget credit (0 = chỉ prompt)</label><input id="b-budget" type="number" min="0" step="10" value="${Number(b.budgetCredits || 0)}" /></div>
          <div class="form-row"><label>Tông / look</label><input id="b-tone" value="${esc(b.tone || "")}" placeholder="hoài niệm, ấm, điện ảnh…" /></div>
          <div class="form-row full"><label>Chủ thể (subject) — dùng để viết prompt</label><input id="b-subject" value="${esc(b.subject || "")}" placeholder="viết tiếng Anh hoặc tiếng Việt đều được" /></div>
          <div class="form-row full"><label>Bối cảnh (location)</label><input id="b-location" value="${esc(b.location || "")}" /></div>
          <div class="form-row full"><label>Chi tiết cần giữ (wardrobe, sản phẩm, tay…)</label><textarea id="b-detail" rows="2">${esc(b.detail || "")}</textarea></div>
          <div class="form-row full"><label>Ghi chú</label><textarea id="b-notes" rows="3">${esc(b.notes || "")}</textarea></div>
        </div>
      </div>
      <div class="panel">
        <div class="notice">Refs giữ identity. Role chuẩn: <b>product</b> (nhãn/hình dáng) · <b>character</b> (mặt/đồ) · <b>style</b> (grade/palette, không lấy vật thể) · <b>environment</b> (địa hình/ánh sáng). Mỗi prompt nhắc ref bằng @handle; shot chỉ nhận tối đa ${plan.refCap ?? "?"} ref.</div>
        <div class="pd-actions">
          <select id="ref-role">${optionList(REF_ROLES, "product")}</select>
          <input id="ref-name" placeholder="tên ref (vd: can, boy)" style="max-width:180px" />
          <input type="file" id="ref-file" accept="image/*" style="display:none" />
          <button class="btn" data-action="pick-ref">+ Thêm ảnh ref</button>
        </div>
        <div class="panel" id="ref-list">
          ${(b.refs || []).map((r) => `<div class="ref-row">
            ${r.path ? `<img src="${fileUrl(p.id, r.path)}" alt="${esc(r.name)}" />` : `<div style="width:44px;height:44px;border-radius:8px;background:rgba(255,255,255,0.06)"></div>`}
            <div style="flex:1;min-width:0">
              <div class="ref-name">${esc(r.name || "ref")} <span class="ref-handle">${esc(handles.get(r.path) || "")}</span></div>
              <div class="ref-role">${esc(r.path || "chưa upload")}</div>
            </div>
            <select class="role-select" data-ref-path="${esc(r.path || "")}" title="Đổi role (lưu ngay)">${optionList(REF_ROLES, r.role)}</select>
            <button class="btn small ghost" data-action="del-ref" data-path="${esc(r.path || "")}">×</button>
          </div>`).join("") || `<div class="hint">Chưa có ref nào.</div>`}
        </div>
        <div class="hint">Gợi ý: product 1 ảnh packshot; character 1 ảnh rõ mặt; environment 1 ảnh rộng; style 1 mood board. Ref vượt cap bị bỏ theo thứ tự product → character → environment → style (có cảnh báo trong plan).</div>
      </div>
    </div>
  </div>`;
}

function bindBrief() {
  const pick = document.querySelector('[data-action="pick-ref"]');
  const input = $("#ref-file");
  if (pick && input) {
    pick.addEventListener("click", (e) => { e.preventDefault(); input.click(); });
    input.addEventListener("change", async () => {
      const f = input.files?.[0]; if (!f) return;
      const role = $("#ref-role").value;
      try {
        toast("Đang upload ref…");
        const res = await fetch(`/api/projects/${state.project.id}/refs/${role}/${encodeURIComponent(f.name)}`, { method: "POST", body: f });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || res.statusText);
        state.project = data.project;
        await saveBriefSilent();
        renderMain();
        toast("Đã thêm ref " + f.name);
      } catch (err) { toast(err.message, true); }
    });
  }
  document.querySelectorAll(".role-select").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const rel = sel.dataset.refPath;
      if (!rel) return;
      try {
        const data = await api(`/api/projects/${state.project.id}/refs`, { method: "PUT", body: JSON.stringify({ path: rel, role: sel.value }) });
        state.project = data.project;
        await saveBriefSilent();
        renderMain();
        toast(`Ref → ${sel.value}`);
      } catch (err) { toast(err.message, true); }
    });
  });
}

function briefFromForm() {
  const base = state.project.brief || {};
  const v = (id) => document.getElementById(id)?.value;
  const hasForm = v("b-subject") !== undefined;
  const brief = {
    ...base,
    ...(hasForm ? {
      title: v("b-title"), format: v("b-format"), runtime: Number(v("b-runtime")), aspect: v("b-aspect"),
      model: v("b-model"), budgetCredits: Number(v("b-budget") || 0), tone: v("b-tone"),
      subject: v("b-subject"), location: v("b-location"), detail: v("b-detail"), notes: v("b-notes"),
    } : {}),
    refs: base.refs || [],
    promptOverrides: { ...(base.promptOverrides || {}) },
  };
  document.querySelectorAll("[data-seg-id]").forEach((card) => {
    const id = card.dataset.segId;
    const img = card.querySelector("[data-prompt=image]")?.value;
    const vid = card.querySelector("[data-prompt=video]")?.value;
    const prev = brief.promptOverrides[id] || {};
    const next = { ...prev };
    if (img !== undefined) next.imagePrompt = img;
    if (vid !== undefined) next.videoPrompt = vid;
    if (next.imagePrompt || next.videoPrompt) brief.promptOverrides[id] = next;
  });
  return brief;
}
async function saveBriefSilent() {
  const data = await api(`/api/projects/${state.project.id}/brief`, { method: "PUT", body: JSON.stringify({ brief: briefFromForm() }) });
  state.project = data.project;
  return data.project;
}
async function saveBrief() {
  try {
    await saveBriefSilent();
    const list = await api("/api/projects");
    state.projects = list.projects;
    renderProjects(); renderMain();
    toast("Đã lưu brief + regen segment map / prompt pack");
  } catch (err) { toast(err.message, true); }
}

/* ----------------------------------------------------------- storyboard */
function tabStoryboard(p) {
  const sb = p.storyboard || {};
  const plan = p.plan || {};
  const segs = plan.segments || [];
  const files = new Set((p.files || []).map((f) => f.name));
  const made = segs.filter((s) => files.has(`storyboard/${s.id}.png`)).length;
  const approved = Boolean(sb.approvedAt || p.state?.storyboardApprovedAt);
  const credits = p.credits || {};
  const guard = credits.guard || {};
  const canApprove = segs.length > 0 && made >= segs.length;
  const whyNoApprove = approved ? "đã duyệt" : segs.length === 0 ? "chưa có segment" : `cần đủ ảnh: ${made}/${segs.length}`;
  const cards = segs.map((s, i) => {
    const has = files.has(`storyboard/${s.id}.png`);
    return `<div class="seg ${i === plan.heroIndex ? "hero" : ""}" data-seg-id="${esc(s.id)}">
      <div class="seg-head">
        <div class="seg-title">${i + 1}. ${esc(s.id)} · ${esc(String(s.beat).toUpperCase())} ${i === plan.heroIndex ? "· HERO" : ""}</div>
        <div class="seg-meta">
          <span class="badge grey">${s.duration}s</span>
          <span class="badge grey">${esc(s.mode || "")}</span>
          ${(s.handles || []).map((h) => `<span class="badge grey">${esc(h)}</span>`).join("")}
          <span class="badge ${has ? "mint" : "amber"}">${has ? "ảnh ✓" : "chưa có ảnh"}</span>
        </div>
      </div>
      <div class="still-wrap">
        <div class="still-media">${has
          ? `<a href="${fileUrl(p.id, `storyboard/${s.id}.png`)}" target="_blank" rel="noopener"><img class="still-img" src="${fileUrl(p.id, `storyboard/${s.id}.png`)}" alt="${esc(s.id)}" loading="lazy" /></a>`
          : `<div class="still-empty">storyboard/${esc(s.id)}.png</div>`}</div>
        <div class="still-side">
          <label class="seg-label">Still prompt — nano-pro, 0 video credit</label>
          <textarea data-prompt="image" rows="6">${esc(s.imagePrompt)}</textarea>
          <div class="hint" title="Clip prompt đầy đủ ở tab Segment map">Clip: ${esc(String(s.videoPrompt || "").slice(0, 200))}…</div>
        </div>
      </div>
    </div>`;
  }).join("");
  return `<div class="panel">
    <div class="notice ${approved ? "mint" : "amber"}">${approved
      ? `✓ Storyboard đã duyệt${sb.approvedAt ? ` · ${fmtTime(sb.approvedAt)}` : ""} — hero clip đã mở (vẫn cần auth + budget).`
      : `Storyboard-first: tạo ảnh still 9:16 (nano-pro) → soát nhãn, tay, địa hình, không có text → bấm “Duyệt storyboard” mới animate. Ảnh không trừ credit video.`}</div>
    <div class="credits-row">
      <div><div class="hint">Ảnh storyboard</div><div class="credits-num" style="font-size:17px">${made}/${segs.length}</div><div class="hint">0 video credit</div></div>
      <div><div class="hint">Video ước tính</div><div class="credits-num ${guard.ok ? "" : "warn"}">${credits.estimate?.total ?? plan.creditsEstimate ?? "?"}</div><div class="hint">budget ${credits.budget ?? 0} · ${esc(guard.code || "?")}</div></div>
      <div><div class="hint">Aspect / model</div><div class="credits-num" style="font-size:15px">${esc(sb.aspect || plan.aspect || "")} · ${esc(plan.model || "")}</div><div class="hint">${esc(plan.modelLabel || "")}</div></div>
      <div style="flex:1"></div>
      <div class="hint" style="max-width:360px">${esc(sb.creditsNote || "")}<br/>${esc(guard.message || "")}</div>
    </div>
    <div class="pd-actions">
      <button class="btn" data-action="copy-storyboard">Copy toàn bộ prompt ảnh</button>
      <button class="btn amber" data-action="storyboard-images" ${authOk() ? "" : "disabled"} title="${authOk() ? "" : "Cần đăng nhập Flow"}">Tạo ảnh storyboard (cần login)</button>
      <button class="btn primary" data-action="approve" ${canApprove && !approved ? "" : "disabled"} title="${esc(whyNoApprove)}">Duyệt storyboard</button>
      <a class="btn" href="${fileUrl(p.id, "flow-pack/storyboard.txt")}" target="_blank">storyboard.txt</a>
      <a class="btn" href="${fileUrl(p.id, "flow-pack/prompt-pack.md")}" target="_blank">prompt-pack.md</a>
    </div>
    ${authOk() ? "" : `<div class="hint">Tạo ảnh cần đăng nhập Flow (<code>${LOGIN_CMD}</code>). Không có login thì vẫn copy prompt ảnh và dán tay vào Flow/Imagen.</div>`}
    ${cards || `<div class="hint">Chưa có segment — lưu brief trước.</div>`}
    <div class="hint">Sửa still prompt rồi bấm “Lưu brief” ở đầu trang để ghi đè (promptOverrides).</div>
  </div>`;
}

/* ---------------------------------------------------------------- plan */
function tabPlan(p) {
  const plan = p.plan || {};
  const b = p.brief || {};
  const credits = plan.credits || {};
  const guard = plan.budgetGuard || {};
  const overBudget = guard.code === "budget_exceeded" || guard.code === "budget_zero";
  const segs = (plan.segments || []).map((s, i) => `
    <div class="seg ${i === plan.heroIndex ? "hero" : ""}" data-seg-id="${esc(s.id)}">
      <div class="seg-head">
        <div class="seg-title">${s.index}. ${esc(s.id)} · ${esc(String(s.beat).toUpperCase())} ${i === plan.heroIndex ? "· HERO" : ""}</div>
        <div class="seg-meta">
          <span class="badge grey">${s.duration}s</span>
          <span class="badge grey">${esc(s.mode || "")}</span>
          <span class="badge amber">${credits.perSegment?.[i]?.credits ?? "?"} cr</span>
          ${(s.handles || []).map((h) => `<span class="badge grey">${esc(h)}</span>`).join("")}
        </div>
      </div>
      <div class="seg-purpose">${esc(s.purpose)}</div>
      <label class="seg-label">Still prompt (nano-pro · 0 video credit)</label>
      <textarea data-prompt="image" rows="4">${esc(s.imagePrompt)}</textarea>
      <label class="seg-label">Clip prompt (${esc(s.mode || "i2v")} · 1 shot · 1 generation)</label>
      <textarea data-prompt="video" rows="6">${esc(s.videoPrompt)}</textarea>
    </div>`).join("");
  return `<div class="panel">
    <div class="credits-row">
      <div><div class="hint">Ước tính video</div><div class="credits-num ${overBudget ? "warn" : ""}">${credits.total ?? plan.creditsEstimate ?? "?"} credit</div><div class="hint">${credits.videoCredits ?? "?"} video + ${credits.imageCredits ?? 0} ảnh</div></div>
      <div><div class="hint">Budget</div><div class="credits-num">${credits.budget ?? b.budgetCredits ?? 0}</div><div class="hint">${esc(guard.code || "")}</div></div>
      <div><div class="hint">Thời lượng</div><div class="credits-num" style="font-size:17px">${plan.plannedSeconds ?? "?"}s / ${plan.runtime ?? "?"}s</div><div class="hint">${plan.overshoot > 0 ? `vượt ${plan.overshoot}s — trim khi ghép` : "khớp runtime"}</div></div>
      <div><div class="hint">Model</div><div class="credits-num" style="font-size:15px">${esc(plan.modelLabel || plan.model || "")}</div><div class="hint">${esc(plan.modelNote || "")}</div></div>
      <div style="flex:1"></div>
      <div class="hint" style="max-width:340px">${esc(guard.message || "")}<br/>${esc(plan.storyboardNote || "")}</div>
    </div>
    ${(plan.warnings || []).length ? `<div class="notice"><b>Cảnh báo plan:</b><br/>${plan.warnings.map((w) => `• ${esc(w)}`).join("<br/>")}</div>` : ""}
    <div class="pd-actions">
      <button class="btn" data-action="copy-storyboard">Copy prompt ảnh</button>
      <a class="btn" href="${fileUrl(p.id, "flow-pack/storyboard.txt")}" target="_blank">storyboard.txt</a>
      <a class="btn" href="${fileUrl(p.id, "flow-pack/prompt-pack.md")}" target="_blank">prompt-pack.md</a>
      <a class="btn" href="${fileUrl(p.id, "flow-pack/prompt-pack.json")}" target="_blank">prompt-pack.json</a>
    </div>
    ${segs}
    <details class="seg"><summary class="seg-title">Agent brief sẽ cài vào Flow (${(plan.instructions || []).length} card · 0 credit)</summary>
      <div class="checklist">${(plan.instructions || []).map((c) => `<div><b>${esc(c.title)}</b> — ${esc(c.text)}</div>`).join("")}</div>
    </details>
    <div class="hint">Sửa prompt rồi bấm “Lưu brief” để ghi đè (promptOverrides). Prompt sinh tự động, deterministic, không gọi AI ngoài.</div>
  </div>`;
}

/* ------------------------------------------------------------ generate */
function tabGenerate(p) {
  const plan = p.plan || {};
  const b = p.brief || {};
  const credits = p.credits || {};
  const estimate = credits.estimate || plan.credits || {};
  const guard = credits.guard || plan.budgetGuard || {};
  const budget = Number(credits.budget ?? b.budgetCredits ?? 0);
  const sbApproved = Boolean(p.state?.storyboardApprovedAt);
  const hasFlowProject = Boolean(p.state?.flowProjectId);
  const h = p.handoff || { steps: [] };
  const heroDone = (h.steps || []).find((s) => s.id === "hero")?.status === "done";
  const clipCount = (p.files || []).filter((f) => f.name.startsWith("clips/") && /\.(mp4|mov|webm)$/i.test(f.name)).length;
  const stillCount = (p.files || []).filter((f) => f.name.startsWith("storyboard/") && /\.(png|jpg|jpeg|webp)$/i.test(f.name)).length;
  const ready = authOk();
  const btn = (action, label, cls, enabled, reason) =>
    `<button class="btn ${cls}" data-action="${action}" ${enabled ? "" : "disabled"} title="${esc(enabled ? "" : reason)}">${label}</button>`;
  const blocks = [
    ["Đăng nhập Google Flow", ready, LOGIN_CMD],
    ["Storyboard đã duyệt", sbApproved, "tab Storyboard → Duyệt storyboard"],
    ["Budget cho phép", Boolean(guard.ok), guard.message || "đặt budget > 0 trong tab Brief"],
    ["Hero clip đã có (cho Batch)", heroDone, "Generate hero clip trước, xem rồi mới batch"],
  ].filter(([, ok]) => !ok);
  const log = credits.log || [];
  return `<div class="panel">
    <div class="credits-row">
      <div><div class="hint">Video ước tính</div><div class="credits-num ${guard.ok ? "" : "warn"}">${estimate.total ?? plan.creditsEstimate ?? 0}</div><div class="hint">${estimate.videoCredits ?? "?"} video + ${estimate.imageCredits ?? 0} ảnh</div></div>
      <div><div class="hint">Budget</div><div class="credits-num">${budget}</div><div class="hint">${esc(guard.code || "?")}</div></div>
      <div><div class="hint">Storyboard / clips</div><div class="credits-num" style="font-size:16px">${stillCount} ảnh · ${clipCount} clip</div><div class="hint">${esc(plan.model || "")}</div></div>
      <div style="flex:1"></div>
      <div class="hint" style="max-width:380px">${esc(guard.message || "Credit guard: budget 0 ⇒ chỉ xuất prompt pack.")}<br/>1 generation/clip · ảnh nano-pro không trừ credit video · lỗi dừng, không retry mù.</div>
    </div>
    <div class="pd-actions">
      ${btn("login", ready ? "Đã đăng nhập Google Flow" : "Đăng nhập Google Flow", "", !ready, "Flow đã đăng nhập")}
      ${btn("create-flow-project", "Tạo Flow project", "", ready, "cần đăng nhập Flow")}
      ${btn("apply-brief", "Cài Agent brief (0 cr)", "", ready && hasFlowProject, hasFlowProject ? "cần đăng nhập Flow" : "tạo Flow project trước")}
      ${btn("storyboard-images", "Tạo storyboard ảnh", "amber", ready, "cần đăng nhập Flow")}
      ${btn("clips-hero", "Generate hero clip", "amber", ready && sbApproved && guard.ok, !ready ? "cần đăng nhập Flow" : !sbApproved ? "duyệt storyboard trước" : "budget chưa cho phép")}
      ${btn("clips-all", "Generate tất cả clip", "", ready && sbApproved && guard.ok && heroDone, !heroDone ? "chạy hero clip trước" : "cần auth + duyệt + budget")}
      ${btn("qc", "QC clips", "", clipCount > 0, "chưa có clip")}
      ${btn("assemble", "Ghép master + QC", "primary", clipCount > 0, "chưa có clip")}
    </div>
    ${blocks.length ? `<div class="notice"><b>Còn thiếu trước khi generate:</b><br/>${blocks.map(([label, , hint]) => `• ${esc(label)} — <span class="muted">${esc(hint)}</span>`).join("<br/>")}</div>` : `<div class="notice mint">✓ Đủ điều kiện: auth + storyboard duyệt + budget${heroDone ? " + hero" : ""}.</div>`}
    <div class="notice">
      <b>Thứ tự đúng:</b> (1) Đăng nhập → (2) Tạo Flow project → (3) Cài Agent brief → (4) Storyboard ảnh → duyệt → (5) Hero clip → xem → (6) Batch → QC → Ghép master.
      <br/>Mọi action stream log; lỗi dừng ngay. Clip đã trả tiền mà tải lỗi: <code>gflow data download &lt;mediaId&gt; --out clips/</code> (miễn phí).
    </div>
    <div class="grid2">
      <div class="copybox"><button class="btn small copy-btn" data-action="copy-commands">Copy</button><pre id="cmds">${esc(`# flow-pack/gflow-commands.sh — đăng nhập một lần: ${LOGIN_CMD}\n# bấm Copy để lấy toàn bộ lệnh gflow (project, instructions, stills, hero, batch)`)}</pre></div>
      <div class="hint">File lệnh đầy đủ: <a href="${fileUrl(p.id, "flow-pack/gflow-commands.sh")}" target="_blank">gflow-commands.sh</a><br/>Agent brief: <a href="${fileUrl(p.id, "flow-pack/agent-brief.toml")}" target="_blank">agent-brief.toml</a><br/>Prompt pack: <a href="${fileUrl(p.id, "flow-pack/prompt-pack.md")}" target="_blank">prompt-pack.md</a><br/>${p.hasMaster ? `<a href="${EDITOR_URL}" target="_blank" rel="noopener">Editor 4317 →</a> (master đã có)` : "Editor 4317: mở sau khi có master."}</div>
    </div>
    <div class="seg"><div class="seg-title">Credit log (${log.length} lần gần nhất)</div>
      ${log.length ? `<table class="tool-table"><thead><tr><th>Lúc</th><th>Action</th><th>Shot</th><th>Est.</th><th>Remaining</th><th>OK</th></tr></thead><tbody>${log.slice(-10).reverse().map((e) => `<tr><td>${esc(fmtTime(e.at))}</td><td>${esc(e.action || "")}</td><td>${esc(e.segment || "")}</td><td>${e.estimatedCredits ?? (e.credits ?? "")}</td><td>${e.remainingCredits ?? "—"}</td><td>${e.ok === false ? "✖" : e.ok === true ? "✓" : "—"}</td></tr>`).join("")}</tbody></table>` : `<div class="hint">Chưa có lần generate nào — credit-log.jsonl sẽ ghi mỗi lần chạy still/clip để hiệu chuẩn rate card.</div>`}
    </div>
  </div>`;
}

/* ---------------------------------------------------------------- tool */
function tabTool(p) {
  const t = p.tool || {};
  const rows = (t.inputs || []).map(([k, d, def, note]) => `<tr><td><code>${esc(k)}</code></td><td>${esc(d)}</td><td>${esc(def)}</td><td class="muted">${esc(note)}</td></tr>`).join("");
  return `<div class="panel">
    <div class="notice mint"><b>${esc(t.name || "Flow Film Director v4")}</b> — ${esc(t.tagline || "")}<br/>
      Spec để tạo/nâng cấp app <b>bên trong Google Flow</b> (Flow Tools/Agent). File đầy đủ: <a href="${fileUrl(p.id, "tool-v3/tool-brief.md")}" target="_blank">tool-brief.md</a> · <a href="${fileUrl(p.id, "tool-v3/schema.json")}" target="_blank">schema.json</a> · <a href="${fileUrl(p.id, "tool-v3/agent-instructions.toml")}" target="_blank">agent-instructions.toml</a>
    </div>
    <div class="seg"><div class="seg-title">Inputs của tool</div>
      <table class="tool-table"><thead><tr><th>Input</th><th>Mô tả</th><th>Mặc định</th><th>Ghi chú</th></tr></thead><tbody>${rows}</tbody></table>
    </div>
    <div class="grid2">
      <div class="seg"><div class="seg-title">Output</div><ul>${(t.outputs || []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul></div>
      <div class="seg"><div class="seg-title">Guardrails</div><ol>${(t.gates || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div>
    </div>
    <div class="seg"><div class="seg-title">UI (6 khối)</div><ul>${(t.ui || []).map((u) => `<li>${esc(u)}</li>`).join("")}</ul></div>
    <div class="seg"><div class="seg-title">Nâng cấp v1/v2/v3 → v4</div><div class="checklist">${(t.upgradeChecklist || []).map(([a, c]) => `<div>☐ <b>${esc(a)}</b> → ${esc(c)}</div>`).join("")}</div></div>
    <div class="notice">Google Flow không có API/public app platform: tool phải được tạo/sửa trong UI Flow. App này chuẩn bị sẵn spec + Agent brief + prompt pack để dán/tạo trong Flow UI, và tự động hoá phần generate qua gflow khi đã đăng nhập.</div>
  </div>`;
}

/* --------------------------------------------------------------- files */
function tabFiles(p) {
  const groups = [["flow-pack/", "Prompt pack"], ["tool-v3/", "Flow Tool v4 spec"], ["storyboard/", "Storyboard"], ["clips/", "Clips"], ["out/", "out/ (master, poster, QC)"]];
  const rows = groups.map(([prefix, title]) => {
    const items = (p.files || []).filter((f) => f.name.startsWith(prefix));
    if (!items.length) return "";
    return `<div class="seg"><div class="seg-title">${esc(title)}</div>${items.map((f) => `<div class="file-row"><a class="file-name" href="${fileUrl(p.id, f.name)}" target="_blank">${esc(f.name)}</a><span class="file-size">${fmtSize(f.size)} · ${fmtTime(f.mtime)}</span></div>`).join("")}</div>`;
  }).join("");
  const master = p.hasMaster
    ? `<div class="notice mint"><b>Master đã có:</b> <a href="/api/projects/${p.id}/video" target="_blank">out/master-9x16.mp4</a> · <a href="${fileUrl(p.id, "out/poster.jpg")}" target="_blank">poster.jpg</a> · <a href="${fileUrl(p.id, "out/qc-report.txt")}" target="_blank">qc-report.txt</a><br/><a class="btn small primary" style="margin-top:8px" href="${EDITOR_URL}" target="_blank" rel="noopener">Mở editor 4317 → thêm VO / caption / logo</a></div>`
    : `<div class="notice">Chưa có master — ghép ở tab Generate (cần ít nhất 1 clip trong clips/).</div>`;
  return `<div class="panel">
    ${master}
    <div class="seg"><div class="seg-title">Trạng thái project</div>
      <div class="file-row"><span class="file-name">state.json</span><a class="btn small" href="${fileUrl(p.id, "state.json")}" target="_blank">mở</a></div>
      <div class="file-row"><span class="file-name">credit-log.jsonl</span><a class="btn small" href="${fileUrl(p.id, "credit-log.jsonl")}" target="_blank">mở</a></div>
      <div class="file-row"><span class="file-name">plan.json</span><a class="btn small" href="${fileUrl(p.id, "plan.json")}" target="_blank">mở</a></div>
      <div class="file-row"><span class="file-name">brief.json</span><a class="btn small" href="${fileUrl(p.id, "brief.json")}" target="_blank">mở</a></div>
    </div>
    ${rows || "<div class='hint'>Chưa có file.</div>"}
  </div>`;
}

/* --------------------------------------------------------- actions/jobs */
function openLog(title) {
  $("#log-drawer").classList.remove("hidden");
  $("#log-title").textContent = title;
  $("#log-dot").className = "dot running";
  $("#log-body").innerHTML = "";
}
function logLine(e) {
  const body = $("#log-body"); if (!body) return;
  const d = document.createElement("div");
  d.className = `log-line ${e.stream === "err" || e.stream === "error" ? "err" : e.stream === "system" ? "system" : ""}`;
  d.textContent = e.line;
  body.appendChild(d); body.scrollTop = body.scrollHeight;
}
async function runAction(action, title, extra = {}) {
  const p = state.project; if (!p) return;
  try {
    openLog(title);
    const res = await api(`/api/projects/${p.id}/run`, { method: "POST", body: JSON.stringify({ action, ...extra }) });
    if (action === "auth-login") startLoginWatch();
    subscribe(res.job.id, title, action);
  } catch (err) {
    logLine({ stream: "error", line: `✖ ${err.message}` });
    $("#log-dot").className = "dot failed";
    if (err.status === 409) openBlocked(err.payload, action);
    else toast(err.message, true);
  }
}
async function startGlobalLogin() {
  try {
    openLog("Đăng nhập Google Flow");
    const res = await api("/api/auth/login", { method: "POST", body: "{}" });
    state.login = res.login || { state: "opening", command: LOGIN_CMD };
    renderAuthPill();
    startLoginWatch();
    subscribe(res.job.id, "Đăng nhập Google Flow", "auth-login");
  } catch (err) {
    logLine({ stream: "error", line: `✖ ${err.message}` });
    $("#log-dot").className = "dot failed";
    toast(err.message, true);
  }
}
function subscribe(jobId, title, action) {
  if (state.es) state.es.close();
  const es = new EventSource(`/api/jobs/${jobId}/stream`);
  state.es = es;
  es.addEventListener("snapshot", (e) => { const j = JSON.parse(e.data); $("#log-dot").className = `dot ${j.state}`; });
  es.addEventListener("log", (e) => logLine(JSON.parse(e.data)));
  es.addEventListener("done", async (e) => {
    const j = JSON.parse(e.data);
    $("#log-dot").className = `dot ${j.state}`;
    es.close(); state.es = null;
    appendDone(j);
    await refreshAll();
    if (j.state === "done" && action === "storyboard-images") goTab("storyboard");
    if (j.state === "done" && action === "assemble") goTab("files");
    toast(j.state === "done" ? "Xong: " + title : action === "auth-login" ? (state.login?.message || "Đăng nhập chưa xong — xem log") : "Job lỗi — xem log", j.state !== "done");
  });
}
function appendDone(j) {
  const body = $("#log-body");
  if (body) { const d = document.createElement("div"); d.className = `log-line ${j.state === "failed" ? "err" : "system"}`; d.textContent = `— ${j.state}`; body.appendChild(d); }
}

function openBlocked(payload, action) {
  const code = payload?.code || "blocked";
  const isAuth = code === "needs_login" || code === "auth_unknown" || code === "gflow_missing";
  const offline = payload?.offline_capabilities || [];
  const extraBtn = code === "storyboard_not_approved" ? `<button class="btn primary" data-action="goto-storyboard">Mở tab Storyboard</button>`
    : code === "budget_zero" || code === "budget_exceeded" ? `<button class="btn primary" data-action="goto-brief">Mở tab Brief (đặt budget)</button>`
    : code === "hero_first" ? `<button class="btn primary" data-action="goto-generate">Mở Generate (hero)</button>`
    : isAuth ? `<button class="btn primary" data-action="login-global">Đăng nhập Google Flow</button>` : "";
  $("#modal").classList.remove("hidden");
  $("#modal-card").innerHTML = `
    <h2>Bị chặn trước khi đốt credit</h2>
    <div class="sub">Mã: <code>${esc(code)}</code> · action <code>${esc(action || payload?.action || "")}</code></div>
    <div class="notice red">${esc(payload?.error || "Không chạy được action này.")}</div>
    ${payload?.guidance ? `<div class="hint" style="margin-top:10px">${esc(payload.guidance)}</div>` : ""}
    ${payload?.estimate != null ? `<div class="hint">Ước tính ${esc(String(payload.estimate))} credit · budget ${esc(String(payload.budget ?? 0))}</div>` : ""}
    ${isAuth ? `<div class="copybox" style="margin-top:12px"><button class="btn small copy-btn" data-action="copy-login">Copy</button><pre>${esc(payload?.command || LOGIN_CMD)}</pre></div>` : ""}
    ${offline.length ? `<div class="hint" style="margin-top:12px">Vẫn dùng được (0 credit):<br/>${offline.map((o) => `• ${esc(o)}`).join("<br/>")}</div>` : ""}
    <div class="modal-actions"><button class="btn ghost" data-action="close-modal">Đóng</button>${extraBtn}</div>`;
}

/* ---------------------------------------------------------------- wizard */
function openWizard() {
  $("#modal").classList.remove("hidden");
  $("#modal-card").innerHTML = `
    <h2>Flow project mới</h2>
    <div class="sub">Brief → segment map deterministic (không gọi AI, không treo). Budget 0 = chỉ xuất prompt pack.</div>
    <div class="form-grid">
      <div class="form-row full"><label>Tiêu đề</label><input id="w-title" placeholder="VD: Quảng cáo 20s cho hũ chanh mật ong" /></div>
      <div class="form-row full"><label>Chủ thể (subject)</label><input id="w-subject" placeholder="VD: a jar of yellow lemon honey with a wooden spoon" /></div>
      <div class="form-row"><label>Format</label><select id="w-format">${optionList(FORMATS, "auto")}</select></div>
      <div class="form-row"><label>Runtime</label><select id="w-runtime">${optionList(RUNTIMES, 30)}</select></div>
      <div class="form-row"><label>Aspect</label><select id="w-aspect">${optionList(ASPECTS, "9:16")}</select></div>
      <div class="form-row"><label>Model</label><select id="w-model">${modelOptions("veo-fast")}</select></div>
      <div class="form-row full"><label>Budget credit (0 = chỉ prompt)</label><input id="w-budget" type="number" min="0" step="10" value="0" /></div>
    </div>
    <div class="modal-actions"><button class="btn ghost" data-action="close-modal">Huỷ</button><button class="btn primary" data-action="create">Tạo project</button></div>`;
  $("#modal-card").scrollTop = 0;
}
async function createProject() {
  const v = (id) => document.getElementById(id)?.value ?? "";
  try {
    const res = await api("/api/projects", {
      method: "POST",
      body: JSON.stringify({
        title: v("w-title"), slug: v("w-title"),
        brief: { title: v("w-title"), subject: v("w-subject"), format: v("w-format"), runtime: Number(v("w-runtime")), aspect: v("w-aspect"), model: v("w-model"), budgetCredits: Number(v("w-budget") || 0) },
      }),
    });
    $("#modal").classList.add("hidden");
    const list = await api("/api/projects");
    state.projects = list.projects;
    renderProjects();
    await selectProject(res.project.id);
    goTab("brief");
    toast("Đã tạo " + res.project.id);
  } catch (err) { toast(err.message, true); }
}

/* ----------------------------------------------------------------- events */
document.addEventListener("click", async (e) => {
  const pc = e.target.closest("[data-project]");
  if (pc) return selectProject(pc.dataset.project);
  const tab = e.target.closest("[data-tab]");
  if (tab) return goTab(tab.dataset.tab);
  const step = e.target.closest("[data-step-tab]");
  if (step) return goTab(step.dataset.stepTab);
  const act = e.target.closest("[data-action]");
  if (!act || act.disabled) return;
  const a = act.dataset.action;
  const p = state.project;
  try {
    if (a === "close-modal") return $("#modal").classList.add("hidden");
    if (a === "home") return renderHome();
    if (a === "new-flow") return openWizard();
    if (a === "refresh-home") return refreshFlow(true);
    if (a === "create") return createProject();
    if (a === "goto-brief") { $("#modal").classList.add("hidden"); return goTab("brief"); }
    if (a === "goto-storyboard") { $("#modal").classList.add("hidden"); return goTab("storyboard"); }
    if (a === "goto-generate") { $("#modal").classList.add("hidden"); return goTab("generate"); }
    if (a === "save-brief") return saveBrief();
    if (a === "recheck") return refreshFlow(true);
    if (a === "copy-login") return copyText(LOGIN_CMD, "lệnh đăng nhập");
    if (a === "copy-pack") { const t = await (await fetch(fileUrl(p.id, "flow-pack/prompt-pack.md"))).text(); return copyText(t, "prompt-pack.md"); }
    if (a === "copy-storyboard") { const t = await (await fetch(fileUrl(p.id, "flow-pack/storyboard.txt"))).text(); return copyText(t, "storyboard.txt"); }
    if (a === "copy-commands") { const t = await (await fetch(fileUrl(p.id, "flow-pack/gflow-commands.sh"))).text(); return copyText(t, "gflow-commands.sh"); }
    if (a === "regen") { await api(`/api/projects/${p.id}/plan`, { method: "POST" }); await refreshAll(); return toast("Đã regen plan + prompt pack"); }
    if (a === "dry-pack") return runAction("dry-pack", "Xuất prompt pack (0 credit)");
    if (a === "approve") {
      const data = await api(`/api/projects/${p.id}/approve`, { method: "POST", body: JSON.stringify({ target: "storyboard" }) });
      state.project = data.project;
      renderMain();
      return toast("Đã duyệt storyboard — hero clip mở khoá");
    }
    if (a === "del-ref") {
      if (!act.dataset.path) return;
      const data = await api(`/api/projects/${p.id}/refs?path=${encodeURIComponent(act.dataset.path)}`, { method: "DELETE" });
      state.project = data.project;
      await saveBriefSilent();
      renderMain();
      return;
    }
    if (a === "login") { startLoginWatch(); return runAction("auth-login", "Đăng nhập Google Flow"); }
    if (a === "login-global") return startGlobalLogin();
    if (a === "create-flow-project") return runAction("create-flow-project", "Tạo Flow project");
    if (a === "apply-brief") return runAction("apply-brief", "Cài Agent brief vào Flow");
    if (a === "storyboard-images" || a === "storyboard") return runAction("storyboard-images", "Storyboard ảnh (nano-pro)");
    if (a === "clips-hero") return runAction("clips-hero", "Generate hero clip");
    if (a === "clips-all") return runAction("clips-all", "Generate tất cả clip");
    if (a === "qc") return runAction("qc", "QC clips");
    if (a === "assemble") return runAction("assemble", "Ghép master + QC");
  } catch (err) { toast(err.message, true); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#modal").classList.add("hidden"); });
$("#btn-new").addEventListener("click", openWizard);
$("#btn-home").addEventListener("click", (e) => { e.preventDefault(); renderHome(); });
$("#btn-refresh").addEventListener("click", () => refreshFlow(true));
$("#btn-refresh-side").addEventListener("click", async () => { await refreshAll(); toast("Đã quét lại"); });
$("#auth-pill").addEventListener("click", () => refreshFlow(true));
$("#btn-login").addEventListener("click", () => (state.gate?.ok ? refreshFlow(true) : startGlobalLogin()));
$("#log-close").addEventListener("click", () => $("#log-drawer").classList.add("hidden"));
window.addEventListener("hashchange", () => { applyHash(); if (state.project) renderMain(); });

boot();
