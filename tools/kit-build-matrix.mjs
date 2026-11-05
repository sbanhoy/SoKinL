// kit-build-matrix.mjs — dựng thật 12 kit "kit-copy" qua Studio rồi đóng gói bằng chứng G3.
//
//   node tools/kit-build-matrix.mjs [--port=4317] [--kits=a,b,c] [--keep] [--timeout=1200]
//
// Mỗi kit: tạo project mới → POST auto-build (tắt AI reviewer) → chờ job xong → lấy mp4 →
// node tools/kit-gate/qc-kit.mjs (sinh qc.json có `verdict`) → out/<kit>/.
// Bản cũ trong out/<kit>/master-9x16.mp4 được đẩy vào out/<kit>/history/ trước khi ghi bản mới
// (AGENTS.md §14.2), bản mới đặt tên <kit>.vN-build.mp4.
// Kết quả từng kit ghi vào out/kit-build-matrix.json + in bảng cuối.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// aspect thật của từng kit, lấy từ registry để qc-kit khỏi FAIL oan kit 1:1
const KIT_ASPECT = (() => {
  try {
    const src = fs.readFileSync(path.join(ROOT, "sokinl-ai", "app", "kits.mjs"), "utf8");
    const out = {};
    for (const m of src.matchAll(/"([a-z0-9-]+)":\s*\{\s*\n\s*"id":\s*"[^"]+",[\s\S]{0,400}?"aspect":\s*"([^"]+)"/g)) out[m[1]] = m[2];
    return out;
  } catch { return {}; }
})();
const argv = process.argv.slice(2);
const flag = (name, dflt = null) => {
  const hit = argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return dflt;
  const eq = hit.indexOf("=");
  return eq < 0 ? true : hit.slice(eq + 1);
};
const PORT = Number(flag("port", 4317));
const BASE = `http://127.0.0.1:${PORT}`;
const KEEP = Boolean(flag("keep", false));
const TIMEOUT_MS = Number(flag("timeout", 1200)) * 1000;

const DEFAULT_KITS = [
  "whiteboard-draw", "system-decode", "beat-motion", "math-formula",
  "niche-explainer", "stickman-meme", "myth-busting", "product-launch",
  "english-listening", "travel-spot", "hiring", "learning-path",
];
const KITS = String(flag("kits", "")).trim() ? String(flag("kits")).split(",").map((s) => s.trim()).filter(Boolean) : DEFAULT_KITS;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);

async function api(pathname, { method = "GET", body = null, timeout = 60000 } = {}) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), timeout);
  try {
    const r = await fetch(BASE + pathname, {
      method,
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: ac.signal,
    });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* not json */ }
    if (!r.ok) throw new Error(`${method} ${pathname} → ${r.status} ${(json?.error || text).slice(0, 200)}`);
    return json;
  } finally {
    clearTimeout(t);
  }
}

function jobState(id) {
  const p = path.join(ROOT, ".studio", "jobs", `${id}.json`);
  try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return null; }
}

