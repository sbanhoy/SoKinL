// links.mjs — mọi src=/href= nội bộ trong sokinl-ai/web/*.html và chuỗi asset .css/.js nội bộ phải có trên đĩa.
// Bỏ qua URL ngoài, data:, #, mailto:, route động (/api/…, /review/…, /file?, /kit-samples.js, /thumbs/…).
import fs from "node:fs";
import path from "node:path";
import { ROOT, loadDebt } from "./common.mjs";

const WEB = path.join(ROOT, "sokinl-ai/web");
const DEBT = new Set(loadDebt("links").map((x) => x.id));
const SKIP_PREFIX = ["/api/", "/review/", "/file", "/kit-samples.js", "/thumbs/", "/route", "/eta"];
const SKIP_FILE = new Set(["/", ""]);
const bad = [];
let checked = 0;

function resolve(ref, htmlFile) {
  let p = ref.trim();
  if (!p || p === "/" || p.startsWith("#") || p.startsWith("?")) return null;
  if (/^(https?:|data:|mailto:|javascript:|tel:|blob:|\/\/)/i.test(p)) return null;
  if (SKIP_PREFIX.some((x) => p.startsWith(x)) || SKIP_FILE.has(p)) return null;
  if (p === "kit-samples.js" || p.endsWith("/kit-samples.js")) return null;
  if (/[$<>{}\s]/.test(p)) return null;
  p = p.split("#")[0].split("?")[0];
  if (!p) return null;
  const abs = p.startsWith("/") ? path.join(WEB, p.slice(1)) : path.join(path.dirname(htmlFile), p);
  return { ref: p, abs };
}

for (const name of fs.readdirSync(WEB).filter((f) => f.endsWith(".html")).sort()) {
  const file = path.join(WEB, name);
  const src = fs.readFileSync(file, "utf8");
  const refs = [];
  for (const m of src.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) refs.push(m[1]);
  // chuỗi asset tĩnh trong JS/JSON nhúng: "….css", "….js"
  for (const m of src.matchAll(/["']([^"'\s]+\.(?:css|js))["']/gi)) refs.push(m[1]);
  for (const ref of new Set(refs)) {
    const r = resolve(ref, file);
    if (!r) continue;
    checked++;
    if (fs.existsSync(r.abs)) continue;
    const id = `${name}:${r.ref}`;
    bad.push({ id, known: DEBT.has(id) });
  }
}

const unknown = bad.filter((b) => !b.known);
const debt = bad.filter((b) => b.known);
if (unknown.length) {
  console.log(`FAIL ${unknown.length} liên kết nội bộ không tồn tại (đã kiểm ${checked})`);
  for (const b of unknown.slice(0, 10)) console.log(`  thiếu: ${b.id}`);
  process.exit(1);
}
if (debt.length) {
  console.log(`WARN ${debt.length} liên kết thiếu thuộc nợ cũ (đã kiểm ${checked}): ${debt.map((d) => d.id).join(", ")}`);
  process.exit(2);
}
console.log(`ok ${checked} liên kết nội bộ đều tồn tại`);
