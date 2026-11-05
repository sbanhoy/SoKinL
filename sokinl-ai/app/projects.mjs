// Project discovery + metadata for the SoKinL AI kits.
import { readdirSync, readFileSync, statSync, existsSync, mkdirSync, writeFileSync, cpSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { KITS, KIT_LIST, HIDDEN_KITS, kitForSkill, skillDir, kitAspect, MUSIC_ONLY_KITS, ROOT_SCRIPT_KITS } from "./kits.mjs";

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
export const STUDIO_DIR = path.resolve(APP_DIR, "..");
export const WORKSPACE = process.env.SOKINL_WORKSPACE
  ? path.resolve(process.env.SOKINL_WORKSPACE)
  : path.resolve(STUDIO_DIR, "..");

const readJson = (p, fallback = null) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};
const statSafe = (p) => {
  try {
    return statSync(p);
  } catch {
    return null;
  }
};
const isDir = (p) => {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
};
const listFiles = (dir, prefix = "", depth = 1) => {
  const out = [];
  if (!isDir(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const full = path.join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    const st = statSafe(full);
    if (!st) continue;
    if (st.isDirectory()) {
      if (depth > 1) out.push(...listFiles(full, rel, depth - 1));
    } else out.push({ name: rel, size: st.size, mtime: st.mtime.toISOString() });
  }
  return out;
};

export function safeProjectDir(id) {
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(id)) throw Object.assign(new Error("project id không hợp lệ"), { status: 400 });
  const dir = path.join(WORKSPACE, id);
  if (path.dirname(dir) !== WORKSPACE) throw Object.assign(new Error("project ngoài workspace"), { status: 400 });
  if (!isDir(dir)) throw Object.assign(new Error(`không thấy project ${id}`), { status: 404 });
  return dir;
}

export function projectFiles(dir) {
  const set = new Set();
  const walk = (rel, depth = 3) => {
    const full = path.join(dir, rel);
    if (!isDir(full) || depth <= 0) return;
    for (const name of readdirSync(full)) {
      if (name.startsWith(".") || name === "node_modules") continue;
      const r = `${rel}/${name}`;
      const st = statSafe(path.join(dir, r));
      if (!st) continue;
      set.add(r);
      if (st.isDirectory()) walk(r, depth - 1);
    }
  };
  // assets needs depth 3: music beds live at assets/audio/music/bgm-raw.mp3, and the kit's optional
  // "music" step is gated on that exact path — at depth 2 it never matched, so every build skipped
  // arrange-music and died at build-timeline with "missing music … bgm.flac" (2026-10-30).
  for (const rel of ["data", "assets", "scripts-local", "review", "renders", "out", "snapshots"]) walk(rel, rel === "assets" ? 3 : 2);
  // Explainer projects keep their source files at the project root (no data/ dir).
  if (existsSync(path.join(dir, "explainer-engine.js"))) {
    for (const rel of ["script.json", "theme.css", "theme.js", "palette.css", "project-data.js", "index.html"]) {
      if (existsSync(path.join(dir, rel))) set.add(rel);
    }
  }
  return set;
}

export const KIT_MARKER = "sokinl-kit.json";

function detectKit(dir) {
  const theme = readJson(path.join(dir, "data", "theme.json"), {});
  const bySkill = kitForSkill(theme.skill_name);
  if (bySkill) return bySkill;
  // Template-copy kits share the same engine files, so new projects carry an explicit kit marker.
  const marker = readJson(path.join(dir, KIT_MARKER), {});
  if (marker && KITS[marker.kit]) return KITS[marker.kit];
  // Root-level script.json + explainer engine (older explainer projects have no marker).
  if (existsSync(path.join(dir, "explainer-engine.js")) && existsSync(path.join(dir, "script.json"))) return KITS.explainer;
  if (existsSync(path.join(dir, "data", "product.json")) || existsSync(path.join(dir, "data", "product.example.json"))) return KITS["product-promo"];
  if (existsSync(path.join(dir, "data", "facts.example.md"))) return KITS.tech;
  if (existsSync(path.join(dir, "data", "facts.md"))) return KITS.tech;
  return KITS.farm;
}

function detectStyle(dir) {
  try {
    const html = readFileSync(path.join(dir, "index.html"), "utf8");
    const m = html.match(/class="[^"]*\bstyle-([a-z0-9-]+)/);
    if (m) return m[1];
  } catch {}
  return null;
}

