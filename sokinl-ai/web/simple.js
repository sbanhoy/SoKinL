/* SoKinL — quy trình dựng: nguồn liệu → kịch bản → dựng nháp → xuất bản. */
const state = {
  files: [],
  drives: [],
  project: null,
  phase: 1,
  edit: null,
  job: null,
  es: null,
  busy: false,
};

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const fmtBytes = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
const timeAgo = (iso) => {
  if (!iso) return "—";
  const d = (Date.now() - Date.parse(iso)) / 1000;
  if (d < 60) return "vừa xong";
  if (d < 3600) return `${Math.round(d / 60)} phút trước`;
  if (d < 86400) return `${Math.round(d / 3600)} giờ trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
};
const GATE_LABEL = { pass: "đạt", fail: "cần sửa", stale: "chờ duyệt lại", missing: "chưa duyệt" };
const VOICES = ["Ngọc Huyền", "Hải Đăng", "Thanh Bình", "Thùy Dung"];
const fname = (f) => (typeof f === "string" ? f : f?.name || "");

async function api(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: opts.body && !(opts.body instanceof Blob) ? { "Content-Type": "application/json" } : undefined,
  });
  if (res.status === 401) {
    location.href = "/login";
    throw new Error("Cần đăng nhập trước khi tiếp tục.");
  }
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { error: text }; }
  if (!res.ok) throw new Error(data?.error || text || `Mã lỗi ${res.status}`);
  return data;
}

async function resumeFromUrl() {
  const id = new URLSearchParams(location.search).get("project");
  if (!id) return false;
  try {
    const p = await api(`/api/projects/${encodeURIComponent(id)}`);
    state.project = p;
    showWorkspace();
    const phase = Number(new URLSearchParams(location.search).get("phase") || 1);
    setPhase([1, 2, 3, 4].includes(phase) ? phase : 1);
    return true;
  } catch {
    return false;
  }
}
resumeFromUrl();

/* ------------------------------------------------------- chọn kit */
const KIT_STYLES = {
  farm: [
    ["kraft", "Giấy mộc — chợ quê, nông sản làm tay"],
    ["gift", "Hộp quà — biếu tặng, đặc sản chọn lọc"],
    ["fresh", "Tươi sạch — trái cây, đồ ăn đóng gói"],
  ],
  tech: [
    ["night-teal", "Đêm xanh gốm — tin nhanh và công nghệ"],
    ["grid-whiteboard", "Bảng kẻ ô — số liệu và bảng so sánh"],
  ],
  comic: [["comic-halftone", "Khung tranh manga — nhịp nhanh, kịch tính"]],
  "option-compare": [["crt-signal-hud", "Tín hiệu màn hình CRT — so sánh 3–4 phương án"]],
  explainer: [["pencil-notebook", "Sổ phác chì — mô tả việc làm tay và tự động hoá"]],
  "product-promo": [
    ["night-block", "Khối đen tối giản — thời trang, công nghệ, thể thao"],
    ["pastel-band", "Dải màu phấn pastel — quà tặng, đồ chơi trẻ em"],
    ["soft-luxe", "Vòm cong sang trọng — mỹ phẩm, trang sức tinh xảo"],
    ["pop-sticker", "Nhãn dán nổi bật — đồ ăn vặt, mẹ và bé"],
    ["editorial-mono", "Tạp chí đơn sắc — ảnh đen trắng chuyển màu"],
  ],
  "profile-intro": [
    ["showreel-ink", "Mực xanh hải quân — thước phim điện ảnh có hạt grain"],
    ["linen-editorial", "Vải đay mộc — phong cách tạp chí ấm áp"],
    ["swiss-grid", "Lưới Thuỵ Sĩ — nền kem, vạch đỏ, cô đọng"],
    ["sage-ink-press", "Bản in thảo mộc — giấy kem, mực đậm, nhã nhặn"],
  ],
  "english-learning": [["sticky-doodle", "Giấy ghi nhớ — hình vẽ vui nhộn và vẹt xanh"]],
  "big-canvas": [["sketch-mindmap-canvas", "Giấy ấm + bút mực — một bản đồ tư duy lớn"]],
};
const KIT_PLACEHOLDER = {
  farm: "Ví dụ: Hũ chanh đào mật ong rừng 500ml, 35 giây, giọng nữ Nam Bộ ấm mộc; giá 250.000đ/hũ; đặt hàng nhắn tin Zalo.",
  tech: "Ví dụ: So sánh chuẩn Wi-Fi 7 với Wi-Fi 6 trong 60 giây; nêu tốc độ gấp 2,4 lần và băng thông 320 MHz từ tài liệu Wi-Fi Alliance.",
  comic: "Ví dụ: Video 35 giây phong cách truyện tranh giới thiệu bộ 12 mẫu dựng mới; nhịp dồn dập, kêu gọi lưu bài ở cuối.",
  "option-compare": "Ví dụ: So sánh CapCut, Premiere, After Effects và AI editor cho người mới; thời lượng 48 giây, đưa ra lời khuyên chọn công cụ.",
  explainer: "Ví dụ: Hướng dẫn quy trình tự động nhắc công nợ và đối soát hoá đơn trong 75 giây; phong cách phác chì, chỉ dùng nhạc nền.",
  "product-promo": "Ví dụ: Video quảng cáo 18 giây cho shop túi da công sở, 3 mẫu túi mới, nhạc điện tử hiện đại, không lồng tiếng.",
  "profile-intro": "Ví dụ: Video giới thiệu hồ sơ sáng lập viên agency thiết kế từ website cá nhân; khổ ngang 16:9 trong 40 giây, không lời bình.",
  "english-learning": "Ví dụ: Video 75 giây sửa 3 lỗi hay gặp (I agree thay vì I'm agree); kèm phiên âm IPA chuẩn từ điển Cambridge, không lồng tiếng.",
  "big-canvas": "Ví dụ: Video 120 giây giải thích hệ sinh thái sản phẩm bằng một sơ đồ lớn: 7 nhánh, mỗi nhánh một câu chốt, cuối cùng kéo lùi thấy toàn bộ bản đồ.",
};
const KIT_LABEL = { farm: "Farm market", tech: "Tech brief", comic: "Comic hype", "option-compare": "Option compare", explainer: "Explainer AI", "product-promo": "Product promo", "profile-intro": "Profile intro", "english-learning": "English lesson", "big-canvas": "Big canvas mind map", flow: "SoKinL Flow (AI footage)" };
let selectedKit = null;
let selectedStyle = null;

function syncKitChoice() {
  const checked = document.querySelector('input[name="kit"]:checked');
  selectedKit = checked ? checked.value : null;
  const styleRow = $("#style-row");
  const note = $("#kit-note");
  const btn = $("#start-btn");
  if (!selectedKit) {
    styleRow.hidden = true;
    note.hidden = true;
    btn.textContent = "Tạo bản nháp";
    return;
  }
  if (selectedKit === "flow") {
    styleRow.hidden = true;
    note.hidden = false;
    note.style.display = "block";
    note.innerHTML = "Loại này dùng xưởng SoKinL Flow riêng để tạo cảnh bằng AI (giữ đồng nhất nhân vật và góc máy). <a href='https://flow.kimminso.com' target='_blank' rel='noreferrer'>Mở SoKinL Flow</a>";
    btn.textContent = "Mở xưởng Flow";
    return;
  }
  note.hidden = true;
  styleRow.hidden = false;
  const styles = KIT_STYLES[selectedKit] || KIT_STYLES.farm;
  $("#kit-style").innerHTML = styles.map(([id, label]) => `<option value="${esc(id)}">${esc(label)}</option>`).join("");
  selectedStyle = styles[0][0];
  $("#prompt").placeholder = KIT_PLACEHOLDER[selectedKit] || KIT_PLACEHOLDER.farm;
  const kitNote = {
    "profile-intro": "Khổ ngang 16:9 (1920×1080) — chỉ dùng nhạc nền, không lồng tiếng. Điền thông tin vào data/profile.json từ website chính chủ.",
    "english-learning": "Khổ dọc 9:16 — chỉ dùng nhạc nền, không lồng tiếng. Mọi cách sửa và phiên âm IPA phải tra từ điển Cambridge hoặc Oxford.",
  }[selectedKit];
  if (kitNote) {
    note.hidden = false;
    note.style.display = "block";
    note.textContent = kitNote;
  }
  btn.textContent = "Tạo bản nháp";
}
document.querySelectorAll('input[name="kit"]').forEach((input) => input.addEventListener("change", syncKitChoice));
$("#kit-style")?.addEventListener("change", () => { selectedStyle = $("#kit-style").value; });
syncKitChoice();

/* ------------------------------------------------------------ landing */
function renderFiles() {
  const list = (files, kind) => files.map((f, i) => `
    <div class="file-item">
      ${f.preview ? `<img class="file-thumb" src="${f.preview}" alt="" />` : `<span class="file-thumb" style="display:grid;place-items:center;font-family:var(--mono);font-size:9px;color:var(--muted)">${esc((f.name.split(".").pop() || "").toUpperCase())}</span>`}
      <span class="file-name">${esc(f.name)}</span>
      <span class="file-size">${kind === "drive" ? "Google Drive" : fmtBytes(f.size || 0)}</span>
      <button class="file-remove" type="button" data-kind="${kind}" data-i="${i}" aria-label="Xoá tệp">×</button>
    </div>`).join("");
  $("#file-list").innerHTML = renderFiles._cpu = list(state.files, "file");
  $("#drive-list").innerHTML = list(state.drives.map((u) => ({ name: u })), "drive");
}
renderFiles();

/* ------------------------------------------------------- dự án gần đây */
function gateChips(gates = {}) {
  return ["A", "B", "C"]
    .map((k) => {
      const s = gates[k]?.state || "missing";
      return `<span class="wgate ${esc(s)}">${k} · ${esc(GATE_LABEL[s] || s)}</span>`;
    })
    .join("");
}

async function loadRecentProjects() {
  const box = $("#recent-list");
  if (!box) return;
  try {
    const data = await api("/api/projects");
    const list = (data.projects || []).slice(0, 6);
    if (!list.length) {
      box.innerHTML = `<div class="recent-empty">Chưa có video nào. Bạn hãy chọn một bộ dựng ở trên để bắt đầu dự án đầu tiên.</div>`;
      return;
    }
    box.innerHTML = list.map((p) => `
      <a class="recent-row" href="/?project=${encodeURIComponent(p.id)}">
        <span class="recent-title">${esc(p.title || p.id)}</span>
        <span class="recent-kit">${esc(p.kitName || p.kit || "")}</span>
        <span class="recent-meta">${esc(p.aspect || "9:16")} · ${esc(timeAgo(p.updatedAt))}</span>
        <span class="recent-gates">${gateChips(p.gates)}</span>
        <span class="recent-open">${p.hasVideo ? "Mở bản xuất" : "Mở dự án"}</span>
      </a>`).join("");
  } catch {
    box.innerHTML = `<div class="recent-empty">Không tải được danh sách dự án.</div>`;
  }
}
loadRecentProjects();

function addFiles(fileList) {
  const incoming = [...fileList].filter((f) => /^(image|video)\//.test(f.type) || /\.(jpe?g|png|heic|webp|mp4|mov|m4v)$/i.test(f.name));
  for (const f of incoming) {
    if (state.files.length + state.drives.length >= 12) break;
    state.files.push({ file: f, name: f.name, size: f.size, preview: f.type.startsWith("image/") ? URL.createObjectURL(f) : "" });
  }
  renderFiles();
}

const dz = $("#dropzone");
dz.addEventListener("click", () => $("#file-input").click());
dz.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") $("#file-input").click(); });
$("#file-input").addEventListener("change", (e) => addFiles(e.target.files));
for (const evt of ["dragenter", "dragover"]) dz.addEventListener(evt, (e) => { e.preventDefault(); dz.classList.add("drag"); });
for (const evt of ["dragleave", "drop"]) dz.addEventListener(evt, (e) => { e.preventDefault(); dz.classList.remove("drag"); if (evt === "drop") addFiles(e.dataTransfer.files); });

$("#add-drive").addEventListener("click", () => {
  const input = $("#drive-link");
  const url = input.value.trim();
  if (!/^https?:\/\//.test(url)) { $("#start-note").hidden = false; $("#start-note").textContent = "Link chưa đúng — hãy dán đường liên kết Google Drive bắt đầu bằng https://."; return; }
  if (state.drives.length >= 5) { $("#start-note").hidden = false; $("#start-note").textContent = "Mỗi lần chỉ nhận tối đa 5 liên kết Drive."; return; }
  state.drives.push(url);
  input.value = "";
  $("#start-note").hidden = true;
  renderFiles();
});

const crawlBtn = $("#crawl-url-btn");
if (crawlBtn) {
  crawlBtn.addEventListener("click", async () => {
    const input = $("#crawl-url-input");
    const feedback = $("#crawl-feedback");
    const url = (input.value || "").trim();
    if (!/^https?:\/\//i.test(url)) {
      feedback.hidden = false;
      feedback.className = "crawl-feedback error";
      feedback.textContent = "Vui lòng nhập đường link web/sản phẩm hợp lệ (bắt đầu bằng http:// hoặc https://).";
      return;
    }
    const origText = crawlBtn.textContent;
    crawlBtn.disabled = true;
    crawlBtn.textContent = "Đang phân tích...";
    feedback.hidden = false;
    feedback.className = "crawl-feedback loading";
    feedback.textContent = "AI đang bóc tách tính năng sản phẩm, phân tích insight và lên kịch bản 3 hồi...";
    try {
      const res = await api("/api/crawl-product", {
        method: "POST",
        body: JSON.stringify({ url, kit: selectedKit || "product-promo" }),
      });
      const meta = res.meta || {};
      const features = (meta.features || []).join(". ");
      const promptText = `Giới thiệu ${meta.title || "sản phẩm"}. Giá: ${meta.price || ""}. Đặc điểm: ${features}. Nỗi đau giải quyết: ${meta.pain_point || ""}. Lời kêu gọi: ${meta.cta_text || ""}.`;
      $("#prompt").value = promptText;
      feedback.className = "crawl-feedback ok";
      feedback.innerHTML = `✓ Đã bóc tách thành công: <b>${esc(meta.title || "Sản phẩm")}</b> (${esc(meta.price || "")}) · Đã tự điền nội dung vào ô kịch bản bên dưới. Bạn có thể bấm <b>Tạo bản nháp</b> ngay!`;
    } catch (err) {
      feedback.className = "crawl-feedback error";
      feedback.textContent = "Không thể phân tích: " + err.message;
    } finally {
      crawlBtn.disabled = false;
      crawlBtn.textContent = origText;
    }
  });
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".file-remove");
  if (!btn) return;
  const i = Number(btn.dataset.i);
  if (btn.dataset.kind === "drive") state.drives.splice(i, 1);
  else state.files.splice(i, 1);
  renderFiles();
});

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

$("#start-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.busy) return;
  const note = $("#start-note");
  const prompt = $("#prompt").value.trim();
  if (!selectedKit) {
    $("#kit-note").hidden = false;
    $("#kit-note").style.display = "block";
    $("#kit-note").textContent = "Chọn bộ dựng ở bước 01 trước — mỗi kit có quy chuẩn kịch bản riêng.";
    return;
  }
  if (selectedKit === "flow") { window.open("https://flow.kimminso.com", "_blank", "noreferrer"); return; }
  if (!prompt && !state.files.length && !state.drives.length) {
    note.hidden = false;
    note.textContent = "Bạn hãy tải lên ít nhất một ảnh hoặc clip, hoặc viết vài dòng tóm tắt nội dung.";
    return;
  }
  const total = state.files.reduce((n, f) => n + f.size, 0);
  if (total > 150 * 1024 * 1024) {
    note.hidden = false;
    note.textContent = "Tổng dung lượng vượt quá 150 MB — bạn hãy bớt tệp rồi thử lại.";
    return;
  }
  state.busy = true;
  note.hidden = true;
  const btn = $("#start-btn");
  btn.disabled = true;
  btn.textContent = "Đang chuẩn bị...";
  try {
    const files = [];
    for (let i = 0; i < state.files.length; i++) {
      btn.textContent = `Đang nạp tệp ${i + 1}/${state.files.length}...`;
      files.push({ name: state.files[i].name, data: await fileToBase64(state.files[i].file) });
    }
    const res = await api("/api/quickstart", {
      method: "POST",
      body: JSON.stringify({ prompt, files, driveLinks: state.drives, kit: selectedKit, style: selectedStyle, length: $("#length").value, tone: $("#tone")?.value }),
    });
    if (!res.ok) {
      note.hidden = false;
      note.innerHTML = `${esc(res.message || "Không tạo được dự án mới.")} <a href="${esc(res.url || "https://flow.kimminso.com")}" target="_blank" rel="noreferrer">Mở xưởng Flow</a>`;
      state.busy = false;
      btn.disabled = false;
      btn.textContent = "Tạo bản nháp";
      return;
    }
    state.project = res.project;
    state.files = [];
    state.drives = [];
    renderFiles();
    showWorkspace();
    if (res.job) {
      logTitle("Đang phân loại ảnh và clip");
      await streamJob(res.job.id);
    }
    await refreshProject();
    setPhase(1);
  } catch (err) {
    note.hidden = false;
    note.textContent = err.message;
  } finally {
    state.busy = false;
    btn.disabled = false;
    btn.textContent = "Tạo bản nháp";
  }
});

