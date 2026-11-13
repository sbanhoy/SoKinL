// common.mjs — dùng chung cho các cổng của studio-ci: đường dẫn gốc, chạy lệnh, đọc known-debt.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const DEBT_FILE = path.join(ROOT, "tools/studio-ci/known-debt.json");

export function loadDebt(gate) {
  try {
    const all = JSON.parse(fs.readFileSync(DEBT_FILE, "utf8"));
    const list = Array.isArray(all?.[gate]) ? all[gate] : [];
    return list.filter((x) => x && (x.id || x.pattern) && x.reason);
  } catch {
    return [];
  }
}

export function run(cmd, { cwd = ROOT, timeout = 300000 } = {}) {
  const r = spawnSync("sh", ["-c", cmd], { cwd, encoding: "utf8", timeout, maxBuffer: 64 * 1024 * 1024 });
  return {
    code: r.status === null ? 124 : r.status,
    out: `${r.stdout || ""}${r.stderr || ""}`.trim(),
  };
}

export const tail = (s, n = 5) => s.split("\n").filter(Boolean).slice(-n).join("\n");

export function walk(dir, exts, out = [], depth = 0) {
  if (depth > 8 || !fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (["node_modules", ".git", "backup"].includes(e.name)) continue;
      walk(p, exts, out, depth + 1);
    } else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

export function parseArgs(argv = process.argv.slice(2)) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) continue;
    const k = argv[i].slice(2);
    const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : true;
    if (v !== true) i++;
    a[k] = v;
  }
  return a;
}