function gateState(dir, kit) {
  const rootScript = ROOT_SCRIPT_KITS.has(kit?.id);
  const promo = kit?.id === "product-promo";
  const gates = readJson(path.join(dir, "review", "gates.json"), {}) || {};
  const inputRels = rootScript
    ? ["script.json", "project-data.js", "index.html"]
    : promo
      ? ["data/product.json", "data/timeline.json", "data/profile.json", "index.html"]
      : ["data/script.json", "data/storyboard.json", "data/timeline-config.json", "index.html"];
  const inputs = inputRels
    .map((rel) => statSafe(path.join(dir, rel)))
    .filter(Boolean)
    .map((s) => s.mtimeMs);
  const newestInput = inputs.length ? Math.max(...inputs) : 0;
  const out = {};
  for (const gate of ["A", "B", "C"]) {
    const g = gates[gate];
    if (!g) {
      out[gate] = { state: "missing", reason: "chưa stamp" };
      continue;
    }
    const at = Date.parse(g.at || 0) || 0;
    const stale = newestInput > at + 1000;
    out[gate] = {
      state: g.verdict === "fail" ? "fail" : stale ? "stale" : "pass",
      verdict: g.verdict,
      reviewer: g.reviewer,
      reviewerKind: g.reviewerKind,
      author: g.author,
      at: g.at,
      notes: g.notes,
      reason: stale ? "file nguồn đã đổi sau lần stamp — review lại" : null,
      artifact: g.artifact,
      artifactSha: g.artifactSha,
    };
  }
  return out;
}

function isValidVideo(p) {
  if (!p || typeof p !== "string" || p.endsWith(".partial.mp4")) return false;
  const st = statSafe(p);
  return !!st && st.isFile() && st.size >= 100 * 1024;
}

function pickVideo(dir) {
  const outDir = path.join(dir, "out");
  const rendersDir = path.join(dir, "renders");
  const candidates = [
    path.join(outDir, "master-9x16.mp4"),
    path.join(rendersDir, "master-9x16.mp4"),
  ];
  if (isDir(rendersDir)) {
    for (const name of readdirSync(rendersDir)) {
      if (name.endsWith(".mp4") && !name.endsWith(".partial.mp4") && !name.includes("-social")) {
        candidates.push(path.join(rendersDir, name));
      }
    }
  }
  const found = candidates.find((p) => isValidVideo(p));
  if (!found) {
    if (isDir(rendersDir)) {
      for (const name of readdirSync(rendersDir)) {
        if (name.endsWith("-social.mp4") && !name.endsWith(".partial.mp4")) {
          const full = path.join(rendersDir, name);
          if (isValidVideo(full)) return full;
        }
      }
    }
    return null;
  }
  return found;
}

function explainerDuration(dir) {
  try {
    const js = readFileSync(path.join(dir, "project-data.js"), "utf8");
    const m = js.match(/"duration"\s*:\s*([0-9.]+)/) || js.match(/duration\s*[:=]\s*([0-9.]+)/);
    if (m) return Number(m[1]);
  } catch {}
  return null;
}