/* ------------------------------------------------------------ workspace */
function showWorkspace() {
  $("#landing").hidden = true;
  $("#workspace").hidden = false;
  renderHead();
}

function renderHead() {
  const p = state.project;
  if (!p) return;
  const voices = p.voice && p.voice !== "không voice" ? ` · giọng ${p.voice}` : " · chỉ nhạc nền";
  $("#work-title").textContent = p.title || "Chưa đặt tiêu đề";
  $("#work-meta").textContent = `${p.kitName || ""} · ${p.style || ""} · ${p.aspect || "9:16"}${voices} · ${p.duration ? Math.round(p.duration) + " giây" : "chưa dựng"} · ${p.id}`;
  $("#advanced-link").href = `/advanced.html?project=${encodeURIComponent(p.id)}`;
  const status = $("#work-status");
  if (status) {
    const gates = p.gates || {};
    status.innerHTML = ["A", "B", "C"]
      .map((k) => {
        const s = gates[k]?.state || "missing";
        const name = k === "A" ? "Kịch bản" : k === "B" ? "Khung hình" : "Bản xuất MP4";
        return `<span class="wgate ${esc(s)}">Chặng ${k} · ${esc(name)} · ${esc(GATE_LABEL[s] || s)}</span>`;
      })
      .join("") + `<span class="wgate ${p.hasVideo ? "pass" : "missing"}">${p.hasVideo ? "Đã có video MP4" : "Chưa xuất file"}</span>`;
  }
  renderSteps();
}

