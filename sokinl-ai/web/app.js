/* SoKinL Studio — Bàn điều khiển dự án & SoKinL Studio Review (Tối giản, 1 màn hình duy nhất). */
const state = {
  view: "projects",
  projects: [],
  kits: [],
  preflight: null,
  selectedId: null,
  detail: null,
  versionsData: null,
  searchQuery: "",
  job: null,
  es: null,
  showExamples: false,
  edit: null,
  currentPin: null,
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

const TRANSITION_LABELS = {
  auto: "Tự động theo cảnh",
  sweep: "Quét ngang (Sweep)",
  zoomThrough: "Phóng xuyên tâm (Zoom)",
  whipPan: "Lia máy nhanh (Whip Pan)",
  flipMorph: "Lật khung (Flip)",
  splitWipe: "Tách đôi màn hình (Split)",
  lift: "Nâng khung (Lift)",
};

const KIT_BADGE = {
  farm: "NÔNG SẢN",
  tech: "CÔNG NGHỆ",
  comic: "TRUYỆN TRANH",
  "option-compare": "SO SÁNH",
  explainer: "QUY TRÌNH",
  "product-promo": "QUẢNG CÁO",
  "big-canvas": "SƠ ĐỒ LỚN",
  "english-learning": "TIẾNG ANH",
  "profile-intro": "HỒ SƠ",
  property: "VỊ TRÍ BĐS",
  review: "REVIEW NHÀ",
  "kinetic-type": "CHỮ ĐỘNG",
  "saas-demo": "DEMO WEB",
  "app-teardown": "BUNG MÁY",
  "animated-lecture": "BÀI GIẢNG",
  "mascot-3d": "LINH VẬT 3D",
};
const kitBadgeLabel = (kit, name) => KIT_BADGE[kit] || String(name || kit || "").toUpperCase().slice(0, 14);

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
    state.projects = projects.projects || [];
    state.preflight = preflight;
    renderSidebar();
    const qp = new URLSearchParams(location.search).get("project");
    if (qp && state.projects.some((x) => x.id === qp)) {
      await selectProject(qp);
    } else {
      const firstReal = state.projects.find((p) => !p.sample && p.hasVideo) || state.projects.find((p) => !p.sample) || state.projects[0];
      if (firstReal) await selectProject(firstReal.id);
      else renderMain();
    }
  } catch (err) {
    $("#content").innerHTML = `<div class="empty-state"><p>Không tải được dữ liệu: ${esc(err.message)}</p></div>`;
  }
}

function renderSidebar() {
  const list = $("#project-list");
  if (!list) return;
  if (!state.projects.length) {
    list.innerHTML = `<div class="muted" style="padding:14px 10px;text-align:center">Chưa có dự án nào. Bấm '+ Tạo dự án mới'.</div>`;
    return;
  }
  const q = (state.searchQuery || "").toLowerCase().trim();
  let visible = state.projects.filter((p) => {
    if (!state.showExamples && !q && (p.sample || p.id.startsWith("demo-") || p.id.startsWith("kit-"))) return false;
    if (!q) return true;
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.id || "").toLowerCase().includes(q) ||
      (p.kit || "").toLowerCase().includes(q) ||
      (p.brand || "").toLowerCase().includes(q) ||
      (p.kitName || "").toLowerCase().includes(q)
    );
  });
  if (!visible.length && !q) {
    visible = state.projects;
  }
  if (!visible.length) {
    list.innerHTML = `<div class="muted" style="padding:16px 10px;text-align:center;font-size:12px">Không tìm thấy dự án khớp "${esc(q)}"</div>`;
    return;
  }
  list.innerHTML = "";
  for (const p of visible) {
    const node = el(`
      <button class="pcard ${p.id === state.selectedId ? "active" : ""}" data-project="${esc(p.id)}">
        <div class="pcard-top">
          <span class="badge ${p.kit}">${kitBadgeLabel(p.kit, p.kitName)}</span>
          ${p.sample ? `<span class="badge sample">MẪU</span>` : ""}
          <span class="pcard-status-dot ${p.hasVideo ? "ok" : "draft"}">${p.hasVideo ? "● Có MP4" : "○ Nháp"}</span>
        </div>
        <div class="pcard-title">${esc(p.title)}</div>
        <div class="pcard-meta">
          <span>${fmtDuration(p.duration)}</span>
          <span>·</span>
          <span>${timeAgo(p.updatedAt)}</span>
        </div>
      </button>`);
    list.appendChild(node);
  }
}