export function projectSummary(dir, id) {
  const kit = detectKit(dir);
  const rootScript = ROOT_SCRIPT_KITS.has(kit.id);
  const promo = kit.id === "product-promo";
  const musicOnly = MUSIC_ONLY_KITS.has(kit.id);
  const brand = kit.id === "explainer" ? { name: "SoKinL AI" } : readJson(path.join(dir, "brand.json"), {});
  const script = readJson(path.join(dir, rootScript ? "script.json" : path.join("data", "script.json")), {});
  const board = rootScript ? {} : readJson(path.join(dir, "data", "storyboard.json"), {});
  const timeline = rootScript ? {} : readJson(path.join(dir, "data", "timeline.json"), {});
  const cfg = rootScript ? {} : readJson(path.join(dir, "data", "timeline-config.json"), {});
  const productData = promo ? readJson(path.join(dir, "data", "product.json"), {}) : {};
  const gates = gateState(dir, kit);
  const master = pickVideo(dir);
  const poster = existsSync(path.join(dir, "out", "poster.jpg"))
    ? "out/poster.jpg"
    : existsSync(path.join(dir, "renders", "cover.png"))
      ? "renders/cover.png"
      : existsSync(path.join(dir, "renders", "scene-strip.jpg"))
        ? "renders/scene-strip.jpg"
        : existsSync(path.join(dir, "renders", "contact-sheet.jpg"))
          ? "renders/contact-sheet.jpg"
          : null;
  const rawDir = path.join(dir, "assets", "raw");
  const rawCount = isDir(rawDir) ? readdirSync(rawDir).filter((n) => !n.startsWith(".")).length : 0;
  return {
    id,
    dir,
    kit: kit.id,
    kitName: kit.name,
    sample: /^(test5|demo)-/.test(id) || !!readJson(path.join(dir, "data", "quality.json"), {})?.mode?.includes?.("sample"),
    title: (promo ? (productData.title || productData.shop?.name || productData.products?.[0]?.name) : null) || script.title || board.topic || brand.name || id,
    brand: brand.name || "",
    style: detectStyle(dir) || kit.styleDefault,
    aspect: kitAspect(kit),
    language: script.language || kit.languageDefault,
    voice: musicOnly ? "không voice" : (script.voice?.voice || kit.voiceDefault),
    duration: rootScript ? explainerDuration(dir) : (timeline.duration || cfg.duration || null),
    hasVideo: !!master,
    videoPath: master ? path.relative(dir, master) : null,
    poster,
    gates,
    rawCount,
    facts: existsSync(path.join(dir, "data", "facts.md")),
    updatedAt: statSafe(dir)?.mtime.toISOString() || null,
    status: master ? "rendered" : rootScript ? (existsSync(path.join(dir, "project-data.js")) ? "timeline" : "draft") : (timeline.scenes || timeline.duration) ? "timeline" : "draft",
  };
}

// Danh sách project bị gọi rất nhiều (mỗi lần mở sidebar, sau mỗi job) và mỗi lần gọi phải
// stat/đọc JSON của ~44–200 project ⇒ 152 req/s là trần của một core (đo 2026-11-01).
// Đĩa thay đổi chậm, nên cache 2 giây là đủ tươi cho UI và bỏ hẳn nút cổ chai.
const LIST_TTL_MS = Number(process.env.SOKINL_LIST_TTL_MS || 2000);
let _listCache = { at: 0, data: null };

export function invalidateProjectList() {
  _listCache = { at: 0, data: null };
}

export function listProjects({ fresh = false } = {}) {
  const now = Date.now();
  if (!fresh && _listCache.data && now - _listCache.at < LIST_TTL_MS) return _listCache.data;
  const projects = [];
  for (const name of readdirSync(WORKSPACE)) {
    if (name.startsWith(".") || name === "sokinl-ai") continue;
    const dir = path.join(WORKSPACE, name);
    if (!isDir(dir)) continue;
    const isProject = existsSync(path.join(dir, "data", "theme.json")) || existsSync(path.join(dir, "index.html"));
    if (!isProject) continue;
    try {
      projects.push(projectSummary(dir, name));
    } catch {}
  }
  const out = projects.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  _listCache = { at: now, data: out };
  return out;
}

