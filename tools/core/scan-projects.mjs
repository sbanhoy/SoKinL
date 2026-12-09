// Quét project đủ dữ liệu để chạy golden (chỉ ĐỌC). Đoán kit: sokinl-kit.json > so build-timeline với skill > tên thư mục.
// Dùng (trong WS): node scan-projects.mjs
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import os from "node:os";

const WS = process.cwd();
const sha = (p) => { try { return createHash("sha256").update(readFileSync(p, "utf8").replace(/\r\n/g, "\n")).digest("hex"); } catch { return null; } };
const kitsMod = await import(path.join(WS, "sokinl-ai/app/kits.mjs"));
const K = kitsMod.KITS || kitsMod.default || kitsMod.kits;
const arr = Array.isArray(K) ? K : Object.values(K);
const SK = path.join(os.homedir(), ".claude/skills");
const bySha = new Map();
for (const k of arr) {
  const s = sha(path.join(SK, k.skillName || "", "scripts/build-timeline.mjs"));
  if (s) bySha.set(s, [...(bySha.get(s) || []), k.id]);
}
const rows = [];
for (const root of [".", "kits", "work"]) {
  const r = path.join(WS, root);
  for (const d of readdirSync(r)) {
    const p = path.join(r, d);
    try { if (!statSync(p).isDirectory()) continue; } catch { continue; }
    const need = ["scripts/build-timeline.mjs", "data/script.json", "data/vo-lines.json", "data/timeline.json"];
    if (!need.every((x) => existsSync(path.join(p, x)))) continue;
    let kit = null;
    try { kit = JSON.parse(readFileSync(path.join(p, "sokinl-kit.json"), "utf8")).kit; } catch {}
    const ids = bySha.get(sha(path.join(p, "scripts/build-timeline.mjs"))) || [];
    const name = arr.map((k) => k.id).filter((id) => d.includes(id)).sort((a, b) => b.length - a.length)[0];
    const align = existsSync(path.join(p, "data/align"));
    rows.push({ dir: path.relative(WS, p), kit: kit || name || (ids.length === 1 ? ids[0] : ""), shaKits: ids.length > 1 ? `${ids.length} kit chung` : ids.join(","), align, m: statSync(p).mtime.toISOString().slice(5, 10) });
  }
}
rows.sort((a, b) => (a.kit || "~").localeCompare(b.kit || "~"));
for (const r of rows) console.log(`${(r.kit || "?").padEnd(20)} ${r.dir.padEnd(48)} ${r.align ? "align" : "     "} ${r.m}  ${r.shaKits}`);
console.log("tổng", rows.length);