async function selectProject(id) {
  state.selectedId = id;
  state.view = "projects";
  state.currentPin = null;
  state.edit = null;
  renderSidebar();
  $("#content").innerHTML = `<div class="empty-state"><div class="spin">◌</div></div>`;
  try {
    const [detail, verData, cur] = await Promise.all([
      api(`/api/projects/${encodeURIComponent(id)}`),
      api(`/api/projects/${encodeURIComponent(id)}/versions`).catch(() => ({ versions: [], hookVariants: [], scenes: [], comments: [] })),
      api(`/api/projects/${encodeURIComponent(id)}/current-job`).catch(() => ({ job: null })),
    ]);
    state.detail = detail;
    state.versionsData = verData;
    state.job = cur.job || null;
    if (state.job && state.job.state === "running") {
      openLog(state.job, `Đang chạy: ${state.job.action}`);
      subscribeLog(state.job.id);
    }
    renderMain();
  } catch (err) {
    $("#content").innerHTML = `<div class="empty-state"><p>Lỗi: ${esc(err.message)}</p></div>`;
  }
}

function renderMain() {
  document.querySelectorAll(".navbtn[data-view]").forEach((b) => b.classList.toggle("active", b.dataset.view === state.view));
  if (state.view === "preflight") {
    renderPreflight();
    return;
  }
  if (!state.detail) {
    $("#content").innerHTML = `<div class="empty-state"><p>Chọn một dự án ở cột bên trái, hoặc bấm '+ Tạo dự án mới'.</p></div>`;
    return;
  }
  renderProjectStudio();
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
      <div class="pd-badges"><span class="badge tech">HỆ THỐNG</span></div>
      <div class="pd-title">Kiểm tra công cụ dựng video trên máy</div>
      <div class="muted">Trạng thái FFmpeg, giọng đọc VieNeu, HyperFrames và Python.</div>
    </div>
    <div class="pd-actions">
      <button class="btn" data-action="back-projects">← Quay lại dự án</button>
      <button class="btn primary" data-action="recheck">Quét lại</button>
    </div></div>
    <div class="panel" style="margin-top:18px"><div class="pf-list">${rows || "<div class='muted'>Chưa kiểm tra.</div>"}</div></div>`;
}

/* --------------------------------------------------- 1 MÀN HÌNH FRAMEJAM DUY NHẤT */
function renderProjectStudio() {
  const d = state.detail;
  const verData = state.versionsData || { versions: [], hookVariants: [], scenes: [], comments: [] };
  const projectId = d.id;

  const dl = (p) => `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}&download=1`;
  const streamFile = (p) => `/api/projects/${encodeURIComponent(projectId)}/file?path=${encodeURIComponent(p)}`;

  const versions = Array.isArray(verData.versions) && verData.versions.length
    ? verData.versions
    : (d.videoPath ? [{ number: 1, label: "v1", note: "Bản dựng v1 (Gốc)", videoPath: d.videoPath }] : []);
  const hasVideo = !!d.hasVideo || versions.length > 0;
  const latestVer = versions[versions.length - 1] || { number: 1, label: "v1", note: "Bản dựng v1", videoPath: d.videoPath || "out/master-9x16.mp4" };
  const nextVerNum = (latestVer.number || versions.length || 1) + 1;
  const hookVariants = Array.isArray(verData.hookVariants) ? verData.hookVariants : [];

  // Fallback sang d.scenes nếu verData.scenes trống
  const scenes = Array.isArray(verData.scenes) && verData.scenes.length
    ? verData.scenes
    : (d.scenes || []).map((s, idx) => ({
        index: idx,
        id: s.id || `s${String(idx + 1).padStart(2, "0")}`,
        type: s.type || "scene",
        start: s.start ?? idx * 4,
        end: s.end ?? (idx + 1) * 4,
        on_screen_text: s.label || "",
        voiceover: (s.lines || []).join(" "),
        transition: "auto",
      }));

  const verPillsHtml = versions
    .map((v, i) => {
      const isAct = i === versions.length - 1 ? " active" : "";
      return `<button type="button" class="fj-ver-pill${isAct}" data-ver-src="${esc(streamFile(v.videoPath))}" data-ver-dl="${esc(dl(v.videoPath))}" data-ver-note="${esc(v.note || v.label)}" data-ver-num="${v.number}">${esc(v.label || "v" + v.number)}</button>`;
    })
    .join("");

  const hookPillsHtml = hookVariants
    .map((hv) => `<button type="button" class="fj-ver-pill hook" data-ver-src="${esc(streamFile(hv.videoPath))}" data-ver-dl="${esc(dl(hv.videoPath))}" data-ver-note="${esc(hv.key + ": " + hv.text)}">${esc(hv.key)}</button>`)
    .join("");

  const initSrc = latestVer.videoPath ? streamFile(latestVer.videoPath) : `/api/projects/${encodeURIComponent(projectId)}/video`;
  const initDl = latestVer.videoPath ? dl(latestVer.videoPath) : d.videoPath ? dl(d.videoPath) : `/api/projects/${encodeURIComponent(projectId)}/video`;

  const scenesHtml = scenes
    .map((sc) => {
      const trOpts = ["auto", "sweep", "zoomThrough", "whipPan", "flipMorph", "splitWipe", "lift"]
        .map((tr) => `<option value="${tr}"${sc.transition === tr ? " selected" : ""}>${esc(TRANSITION_LABELS[tr] || tr)}</option>`)
        .join("");
      return `
        <div class="fj-scene-card" data-scene-card="${esc(sc.id)}" data-start="${sc.start ?? 0}" data-end="${sc.end ?? 0}">
          <div class="fj-scene-head">
            <b>Cảnh ${esc(sc.id)} <span style="font-weight:400;color:var(--muted)">(${esc(sc.type || "scene")})</span></b>
            <button type="button" class="fj-scene-time" data-seek="${sc.start ?? 0}" title="Bấm để tua video tới cảnh này">▶ ${Number(sc.start || 0).toFixed(1)}s – ${Number(sc.end || 0).toFixed(1)}s</button>
          </div>
          <div class="fj-scene-field">
            <label>Chữ hiển thị trên hình</label>
            <input type="text" data-edit-ost="${esc(sc.id)}" value="${esc(sc.on_screen_text || "")}" placeholder="Tiêu đề ngắn trên khung hình (dưới 7 từ)" />
          </div>
          <div class="fj-scene-field">
            <label>Lời thuyết minh</label>
            <input type="text" data-edit-vo="${esc(sc.id)}" value="${esc(sc.voiceover || "")}" placeholder="Câu đọc của cảnh này" />
          </div>
          <div class="fj-scene-field">
            <label>Hiệu ứng chuyển cảnh</label>
            <select data-edit-tr="${esc(sc.id)}">${trOpts}</select>
          </div>
        </div>`;
    })
    .join("");

  const comments = Array.isArray(verData.comments) ? verData.comments : [];
  const commentsHtml = comments.length
    ? `<div class="fj-comments-box">
        <div class="fj-comments-title">📌 Ghi chú đã ghim trên SoKinL Review (${comments.length})</div>
        ${comments
          .slice(-5)
          .map(
            (c) => `<div class="fj-comment-row" data-seek="${c.time || 0}">
              <span class="fj-comment-time">${Number(c.time || 0).toFixed(1)}s</span>
              <span>${esc(c.text)}</span>
            </div>`,
          )
          .join("")}
      </div>`
    : "";

  const detailedSteps = (d.steps || [])
    .map(
      (s, i) => `<div class="step" style="padding:7px 10px">
        <div class="num">${i + 1}</div>
        <div><div class="step-label" style="font-size:12.5px">${esc(s.label)}</div></div>
        <div class="step-actions"><button class="btn small" data-action="run" data-step="${esc(s.id)}">Chạy lẻ</button></div>
      </div>`,
    )
    .join("");

  const fileGroup = (title, files) => {
    if (!files?.length) return "";
    return `<div class="files-group"><h4>${esc(title)}</h4>${files
      .map(
        (f) => `<div class="file-row">
          <a class="file-name" href="/api/projects/${encodeURIComponent(d.id)}/file?path=${encodeURIComponent(f.name)}" target="_blank">${esc(f.name)}</a>
          <span class="file-size">${fmtMB(f.size)}</span>
        </div>`,
      )
      .join("")}</div>`;
  };

  $("#content").innerHTML = `
    <div class="pd-head">
      <div>
        <div class="pd-badges">
          <span class="badge ${d.kit}">${kitBadgeLabel(d.kit, d.kitName)}</span>
          ${d.sample ? `<span class="badge sample">MẪU</span>` : ""}
          <span class="muted" style="font-size:12px">${esc(d.kitName || d.kit)} · ${fmtDuration(d.duration)} · ${scenes.length} cảnh · Giọng: ${esc(d.voice || "Nhạc nền")}</span>
        </div>
        <div class="pd-title">${esc(d.title)}</div>
      </div>
      <div class="pd-actions">
        <button class="btn" data-action="framejam-open" data-mode="video" title="Mở trình duyệt video chuyên sâu SoKinL AI">🎬 Mở Video trên SoKinL Review ↗</button>
        <button class="btn" data-action="framejam-open" data-mode="storyboard" title="Duyệt bảng phân cảnh (Storyboard) trên SoKinL Review">🖼 Mở Storyboard SoKinL AI ↗</button>
        <button class="btn primary" data-action="run" data-step="${hasVideo ? "render" : "pipeline"}">${hasVideo ? "▶ Xuất lại MP4" : "▶ Dựng video ngay"}</button>
        <button class="btn ghost" data-action="open" title="Mở thư mục trong Finder">📁 Finder</button>
      </div>
    </div>

    <div class="fj-ver-bar" style="margin-bottom:16px">
      <span class="fj-ver-title">🎬 Phiên bản:</span>
      ${verPillsHtml || `<span class="muted" style="font-size:12px">Chưa có bản xuất MP4</span>`}
      ${hookPillsHtml}
      <span class="fj-ver-note" id="fjVerNote">${esc(latestVer.note || (hasVideo ? "Bản dựng mới nhất" : "Hãy bấm Dựng video ngay để tạo bản v1"))}</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-left:auto">
        ${hasVideo ? `<a class="btn small" id="fjBtnDownload" href="${esc(initDl)}" download="${esc(projectId)}.mp4">⬇ Tải MP4</a>` : ""}
        ${d.poster ? `<a class="btn small ghost" href="${dl(d.poster)}">Ảnh bìa</a>` : ""}
        <a class="btn small ghost" href="/api/projects/${encodeURIComponent(projectId)}/rescue.zip">Tải trọn bộ (.zip)</a>
      </div>
    </div>

    <div class="fj-workspace-grid">
      <div class="fj-left-col">
        <div class="fj-video-stage ${d.aspect === "16:9" ? "wide" : ""}" id="fjVideoStage" title="Bấm vào vị trí bất kỳ trên khung hình để ghim điểm cần sửa hoặc chọn vùng phóng cận">
          ${
            hasVideo
              ? `<video id="fjVideoPlayer" src="${esc(initSrc)}" ${d.poster ? `poster="${esc(streamFile(d.poster))}"` : ""} controls playsinline preload="metadata"></video>`
              : `<div class="video-empty"><div class="video-empty-inner"><div class="video-empty-glyph">▶</div><div class="video-empty-title">Chưa có video MP4</div><div class="video-empty-desc">Bấm <b>▶ Dựng video ngay</b> ở góc trên hoặc chỉnh lời thoại bên phải rồi bấm <b>Tạo bản v1</b>.</div></div></div>`
          }
          <div id="fjPinBadge" class="fj-pin-badge" style="display:none"></div>
        </div>
        <div class="fj-video-tip">💡 <b>Ghim SoKinL AI:</b> Bấm thẳng vào vị trí bất kỳ trên video để ghim nhận xét hoặc đặt tâm phóng cận (Zoom).</div>

        <div id="fjPinPopover" class="fj-pin-pop" style="display:none">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b id="fjPinLabel">📍 Ghim tại 0.0s</b>
            <button type="button" class="btn small ghost" id="fjPinClose">Đóng</button>
          </div>
          <input type="text" id="fjPinInput" class="field" placeholder="Ghi chú điểm cần chỉnh tại đây (VD: đổi chữ thành Giá 250k)..." />
          <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer">
            <input type="checkbox" id="fjPinFocal" checked />
            <span>🎯 Phóng cận (Zoom) vào đúng vị trí vừa chọn trong cảnh này</span>
          </label>
        </div>

        ${commentsHtml}

        <div class="fj-raw-upload">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span style="font-size:12px;font-weight:600">📷 Tư liệu gốc (đang có ${d.rawCount || 0} ảnh/clip)</span>
            ${d.kit === "farm" && d.rawCount ? `<button class="btn small" data-action="run" data-step="ingest">Quét lại ảnh</button>` : ""}
          </div>
          <div class="dropzone" id="dropzone" style="padding:10px;margin-top:6px;font-size:12px">
            <input type="file" id="file-input" multiple accept="image/*,video/*" style="display:none" />
            + Bấm hoặc kéo thả thêm ảnh/video vào dự án
          </div>
          <div class="upload-list" id="upload-list"></div>
        </div>
      </div>

      <div class="fj-right-col">
        <div class="fj-right-head">
          <div>
            <div class="fj-right-title">Chỉnh sửa trực tiếp từng cảnh (${scenes.length} cảnh)</div>
            <div class="muted" style="font-size:11.5px">Sửa chữ/chuyển cảnh dựng lại trong ~15s · Sửa lời thuyết minh sẽ tự thu lại giọng đọc mới.</div>
          </div>
          <button type="button" class="btn primary" id="fjBtnRevise">✨ Tạo bản v${nextVerNum} (giữ bản cũ)</button>
        </div>

        <div class="fj-scene-list" id="fjSceneList">
          ${scenesHtml || `<div class="muted" style="padding:20px;text-align:center">Dự án này dùng cấu trúc cảnh riêng. Bạn có thể bấm <b>Mở Video trên SoKinL Review ↗</b> ở góc trên để duyệt và chấm ghim.</div>`}
        </div>
      </div>
    </div>

    <details class="adv-dev-drawer">
      <summary>⚙ Công cụ kỹ thuật (Chạy lẻ từng bước, Sửa JSON gốc, Xem tệp nguồn)</summary>
      <div class="adv-dev-body">
        <div class="adv-dev-grid">
          <div class="panel">
            <div class="section-tag">Chạy lẻ từng bước trong quy trình</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
              <button class="btn small" data-action="run" data-step="pipeline">1. Dựng nháp &amp; Khung hình</button>
              <button class="btn small" data-action="run" data-step="gateA">2a. Soát nội dung (A)</button>
              <button class="btn small" data-action="run" data-step="gateB">2b. Chụp &amp; soát khung hình (B)</button>
              <button class="btn small primary" data-action="run" data-step="render">3. Xuất MP4</button>
              <button class="btn small" data-action="run" data-step="deliver">4. Đóng gói out/</button>
            </div>
            ${detailedSteps}
          </div>
          <div class="panel">
            <div class="section-tag">Tệp trong thư mục dự án (<code>${esc(d.id)}</code>)</div>
            <div class="files-grid" style="grid-template-columns:1fr 1fr">
              ${fileGroup("Tệp xuất (out/)", d.outFiles)}
              ${fileGroup("Dữ liệu (data/)", d.dataFiles)}
              ${fileGroup("Báo cáo (review/)", d.reviewFiles)}
              ${fileGroup("Bản dựng (renders/)", d.renderFiles)}
            </div>
            <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--rule);display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn small ghost" data-action="open-json-modal">✎ Sửa trực tiếp file JSON gốc (script / storyboard)</button>
            </div>
          </div>
        </div>
      </div>
    </details>
  `;

  bindFrameJamEvents(d, scenes, latestVer, nextVerNum);
  bindInputs();
}

function bindFrameJamEvents(d, scenes, latestVer, nextVerNum) {
  const root = $("#content");
  if (!root) return;
  const videoEl = root.querySelector("#fjVideoPlayer");
  const noteEl = root.querySelector("#fjVerNote");
  const dlBtn = root.querySelector("#fjBtnDownload");
  const stageEl = root.querySelector("#fjVideoStage");
  const pinBadge = root.querySelector("#fjPinBadge");
  const pinPop = root.querySelector("#fjPinPopover");
  const pinLabel = root.querySelector("#fjPinLabel");
  const pinInput = root.querySelector("#fjPinInput");
  const pinFocal = root.querySelector("#fjPinFocal");

  root.querySelectorAll(".fj-ver-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      root.querySelectorAll(".fj-ver-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      if (videoEl && pill.dataset.verSrc) {
        const curTime = videoEl.currentTime || 0;
        videoEl.src = pill.dataset.verSrc;
        videoEl.currentTime = curTime;
        videoEl.play().catch(() => {});
      }
      if (noteEl && pill.dataset.verNote) noteEl.textContent = pill.dataset.verNote;
      if (dlBtn && pill.dataset.verDl) dlBtn.href = pill.dataset.verDl;
    });
  });

  if (videoEl) {
    videoEl.addEventListener("timeupdate", () => {
      const t = videoEl.currentTime || 0;
      root.querySelectorAll("[data-scene-card]").forEach((card) => {
        const s = parseFloat(card.dataset.start || "0");
        const e = parseFloat(card.dataset.end || "999");
        card.classList.toggle("active", t >= s && t <= e);
      });
    });
  }

  root.querySelectorAll("[data-seek]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!videoEl) return;
      videoEl.currentTime = parseFloat(btn.dataset.seek || "0");
      videoEl.play().catch(() => {});
    });
  });

  if (stageEl && videoEl) {
    stageEl.addEventListener("click", (e) => {
      const rect = videoEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (e.clientY > rect.bottom - 42) return;
      videoEl.pause();
      const xPct = Math.max(5, Math.min(95, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
      const yPct = Math.max(5, Math.min(95, Math.round(((e.clientY - rect.top) / rect.height) * 100)));
      const t = Number((videoEl.currentTime || 0).toFixed(2));
      const hitScene = scenes.find((sc) => t >= sc.start && t <= sc.end) || scenes[0] || { id: "s01" };
      state.currentPin = { time: t, x: xPct / 100, y: yPct / 100, sceneId: hitScene.id, version: latestVer.number || 1 };
      if (pinBadge) {
        pinBadge.style.left = `${xPct}%`;
        pinBadge.style.top = `${yPct}%`;
        pinBadge.textContent = `📍 ${t}s (${hitScene.id})`;
        pinBadge.style.display = "block";
      }
      if (pinPop && pinLabel) {
        pinLabel.textContent = `📍 Đã chọn tại giây ${t}s · Cảnh ${hitScene.id}`;
        pinPop.style.display = "flex";
        if (pinInput) pinInput.focus();
      }
      const card = root.querySelector(`[data-scene-card="${hitScene.id}"]`);
      if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  root.querySelector("#fjPinClose")?.addEventListener("click", () => {
    state.currentPin = null;
    if (pinBadge) pinBadge.style.display = "none";
    if (pinPop) pinPop.style.display = "none";
  });

  const reviseBtn = root.querySelector("#fjBtnRevise");
  if (reviseBtn) {
    reviseBtn.addEventListener("click", async () => {
      const sceneEdits = scenes.map((sc) => {
        const ostEl = root.querySelector(`[data-edit-ost="${sc.id}"]`);
        const voEl = root.querySelector(`[data-edit-vo="${sc.id}"]`);
        const trEl = root.querySelector(`[data-edit-tr="${sc.id}"]`);
        return {
          id: sc.id,
          index: sc.index,
          on_screen_text: ostEl ? ostEl.value : sc.on_screen_text,
          voiceover: voEl ? voEl.value : sc.voiceover,
          transition: trEl ? trEl.value : sc.transition,
        };
      });
      const pinPayload = state.currentPin
        ? {
            ...state.currentPin,
            text: (pinInput && pinInput.value) || "Ghim chỉnh sửa trên khung hình",
            setFocal: Boolean(pinFocal && pinFocal.checked),
          }
        : null;

      reviseBtn.disabled = true;
      reviseBtn.textContent = `⏳ Đang tạo bản v${nextVerNum}…`;
      try {
        const res = await api(`/api/projects/${encodeURIComponent(d.id)}/versions/revise`, {
          method: "POST",
          body: JSON.stringify({
            sceneEdits,
            pin: pinPayload,
            note: pinPayload?.text ? `v${nextVerNum}: ${pinPayload.text}` : `v${nextVerNum}: Chỉnh sửa trực tiếp trên Studio`,
            rebuild: true,
          }),
        });
        if (res.job) {
          state.job = res.job;
          openLog(
            res.job,
            res.fastRebuild ? `Đang dựng nhanh bản v${nextVerNum} (~15s)` : `Đang thu lại giọng & dựng bản v${nextVerNum}`,
          );
          subscribeLog(res.job.id);
        }
      } catch (err) {
        toast("Chưa tạo được bản mới: " + err.message, true);
      } finally {
        reviseBtn.disabled = false;
        reviseBtn.textContent = `✨ Tạo bản v${nextVerNum} (giữ bản cũ)`;
      }
    });
  }
}

async function openInFrameJam(mode = "video") {
  const d = state.detail;
  if (!d) return;
  toast(mode === "storyboard" ? "Đang đẩy Storyboard sang SoKinL Review…" : "Đang mở Video trên SoKinL Review…");
  try {
    const res = await api(`/api/projects/${encodeURIComponent(d.id)}/framejam/open`, {
      method: "POST",
      body: JSON.stringify({ mode }),
    });
    const isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    const targetUrl = isLocal ? res.localUrl || res.url : res.publicUrl || res.storyboardPublicUrl || res.url;
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener");
    } else {
      toast("Đã đồng bộ sang SoKinL Review", false);
    }
  } catch (err) {
    toast(err.message, true);
  }
}

function bindInputs() {
  const dz = $("#dropzone");
  const fi = $("#file-input");
  if (!dz || !fi) return;
  dz.addEventListener("click", () => fi.click());
  dz.addEventListener("dragover", (e) => {
    e.preventDefault();
    dz.classList.add("drag");
  });
  dz.addEventListener("dragleave", () => dz.classList.remove("drag"));
  dz.addEventListener("drop", (e) => {
    e.preventDefault();
    dz.classList.remove("drag");
    uploadFiles(e.dataTransfer.files);
  });
  fi.addEventListener("change", () => uploadFiles(fi.files));
}

async function uploadFiles(files) {
  const d = state.detail;
  const list = $("#upload-list");
  if (!d || !files?.length) return;
  for (const f of files) {
    const row = el(`<div class="upload-item"><span>${esc(f.name)}</span><span class="muted">đang tải lên...</span></div>`);
    list?.appendChild(row);
    try {
      const buf = await f.arrayBuffer();
      await api(`/api/projects/${encodeURIComponent(d.id)}/raw/${encodeURIComponent(f.name)}`, {
        method: "POST",
        body: new Blob([buf]),
      });
      row.lastElementChild.textContent = "✓ đã lưu";
    } catch (err) {
      row.lastElementChild.textContent = "✗ " + err.message;
    }
  }
  state.detail = await api(`/api/projects/${encodeURIComponent(d.id)}`);
}

/* ------------------------------------------------------------ actions/jobs */
async function runAction(step, label, extra = {}) {
  const d = state.detail;
  if (!d) return;
  try {
    const res = await api(`/api/projects/${encodeURIComponent(d.id)}/run`, {
      method: "POST",
      body: JSON.stringify({ ...extra, action: step }),
    });
    state.job = res.job;
    openLog(res.job, label || `${d.id} · ${step}`);
    subscribeLog(res.job.id);
  } catch (err) {
    toast(err.message, true);
  }
}

function openLog(job, title) {
  const drawer = $("#log-drawer");
  if (!drawer) return;
  drawer.classList.remove("hidden");
  $("#log-title").textContent = `${title}`;
  $("#log-dot").className = `dot ${job.state}`;
  $("#log-body").innerHTML = "";
  $("#log-cancel").style.display = job.state === "running" ? "" : "none";
  const oldCard = $("#log-error-card");
  if (oldCard) oldCard.remove();
  job.logs?.forEach(appendLogLine);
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
    appendLogLine({
      stream: job.state === "done" ? "system" : "error",
      line: `— hoàn tất (${job.state}): ${job.error || "thành công"}`,
    });
    es.close();
    state.es = null;
    if (state.selectedId) {
      const [detail, verData, projects] = await Promise.all([
        api(`/api/projects/${encodeURIComponent(state.selectedId)}`),
        api(`/api/projects/${encodeURIComponent(state.selectedId)}/versions`).catch(() => ({
          versions: [],
          hookVariants: [],
          scenes: [],
          comments: [],
        })),
        api("/api/projects"),
      ]);
      state.detail = detail;
      state.versionsData = verData;
      state.projects = projects.projects;
      renderSidebar();
      renderMain();
      if (job.state === "done") toast("Đã hoàn tất! Bản dựng mới đã sẵn sàng.");
      else toast("Tác vụ dừng do lỗi: " + (job.error || job.state), true);
    }
  });
  es.onerror = () => {
    es.close();
    state.es = null;
  };
}

/* ------------------------------------------- modal sửa JSON gốc (khi cần) */
async function openJsonModal() {
  const d = state.detail;
  if (!d) return;
  try {
    const data = await api(`/api/projects/${encodeURIComponent(d.id)}/edit`);
    state.edit = data;
    const modal = $("#modal");
    const card = $("#modal-card");
    modal.classList.remove("hidden");
    card.innerHTML = `
      <h2>Sửa dữ liệu JSON gốc (${esc(d.id)})</h2>
      <div class="sub">Dành cho kỹ thuật viên khi cần chỉnh trực tiếp cấu trúc <code>script.json</code> và <code>storyboard.json</code>.</div>
      <div class="edit-grid" style="margin-top:10px">
        <div class="edit-col">
          <div class="edit-title" style="margin-bottom:6px">data/script.json</div>
          <textarea id="raw-script-json" class="json-area" rows="16">${esc(JSON.stringify(data.script, null, 2))}</textarea>
        </div>
        <div class="edit-col">
          <div class="edit-title" style="margin-bottom:6px">data/storyboard.json</div>
          <textarea id="raw-storyboard-json" class="json-area" rows="16">${esc(JSON.stringify(data.storyboard, null, 2))}</textarea>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn" data-action="close-modal">Đóng</button>
        <button class="btn primary" data-action="save-raw-json">Lưu JSON</button>
      </div>`;
  } catch (err) {
    toast("Dự án này không dùng cặp script/storyboard JSON tiêu chuẩn: " + err.message, true);
  }
}

async function saveRawJson() {
  const d = state.detail;
  if (!d) return;
  try {
    const script = JSON.parse($("#raw-script-json").value);
    const storyboard = JSON.parse($("#raw-storyboard-json").value);
    await api(`/api/projects/${encodeURIComponent(d.id)}/edit`, {
      method: "POST",
      body: JSON.stringify({ script, storyboard }),
    });
    $("#modal").classList.add("hidden");
    toast("Đã lưu file JSON gốc");
    await selectProject(d.id);
  } catch (err) {
    toast("Lỗi lưu JSON: " + err.message, true);
  }
}

/* -------------------------------------------------------------- new project */
function suggestSlug() {
  const base = "video-moi";
  const used = new Set(state.projects.map((p) => p.id));
  if (!used.has(base)) return base;
  let i = 2;
  while (used.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

function openWizard(preselectedKit) {
  const modal = $("#modal");
  modal.classList.remove("hidden");
  const card = $("#modal-card");
  const kits = state.kits.length
    ? state.kits
    : [{ id: "farm", name: "Bán nông sản", styles: [{ id: "kraft", name: "Kraft" }], voices: ["Ngọc Huyền"] }];
  card.innerHTML = `
    <h2>Tạo dự án video mới</h2>
    <div class="sub">Chọn kiểu video và đặt mã thư mục dự án.</div>
    <div class="form-grid">
      <div class="form-row">
        <label>Kiểu video (Kit)</label>
        <select id="w-kit" class="field">
          ${kits.map((k) => `<option value="${esc(k.id)}">${esc(k.name)} — ${esc(k.subtitle || "")}</option>`).join("")}
        </select>
      </div>
      <div class="form-row">
        <label>Mã dự án (viết liền không dấu)</label>
        <input id="w-slug" class="field" placeholder="vd: ban-mat-ong-rung" value="${esc(suggestSlug())}" />
      </div>
      <div class="form-row">
        <label>Giao diện màu sắc</label>
        <select id="w-style" class="field"></select>
      </div>
      <div class="form-row" id="w-voice-row">
        <label>Giọng thuyết minh</label>
        <select id="w-voice" class="field"></select>
      </div>
      <input type="hidden" id="w-lang" value="vi" />
    </div>
    <div class="modal-actions">
      <button class="btn" data-action="close-modal">Huỷ</button>
      <button class="btn primary" data-action="create">Tạo dự án →</button>
    </div>`;
  const kitSel = $("#w-kit");
  const styleSel = $("#w-style");
  const voiceSel = $("#w-voice");
  const voiceRow = $("#w-voice-row");
  const sync = (kitId) => {
    const k = kits.find((x) => x.id === kitId) || kits[0];
    card.dataset.kit = k.id;
    styleSel.innerHTML = (k.styles || []).map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
    if (k.musicOnly) {
      voiceRow.style.display = "none";
      voiceSel.innerHTML = "";
    } else {
      voiceRow.style.display = "";
      voiceSel.innerHTML = (k.voices || ["Ngọc Huyền"]).map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join("");
    }
  };
  kitSel.addEventListener("change", () => sync(kitSel.value));
  const initKit = preselectedKit && kits.some((x) => x.id === preselectedKit) ? preselectedKit : kits[0].id;
  kitSel.value = initKit;
  sync(initKit);
}

async function createProject() {
  const card = $("#modal-card");
  const kit = $("#w-kit")?.value || card.dataset.kit || state.kits[0].id;
  const body = {
    kit,
    slug: $("#w-slug").value.trim(),
    style: $("#w-style").value,
    voice: $("#w-voice").value,
    language: $("#w-lang").value || "vi",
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

/* ----------------------------------------------------------------- events */
document.addEventListener("click", async (e) => {
  const nav = e.target.closest("[data-view]");
  if (nav) {
    state.view = nav.dataset.view;
    renderMain();
    return;
  }
  const pc = e.target.closest("[data-project]");
  if (pc) return selectProject(pc.dataset.project);

  const act = e.target.closest("[data-action]");
  if (act) {
    const a = act.dataset.action;
    if (a === "back-projects") {
      state.view = "projects";
      renderMain();
      return;
    }
    if (a === "framejam-open") return openInFrameJam(act.dataset.mode || "video");
    if (a === "run") return runAction(act.dataset.step);
    if (a === "open") {
      try {
        await api(`/api/projects/${encodeURIComponent(state.detail.id)}/open`, { method: "POST" });
        toast("Đã mở thư mục dự án trong Finder");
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
    if (a === "open-json-modal") return openJsonModal();
    if (a === "save-raw-json") return saveRawJson();
    if (a === "close-modal") return $("#modal").classList.add("hidden");
    if (a === "create") return createProject();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("#modal").classList.add("hidden");
});

$("#btn-new")?.addEventListener("click", () => openWizard());
$("#btn-toggle-samples")?.addEventListener("click", (e) => {
  state.showExamples = !state.showExamples;
  e.currentTarget.textContent = state.showExamples ? "Ẩn mẫu" : "Hiện mẫu";
  renderSidebar();
});
$("#project-search")?.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderSidebar();
});
$("#btn-refresh")?.addEventListener("click", async () => {
  state.projects = (await api("/api/projects")).projects;
  renderSidebar();
  if (state.selectedId) await selectProject(state.selectedId);
  toast("Đã làm mới dữ liệu");
});
$("#log-close")?.addEventListener("click", () => $("#log-drawer").classList.add("hidden"));
$("#log-cancel")?.addEventListener("click", async () => {
  if (!state.job) return;
  await api(`/api/jobs/${state.job.id}/cancel`, { method: "POST" }).catch(() => {});
});

boot();