export function projectDetail(id) {
  const dir = safeProjectDir(id);
  const summary = projectSummary(dir, id);
  const kit = KITS[summary.kit];
  const files = projectFiles(dir);
  const outFiles = listFiles(path.join(dir, "out"));
  const renderFiles = listFiles(path.join(dir, "renders"));
  const reviewFiles = listFiles(path.join(dir, "review")).filter((f) => f.name.endsWith(".md") || f.name.endsWith(".jpg"));
  const rootScript = ROOT_SCRIPT_KITS.has(kit.id);
  const promo = kit.id === "product-promo";
  const musicOnly = MUSIC_ONLY_KITS.has(kit.id);
  const dataFiles = listFiles(path.join(dir, "data")).filter((f) => /\.(json|md)$/.test(f.name));
  const rootFiles = rootScript
    ? ["script.json", "theme.css", "project-data.js", "index.html"]
        .map((name) => {
          const st = statSafe(path.join(dir, name));
          return st ? { name, size: st.size, mtime: st.mtime.toISOString() } : null;
        })
        .filter(Boolean)
    : [];
  const script = readJson(path.join(dir, rootScript ? "script.json" : path.join("data", "script.json")), {});
  const timeline = rootScript ? {} : readJson(path.join(dir, "data", "timeline.json"), {});
  const storyboard = rootScript ? {} : readJson(path.join(dir, "data", "storyboard.json"), {});
  const boardById = new Map((storyboard.scenes || []).map((s) => [s.id, s]));
  const rootScenes = rootScript
    ? (script.scenes || []).map((s, i) => ({
        id: `scene-${i + 1}`,
        index: i + 1,
        type: s.widget?.kind || null,
        label: String(s.title || s.before || ""),
        lines: [s.before, s.after].filter((x) => typeof x === "string" && x.trim()),
        outro: false,
        start: null,
        end: null,
      }))
    : [];
  const promoProduct = promo ? readJson(path.join(dir, "data", "product.json"), readJson(path.join(dir, "data", "product.example.json"), {})) : {};
  const promoScenes = promo
    ? (Array.isArray(timeline.scenes) && timeline.scenes.length
        ? timeline.scenes.map((s, i) => ({
            id: s.id,
            index: i + 1,
            type: s.id.startsWith("card-") ? "card" : s.id,
            label: s.label || s.id,
            lines: [],
            outro: s.id === "finale",
            start: s.start ?? null,
            end: s.duration != null ? Math.round((s.start + s.duration) * 100) / 100 : null,
          }))
        : [
            { id: "open", index: 1, type: "open", label: "Mở đầu", lines: [], outro: false, start: null, end: null },
            ...(promoProduct.products || []).map((p, i) => ({
              id: `card-${i + 1}`,
              index: i + 2,
              type: "card",
              label: p.name || `Sản phẩm ${i + 1}`,
              lines: [p.price, p.kicker].filter(Boolean),
              outro: false,
              start: null,
              end: null,
            })),
            { id: "finale", index: (promoProduct.products || []).length + 2, type: "finale", label: "Kết thúc", lines: [], outro: true, start: null, end: null },
          ])
    : [];
  const scenes = rootScript ? rootScenes : promo ? promoScenes : (script.scenes || []).map((s, i) => {
    const b = boardById.get(s.id) || {};
    const asText = (v) => (typeof v === "string" ? v : v && typeof v === "object" ? v.text || v.title || v.label || "" : "");
    const label =
      asText(b.title) || asText(b.top) || asText(b.label) || asText(b.question) || asText(b.root) || asText(b.word) ||
      (Array.isArray(b.bars) ? `${b.bars.map((x) => asText(x.label)).filter(Boolean).join(" vs ")}` : "") ||
      (Array.isArray(b.steps) ? `${b.steps.length} bước: ${b.steps.map((x) => asText(x.label)).filter(Boolean).join(" → ")}` : "") ||
      (Array.isArray(b.rows) && b.rows.some((r) => "a" in r || "b" in r)
        ? `${b.rows.length} dòng: ${b.rows.map((r) => asText(r.a)).filter(Boolean).slice(0, 2).join(" vs ")}`
        : "") ||
      (Array.isArray(b.rows) ? `${b.rows.length} dòng: ${b.rows.map((x) => asText(x.label)).filter(Boolean).slice(0, 3).join(" · ")}` : "") ||
      (typeof b.src === "string" ? `ảnh: ${b.src.split("/").pop()}` : "") ||
      (Array.isArray(b.children) ? `${b.children.length} nhánh: ${b.children.map((x) => asText(x.title)).filter(Boolean).join(" · ")}` : "") ||
      (Array.isArray(b.parts) ? b.parts.map((x) => asText(x.text)).join("") : "") ||
      "";
    return {
      id: s.id,
      index: i + 1,
      type: b.type || null,
      label: String(label || ""),
      lines: (s.lines || []).map((l) => l.text),
      outro: !!s.outro,
      start: timeline.scenes?.[s.id]?.start ?? null,
      end: timeline.scenes?.[s.id]?.end ?? null,
    };
  });
  return {
    ...summary,
    kitName: kit.name,
    kitSubtitle: kit.subtitle,
    kind: kit.kind,
    aspect: kitAspect(kit),
    musicOnly,
    files: [...files],
    outFiles,
    renderFiles,
    reviewFiles,
    dataFiles: [...rootFiles, ...dataFiles],
    scenes,
    storyboardSceneCount: rootScript ? (script.scenes || []).length : promo ? scenes.length : (storyboard.scenes || []).length,
    captionCount: musicOnly ? 0 : (timeline.captions || []).length,
    steps: kit.steps.map((s) => ({ id: s.id, label: s.label, optional: !!s.optional })),
    notes: kit.notes,
    inputs: kit.inputs,
    outputLength: kit.outputLength,
    styles: kit.styles,
  };
}

