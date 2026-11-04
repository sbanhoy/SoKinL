// Smoke test: mỗi kit tạo được project rỗng trong workspace (dùng đúng createProject của server).
// Chạy: node tools/smoke-kits.mjs [--keep]
import fs from "node:fs";
import path from "node:path";
import { createProject } from "../sokinl-ai/app/projects.mjs";
import { KITS } from "../sokinl-ai/app/kits.mjs";

const keep = process.argv.includes("--keep");
const root = path.resolve(import.meta.dirname, "..");
const stamp = Date.now().toString(36).slice(-4);
const rows = [];

for (const [id, kit] of Object.entries(KITS)) {
  const slug = `smoke-${id}-${stamp}`;
  const style = kit.styles?.[0]?.id;
  try {
    const p = createProject({ kitId: id, slug, style, language: kit.languageDefault || "vi", voice: kit.voiceDefault });
    const dir = p?.dir || path.join(root, slug);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    rows.push({ id, ok: true, files: files.length, dir });
  } catch (e) {
    rows.push({ id, ok: false, err: String(e.message || e).slice(0, 120) });
  }
}

for (const r of rows) console.log(r.ok ? `OK   ${r.id.padEnd(16)} ${r.files} file` : `FAIL ${r.id.padEnd(16)} ${r.err}`);
const failed = rows.filter((r) => !r.ok);

if (!keep) {
  for (const r of rows) {
    if (!r.dir) continue;
    const abs = path.resolve(r.dir);
    const base = path.basename(abs);
    if (!base.startsWith("smoke-")) continue;
    if (!abs.startsWith(root + path.sep)) continue;
    try { fs.rmSync(abs, { recursive: true, force: true, maxRetries: 6, retryDelay: 250 }); }
    catch (e) { console.log(`WARN không xoá được ${base}: ${e.code}`); }
  }
}
console.log(failed.length ? `RESULT: FAIL (${failed.length}/${rows.length})` : `RESULT: PASS (${rows.length} kit tạo được)`);
process.exit(failed.length ? 1 : 0);
