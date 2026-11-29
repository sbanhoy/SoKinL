// verify.mjs — đo 6 chỉ số của chuẩn harness 7 khu (spec mục 7).
// Chạy: node tools/night/checks/verify-chuan-harness.mjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const R = "/Users/luongthanhvanlong/VScode/Content Creater";
const read = (f) => fs.readFileSync(`${R}/${f}`, "utf8");
const bytes = (f) => (f.startsWith("/") ? fs.statSync(f) : fs.statSync(`${R}/${f}`)).size;

const A = read("AGENTS.md"), L = read("AGENTS.local.md");
const D = fs.readFileSync(`${process.env.HOME}/.dsh/AGENTS.md`, "utf8");
const always = bytes("AGENTS.md") + bytes("AGENTS.local.md") + bytes(`${process.env.HOME}/.dsh/AGENTS.md`);

// Chuỗi luật không được mất khi rút gọn
const CAN = ["R3", "scope-claim", "RESULT.json", "theme-gate", "impeccable-agent",
  "ds-gu-anh-long", "minimal-talking-head", "ctx-meter", "HANDOFF", "gate-lock",
  "secrets.env", "render-lock", "verify-task", "baton"];

const index = fs.existsSync(`${R}/.ecc/memory/INDEX.md`) ? fs.readFileSync(`${R}/.ecc/memory/INDEX.md`, "utf8").split("\n").filter((l) => l.trim().startsWith("|")).length - 2 : 0;
const effort = (read(".agents/task-template.md").match(/^effort=/gm) || []).length;

const r = {
  always_on_B: always,
  budgets: { "always-on ≤28000": always <= 28000, "AGENTS.md ≤16500": bytes("AGENTS.md") <= 16500, "AGENTS.local.md ≤11000": bytes("AGENTS.local.md") <= 11000 },
  agents_md_B: bytes("AGENTS.md"),
  local_B: bytes("AGENTS.local.md"),
  missing_strings: CAN.filter((s) => !A.includes(s) && !L.includes(s)),
  ecc_index_rows: index,
  effort_in_template: effort,
  pointer_sections: (L.match(/lên `AGENTS\.md/g) || []).length,
};
r.ok = Object.values(r.budgets).every(Boolean) && r.missing_strings.length === 0 && effort === 0 && index >= 48;
console.log(JSON.stringify(r, null, 1));
process.exit(r.ok ? 0 : 1);
