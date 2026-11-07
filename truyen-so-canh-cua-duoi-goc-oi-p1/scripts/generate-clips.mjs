#!/usr/bin/env node
// kits/kit-kids-story/scripts/generate-clips.mjs — Wrapper chuẩn Spec §5.4 sinh clip Veo i2v cho cảnh cao trào (impressive: true)
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = process.argv.find((a, i) => i >= 2 && !a.startsWith("--")) || path.resolve(SCRIPT_DIR, "..");
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const extraFlags = process.argv.slice(2).filter((a) => a.startsWith("--"));

if (!extraFlags.includes("--yes") && !extraFlags.includes("--dry-run")) {
  console.error("Chặn an toàn Credit (Spec §5.4): Thêm cờ --yes để xác nhận tiêu credit Veo i2v hoặc --dry-run để kiểm tra trước.");
  process.exit(2);
}

const res = spawnSync(
  process.execPath,
  [path.join(REPO_ROOT, "tools/run-flow-assets.mjs"), path.resolve(PROJECT_DIR), "--include-clips", ...extraFlags],
  { stdio: "inherit" }
);
process.exit(res.status ?? 0);
