// unit.mjs — chạy 3 bộ test. Fail khớp known-debt ("unit" theo pattern trong output) → WARN, còn lại FAIL.
import path from "node:path";
import { ROOT, loadDebt, run } from "./common.mjs";

const debt = loadDebt("unit");
const SUITES = [
  { name: "npm test", cmd: "npm test", cwd: "sokinl-ai" },
  { name: "node --test app/*.test.mjs", cmd: "node --test app/*.test.mjs", cwd: "sokinl-ai" },
  { name: "node --test youtube/user-loop", cmd: "node --test tools/youtube/user-loop/*.test.mjs", cwd: "." },
];

const rows = [];
for (const s of SUITES) {
  const r = run(s.cmd, { cwd: path.join(ROOT, s.cwd === "." ? "" : s.cwd), timeout: 600000 });
  const pass = (r.out.match(/ℹ pass (\d+)/) || [])[1];
  const failed = r.out.match(/ℹ fail (\d+)/)?.[1];
  const known = r.code !== 0 && debt.find((d) => r.out.includes(d.pattern));
  rows.push({
    name: s.name,
    ok: r.code === 0,
    known: !!known,
    pass: pass ? Number(pass) : null,
    fail: failed ? Number(failed) : null,
    tail: r.out.split("\n").filter(Boolean).slice(-3).join(" | "),
  });
}

const hard = rows.filter((r) => !r.ok && !r.known);
const warn = rows.filter((r) => !r.ok && r.known);
const fmt = (r) => `${r.name}: ${r.ok ? "ok" : r.known ? "nợ cũ" : "FAIL"}${r.pass !== null ? ` (pass ${r.pass}${r.fail ? `, fail ${r.fail}` : ""})` : ""}`;
const line = rows.map(fmt).join(" · ");

if (hard.length) {
  console.log(`FAIL ${line}`);
  for (const r of hard) console.log(`  ${r.name}: ${r.tail}`);
  process.exit(1);
}
if (warn.length) {
  console.log(`WARN ${line}`);
  process.exit(2);
}
console.log(`ok ${line}`);