function newestVideo(dir) {
  const hits = [];
  const walk = (d, depth = 0) => {
    if (depth > 3 || !fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (["node_modules", ".git", "history", "archive", "frames", "snapshots"].includes(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (/\.mp4$/i.test(e.name) && fs.statSync(p).size > 200 * 1024) hits.push(p);
    }
  };
  walk(path.join(dir, "out"));
  walk(path.join(dir, "renders"));
  return hits.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0] || null;
}

function nextVersion(outDir, kit) {
  if (!fs.existsSync(outDir)) return 1;
  const found = fs.readdirSync(outDir).map((n) => {
    const m = n.match(new RegExp(`^${kit}\\.v(\\d+)-`));
    return m ? Number(m[1]) : 0;
  });
  return Math.max(0, ...found) + 1;
}

function packageKit(kit, projectDir) {
  const outDir = path.join(ROOT, "out", kit);
  fs.mkdirSync(outDir, { recursive: true });
  const src = newestVideo(projectDir);
  if (!src) throw new Error("không thấy mp4 trong project");
  const master = path.join(outDir, "master-9x16.mp4");
  if (fs.existsSync(master)) {
    const hist = path.join(outDir, "history");
    fs.mkdirSync(hist, { recursive: true });
    const when = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 15).replace(/(\d{8})(\d{6})/, "$1-$2");
    fs.renameSync(master, path.join(hist, `${kit}__${when}.mp4`));
  }
  const v = nextVersion(outDir, kit);
  const versioned = path.join(outDir, `${kit}.v${v}-build.mp4`);
  fs.copyFileSync(src, versioned);
  fs.copyFileSync(src, master);
  // aspect theo kit (stickman-meme là 1:1), nếu không qc-kit sẽ FAIL oan.
  const aspect = KIT_ASPECT[kit] || "9:16";
  const qcRun = spawnSync(process.execPath, [path.join(ROOT, "tools", "kit-gate", "qc-kit.mjs"), master, "--kit", kit, "--aspect", aspect], {
    cwd: ROOT, encoding: "utf8",
  });
  const qcPath = path.join(outDir, "qc.json");
  const qc = fs.existsSync(qcPath) ? JSON.parse(fs.readFileSync(qcPath, "utf8")) : null;
  return { video: path.relative(ROOT, master), version: path.relative(ROOT, versioned), qcExit: qcRun.status, verdict: qc?.verdict || null, sizeMB: +(fs.statSync(master).size / 1048576).toFixed(1) };
}

async function buildOne(kit) {
  const slug = `bm-${kit}-${stamp}`;
  const dir = path.join(ROOT, slug);
  const row = { kit, slug, state: "fail", ms: 0 };
  const started = Date.now();
  try {
    // dọn project dở dang cùng slug (lần chạy trước) để khỏi 409
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
    row.create = await api("/api/projects", { method: "POST", body: { kit, slug, language: "vi" }, timeout: 120000 });
    const job = await api(`/api/projects/${slug}/auto-build`, { method: "POST", body: { review: false }, timeout: 60000 });
    const jobId = job?.job?.id;
    row.job = jobId;
    let st = null;
    while (Date.now() - started < TIMEOUT_MS) {
      await sleep(5000);
      st = jobState(jobId);
      if (st && st.state && st.state !== "running") break;
    }
    row.steps = st?.steps?.map((s) => `${s.id}:${s.state}`).join(" ") || "";
    row.error = st?.error || (st?.state !== "done" ? "timeout" : null);
    if (st?.state === "done") {
      Object.assign(row, packageKit(kit, dir));
      row.state = row.verdict === "pass" ? "pass" : "qc-fail";
    }
  } catch (e) {
    row.error = String(e.message || e).slice(0, 300);
  } finally {
    row.ms = Date.now() - started;
    if (!KEEP) fs.rmSync(dir, { recursive: true, force: true });
  }
  return row;
}

const PARALLEL = Math.max(1, Number(flag("parallel", 2)));
const rows = [];
const queue = [...KITS];
const save = () => fs.writeFileSync(path.join(ROOT, "out", "kit-build-matrix.json"),
  JSON.stringify({ runAt: new Date().toISOString(), port: PORT, parallel: PARALLEL, rows }, null, 2) + "\n");

async function worker() {
  for (;;) {
    const kit = queue.shift();
    if (!kit) return;
    const t0 = Date.now();
    process.stdout.write(`[matrix] ${kit} … `);
    const row = await buildOne(kit);
    rows.push(row);
    console.log(`${row.state} ${Math.round((Date.now() - t0) / 1000)}s ${row.verdict || ""} ${row.error ? "· " + row.error.slice(0, 120) : ""}`);
    save();
  }
}
await Promise.all(Array.from({ length: Math.min(PARALLEL, KITS.length) }, worker));

const pass = rows.filter((r) => r.state === "pass").length;
console.log(`\n[matrix] ${pass}/${rows.length} kit PASS`);
for (const r of rows) console.log(`${r.state === "pass" ? "✓" : "✗"} ${r.kit.padEnd(18)} ${(r.verdict || "-").padEnd(5)} ${r.sizeMB ? r.sizeMB + "MB" : ""} ${r.error ? r.error.slice(0, 90) : ""}`);
process.exit(pass === rows.length ? 0 : 1);