export function createProject({ kitId, slug, style, language, voice }) {
  const kit = KITS[kitId];
  if (!kit) throw Object.assign(new Error(`kit "${kitId}" không có`), { status: 400 });
  // Kit chưa có khung tạo project: báo rõ đang hoàn thiện thay vì 500 "Cannot find module".
  if (HIDDEN_KITS.has(kitId)) throw Object.assign(new Error(`kit "${kitId}" đang hoàn thiện bộ khung tạo project — chọn kiểu khác, hoặc thử lại sau`), { status: 409 });
  if (!/^[a-z0-9][a-z0-9-]{0,60}$/.test(slug || "")) throw Object.assign(new Error("slug phải kebab-case: chỉ a-z, 0-9, dấu -"), { status: 400 });
  const target = path.join(WORKSPACE, slug);
  if (existsSync(target)) throw Object.assign(new Error(`${slug} đã tồn tại`), { status: 409 });
  const styleId = style || kit.styleDefault;
  if (!kit.styles.some((s) => s.id === styleId)) throw Object.assign(new Error(`style "${styleId}" không có trong kit ${kit.id}`), { status: 400 });

  // Kit-copy kits (dựng thẳng trong workspace `kits/kit-<id>`): chính thư mục kit là project mẫu.
  // Copy bỏ renders/snapshots/out và media nặng; giữ index.html, data/, scenes/, scripts/, runtime/.
  if (kit.createMode === "kit-copy") {
    const src = skillDir(kit);
    if (!existsSync(src)) throw Object.assign(new Error(`kit ${kit.id}: không thấy thư mục nguồn ${src}`), { status: 500 });
    // Chỉ bỏ thứ sinh ra trong lúc dựng (renders/snapshots/out) và bản ghi tạm (audio/vo, raw).
    // Giữ assets/audio/music: bgm.flac là nhạc nền kit đã có phép, build-timeline đọc thẳng.
    const SKIP_DIR = /(^|\/)(renders|snapshots|out|node_modules|\.git|raw|vo)(\/|$)/;
    cpSync(src, target, {
      recursive: true,
      filter: (from) => {
        const rel = path.relative(src, from).split(path.sep).join("/");
        if (!rel) return true;
        if (SKIP_DIR.test(rel)) return false;
        if (/^assets\/audio\/(vo|raw)(\/|$)/.test(rel)) return false;
        return true;
      },
    });
    try {
      const scriptPath = path.join(target, "data", "script.json");
      const s = JSON.parse(readFileSync(scriptPath, "utf8"));
      s.language = language || kit.languageDefault;
      writeFileSync(scriptPath, JSON.stringify(s, null, 2) + "\n");
    } catch {}
    try {
      const themePath = path.join(target, "data", "theme.json");
      const t = JSON.parse(readFileSync(themePath, "utf8"));
      const ids = (t.styles || []).map((x) => (typeof x === "string" ? x : x.id));
      if (ids.includes(styleId)) t.defaultStyle = styleId;
      writeFileSync(themePath, JSON.stringify(t, null, 2) + "\n");
    } catch {}
    writeFileSync(path.join(target, KIT_MARKER), JSON.stringify({ kit: kit.id, aspect: kitAspect(kit) }, null, 2) + "\n");
    invalidateProjectList();
    return Promise.resolve({ ok: true, project: projectSummary(target, slug), log: `kit copied from ${path.basename(src)} → ${slug}` });
  }

  // Template-copy kits (explainer, english-learning) ship a ready project template: copy it as-is.
  if (kit.createMode === "template-copy") {
    cpSync(path.join(skillDir(kit), "template"), target, { recursive: true });
    try {
      const scriptPath = path.join(target, "script.json");
      const s = JSON.parse(readFileSync(scriptPath, "utf8"));
      s.language = language || kit.languageDefault;
      writeFileSync(scriptPath, JSON.stringify(s, null, 2) + "\n");
    } catch {}
    writeFileSync(path.join(target, KIT_MARKER), JSON.stringify({ kit: kit.id, aspect: kitAspect(kit) }, null, 2) + "\n");
    invalidateProjectList();
    return Promise.resolve({ ok: true, project: projectSummary(target, slug), log: `template copied → ${slug}` });
  }

  const args = [
    path.join(skillDir(kit), "scripts", "new-project.mjs"),
    target,
    `--style=${styleId}`,
    `--language=${language || kit.languageDefault}`,
  ];
  if (voice) args.push(`--voice=${voice}`);
  return new Promise((resolve, reject) => {
    execFile("node", args, { cwd: WORKSPACE, timeout: 120000 }, (err, stdout, stderr) => {
      if (err) return reject(Object.assign(new Error(`new-project lỗi: ${stderr || stdout || err.message}`), { status: 500 }));
      // profile-intro keeps its look in data/profile.json (its theme has no style presets for new-project).
      if (kit.id === "profile-intro") applyProfileStyle(target, styleId);
      invalidateProjectList();
      resolve({ ok: true, project: projectSummary(target, slug), log: String(stdout).trim() });
    });
  });
}

