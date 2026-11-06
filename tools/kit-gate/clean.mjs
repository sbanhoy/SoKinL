// Dọn dữ liệu nặng của kit đã hoàn thiện. Chỉ xoá trong danh sách trắng.
// Dùng: node tools/kit-gate/clean.mjs [--dry-run] [--apply] [--only id1,id2]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();

const SAFE_DIRS = (id) => [
  `out/${id}/history`,
  `out/${id}/archive`,
  `out/${id}/versions`,
  `out/${id}/sample-project`,
  `kits/kit-${id}/renders/history`,
  `kits/kit-${id}/out/versions`,
];

export function planClean(root, opts = {}) {
  const videos = opts.videos || {};
  const ids = opts.only && opts.only.length ? opts.only : Object.keys(videos);
  const hasGif = opts.hasGif || (() => true);
  const safe = [];
  const sources = [];
  for (const id of ids) {
    const v = videos[id];
    if (!v || !v.source) continue;
    const srcAbs = path.join(root, v.source);
    if (!fs.existsSync(srcAbs)) continue;
    if (!hasGif(id)) continue;
    for (const rel of SAFE_DIRS(id)) {
      if (fs.existsSync(path.join(root, rel))) safe.push(rel);
    }
    if (v.status === "processed") sources.push(v.source);
  }
  const tmpDir = path.join(root, "tmp");
  if (fs.existsSync(tmpDir)) {
    const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
    for (const name of fs.readdirSync(tmpDir)) {
      const p = path.join(tmpDir, name);
      try {
        if (fs.statSync(p).mtimeMs < cutoff) safe.push(`tmp/${name}`);
      } catch {}
    }
  }
  return { safe, sources };
}

function sizeOf(root, rel) {
  const abs = path.join(root, rel);
  let total = 0;
  const walk = (p) => {
    let st;
    try {
      st = fs.lstatSync(p);
    } catch {
      return;
    }
    if (st.isSymbolicLink()) return;
    if (st.isDirectory()) {
      for (const f of fs.readdirSync(p)) walk(path.join(p, f));
    } else total += st.size;
  };
  walk(abs);
  return total;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const onlyArg = args.includes("--only") ? args[args.indexOf("--only") + 1] : "";
  const only = onlyArg ? onlyArg.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const videos = JSON.parse(fs.readFileSync(path.join(ROOT, "sokinl-ai/data/kit-videos.json"), "utf8"));
  const gifs = new Set(
    fs.readdirSync(path.join(ROOT, "sokinl-ai/web/thumbs")).filter((f) => f.endsWith(".gif")).map((f) => f.replace(/\.gif$/, "")),
  );
  const plan = planClean(ROOT, { videos, only, hasGif: (id) => gifs.has(id) });

  let safeBytes = 0;
  for (const rel of plan.safe) safeBytes += sizeOf(ROOT, rel);
  let srcBytes = 0;
  for (const rel of plan.sources) srcBytes += sizeOf(ROOT, rel);

  console.log(`an toàn : ${plan.safe.length} mục · ${(safeBytes / 1e6).toFixed(0)}MB`);
  for (const rel of plan.safe) console.log(`  ${rel} (${(sizeOf(ROOT, rel) / 1e6).toFixed(1)}MB)`);
  console.log(`bản nguồn đã upload xong: ${plan.sources.length} file · ${(srcBytes / 1e6).toFixed(0)}MB`);
  console.log(`tổng thu hồi: ${((safeBytes + srcBytes) / 1e6).toFixed(0)}MB`);

  if (!apply) {
    console.log("\n(dry-run, chưa xoá gì. Thêm --apply để xoá.)");
    process.exit(0);
  }
  for (const rel of [...plan.safe, ...plan.sources]) {
    const abs = path.resolve(ROOT, rel);
    if (!abs.startsWith(ROOT + path.sep)) {
      console.log(`BỎ QUA (ngoài workspace): ${rel}`);
      continue;
    }
    fs.rmSync(abs, { recursive: true, force: true });
    console.log(`đã xoá ${rel}`);
  }
  console.log("xong.");
}
