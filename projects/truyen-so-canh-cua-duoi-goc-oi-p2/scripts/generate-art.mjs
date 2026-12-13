#!/usr/bin/env node
// kits/kit-kids-story/scripts/generate-art.mjs — Wrapper chuẩn Spec §5.3 gọi tools/run-flow-assets.mjs kèm --rebuild-plan
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = process.argv.find((a, i) => i >= 2 && !a.startsWith("--")) || path.resolve(SCRIPT_DIR, "..");
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../../..");
const extraFlags = process.argv.slice(2).filter((a) => a.startsWith("--"));

const res = spawnSync(
  process.execPath,
  [path.join(REPO_ROOT, "tools/run-flow-assets.mjs"), path.resolve(PROJECT_DIR), "--rebuild-plan", ...extraFlags],
  { stdio: "inherit" }
);
process.exit(res.status ?? 0);
