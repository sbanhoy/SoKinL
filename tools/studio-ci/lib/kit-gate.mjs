// kit-gate.mjs — chạy theme-gate --strict, hạ FAIL→WARN cho kit nằm trong known-debt ("kit-gate").
import { loadDebt, run } from "./common.mjs";

const debt = new Set(loadDebt("kit-gate").map((x) => x.id));
const r = run("node tools/kit-gate/theme-gate.mjs --strict", { timeout: 120000 });
if (r.code === 0) {
  const line = r.out.split("\n").find((l) => /qua cổng/.test(l)) || "ok";
  console.log(`ok ${line.trim()}`);
  process.exit(0);
}

const failIds = new Set();
for (const line of r.out.split("\n")) {
  const m = line.match(/^([a-z][a-z0-9-]*)\s+.*✗/);
  if (m) failIds.add(m[1]);
}
const missing = r.out.match(/Thiếu G3[^:]*:\s*(.+)$/m);
if (missing) {
  for (const m of missing[1].matchAll(/([a-z][a-z0-9-]*)\s*\(/g)) failIds.add(m[1]);
}
const unknown = [...failIds].filter((id) => !debt.has(id));
if (unknown.length) {
  console.log(`FAIL kit-gate: ${unknown.length} kit lỗi mới ngoài known-debt: ${unknown.join(", ")}`);
  process.exit(1);
}
if (!failIds.size) {
  console.log("FAIL kit-gate: exit khác 0 nhưng không đọc được kit lỗi");
  console.log(r.out.split("\n").slice(-4).join(" | "));
  process.exit(1);
}
console.log(`WARN kit-gate: ${failIds.size} kit nợ cũ (${[...failIds].join(", ")}), lỗi mới = 0`);
process.exit(2);
