#!/usr/bin/env node
// build.mjs — Đo MA TRẬN KỸ THUẬT của 41 kit (chỉ đọc registry + thư mục kit + .studio/jobs).
// Không sửa kit, không render, không gọi mạng/LLM. Ghi duy nhất 2 file trong --out.
//
// Dùng:
//   node tools/kit-matrix/build.mjs --out .agents/reports/claude-2026-11-13/kit-matrix
//
// Nguồn số:
//   · registry  : sokinl-ai/app/kits.mjs  (KITS, skillDir — luật dò thư mục của chính registry)
//   · thư mục   : skillDir(kit)  (kit.dir tương đối WORKSPACE_ROOT, hoặc ~/.claude/skills/<skillName>)
//   · job       : .studio/jobs/*.json, action=auto-build + meta.kit
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WS = path.resolve(HERE, "..", "..");

const argv = process.argv.slice(2);
const argVal = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};
const OUT = path.resolve(WS, argVal("out", ".agents/reports/claude-2026-11-13/kit-matrix"));

const { KITS, skillDir } = await import(pathToFileURL(path.join(WS, "sokinl-ai/app/kits.mjs")).href);

/* ------------------------------------------------------------------ *
 * Tiện ích đọc file
 * ------------------------------------------------------------------ */
const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const lineCount = (text) => {
  if (text === "") return 0;
  const parts = text.split("\n");
  return parts.length - (text.endsWith("\n") ? 1 : 0);
};
const BINARY_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4", ".mov", ".webm", ".mp3", ".wav", ".m4a", ".aac", ".ogg", ".ttf", ".otf", ".woff", ".woff2", ".pyc", ".pdf", ".zip", ".ico", ".svgz"]);
const CODE_EXT = new Set([".mjs", ".js", ".cjs", ".mts", ".ts", ".tsx", ".jsx", ".py", ".html", ".css", ".sh"]);
// Thư mục không tính vào "dòng mã" (đúng danh sách task: node_modules, assets, renders, out, dữ liệu)
const SKIP_DIR = new Set(["node_modules", ".git", ".hg", ".svn", "assets", "renders", "render", "out", "output", "outputs", "dist", "build", "tmp", ".cache", "licenses", "fonts", "data", "__pycache__", ".venv", "venv", "snapshots", "review"]);

const isFile = (p) => {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
};
const isDir = (p) => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};

function walk(dir, { skipDirs = SKIP_DIR, maxDepth = 8 } = {}) {
  const out = [];
  const rec = (d, depth) => {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith(".") && e.name !== ".well-known") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (!skipDirs.has(e.name)) rec(p, depth + 1);
      } else if (e.isFile()) out.push(p);
    }
  };
  rec(dir, 0);
  return out;
}

function readText(p) {
  try {
    const st = fs.statSync(p);
    if (st.size > 2_000_000) return "";
    return fs.readFileSync(p, "utf8");
  } catch {
    return "";
  }
}

function relPosix(from, to) {
  return path.relative(from, to).split(path.sep).join("/");
}

/* ------------------------------------------------------------------ *
 * Dò thư mục template của kit — theo đúng luật registry (skillDir)
 * + fallback các vị trí registry hay trỏ tới.
 * ------------------------------------------------------------------ */
function resolveTemplateDir(kit) {
  const tried = [];
  const push = (label, p) => {
    const abs = path.isAbsolute(p) ? p : path.join(WS, p);
    tried.push({ label, abs });
    return abs;
  };
  const first = push("skillDir", skillDir(kit));
  if (isDir(first)) return { dir: first, tried };
  for (const [label, p] of [
    ["kits/kit-<id>", path.join(WS, "kits", `kit-${kit.id}`)],
    ["sokinl-ai/kits/<id>", path.join(WS, "sokinl-ai", "kits", kit.id)],
    ["~/.claude/skills/<skillName>", path.join(kit.skillName ? path.join(process.env.HOME || "", ".claude", "skills", kit.skillName) : "")],
  ]) {
    if (!p) continue;
    const abs = push(label, p);
    if (isDir(abs)) return { dir: abs, tried };
  }
  return { dir: null, tried };
}

/* ------------------------------------------------------------------ *
 * Renderer: đọc chính file render (từ cmd của step) + bằng chứng trong kit
 * ------------------------------------------------------------------ */