function applyProfileStyle(dir, styleId) {
  try {
    const file = path.join(dir, "data", "profile.json");
    const profile = JSON.parse(readFileSync(file, "utf8"));
    profile.style = styleId;
    writeFileSync(file, JSON.stringify(profile, null, 2) + "\n");
  } catch {}
}

const FILENAME_MAX_BYTES = 200;

// Tên file người dùng gửi lên phải đi qua được tên tiếng Việt, emoji và dấu câu
// thường gặp, nhưng không được thoát khỏi assets/raw hay làm hỏng đường dẫn.
// Trước 2026-11-04 luật này chỉ cho ASCII nên mọi file tên có dấu đều bị chặn.
export function safeRawFilename(rawName) {
  const name = String(rawName ?? "").normalize("NFC").trim();
  const reject = (reason) =>
    Object.assign(new Error("tên file không hợp lệ"), { status: 400, code: "FILENAME_REJECTED", filename: name, reason });
  if (!name) throw reject("empty");
  if (/[\u0000-\u001f\u007f]/.test(name)) throw reject("control");
  // ".." kiểm trước dấu phân cách để chuỗi thoát đường dẫn báo đúng lý do.
  if (name.includes("..")) throw reject("traversal");
  if (/[/\\]/.test(name)) throw reject("separator");
  if (/[<>:"|?*]/.test(name)) throw reject("reserved");
  if (name.startsWith(".")) throw reject("leading-dot");
  // APFS chặn ở 255 byte, tiếng Việt tốn 2–3 byte một ký tự: đếm byte, không đếm ký tự.
  if (Buffer.byteLength(name, "utf8") > FILENAME_MAX_BYTES) throw reject("too-long");
  return name;
}

export function filenameRejectText(reason) {
  switch (reason) {
    case "empty":
      return "tên file rỗng";
    case "too-long":
      return "tên file quá dài (tối đa 200 byte)";
    case "control":
      return "tên file có ký tự điều khiển";
    case "reserved":
      return "tên file có ký tự không dùng được trên mọi máy";
    case "separator":
      return "tên file không được chứa dấu / hoặc \\";
    case "traversal":
    case "leading-dot":
      return "tên file không dùng được";
    default:
      return "tên file không hợp lệ";
  }
}

export function writeRawFile(id, filename, buffer) {
  const dir = safeProjectDir(id);
  const safe = safeRawFilename(filename);
  const rawDir = path.join(dir, "assets", "raw");
  mkdirSync(rawDir, { recursive: true });
  writeFileSync(path.join(rawDir, safe), buffer);
  return { ok: true, file: path.join("assets", "raw", safe), rawCount: readdirSync(rawDir).length };
}

export function resolveProjectFile(id, rel) {
  const dir = safeProjectDir(id);
  const clean = path.normalize(rel || "").replace(/^[/\\]+/, "");
  if (clean.includes("..")) throw Object.assign(new Error("đường dẫn không hợp lệ"), { status: 400 });
  const full = path.join(dir, clean);
  if (!full.startsWith(dir + path.sep)) throw Object.assign(new Error("đường dẫn ngoài project"), { status: 400 });
  // Root-schema and promo kits keep specific editable files.
  if (["script.json", "theme.css", "project-data.js", "data/product.json", "data/product-review.html", "data/profile.json", "data/profile-review.html"].includes(clean) && existsSync(full)) return full;
  const allowed = ["data/", "out/", "renders/", "review/", "snapshots/", "data/facts.md", "brief.md", "shotlist.md", "README.md", "assets/raw/CREDITS.md", "content-kit/", "assets/media/", "assets/shots/", "assets/images/", "assets/raw/", "assets/audio/"];
  if (!allowed.some((p) => clean === p.replace(/\/$/, "") || clean.startsWith(p))) {
    throw Object.assign(new Error("file không nằm trong danh sách cho phép"), { status: 403 });
  }
  if (!existsSync(full) || !statSafe(full).isFile()) throw Object.assign(new Error("không thấy file"), { status: 404 });
  return full;
}

export { KIT_LIST };