function renderSteps() {
  const p = state.project;
  const done = { 1: !!(p?.rawCount || (p?.files || []).some((f) => fname(f).startsWith("assets/media/"))), 2: !!p?.facts, 3: !!(p?.gates?.A?.verdict || p?.hasVideo), 4: !!p?.hasVideo };
  document.querySelectorAll(".step").forEach((el) => {
    const n = Number(el.dataset.step);
    el.classList.toggle("active", n === state.phase);
    el.classList.toggle("done", done[n] && n !== state.phase);
  });
}
document.querySelectorAll(".step").forEach((el) => el.addEventListener("click", () => setPhase(Number(el.dataset.step))));
$("#new-project").addEventListener("click", () => {
  state.project = null;
  $("#landing").hidden = false;
  $("#workspace").hidden = true;
  history.replaceState(null, "", "/");
  loadRecentProjects();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function setPhase(n) {
  state.phase = n;
  renderSteps();
  const panel = $("#panel");
  panel.innerHTML = "<p class='hint'>Đang tải dữ liệu...</p>";
  ({ 1: phaseMedia, 2: phaseContent, 3: phaseBuild, 4: phasePublish }[n] || phaseMedia)().catch((err) => {
    panel.innerHTML = `<div class="start-note">${esc(err.message)}</div>`;
  });
}

async function refreshProject() {
  if (!state.project) return;
  const data = await api(`/api/projects/${state.project.id}`);
  state.project = data.project ?? data;
  renderHead();
}

/* ------------------------------------------------------------ phase 1 */
async function phaseMedia() {
  await refreshProject();
  const p = state.project;
  const all = (p.files || []).map(fname).filter((name) => /^assets\/(media|raw)\//.test(name) && /\.(jpe?g|png|heic|webp|mp4|mov|m4v|gif)$/i.test(name));
  const seen = new Set();
  const hasIngested = all.some((n) => n.startsWith("assets/media/"));
  const media = all.filter((name) => {
    if (hasIngested && name.startsWith("assets/raw/") && /\.(jpe?g|png|heic|webp)$/i.test(name)) return false;
    if (/-card\.jpe?g$/i.test(name) || /contact-sheet\.jpe?g$/i.test(name)) return false;
    if (/-full\.jpe?g$/i.test(name)) {
      seen.add(name.replace(/-full\.jpe?g$/i, ""));
      return true;
    }
    if (name.startsWith("assets/raw/") && seen.has(name.replace(/\.jpe?g$/i, ""))) return false;
    return true;
  }).filter((name) => {
    if (name.startsWith("assets/raw/") && all.some((n) => n.startsWith("assets/media/") && n.replace(/-full\.jpe?g$/i, "").includes(name.replace(/\.jpe?g$/i, "").split("/").pop().slice(0, 20)))) return false;
    return true;
  });
  const cards = media.map((name) => {
    const isImage = /\.(jpe?g|png|heic|webp|gif)$/i.test(name);
    const src = `/api/projects/${p.id}/file?path=${encodeURIComponent(name)}`;
    return `<figure class="media-card">${isImage ? `<img src="${src}" alt="" loading="lazy" onerror="this.remove()" />` : `<div style="aspect-ratio:4/5;display:grid;place-items:center;font-family:var(--mono);font-size:10px;color:var(--muted);background:#fbf8f1">CLIP</div>`}<figcaption class="media-name">${esc(name.split("/").pop())}</figcaption></figure>`;
  }).join("");
  $("#panel").innerHTML = `
    <h2>Nguồn liệu đã nạp</h2>
    <p class="section-lede">Ảnh và clip bạn đưa vào sẽ thành khung hình của video. Bạn có thể thêm bớt tệp bất cứ lúc nào trước khi bấm dựng nháp.</p>
    ${media.length ? `<div class="media-grid">${cards}</div>` : `<div class="media-empty">Chưa có ảnh hoặc clip nào. Thêm tệp ở nút bên dưới.</div>`}
    <div class="panel-actions" style="flex-wrap:wrap;gap:8px">
      <input id="more-input" type="file" accept="image/*,video/*" multiple hidden />
      <button class="btn" id="more-btn" type="button">Thêm ảnh hoặc clip</button>
      <button class="btn btn-schematic" id="gen-schematic-btn" type="button" title="Sinh sơ đồ isometric kỹ thuật 1080×1920 (Anatomy)">📐 Sinh Blueprint kỹ thuật</button>
      <button class="btn btn-autocut" id="auto-cut-btn" type="button" title="Tự động lọc khoảng lặng cho clip thô">✂️ Lọc khoảng lặng (Auto Jump-cut)</button>
      <div class="spacer"></div>
      <button class="btn btn-primary" id="to-content" type="button">Tiếp tục: Biên tập kịch bản</button>
    </div>
    <div id="media-action-note" class="validation-note" style="margin-top:10px"></div>
    <p class="hint" style="margin-top:12px">Cần tạo cảnh mới bằng hình ảnh AI? Hãy chuyển sang xưởng Flow ở menu trên cùng.</p>`;

  const schBtn = $("#gen-schematic-btn");
  if (schBtn) {
    schBtn.addEventListener("click", async () => {
      const origText = schBtn.textContent;
      schBtn.disabled = true;
      schBtn.textContent = "Đang vẽ sơ đồ...";
      const note = $("#media-action-note");
      note.className = "validation-note";
      note.textContent = "Hệ thống đang dựng sơ đồ bóc tách Isometric Blueprint 1080×1920...";
      try {
        const res = await api(`/api/projects/${state.project.id}/schematic`, {
          method: "POST",
          body: JSON.stringify({ title: state.project.title || "SƠ ĐỒ BÓC TÁCH KỸ THUẬT" }),
        });
        note.className = "validation-note ok";
        note.textContent = "✓ " + res.message;
        await refreshProject();
        setPhase(1);
      } catch (err) {
        note.className = "validation-note error";
        note.textContent = "Lỗi sinh sơ đồ: " + err.message;
      } finally {
        schBtn.disabled = false;
        schBtn.textContent = origText;
      }
    });
  }

  const cutBtn = $("#auto-cut-btn");
  if (cutBtn) {
    cutBtn.addEventListener("click", async () => {
      const origText = cutBtn.textContent;
      cutBtn.disabled = true;
      cutBtn.textContent = "Đang lọc khoảng lặng...";
      const note = $("#media-action-note");
      note.className = "validation-note";
      note.textContent = "Đang chạy FFmpeg silence detection (-30dB) để cắt các đoạn ậm ừ...";
      try {
        const res = await api(`/api/projects/${state.project.id}/auto-cut`, { method: "POST" });
        note.className = "validation-note ok";
        note.textContent = "✓ " + res.message;
        await refreshProject();
        setPhase(1);
      } catch (err) {
        note.className = "validation-note error";
        note.textContent = "Lỗi cắt video: " + err.message;
      } finally {
        cutBtn.disabled = false;
        cutBtn.textContent = origText;
      }
    });
  }

  $("#more-btn").addEventListener("click", () => $("#more-input").click());
  $("#more-input").addEventListener("change", async (e) => {
    const files = [...e.target.files];
    if (!files.length) return;
    $("#more-btn").disabled = true;
    logTitle("Đang nạp thêm nguồn liệu");
    try {
      for (const f of files) {
        await fetch(`/api/projects/${state.project.id}/raw/${encodeURIComponent(f.name)}`, { method: "POST", body: f });
      }
      const jobRes = await api(`/api/projects/${state.project.id}/run`, { method: "POST", body: JSON.stringify({ action: "ingest" }) });
      await streamJob(jobRes.job.id);
      await refreshProject();
      setPhase(1);
    } catch (err) {
      logLine(`Lỗi xử lý tệp: ${err.message}`, "error");
    } finally {
      $("#more-btn").disabled = false;
    }
  });
  $("#to-content").addEventListener("click", () => setPhase(2));
}

/* ------------------------------------------------------------ phase 2 */
async function phaseContent() {
  await refreshProject();
  const p = state.project;
  if (p.kit === "profile-intro" || p.kit === "english-learning") return renderRootSchemaContent(p);
  const [edit, facts, quality, sbRaw] = await Promise.all([
    api(`/api/projects/${p.id}/edit`),
    fetch(`/api/projects/${p.id}/file?path=data/facts.md`).then((r) => r.text()).catch(() => ""),
    fetch(`/api/projects/${p.id}/file?path=data/quality.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch(`/api/projects/${p.id}/file?path=data/storyboard.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]);
  state.edit = edit;
  const storyboard = sbRaw || { scenes: [] };
  const getShotcard = (idx) => storyboard.scenes?.[idx]?.shotcard || "";
  const script = edit.script || { scenes: [] };
  const voice = script.voice?.voice || "";
  const options = [...new Set([voice, ...VOICES].filter(Boolean))].map((v) => `<option value="${esc(v)}" ${v === voice ? "selected" : ""}>${esc(v)}</option>`).join("");
  const countWords = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;
  const wordMeta = (text) => {
    const w = countWords(text);
    const estSec = Math.max(1, Math.round(w / 2.5));
    const isWarn = w > 12;
    return {
      w,
      isWarn,
      label: `${w} từ · ~${estSec}s${isWarn ? " (vượt quá 12 từ — nên rút gọn)" : ""}`,
    };
  };
  const scenes = (script.scenes || []).map((sc, i) => {
    const curSc = getShotcard(i);
    const lines = (sc.lines || []).map((l, j) => {
      const text = l.text || "";
      const meta = wordMeta(text);
      return `
        <div class="scene-line">
          <span>${String(j + 1).padStart(2, "0")}</span>
          <div class="scene-input-wrap">
            <textarea data-scene="${i}" data-line="${j}" rows="2">${esc(text)}</textarea>
            <div class="scene-word-count ${meta.isWarn ? "warn" : ""}" data-scene="${i}" data-line="${j}">${esc(meta.label)}</div>
          </div>
        </div>`;
    }).join("");
    return `
      <div class="scene-edit">
        <div class="scene-label">${esc(sc.id)}${sc.outro ? " · kết" : ""}</div>
        ${lines}
        <div class="scene-shotcard-wrap">
          <span>🎥 Góc máy điện ảnh:</span>
          <select class="scene-shotcard-select" data-scene="${i}">
            <option value="" ${!curSc ? "selected" : ""}>Mặc định theo bộ dựng</option>
            <optgroup label="Camera Motion (3D & Zoom)">
              <option value="orbit-360" ${curSc === "orbit-360" ? "selected" : ""}>Orbit 360 (Xoay 3D quanh sản phẩm)</option>
              <option value="zoom-in-punch" ${curSc === "zoom-in-punch" ? "selected" : ""}>Punch Zoom (Zoom giật 1.25x vào chi tiết)</option>
              <option value="pan-horizontal" ${curSc === "pan-horizontal" ? "selected" : ""}>Pan Cinematic (Lia ngang điện ảnh)</option>
              <option value="terminal-3d" ${curSc === "terminal-3d" ? "selected" : ""}>Terminal 3D Tilt (Nghiêng 3D công nghệ)</option>
              <option value="macro-lens" ${curSc === "macro-lens" ? "selected" : ""}>Macro Close-up (Cận cảnh bề mặt)</option>
            </optgroup>
            <optgroup label="Transitions (Chuyển cảnh)">
              <option value="glitch-halftone" ${curSc === "glitch-halftone" ? "selected" : ""}>Glitch Halftone (Nhiễu hạt comic)</option>
              <option value="whip-pan" ${curSc === "whip-pan" ? "selected" : ""}>Whip Pan Blur (Gạt nhanh chuyển cảnh)</option>
              <option value="zoom-through" ${curSc === "zoom-through" ? "selected" : ""}>Zoom Through (Đâm xuyên tiêu đề)</option>
              <option value="split-reveal" ${curSc === "split-reveal" ? "selected" : ""}>Split Reveal (Tách đôi khung hình)</option>
            </optgroup>
            <optgroup label="Kinetic Typography (Chữ nảy)">
              <option value="kinetic-pop" ${curSc === "kinetic-pop" ? "selected" : ""}>Kinetic Pop (Chữ nảy lò xo theo voice)</option>
              <option value="masked-headline" ${curSc === "masked-headline" ? "selected" : ""}>Masked Reveal (Tiêu đề trồi từ dải màu)</option>
              <option value="typewriter-glow" ${curSc === "typewriter-glow" ? "selected" : ""}>Typewriter Glow (Gõ chữ con trỏ sáng)</option>
              <option value="stat-counter" ${curSc === "stat-counter" ? "selected" : ""}>Animated Counter (Số liệu nhảy số)</option>
            </optgroup>
            <optgroup label="Hooks & CTAs (Đầu & Cuối)">
              <option value="stop-scroll-badge" ${curSc === "stop-scroll-badge" ? "selected" : ""}>Stop-scroll Badge (Tem cảnh báo mở đầu)</option>
              <option value="blueprint-reveal" ${curSc === "blueprint-reveal" ? "selected" : ""}>Blueprint Wireframe (Khung dây kỹ thuật)</option>
              <option value="card-stack-cta" ${curSc === "card-stack-cta" ? "selected" : ""}>Card Stack CTA (Bộ thẻ gập kêu gọi)</option>
              <option value="pulse-button" ${curSc === "pulse-button" ? "selected" : ""}>Pulse Action (Nút bấm phát xung nhịp)</option>
            </optgroup>
          </select>
        </div>
      </div>`;
  }).join("");
  const isTech = p.kit === "tech";
  const isExplainer = p.kit === "explainer";
  const isPromo = p.kit === "product-promo";
  const lede = isTech
    ? "Bộ dựng Tech brief: mỗi số liệu và khẳng định phải dẫn nguồn; một ý rõ ràng cho mỗi cảnh; nêu chứng cứ trước khi kết luận."
    : isExplainer
      ? "Bộ dựng Explainer AI: chỉ dùng nhạc nền, không lồng tiếng hay phụ đề; bạn sửa file script.json trong thư mục dự án (mở Bản chuyên sâu)."
      : isPromo
        ? "Bộ dựng Product promo: chỉ dùng nhạc nền, dài 15–25 giây cho 1–6 món đồ của một cửa hàng; điền thông tin vào data/product.json (mở Bản chuyên sâu)."
        : p.kit === "farm"
          ? "Bộ dựng Farm market: một sản phẩm, một câu chuyện mộc; câu dưới 12 từ, số tiền đọc thành chữ, dùng ảnh chụp thật của người bán."
          : `Bộ dựng ${KIT_LABEL[p.kit] || p.kit}: mỗi video truyền tải một ý chính; mọi con số trên hình phải đối chiếu được trong data/facts.md.`;
  const kitRules = isTech
    ? [
        "Mỗi con số và bảng biểu đều phải ghi nguồn dẫn cụ thể bên dưới.",
        "Cấu trúc 6–8 cảnh: đặt vấn đề → phân tích cấu trúc → dẫn chứng số liệu → so sánh thực tế → giới hạn → kết luận.",
        "Không tự suy diễn số liệu khi chưa có tài liệu đối chiếu.",
      ]
    : isExplainer
      ? [
          "Chỉnh sửa kịch bản trực tiếp trong file script.json của dự án.",
          "Video chỉ dùng nhạc nền và hình vẽ nét chì, không có lời đọc hay phụ đề.",
          "Kiểm tra từng khung hình phác thảo ở bước sau rồi mới xuất video hoàn chỉnh.",
        ]
      : isPromo
        ? [
            "Điền thông tin 1–6 sản phẩm vào data/product.json (tên món, giá niêm yết, ảnh chụp, số liên hệ).",
            "Dựng theo nhịp trống 120 nhịp/phút, không lồng tiếng.",
            "Kiểm tra kỹ bảng giá và số liên hệ trước khi bấm xuất file.",
          ]
        : p.kit === "farm"
        ? [
            "Mỗi cảnh một ý ngắn (dưới 12 từ), giá tiền đọc rõ bằng chữ (ví dụ: hai trăm năm mươi nghìn đồng).",
            "Thứ tự các cảnh: mở đầu thu hút → nhãn mác → hình chụp thật → cách dùng → bảo quản → giá bán.",
            "Chỉ dùng ảnh thật tự chụp, không cam kết quá đà hoặc bịa đặt công dụng chữa bệnh.",
          ]
        : [
            "Giữ đúng thứ tự phân cảnh theo quy chuẩn của bộ dựng; mỗi video chỉ dùng một kit.",
            "Mọi con số và lời khẳng định trên hình phải đối chiếu được trong data/facts.md (có link và ngày).",
            "Không hứa hẹn kết quả tuyệt đối; phân cảnh so sánh cuối cùng luôn là điều kiện áp dụng.",
          ];
  $("#panel").innerHTML = `
    <h2>Kịch bản — ${esc(KIT_LABEL[p.kit] || p.kit)}</h2>
    <p class="section-lede">${esc(lede)} Lời thoại bên dưới sẽ được đọc thành tiếng và hiển thị thành phụ đề.</p>
    <ul class="kit-rules">
      ${kitRules.map((x) => `<li>${esc(x)}</li>`).join("")}
    </ul>
    ${quality?.mode === "auto-draft" ? `<div class="notice red" style="margin-bottom:16px">Đây là <b>kịch bản nháp tự động</b> từ mô tả ban đầu — câu chữ còn thô. Bạn hãy đọc lại và chỉnh sửa lời thoại bên dưới trước khi chuyển sang dựng. <a href="/advanced.html?project=${p.id}">Mở bản chuyên sâu</a></div>` : ""}
    <div class="form-block">
      <h3>Thông tin chung</h3>
      <div class="field-row">
        <div class="field"><label for="c-title">Tiêu đề video</label><input id="c-title" type="text" value="${esc(script.title || "")}" /></div>
        <div class="field"><label for="c-voice">Giọng đọc</label><select id="c-voice">${options}</select></div>
      </div>
    </div>
    <div class="form-block">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="margin:0">Lời thoại từng cảnh</h3>
        <button class="btn small btn-ai" id="ai-refine-btn" type="button" title="Dùng Gemma 4 local để rút gọn câu > 12 từ và chuyển số sang chữ">⚡ AI tối ưu kịch bản (Gemma 4)</button>
      </div>
      ${scenes || `<div class="media-empty">Kịch bản chưa có cảnh nào. Bấm 'Bản chuyên sâu' để tạo cảnh mới.</div>`}
    </div>
    <div class="form-block">
      <h3>Tư liệu nguồn và số liệu gốc</h3>
      <p class="hint" style="margin-bottom:8px">Ghi rõ giá bán, nguồn gốc xuất xứ, số hotline hoặc link bài viết gốc để đối chiếu khi duyệt.</p>
      <textarea id="c-facts" rows="8">${esc(facts || "")}</textarea>
    </div>
    <div class="panel-actions">
      <button class="btn btn-primary" id="save-content" type="button">Lưu kịch bản</button>
      <button class="btn" id="back-media" type="button">Quay lại</button>
      <div class="spacer"></div>
      <button class="btn btn-primary" id="to-build" type="button">Tiếp tục: Dựng bản nháp</button>
    </div>
    <div id="content-note" class="validation-note"></div>`;

  $("#back-media").addEventListener("click", () => setPhase(1));
  $("#to-build").addEventListener("click", async () => {
    try {
      await saveContent();
      setPhase(3);
    } catch (err) {
      const n = $("#content-note");
      n.className = "validation-note error";
      n.textContent = err.message;
    }
  });
  $("#save-content").addEventListener("click", async () => {
    try {
      await saveContent();
      const n = $("#content-note");
      n.className = "validation-note ok";
      n.textContent = "Đã lưu kịch bản thành công.";
    } catch (err) {
      const n = $("#content-note");
      n.className = "validation-note error";
      n.textContent = err.message;
    }
  });

  // Đếm từ và ước tính thời lượng thời gian thực cho từng ô thoại
  document.querySelectorAll("#panel textarea[data-scene]").forEach((ta) => {
    ta.addEventListener("input", () => {
      const i = ta.dataset.scene;
      const j = ta.dataset.line;
      const countEl = document.querySelector(`.scene-word-count[data-scene="${i}"][data-line="${j}"]`);
      if (countEl) {
        const meta = wordMeta(ta.value);
        countEl.textContent = meta.label;
        countEl.className = `scene-word-count ${meta.isWarn ? "warn" : ""}`;
      }
    });
  });

  document.querySelectorAll("#panel .scene-shotcard-select").forEach((sel) => {
    sel.addEventListener("change", async (e) => {
      const sceneIndex = Number(e.target.dataset.scene);
      const shotcardId = e.target.value;
      try {
        await api(`/api/projects/${state.project.id}/scene-shotcard`, {
          method: "PUT",
          body: JSON.stringify({ sceneIndex, shotcardId }),
        });
        const note = $("#content-note");
        if (note) {
          note.className = "validation-note ok";
          note.textContent = `Đã gắn góc máy [${shotcardId || "mặc định"}] cho cảnh ${sceneIndex + 1}.`;
        }
      } catch (err) {
        logLine(`Lỗi gắn shot card: ${err.message}`, "error");
      }
    });
  });

  // Nút AI tối ưu kịch bản bằng Gemma 4 local
  const refineBtn = $("#ai-refine-btn");
  if (refineBtn) {
    refineBtn.addEventListener("click", async () => {
      const origText = refineBtn.textContent;
      refineBtn.disabled = true;
      refineBtn.textContent = "Đang tối ưu bằng Gemma 4...";
      const note = $("#content-note");
      note.className = "validation-note";
      note.textContent = "Gemma 4 đang gọt giũa kịch bản và chuẩn hoá số...";
      try {
        const currentScript = JSON.parse(JSON.stringify(state.edit.script || {}));
        document.querySelectorAll("#panel textarea[data-scene]").forEach((ta) => {
          const i = Number(ta.dataset.scene);
          const j = Number(ta.dataset.line);
          if (currentScript.scenes?.[i]?.lines?.[j]) currentScript.scenes[i].lines[j].text = ta.value;
        });

        const res = await api(`/api/projects/${state.project.id}/refine-script`, {
          method: "POST",
          body: JSON.stringify({ script: currentScript }),
        });

        if (res.script) {
          state.edit.script = res.script;
          (res.script.scenes || []).forEach((sc, i) => {
            (sc.lines || []).forEach((l, j) => {
              const ta = document.querySelector(`textarea[data-scene="${i}"][data-line="${j}"]`);
              if (ta) {
                ta.value = l.text || "";
                const countEl = document.querySelector(`.scene-word-count[data-scene="${i}"][data-line="${j}"]`);
                if (countEl) {
                  const meta = wordMeta(ta.value);
                  countEl.textContent = meta.label;
                  countEl.className = `scene-word-count ${meta.isWarn ? "warn" : ""}`;
                }
              }
            });
          });
          note.className = "validation-note ok";
          note.textContent = res.message || "Đã tối ưu kịch bản thành công bằng Gemma 4 local.";
        }
      } catch (err) {
        note.className = "validation-note error";
        note.textContent = "Không thể tối ưu: " + err.message;
      } finally {
        refineBtn.disabled = false;
        refineBtn.textContent = origText;
      }
    });
  }

  async function saveContent() {
    const script = JSON.parse(JSON.stringify(state.edit.script || {}));
    script.title = $("#c-title").value.trim() || script.title;
    if (script.voice) script.voice = { ...script.voice, voice: $("#c-voice").value };
    else script.voice = { voice: $("#c-voice").value };
    document.querySelectorAll("#panel textarea[data-scene]").forEach((ta) => {
      const i = Number(ta.dataset.scene);
      const j = Number(ta.dataset.line);
      if (script.scenes?.[i]?.lines?.[j]) script.scenes[i].lines[j].text = ta.value;
    });
    const res = await api(`/api/projects/${state.project.id}/edit`, {
      method: "PUT",
      body: JSON.stringify({ script }),
    });
    if (res.validation && !res.validation.ok) {
      throw new Error("Kịch bản còn lỗi: " + res.validation.errors.slice(0, 2).join(" · "));
    }
    await api(`/api/projects/${state.project.id}/facts`, {
      method: "PUT",
      body: JSON.stringify({ content: $("#c-facts").value }),
    });
    state.edit.script = script;
    await refreshProject();
  }
}

function renderRootSchemaContent(p) {
  const isProfile = p.kit === "profile-intro";
  const target = isProfile ? "data/profile.json + data/facts.md" : "script.json (thư mục gốc dự án)";
  const lede = isProfile
    ? "Bộ dựng Profile intro (khổ ngang 16:9): video giới thiệu hồ sơ cá nhân từ website chính chủ, chỉ dùng nhạc nền (không lồng tiếng, không phụ đề)."
    : "Bộ dựng English lesson: video dạy tiếng Anh 60–90 giây, chỉ dùng nhạc nền (không lồng tiếng, không phụ đề).";
  const rules = isProfile
    ? [
        "Khung ngang 1920×1080 (16:9) — nhạc nền theo nhịp 120 BPM, không dùng giọng đọc hay phụ đề.",
        "Điền data/profile.json (câu mở đầu, vai trò, cột mốc, quan điểm, số liệu sự nghiệp) từ website chính chủ.",
        "Mọi số liệu và thành tựu phải có nguồn kiểm chứng ghi rõ trong data/facts.md.",
        "Mở Bản chuyên sâu để chỉnh sửa tệp JSON hoặc chạy lệnh trích xuất tự động từ web.",
      ]
    : [
        "Khung dọc 1080×1920 (9:16) — nhạc nền lo-fi thư giãn, không dùng giọng đọc hay phụ đề.",
        "Chỉnh sửa file script.json trong thư mục dự án (5–7 cảnh: lỗi thường gặp → câu sửa đúng → hội thoại mẫu → câu đố).",
        "Mọi câu sửa và phiên âm IPA phải tra từ điển Cambridge hoặc Oxford (ghi nguồn ở phần kết).",
        "Mở Bản chuyên sâu để chỉnh sửa trực tiếp file script.json.",
      ];

  $("#panel").innerHTML = `
    <h2>Kịch bản — ${esc(KIT_LABEL[p.kit] || p.kit)}</h2>
    <p class="section-lede">${esc(lede)}</p>
    <div class="notice" style="margin-bottom:16px">
      Bộ dựng này dùng cấu trúc dữ liệu riêng, không dùng lồng tiếng hay phụ đề rời thông thường.<br/>
      Tệp cần chỉnh sửa: <b>${esc(target)}</b>.<br/>
      <a href="/advanced.html?project=${encodeURIComponent(p.id)}#edit" class="btn small" style="margin-top:10px;text-decoration:none">Mở bản chuyên sâu để chỉnh sửa ${esc(target.split(" ")[0])}</a>
    </div>
    <div class="form-block">
      <h3>Quy chuẩn của bộ dựng</h3>
      <ul style="padding-left:18px;font-size:13px;line-height:1.6">
        ${rules.map((r) => `<li>${esc(r)}</li>`).join("")}
      </ul>
    </div>
    <div class="panel-actions">
      <button class="btn" id="back-media" type="button">Quay lại</button>
      <div class="spacer"></div>
      <button class="btn btn-primary" id="to-build" type="button">Tiếp tục: Dựng bản nháp</button>
    </div>`;

  $("#back-media").addEventListener("click", () => setPhase(1));
  $("#to-build").addEventListener("click", () => setPhase(3));
}

/* ------------------------------------------------------------ phase 3 */
function gateLabel(gate) {
  const g = gate?.state === "pass" ? "pass" : "stale";
  return `<span class="gate ${g}">${esc(gate?.state === "pass" ? "đã duyệt đạt" : "chờ duyệt")}</span>`;
}

async function phaseBuild() {
  await refreshProject();
  const p = state.project;
  const g = p.gates || {};
  const names = (p.files || []).map(fname);
  const reportA = names.includes("review/content-review.md");
  const reportB = names.includes("review/ui-review.md");
  const pipelineDone = reportA && reportB;
  const frames = names.filter((n) => /^snapshots\/frame-.*\.(png|jpe?g)$/i.test(n)).slice(0, 12);
  const sheet = names.includes("review/ui-contact-sheet.jpg") ? "review/ui-contact-sheet.jpg" : "";
  $("#panel").innerHTML = `
    <h2>Dựng bản nháp</h2>
    <p class="section-lede">Hệ thống sẽ tổng hợp giọng đọc, canh nhịp chữ, ghép nhạc nền và dựng từng khung hình nháp. Bạn hãy xem kỹ từng khung ảnh trước khi bấm duyệt để xuất video.</p>
    <div class="form-block">
      <h3>Khung hình bản nháp</h3>
      <div class="gate-row">${gateLabel(g.A)}${gateLabel(g.B)}</div>
      ${frames.length ? `
        <p class="hint" style="margin-top:10px">Bản nháp: Đã dựng ${frames.length} khung hình mẫu. Bấm vào ảnh để xem kích thước lớn.</p>
        <div class="draft-frames">${frames.map((name, i) => `<a href="/api/projects/${p.id}/file?path=${encodeURIComponent(name)}" target="_blank"><img src="/api/projects/${p.id}/file?path=${encodeURIComponent(name)}" alt="khung ${i + 1}" loading="lazy" onerror="this.remove()" /></a>`).join("")}</div>
        ${sheet ? `<p class="hint" style="margin-top:8px"><a href="/api/projects/${p.id}/file?path=${encodeURIComponent(sheet)}" target="_blank">Xem bảng tổng hợp toàn bộ khung hình (contact sheet)</a></p>` : ""}
      ` : `<p class="hint" style="margin-top:10px">Sau khi bấm <b>Dựng bản nháp</b>, các khung hình mẫu sẽ hiện ở đây để bạn kiểm tra trước khi duyệt.</p>`}
      <p class="hint">${pipelineDone ? "Người duyệt ghi rõ tên — đây là bước con người xác nhận bằng mắt, không để máy tự duyệt." : "Cần bấm dựng bản nháp trước để có khung hình đối chiếu và báo cáo kiểm tra."}</p>
      <div class="field" style="max-width:340px;margin-top:10px"><label for="reviewer">Người duyệt</label><input id="reviewer" type="text" value="Chủ dự án" /></div>
      <div class="panel-actions">
        <button class="btn btn-primary" id="build-btn" type="button">${reportA ? "Dựng lại bản nháp" : "Dựng bản nháp"}</button>
        <button class="btn" id="approve-btn" type="button" ${pipelineDone ? "" : "disabled"}>Tôi đã xem kỹ — Duyệt bản dựng này</button>
        <button class="btn btn-capcut" id="capcut-build-btn" type="button">🎬 Xuất sang CapCut</button>
        <button class="btn" id="back-content" type="button">Sửa lại kịch bản</button>
      </div>
      <div class="progress" id="progress" ${state.job ? "" : "hidden"}></div>
    </div>
    <div class="form-block">
      <h3>Xuất video hoàn chỉnh</h3>
      <p class="hint">Sau khi duyệt xong bản nháp, bấm xuất để render bản chuẩn 1080×1920 và đóng gói tệp. Quá trình render thường mất từ 1 đến 3 phút.</p>
      <button class="btn btn-primary" id="render-btn" type="button" ${g.A?.verdict && g.B?.verdict ? "" : "disabled"}>Bắt đầu xuất video (1080×1920)</button>
    </div>
    <div id="build-note" class="validation-note"></div>`;

  $("#back-content").addEventListener("click", () => setPhase(2));
  $("#build-btn").addEventListener("click", async () => {
    $("#build-btn").disabled = true;
    logTitle("Đang dựng bản nháp");
    renderProgress([["voice", "Thu giọng đọc"], ["align", "Khớp nhịp phụ đề"], ["music", "Ghép nhạc nền"], ["timeline", "Dựng từng cảnh"], ["snapshots", "Chụp khung kiểm tra"], ["gateA", "Soát nội dung"], ["gateB", "Soát bố cục hình"]]);
    try {
      const job = await api(`/api/projects/${state.project.id}/run`, { method: "POST", body: JSON.stringify({ action: "pipeline", forceVoice: true }) });
      await streamJob(job.job.id, true);
      await refreshProject();
      setPhase(3);
    } catch (err) {
      $("#build-note").className = "validation-note error";
      $("#build-note").textContent = "Dừng: " + err.message;
    } finally {
      $("#build-btn").disabled = false;
    }
  });

  $("#approve-btn").addEventListener("click", async () => {
    const reviewer = ($("#reviewer").value || "Chủ dự án").trim();
    $("#approve-btn").disabled = true;
    try {
      for (const gate of ["A", "B"]) {
        await api(`/api/projects/${state.project.id}/stamp`, {
          method: "POST",
          body: JSON.stringify({ gate, reviewer, verdict: "pass", kind: "human", notes: "Người dùng đã xem kỹ bản dựng và xác nhận đạt chuẩn." }),
        });
      }
      await refreshProject();
      setPhase(3);
      logLine("Đã duyệt bản dựng thành công. Sẵn sàng xuất video hoàn chỉnh.", "ok");
    } catch (err) {
      $("#build-note").className = "validation-note error";
      $("#build-note").textContent = err.message;
    } finally {
      $("#approve-btn").disabled = false;
    }
  });

  $("#render-btn").addEventListener("click", async () => {
    $("#render-btn").disabled = true;
    logTitle("Đang xuất video");
    renderProgress([["render", "Render video chuẩn 1080×1920"], ["deliver", "Đóng gói bàn giao"]], true);
    try {
      const job = await api(`/api/projects/${state.project.id}/run`, { method: "POST", body: JSON.stringify({ action: "render" }) });
      await streamJob(job.job.id, true);
      const deliver = await api(`/api/projects/${state.project.id}/run`, { method: "POST", body: JSON.stringify({ action: "deliver" }) });
      await streamJob(deliver.job.id, true);
      await refreshProject();
      setPhase(4);
    } catch (err) {
      $("#build-note").className = "validation-note error";
      $("#build-note").textContent = "Dừng: " + err.message;
    } finally {
      $("#render-btn").disabled = false;
    }
  });

  const capcutBuild = $("#capcut-build-btn");
  if (capcutBuild) {
    capcutBuild.addEventListener("click", () => triggerCapCutExport(capcutBuild, $("#build-note")));
  }
}

async function triggerCapCutExport(btn, noteEl) {
  const origText = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Đang đóng gói CapCut...";
  if (noteEl) {
    noteEl.className = "validation-note";
    noteEl.textContent = "Đang tổng hợp timeline, phụ đề và media sang định dạng CapCut / JianYing Pro...";
  }
  try {
    const res = await api(`/api/projects/${state.project.id}/export-capcut`, { method: "POST" });
    if (res.zipPath) {
      const a = document.createElement("a");
      a.href = `/api/projects/${state.project.id}/file?path=${encodeURIComponent(res.zipPath)}&download=1`;
      a.download = `${res.draftName || "capcut-draft"}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (noteEl) {
        noteEl.className = "validation-note ok";
        noteEl.innerHTML = `✓ ${esc(res.message || "Đã xuất xong bản nháp CapCut!")} Tệp zip đã tự động tải về máy. Giải nén và mở trong CapCut/JianYing để biên tập tiếp.`;
      }
      logLine(`Đã xuất bản nháp CapCut: ${res.draftName} (${res.zipPath})`, "ok");
    }
  } catch (err) {
    if (noteEl) {
      noteEl.className = "validation-note error";
      noteEl.textContent = "Lỗi xuất CapCut: " + err.message;
    }
    logLine(`Lỗi xuất CapCut: ${err.message}`, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = origText;
  }
}

function renderProgress(steps, resume = false) {
  const el = $("#progress");
  if (!el) return;
  const rows = (resume ? steps : steps).map(([id, label]) => `<div class="progress-row" data-step="${id}"><span>${esc(label)}</span><span class="state">chờ</span></div>`).join("");
  el.innerHTML = rows;
  el.hidden = false;
}

function markStep(id, st) {
  const row = document.querySelector(`.progress-row[data-step="${id}"] .state`);
  if (row) {
    row.textContent = st === "done" ? "xong" : st === "running" ? "đang chạy" : st === "failed" ? "lỗi" : st;
    row.className = `state ${st}`;
  }
}

/* ------------------------------------------------------------ phase 4 */
async function phasePublish() {
  await refreshProject();
  const p = state.project;
  const hasVideo = !!p.hasVideo;
  const outs = (p.files || []).map(fname).filter((name) => name.startsWith("out/"));
  const link = (name, label) => `<a href="/api/projects/${p.id}/file?path=${encodeURIComponent(name)}" target="_blank" rel="noreferrer">${esc(label)}</a>`;
  $("#panel").innerHTML = `
    <h2>Bàn giao file xuất</h2>
    <p class="section-lede">Video dọc chuẩn 1080×1920, tệp phụ đề rời (.srt), ảnh bìa đăng mạng và bảng kiểm tra kỹ thuật đã sẵn sàng để tải về.</p>
    ${hasVideo ? `<div class="video-frame"><video controls playsinline src="/api/projects/${p.id}/video"></video></div>
      <div class="asset-links">${outs.filter((name) => /\.(mp4|jpg|png|srt|txt)$/.test(name)).map((name) => link(name, name.split("/").pop())).join("")}</div>` : `<div class="media-empty">Chưa có video hoàn chỉnh. Hãy quay lại bước dựng bản nháp.</div>`}
    <div class="form-block">
      <h3>Nghiệm thu bản cuối</h3>
      <p class="hint">Xem video một lượt từ đầu đến cuối rồi bấm xác nhận để lưu tên người duyệt vào hồ sơ.</p>
      <div class="panel-actions">
        <div class="field" style="max-width:300px;margin:0"><label for="reviewer-c">Người duyệt</label><input id="reviewer-c" type="text" value="Chủ dự án" /></div>
        <button class="btn" id="approve-final" type="button" ${hasVideo ? "" : "disabled"}>Xác nhận nghiệm thu bản cuối</button>
        <button class="btn btn-capcut" id="capcut-export-btn" type="button">🎬 Tải bản nháp CapCut / JianYing</button>
        <button class="btn" id="back-build" type="button">Quay lại dựng nháp</button>
      </div>
      <div id="publish-note" class="validation-note"></div>
    </div>`;
  $("#back-build").addEventListener("click", () => setPhase(3));
  const capcutPub = $("#capcut-export-btn");
  if (capcutPub) {
    capcutPub.addEventListener("click", () => triggerCapCutExport(capcutPub, $("#publish-note")));
  }
  $("#approve-final").addEventListener("click", async () => {
    try {
      await api(`/api/projects/${state.project.id}/stamp`, {
        method: "POST",
        body: JSON.stringify({ gate: "C", reviewer: ($("#reviewer-c").value || "Chủ dự án").trim(), verdict: "pass", kind: "human", notes: "Người dùng xem lại toàn bộ video và xác nhận nghiệm thu." }),
      });
      const n = $("#publish-note");
      n.className = "validation-note ok";
      n.textContent = "Đã lưu biên bản nghiệm thu bản cuối.";
    } catch (err) {
      const n = $("#publish-note");
      n.className = "validation-note error";
      n.textContent = err.message;
    }
  });
}

/* ------------------------------------------------------------ jobs/log */
function logTitle(title) {
  const box = $("#log-lines");
  if (box) box.textContent = "";
  $("#log").classList.remove("collapsed");
  $("#log-toggle").textContent = "Thu gọn";
  $("#log-toggle").setAttribute("aria-expanded", "true");
  logLine(title, "title");
}
function logLine(line, kind = "") {
  const box = $("#log-lines");
  if (!box) return;
  const span = document.createElement("span");
  span.style.display = "block";
  if (kind === "error") span.style.color = "var(--brick)";
  if (kind === "ok") span.style.color = "var(--forest)";
  if (kind === "title") span.style.fontWeight = "600";
  span.textContent = line;
  box.appendChild(span);
  box.scrollTop = box.scrollHeight;
}
$("#log-toggle").addEventListener("click", () => {
  const log = $("#log");
  log.classList.toggle("collapsed");
  const collapsed = log.classList.contains("collapsed");
  $("#log-toggle").textContent = collapsed ? "Mở" : "Thu gọn";
  $("#log-toggle").setAttribute("aria-expanded", String(!collapsed));
});

function streamJob(jobId, withProgress = false) {
  return new Promise((resolve, reject) => {
    if (state.es) state.es.close();
    const es = new EventSource(`/api/jobs/${jobId}/stream`);
    state.es = es;
    es.addEventListener("log", (ev) => {
      const e = JSON.parse(ev.data);
      logLine(e.line, e.stream === "error" ? "error" : e.stream === "system" ? "" : "");
      if (withProgress && e.line) {
        if (/voice|Voice/.test(e.line)) markStep("voice", "running");
        if (/align|Align/.test(e.line)) markStep("voice", "done"), markStep("align", "running");
        if (/music|Music/.test(e.line)) markStep("align", "done"), markStep("music", "running");
        if (/timeline|Timeline/.test(e.line)) markStep("music", "done"), markStep("timeline", "running");
        if (/snapshot|Ảnh kiểm tra/.test(e.line)) markStep("timeline", "done"), markStep("snapshots", "running");
        if (/gate A|Kiểm tra nội dung/.test(e.line)) markStep("snapshots", "done"), markStep("gateA", "running");
        if (/gate B|Gate B/.test(e.line)) markStep("gateA", "done"), markStep("gateB", "running");
        if (/render/i.test(e.line)) markStep("render", "running");
        if (/deliver|Đóng gói/i.test(e.line)) markStep("render", "done"), markStep("deliver", "running");
      }
    });
    es.addEventListener("done", async (ev) => {
      const payload = JSON.parse(ev.data);
      es.close();
      state.es = null;
      if (withProgress) {
        document.querySelectorAll(".progress-row").forEach((r) => {
          const s = r.querySelector(".state");
          if (s && s.textContent !== "lỗi") { s.textContent = "xong"; s.className = "state done"; }
        });
      }
      if (payload.state === "done") resolve(payload);
      else reject(new Error(payload.error || "Tác vụ gặp lỗi khi thực hiện"));
    });
    es.onerror = () => {
      es.close();
      state.es = null;
      reject(new Error("Mất kết nối với máy chủ xử lý"));
    };
  });
}

/* ------------------------------------------------------- 3D Showcase */
async function init3DShowcase() {
  const stage = document.getElementById("threejs-canvas-stage");
  if (!stage) return;

  // Đảm bảo class ThreeJsViewer đã sẵn sàng
  let ViewerClass = window.ThreeJsViewer;
  if (!ViewerClass) {
    try {
      const mod = await import("./components/ThreeJsViewer.js");
      ViewerClass = mod.ThreeJsViewer;
    } catch {
      for (let i = 0; i < 30; i++) {
        if (window.ThreeJsViewer) {
          ViewerClass = window.ThreeJsViewer;
          break;
        }
        await new Promise((r) => setTimeout(r, 100));
      }
    }
  }

  if (!ViewerClass) {
    console.warn("Không thể nạp ThreeJsViewer");
    return;
  }

  // Khởi tạo viewer không hiển thị toolbar nội bộ trùng lặp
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

  const badge = document.getElementById("stage-preset-label");
  const updateBadge = (name) => {
    if (badge) badge.textContent = `${name.toUpperCase()} · $0 API`;
  };

  // Thông số SKU in 3D theo preset (P3 R&D in 3D)
  const SKU_DATA = {
    "hard-case": {
      sku: "SKU: P3-CASE-220",
      name: "Vali Chống Sốc Chuyên Dụng",
      desc: "Khung vỏ chịu lực dạng hộp kín có gân gia cường, ngàm đôi snap-fit và rãnh gioăng chống ẩm TPU.",
      status: "R&D In 3D Sẵn Sàng",
      dim: "220 × 160 × 85 mm",
      material: "PETG Chịu Va Đập",
      time: "6h 45m (0.2mm layer)",
      cogs: "340g · $0 API / 85.000₫",
    },
    "tech-gadget": {
      sku: "SKU: P3-IOT-095",
      name: "Thiết Bị IoT Edge Thông Minh",
      desc: "Vỏ bảo vệ bo mạch vi điều khiển, khe thoát nhiệt đối lưu và ngàm cài ray DIN 35mm tiêu chuẩn.",
      status: "R&D In 3D Sẵn Sàng",
      dim: "95 × 65 × 28 mm",
      material: "PLA Nhám (Matte PLA)",
      time: "2h 15m (0.2mm layer)",
      cogs: "68g · $0 API / 18.000₫",
    },
    "cosmetic-bottle": {
      sku: "SKU: P3-BTL-140",
      name: "Chai Mỹ Phẩm Bơm Chân Không",
      desc: "Kết cấu chai mỹ phẩm vòi bơm định lượng Airless Pump chống oxy hoá dung dịch, in SLA quang hoá.",
      status: "R&D In 3D Sẵn Sàng",
      dim: "45 × 45 × 140 mm",
      material: "Resin SLA (Clear / Tough)",
      time: "3h 10m (0.05mm layer)",
      cogs: "95g · $0 API / 45.000₫",
    },
    "parametric-crystal": {
      sku: "SKU: P3-CRY-110",
      name: "Khối Tinh Thể Tham Số Voronoi",
      desc: "Hình học đa diện tham số đa tầng kết hợp tán sắc Voronoi, in sợi PLA Silk lưỡng sắc cao cấp.",
      status: "R&D In 3D Sẵn Sàng",
      dim: "80 × 80 × 110 mm",
      material: "PLA Silk (Dual-color)",
      time: "4h 00m (0.16mm layer)",
      cogs: "145g · $0 API / 38.000₫",
    },
  };

  let currentPreset = "hard-case";

  const updateSkuCard = (presetId) => {
    const data = SKU_DATA[presetId] || SKU_DATA["hard-case"];
    const skuCode = document.getElementById("sku-code");
    const skuTitle = document.getElementById("sku-title");
    const skuDesc = document.getElementById("sku-desc");
    const skuStatus = document.getElementById("sku-status");
    const skuDim = document.getElementById("sku-dim");
    const skuMaterial = document.getElementById("sku-material");
    const skuTime = document.getElementById("sku-time");
    const skuCogs = document.getElementById("sku-cogs");

    if (skuCode) skuCode.textContent = data.sku;
    if (skuTitle) skuTitle.textContent = data.name;
    if (skuDesc) skuDesc.textContent = data.desc;
    if (skuStatus) skuStatus.textContent = data.status;
    if (skuDim) skuDim.textContent = data.dim;
    if (skuMaterial) skuMaterial.textContent = data.material;
    if (skuTime) skuTime.textContent = data.time;
    if (skuCogs) skuCogs.textContent = data.cogs;
  };

  const handleExportSchematic = async (btn) => {
    const origHtml = btn ? btn.innerHTML : "";
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span>⏳ Đang xuất SVG...</span>`;
    }
    try {
      const url = `/api/schematic/preset/${encodeURIComponent(currentPreset)}?download=1`;
      const link = document.createElement("a");
      link.href = url;
      link.download = `${currentPreset}-schematic-1080x1920.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Lỗi xuất bản vẽ kỹ thuật:", err);
      alert("Không thể tải bản vẽ kỹ thuật: " + err.message);
    } finally {
      if (btn) {
        setTimeout(() => {
          btn.disabled = false;
          btn.innerHTML = origHtml;
        }, 800);
      }
    }
  };

  // Nút chọn Preset
  const chips = document.querySelectorAll(".preset-chip");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const preset = chip.dataset.preset;
      currentPreset = preset;
      viewer.loadPreset(preset);
      updateBadge(preset);
      updateSkuCard(preset);
    });
  });

  // Nút xuất bản vẽ kỹ thuật Schematic SVG
  const exportBtn = document.getElementById("btn-export-schematic");
  if (exportBtn) {
    exportBtn.addEventListener("click", () => handleExportSchematic(exportBtn));
  }

  const cardExportBtn = document.getElementById("btn-card-export-schematic");
  if (cardExportBtn) {
    cardExportBtn.addEventListener("click", () => handleExportSchematic(cardExportBtn));
  }

  // Nút xoay tự động Auto-Rotate
  const rotBtn = document.getElementById("btn-3d-rotate");
  if (rotBtn) {
    rotBtn.addEventListener("click", () => {
      viewer.options.autoRotate = !viewer.options.autoRotate;
      rotBtn.classList.toggle("active", viewer.options.autoRotate);
    });
  }

  // Nút bật/tắt Wireframe
  const wireBtn = document.getElementById("btn-3d-wireframe");
  if (wireBtn) {
    wireBtn.addEventListener("click", () => {
      viewer.options.wireframe = !viewer.options.wireframe;
      wireBtn.classList.toggle("active", viewer.options.wireframe);
      viewer.loadPreset(viewer.options.preset);
    });
  }

  // Nút đặt lại góc nhìn Reset Camera
  const resetBtn = document.getElementById("btn-3d-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      viewer.rotation = { x: 0.1, y: 0 };
      if (viewer.currentModelGroup) {
        viewer.currentModelGroup.rotation.set(0.1, 0, 0);
      }
      if (viewer.camera) {
        viewer.camera.position.set(0, 1.2, viewer.options.cameraDistance);
      }
    });
  }

  // Chọn màu điểm nhấn (Accent Colors: Mint / Gold / Cyber)
  const dots = document.querySelectorAll(".color-dot");
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      dots.forEach((d) => d.classList.remove("active"));
      dot.classList.add("active");
      const color = dot.dataset.color;
      viewer.options.accentColor = color;
      viewer.loadPreset(viewer.options.preset);
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init3DShowcase);
} else {
  init3DShowcase();
}