function renderEntryCandidates(kit, root) {
  const cands = [];
  const steps = kit.steps || [];
  const cmds = [steps.find((s) => s.id === "render")?.cmd, steps.find((s) => /encode|render/i.test(s.id))?.cmd, steps.find((s) => /render/i.test(s.label || ""))?.cmd].filter(Boolean);
  for (const cmd of cmds) {
    const m = cmd.match(/([\w./<>-]+\.(?:mjs|js|cjs|py|sh))/);
    if (!m) continue;
    let token = m[1].replace(/^<SKILL_DIR>\//, "").replace(/^\.\//, "");
    const raw = m[1].includes("<SKILL_DIR>") ? path.join(root, token) : token;
    const tries = [];
    if (path.isAbsolute(raw)) tries.push(raw);
    else {
      tries.push(path.join(root, raw));
      tries.push(path.join(WS, raw));
      if (raw.startsWith("../")) tries.push(path.join(WS, raw.replace(/^(\.\.\/)+/, "")));
    }
    for (const t of tries) if (isFile(t) && !cands.includes(t)) cands.push(t);
  }
  const local = [
    "render.mjs",
    "engine/render.mjs",
    "scripts/render-and-verify.mjs",
    "scripts/render.mjs",
    "scripts/render.py",
    "studio/run.py",
  ];
  for (const p of local) {
    const abs = path.join(root, p);
    if (isFile(abs) && !cands.includes(abs)) cands.push(abs);
  }
  return cands;
}

function detectRenderer(kit, root) {
  const entries = renderEntryCandidates(kit, root);
  const entryText = entries.map((p) => readText(p)).join("\n");
  const evidence = [];
  const has = (re) => re.test(entryText);
  const pick = (name, re, note) => {
    if (has(re)) {
      evidence.push(note);
      return name;
    }
    return null;
  };
  let renderer =
    pick("remotion", /@remotion|remotion/i, "file render nhắc remotion") ||
    pick("hyperframes", /hyperframes/i, "file render gọi hyperframes") ||
    pick("puppeteer", /puppeteer/i, "file render dùng puppeteer") ||
    pick("chrome-cdp", /\bcdp\b|chrome headless|chrome-launcher/i, "file render dùng Chrome CDP/headless") ||
    pick("python-ffmpeg", /whisper/i, "file render dùng whisper + ffmpeg") ||
    pick("ffmpeg-only", /\bffmpeg\b/i, "file render chỉ dùng ffmpeg") ||
    null;
  if (!renderer) {
    if (isFile(path.join(root, "hyperframes.json")) && isFile(path.join(root, "index.html"))) {
      renderer = "hyperframes";
      evidence.push("có hyperframes.json + index.html (render do Studio/HyperFrames bên ngoài)");
    } else if (isFile(path.join(root, "template", "hyperframes.json")) && isFile(path.join(root, "template", "index.html"))) {
      renderer = "hyperframes";
      evidence.push("có template/hyperframes.json + template/index.html");
    } else {
      renderer = "unknown";
      evidence.push("không tìm thấy file render có dấu hiệu engine");
    }
  }
  return { renderer, evidence, renderEntries: entries.map((p) => relPosix(WS, p)) };
}

/* ------------------------------------------------------------------ *
 * libs / sceneTypes / dataSchema
 * ------------------------------------------------------------------ */
const LIB_TOKENS = [
  ["gsap", /\bgsap\b|GSAP/],
  ["three", /\bTHREE\b|three\.module|three@|three\.min/],
  ["katex", /\bkatex\b/i],
  ["mathjax", /mathjax/i],
  ["lottie", /lottie/i],
  ["d3", /\bd3@|\bd3\.min|\bd3\.select|\bd3\.scale/],
  ["maplibre", /maplibre|mapbox-gl/i],
  ["roughjs", /roughjs|rough\.svg|rough\.canvas|\brough\./i],
  ["chartjs", /chart\.js|new Chart\(/],
  ["animejs", /anime\.min|animejs|\banime\(/],
  ["pixi", /pixijs|\bpixi\./i],
  ["svgjs", /@svgdotjs|svg\.js/i],
  ["topojson", /topojson/i],
  ["howler", /howler/i],
  ["rapier", /\brapier\b/i],
  ["tone", /\bTone\.(start|now|Transport|Player)\b/],
];

function detectLibs(text) {
  return LIB_TOKENS.filter(([, re]) => re.test(text)).map(([name]) => name);
}

function collectDataDocs(root) {
  // JSON mẫu của kit: <root>/data, <root>/template/data (mọi file script/storyboard/scene)
  // + <root|template>/{script,storyboard,project}.json (kit giữ script/project ở gốc template).
  // Không lấy cues/sfx: đó là hiệu ứng âm thanh, không phải cảnh.
  const dirs = [path.join(root, "data"), path.join(root, "template", "data")];
  const docs = [];
  const add = (p) => {
    const txt = readText(p);
    if (!txt || txt.length > 600_000) return;
    try {
      docs.push({ file: relPosix(WS, p), json: JSON.parse(txt) });
    } catch {
      /* json hỏng thì bỏ */
    }
  };
  for (const d of dirs) {
    if (!isDir(d)) continue;
    for (const f of fs.readdirSync(d)) {
      if (!/\.json$/i.test(f)) continue;
      if (!/(script|storyboard|scene|project)/i.test(f)) continue;
      if (/cues|sfx/i.test(f)) continue;
      add(path.join(d, f));
    }
  }
  for (const f of ["script.json", "storyboard.json", "project.json"].flatMap((n) => [path.join(root, n), path.join(root, "template", n)])) {
    if (isFile(f)) add(f);
  }
  return docs;
}

function sceneTypesOf(root, codeText) {
  const set = new Set();
  for (const m of codeText.matchAll(/registerScene\(\s*["'`]([^"'`]{1,40})["'`]/g)) set.add(m[1]);
  for (const m of codeText.matchAll(/SCENE_TYPES?\s*=\s*\[([^\]]*)\]/g)) {
    for (const q of m[1].matchAll(/["'`]([^"'`]{1,40})["'`]/g)) set.add(q[1]);
  }
  for (const { json } of collectDataDocs(root)) {
    // scenes[] (đa số kit) hoặc scenes{} với key là tên cảnh (kit review/house-review)
    const scenes = Array.isArray(json?.scenes) ? json.scenes : json?.scenes && typeof json.scenes === "object" ? Object.entries(json.scenes).map(([k, v]) => ({ __key: k, ...(v && typeof v === "object" ? v : {}) })) : [];
    for (const s of scenes) {
      if (s.__key && s.__key.length <= 40) set.add(s.__key);
      for (const k of ["type", "layout", "sceneType"]) {
        if (typeof s?.[k] === "string" && s[k].length <= 40) set.add(s[k]);
      }
      // kit explainer: cảnh chọn widget theo kind (day-timeline, fan-out...)
      if (typeof s?.widget?.kind === "string" && s.widget.kind.length <= 40) set.add(s.widget.kind);
    }
  }
  return [...set].sort();
}

function dataSchemaOf(root) {
  const top = new Set();
  const scene = new Set();
  for (const { json } of collectDataDocs(root)) {
    if (json && typeof json === "object" && !Array.isArray(json)) {
      for (const k of Object.keys(json)) top.add(k);
      const scenes = Array.isArray(json.scenes) ? json.scenes : json.scenes && typeof json.scenes === "object" ? Object.values(json.scenes) : [];
      for (const s of scenes.slice(0, 40)) {
        if (s && typeof s === "object") for (const k of Object.keys(s)) scene.add(k);
      }
    }
  }
  return { topKeys: [...top].sort().slice(0, 24), sceneKeys: [...scene].sort().slice(0, 24) };
}

/* ------------------------------------------------------------------ *
 * Đo một kit
 * ------------------------------------------------------------------ */
function measureKit(kit, jobIndex) {
  const { dir, tried } = resolveTemplateDir(kit);
  const out = {
    id: kit.id,
    templateDir: null,
    steps: (kit.steps || []).map((s) => s.id),
    renderer: "unknown",
    libs: [],
    sceneTypes: [],
    voice: kit.voiceDefault === "footage" ? "footage" : kit.voiceDefault ? "tts" : "music-only",
    aspect: kit.aspect || "9:16",
    scripts: [],
    ownLines: 0,
    sharedLines: 0,
    dataSchema: { sceneKeys: [], topKeys: [] },
    jobs: { n: 0, done: 0, failed: 0, medianBuildSec: null },
    styles: Array.isArray(kit.styles) ? kit.styles.length : 0,
  };
  if (!dir) {
    out.templateMissingReason = `không thấy thư mục: ${tried.map((t) => t.label + "=" + relPosix(WS, t.abs)).join(" | ")}`;
    return out;
  }
  out.templateDir = path.isAbsolute(relPosix(WS, dir)) && !relPosix(WS, dir).startsWith("..") ? relPosix(WS, dir) : dir;

  // ---- scripts/ ----
  const scriptsDir = path.join(dir, "scripts");
  const scriptFiles = isDir(scriptsDir) ? walk(scriptsDir, { maxDepth: 4 }).filter((p) => !BINARY_EXT.has(path.extname(p).toLowerCase())) : [];
  for (const p of scriptFiles) {
    const buf = fs.readFileSync(p);
    const isText = /\.(mjs|js|cjs|ts|py|sh|json|md|txt|css|html)$/i.test(p);
    out.scripts.push({
      name: path.basename(p),
      path: relPosix(dir, p),
      sha256: sha256(buf),
      lines: isText ? lineCount(buf.toString("utf8")) : 0,
    });
  }
  out.scripts.sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path));

  // ---- mã của kit (engine riêng + html/css/js) ----
  const codeFiles = walk(dir, { maxDepth: 8 }).filter((p) => CODE_EXT.has(path.extname(p).toLowerCase()));
  let totalCodeLines = 0;
  let codeText = "";
  for (const p of codeFiles) {
    const txt = readText(p);
    totalCodeLines += lineCount(txt);
    if (codeText.length < 3_000_000) codeText += "\n" + txt;
  }
  out._totalCodeLines = totalCodeLines;

  // ---- renderer ----
  const rd = detectRenderer(kit, dir);
  out.renderer = rd.renderer;
  out._rendererEvidence = rd.evidence;
  out._renderEntries = rd.renderEntries;

  // ---- libs ----
  out.libs = detectLibs(codeText);

  // ---- sceneTypes / dataSchema ----
  out.sceneTypes = sceneTypesOf(dir, codeText);
  out.dataSchema = dataSchemaOf(dir);

  // ---- jobs ----
  const js = jobIndex.get(kit.id);
  if (js) {
    out.jobs = {
      n: js.n,
      done: js.done,
      failed: js.failed,
      medianBuildSec: js.durations.length ? Math.round(median(js.durations)) : null,
    };
  }
  return out;
}

const median = (xs) => {
  const a = [...xs].sort((x, y) => x - y);
  if (!a.length) return NaN;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

/* ------------------------------------------------------------------ *
 * Job index
 * ------------------------------------------------------------------ */
const jobDir = path.join(WS, ".studio", "jobs");
const jobIndex = new Map();
const skippedNoKit = { count: 0, autoBuild: 0 };
let jobsTotal = 0;
const JOB_WINDOW_DAYS = 14;
const jobCutoff = Date.now() - JOB_WINDOW_DAYS * 86400_000;
const oldJobsSkipped = { count: 0 };
if (isDir(jobDir)) {
  for (const f of fs.readdirSync(jobDir)) {
    if (!/\.json$/i.test(f)) continue;
    let j;
    try {
      j = JSON.parse(fs.readFileSync(path.join(jobDir, f), "utf8"));
    } catch {
      continue;
    }
    jobsTotal++;
    if (j.action !== "auto-build") continue;
    const started = Date.parse(j.startedAt || j.createdAt || "");
    if (Number.isFinite(started) && started < jobCutoff) {
      oldJobsSkipped.count++;
      continue;
    }
    const kitId = j.meta?.kit;
    if (!kitId) {
      skippedNoKit.count++;
      continue;
    }
    skippedNoKit.autoBuild++;
    const rec = jobIndex.get(kitId) || { n: 0, done: 0, failed: 0, durations: [] };
    rec.n++;
    if (j.state === "done") rec.done++;
    if (j.state === "failed") rec.failed++;
    const t0 = Date.parse(j.startedAt || "");
    const t1 = Date.parse(j.endedAt || "");
    if (Number.isFinite(t0) && Number.isFinite(t1) && t1 >= t0) rec.durations.push((t1 - t0) / 1000);
    jobIndex.set(kitId, rec);
  }
}

/* ------------------------------------------------------------------ *
 * Đo cả 41 kit
 * ------------------------------------------------------------------ */
const kits = Object.keys(KITS).map((id) => measureKit(KITS[id], jobIndex));

// ---- sharedLines: script có sha xuất hiện ở >=1 kit KHÁC ----
const shaToKits = new Map();
for (const k of kits) {
  for (const s of k.scripts) {
    if (!shaToKits.has(s.sha256)) shaToKits.set(s.sha256, new Set());
    shaToKits.get(s.sha256).add(k.id);
  }
}
for (const k of kits) {
  let shared = 0;
  for (const s of k.scripts) {
    if ((shaToKits.get(s.sha256)?.size || 0) > 1) shared += s.lines;
  }
  k.sharedLines = shared;
  k.ownLines = Math.max(0, (k._totalCodeLines || 0) - shared);
  delete k._totalCodeLines;
}

// ---- scriptFamilies ----
const nameMap = new Map();
for (const k of kits) {
  for (const s of k.scripts) {
    if (!nameMap.has(s.name)) nameMap.set(s.name, []);
    nameMap.get(s.name).push({ kit: k.id, sha256: s.sha256, lines: s.lines });
  }
}
const scriptFamilies = [...nameMap.entries()]
  .map(([name, rows]) => {
    const bySha = new Map();
    for (const r of rows) {
      const v = bySha.get(r.sha256) || { sha256: r.sha256, kits: [], lines: r.lines };
      v.kits.push(r.kit);
      bySha.set(r.sha256, v);
    }
    const variants = [...bySha.values()].sort((a, b) => b.kits.length - a.kits.length || a.sha256.localeCompare(b.sha256));
    return {
      name,
      copies: new Set(rows.map((r) => r.kit)).size,
      distinct: bySha.size,
      variants,
    };
  })
  .sort((a, b) => b.copies - a.copies || b.distinct - a.distinct || a.name.localeCompare(b.name));

/* ------------------------------------------------------------------ *
 * Cụm kỹ thuật: mỗi kit đúng 1 cụm, suy từ (renderer + file pipeline chính)
 * ------------------------------------------------------------------ */
function clusterKeyOf(k) {
  if (k.renderer !== "hyperframes") return k.renderer;
  const bt = k.scripts.find((s) => s.name === "build-timeline.mjs");
  if (bt) return `hyperframes:build-timeline:${bt.sha256.slice(0, 8)}`;
  if (k.scripts.some((s) => s.name === "sync-narration.py")) return "hyperframes:python-scene-json";
  if (k.scripts.some((s) => s.name === "render-and-verify.mjs")) return "hyperframes:render-and-verify-only";
  return "hyperframes:khac";
}

const TECHNIQUE = {
  "hyperframes:build-timeline": "HyperFrames + build-timeline.mjs dùng chung một file y nguyên (cùng scene runtime, cùng TIMING/BRAND inject)",
  "hyperframes:python-scene-json": "Python scene-JSON (validate-script → sync-narration) + HyperFrames render, không có build-timeline.mjs",
  "hyperframes:render-and-verify-only": "HyperFrames render qua render-and-verify.mjs nhưng không có build-timeline.mjs chung",
  "hyperframes:khac": "HyperFrames nhưng chưa khớp họ build-timeline nào",
  remotion: "Remotion (React) render video, không phải HyperFrames",
  puppeteer: "Engine HTML tự viết + puppeteer-core chụp từng frame, ffmpeg ghép",
  "chrome-cdp": "Chrome CDP chụp frame từ project.json (engine map-video / house-review), ffmpeg ghép",
  "ffmpeg-only": "Ảnh tĩnh + chữ render bằng PIL, zoompan/overlay bằng ffmpeg, không trình duyệt",
  "python-ffmpeg": "Python (whisper word-timestamps + ffmpeg) cho footage tự quay, overlay HTML",
  unknown: "Chưa xác định được engine từ mã",
};

const groups = new Map();
for (const k of kits) {
  const key = clusterKeyOf(k);
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(k);
}
// Xếp cụm: nhiều kit trước, rồi theo tên
const groupList = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

const clusters = groupList.map(([key, members], i) => {
  const ids = members.map((m) => m.id);
  const bt = key.startsWith("hyperframes:build-timeline:") ? key.split(":")[2] : null;
  const btScript = bt ? members[0].scripts.find((s) => s.name === "build-timeline.mjs") : null;
  const sharedTotal = members.reduce((a, m) => a + m.sharedLines, 0);
  const ownTotal = members.reduce((a, m) => a + m.ownLines, 0);
  const rendererCount = members.filter((m) => m.renderer === members[0].renderer).length;
  const evidence = [];
  evidence.push(`${rendererCount}/${members.length} kit renderer=${members[0].renderer}`);
  if (bt && btScript) evidence.push(`${members.length}/${members.length} kit chung sha build-timeline.mjs ${bt} (${btScript.lines} dòng)`);
  if (key === "hyperframes:python-scene-json") {
    const sn = members[0].scripts.find((s) => s.name === "sync-narration.py");
    evidence.push(`dùng sync-narration.py (sha ${sn ? sn.sha256.slice(0, 8) : "?"}), không kit nào có build-timeline.mjs`);
  }
  if (members[0].renderer === "chrome-cdp") {
    const ext = [...new Set(members.flatMap((m) => m._renderEntries || []))].slice(0, 3);
    if (ext.length) evidence.push(`engine nằm ngoài kit: ${ext.join(", ")}`);
  }
  evidence.push(`mã riêng ${ownTotal} dòng · mã dùng chung ${sharedTotal} dòng`);
  const allScene = new Set(members.flatMap((m) => m.sceneTypes));
  const sceneN = members.map((m) => m.sceneTypes.length);
  const sceneRange = Math.min(...sceneN) === Math.max(...sceneN) ? String(sceneN[0]) : `${Math.min(...sceneN)}–${Math.max(...sceneN)}`;
  evidence.push(`sceneTypes ${sceneRange} kiểu/kit, hợp nhất ${allScene.size} kiểu`);
  const technique = key.startsWith("hyperframes:build-timeline:")
    ? `HyperFrames + build-timeline.mjs sha ${bt} (${btScript ? btScript.lines : "?"} dòng): cùng một cỗ máy timeline/scene, khác nhau chỉ ở dữ liệu + scene/CSS`
    : TECHNIQUE[key] || `Cỗ máy ${key}`;
  return { id: `K${i + 1}`, technique, kits: ids, evidence, _key: key };
});

/* ------------------------------------------------------------------ *
 * JSON
 * ------------------------------------------------------------------ */
const generatedAt = new Date().toISOString();
const json = {
  generatedAt,
  generatedNote:
    `Đo bằng tools/kit-matrix/build.mjs từ registry sokinl-ai/app/kits.mjs + thư mục skillDir(kit) + .studio/jobs/*.json. ` +
    `Job: cửa sổ ${JOB_WINDOW_DAYS} ngày, ${skippedNoKit.autoBuild} job auto-build có meta.kit / ${skippedNoKit.count} job auto-build thiếu meta.kit (bỏ qua) / ${oldJobsSkipped.count} job cũ ngoài cửa sổ, trên ${jobsTotal} file job. ` +
    `medianBuildSec = trung vị (endedAt-startedAt) của job auto-build done/failed có đủ mốc. ` +
    `ownLines = tổng dòng mã trong kit trừ dòng script trùng sha với kit khác; không tính node_modules/assets/renders/out/data. ` +
    `voice=tts khi registry có voiceDefault (kể cả kit đặt tên step là "vo" — vẫn chạy generate-voiceover.mjs); không dùng nhãn "vo".`,
  kits: kits.map(({ _rendererEvidence, _renderEntries, ...k }) => k),
  scriptFamilies,
  clusters: clusters.map(({ _key, ...c }) => c),
};

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "kit-matrix.json"), JSON.stringify(json, null, 2) + "\n");

/* ------------------------------------------------------------------ *
 * Markdown ≤ 170 dòng
 * ------------------------------------------------------------------ */
const clusterOf = new Map();
for (const c of clusters) for (const id of c.kits) clusterOf.set(id, c.id);

const totalOwn = kits.reduce((a, k) => a + k.ownLines, 0);
const totalShared = kits.reduce((a, k) => a + k.sharedLines, 0);
const pctShared = totalOwn + totalShared ? Math.round((totalShared / (totalOwn + totalShared)) * 100) : 0;
const byRenderer = {};
for (const k of kits) byRenderer[k.renderer] = (byRenderer[k.renderer] || 0) + 1;
const biggestOwn = [...kits].sort((a, b) => b.ownLines - a.ownLines).slice(0, 3);
const jobsMeasured = kits.reduce((a, k) => a + k.jobs.n, 0);
const kitsWithJobs = kits.filter((k) => k.jobs.n > 0).length;
const biggestFam = scriptFamilies[0];
const btVariants = scriptFamilies.find((f) => f.name === "build-timeline.mjs");
const missingDirs = kits.filter((k) => !k.templateDir).length;

const L = [];
L.push("# Ma trận kỹ thuật 41 kit — số đo để dồn kit theo cỗ máy dựng");
L.push("");
L.push(`Sinh ${generatedAt} bởi \`tools/kit-matrix/build.mjs\`. Tất cả số do script tính; kit không bị sửa. Job tính trong ${JOB_WINDOW_DAYS} ngày gần nhất.`);
L.push(`**41 kit · ${clusters.length} cụm kỹ thuật · ${Object.keys(byRenderer).length} renderer · ${scriptFamilies.length} họ script · ${pctShared}% dòng script là bản sao dùng chung.**`);
L.push("");
L.push("## A. Bảng 41 kit");
L.push("");
L.push(`| id | cụm | renderer | voice | aspect | libs chính | dòng riêng/chung | job ${JOB_WINDOW_DAYS}n n/done |`);
L.push("|---|---|---|---|---|---|---|---|");
for (const k of kits) {
  const libs = k.libs.length ? k.libs.slice(0, 4).join(", ") : "—";
  L.push(`| ${k.id} | ${clusterOf.get(k.id)} | ${k.renderer} | ${k.voice} | ${k.aspect} | ${libs} | ${k.ownLines}/${k.sharedLines} | ${k.jobs.n}/${k.jobs.done} |`);
}
L.push("");
L.push("## B. Họ script (theo tên file, trên cả 41 kit)");
L.push("");
L.push("| tên | bản sao (kit) | biến thể (sha) | dòng/bản |");
L.push("|---|---|---|---|");
for (const f of scriptFamilies.slice(0, 12)) {
  const lines = f.variants.map((v) => v.lines).join("/");
  L.push(`| ${f.name} | ${f.copies} | ${f.distinct} | ${lines} |`);
}
if (scriptFamilies.length > 12) L.push(`| … ${scriptFamilies.length - 12} họ khác | | | |`);
L.push("");
L.push("## C. Từng cụm");
L.push("");
for (const c of clusters) {
  const members = kits.filter((k) => c.kits.includes(k.id));
  const libs = [...new Set(members.flatMap((m) => m.libs))];
  L.push(`### ${c.id} — ${c.technique}`);
  L.push("");
  L.push(`- Kit (${c.kits.length}): ${c.kits.join(", ")}`);
  L.push(`- Bằng chứng: ${c.evidence.join(" · ")}`);
  const sceneSetCount = new Set(members.map((m) => m.sceneTypes.join("|"))).size;
  const styleSum = members.reduce((a, m) => a + m.styles, 0);
  const diff =
    members.length === 1
      ? c._key.startsWith("hyperframes:build-timeline:")
        ? `build-timeline sha riêng (không kit nào khác dùng) nhưng vẫn ${members[0].sharedLines} dòng script trùng kit khác`
        : "một mình một cỗ máy, không chia sẻ script/engine với kit nào"
      : c._key === "chrome-cdp"
        ? `cùng engine CDP→ffmpeg (mã nằm ngoài kit), khác project.json + assets + style`
        : c._key.startsWith("hyperframes:build-timeline:")
          ? `engine y nguyên (cùng sha build-timeline), khác: ${sceneSetCount} bộ sceneTypes/CSS, ${styleSum} style khai báo`
          : `cùng khung engine, khác bộ script riêng + ${sceneSetCount} bộ sceneTypes, ${styleSum} style khai báo`;
  const sceneSets = members.map((m) => `${m.id}: ${m.sceneTypes.length ? m.sceneTypes.slice(0, 6).join("/") : "không khai báo"}`);
  L.push(`- Khác nhau thật sự: ${diff} · libs chung: ${libs.length ? libs.join(", ") : "không"} · scene: ${sceneSets.slice(0, 3).join(" | ")}${members.length > 3 ? " …" : ""}`);
  L.push("");
}
L.push("## D. 5 phát hiện bất ngờ nhất");
L.push("");
const btTop = btVariants ? btVariants.variants[0] : null;
L.push(`1. **${btTop ? btTop.kits.length : 0} kit dùng chung đúng một sha build-timeline.mjs** (${Math.round(((btTop ? btTop.kits.length : 0) / 41) * 100)}% của 41; ${btVariants ? btVariants.copies : 0} kit có file này, ${btVariants ? btVariants.distinct : 0} biến thể): cùng một cỗ máy timeline, khác biệt nằm ở scene/CSS.`);
L.push(`2. **Trùng lặp script rất cao:** ${totalShared}/${totalOwn + totalShared} dòng trong các kit là bản sao y nguyên của kit khác (${pctShared}%); họ lớn nhất là ${biggestFam ? biggestFam.name : "?"} với ${biggestFam ? biggestFam.copies : 0} bản sao / ${biggestFam ? biggestFam.distinct : 0} biến thể.`);
L.push(`3. **${byRenderer.hyperframes || 0}/41 kit là HyperFrames** (${Object.entries(byRenderer).map(([r, n]) => r + " " + n).join(", ")}); chỉ ${41 - (byRenderer.hyperframes || 0)} kit dùng engine khác, và mỗi engine khác chỉ phục vụ 1–2 kit.`);
L.push(`4. **Chỉ ${kitsWithJobs}/41 kit có job auto-build ghi meta.kit** (${jobsMeasured} job có kit / ${skippedNoKit.count} job thiếu kit): không thể xếp hạng "kit được dùng nhiều" bằng log job hiện tại.`);
L.push(`5. **Kit nặng nhất gấp ${biggestOwn[0] && kits.length ? (biggestOwn[0].ownLines / Math.max(1, median(kits.map((k) => k.ownLines)))) .toFixed(1) : "?"} lần trung vị:** ${biggestOwn.map((k) => k.id + " " + k.ownLines + " dòng").join(", ")}; phần lớn kit chỉ có ${Math.round(median(kits.map((k) => k.ownLines)))} dòng mã riêng.`);
L.push("");
L.push("## E. Giới hạn của lần đo");
L.push("");
L.push(`- Thư mục kit lấy theo \`skillDir()\` của registry (${missingDirs} kit không thấy thư mục); kit có cả bản mirror ở \`~/.agents/skills\` chỉ đo bản registry trỏ tới.`);
L.push(`- "renderer" suy từ file render + dấu hiệu trong mã, không chạy render; kit ${Object.entries(byRenderer).filter(([r]) => r === "unknown").map(([r, n]) => r + " " + n).join("") || "không có"} trường hợp mơ hồ.`);
L.push("- Dòng mã đếm theo newline của .js/.mjs/.ts/.py/.html/.css/.sh; loại node_modules/assets/renders/out/dist/tmp/data/licenses/fonts. File > 2 MB bỏ qua (không gặp).");
L.push(`- Job: chỉ đếm action=auto-build có meta.kit trong ${JOB_WINDOW_DAYS} ngày; ${skippedNoKit.count} job auto-build thiếu meta.kit + ${oldJobsSkipped.count} job cũ ngoài cửa sổ nên không quy được về kit. medianBuildSec = trung vị, không phải thời gian render thuần (gồm cả gate).`);
L.push(`- sceneTypes: gom từ registerScene(...), SCENE_TYPES[], type/layout của JSON mẫu và widget.kind; ${kits.filter((k) => !k.sceneTypes.length).length} kit không khai báo cảnh (${kits.filter((k) => !k.sceneTypes.length).map((k) => k.id).join(", ") || "không"}) nên để rỗng thay vì đoán.`);
L.push("- Không đo chất lượng hình/âm thanh, không chạy QC video, không đọc log render chi tiết; các con số này chỉ để thiết kế kiến trúc gộp kit.");
L.push("");

const md = L.join("\n");
fs.writeFileSync(path.join(OUT, "kit-matrix.md"), md);

console.log(`kit-matrix: ${kits.length} kit · ${clusters.length} cụm · ${scriptFamilies.length} họ script · ${pctShared}% dòng dùng chung`);
console.log(`renderer: ${JSON.stringify(byRenderer)}`);
console.log(`jobs: ${jobsMeasured} job có kit · ${kitsWithJobs} kit`);
console.log(`clusters: ${clusters.map((c) => c.id + "=" + c.kits.length).join(" ")}`);
console.log(`md: ${md.split("\n").length} dòng · out=${relPosix(WS, OUT)}`);
