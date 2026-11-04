// QA before render: hyperframes check, then a contact sheet with one frame per scene (60 % into the scene, when
// the motion has settled) and one near the start of every card (the colour-block wipe). Look at the sheets: text
// inside the safe box (x 80-900, y 360-1620), no shredded cut-out, no overlapping lines.
// Usage: node scripts/qa-promo-video.mjs [--skip-check]
// Writes renders/qa-sheet*.jpg; exits 1 when check fails.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ensureDir, parseArgs, projectRoot, readJson } from "./lib/project-io.mjs";

const HF = "hyperframes@0.8.75"; // same pin as scripts/render-and-verify.mjs
const root = projectRoot(import.meta.url);
const args = parseArgs();
const hf = (...a) => spawnSync(`npx --yes ${HF} ${a.join(" ")}`, { cwd: root, shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const renders = ensureDir(join(root, "renders"));
let failed = false;

if (!args.has("--skip-check")) {
  const r = hf("check");
  const out = r.stdout + r.stderr;
  console.log(out.split(/\r?\n/).filter((l) => /error\(s\)|✗|Check (passed|failed)/.test(l)).join("\n"));
  if (r.status !== 0 || /Check failed/.test(out)) failed = true;
}

const tl = readJson(root, "data/timeline.json");
const mids = tl.scenes.map((s) => (s.start + s.duration * 0.6).toFixed(2));
const wipes = tl.scenes.filter((s) => s.id.startsWith("card-")).map((s) => (s.start + 0.2).toFixed(2));
const fin = tl.scenes.find((s) => s.id === "finale"); // the photo wall before the call to action
if (fin) wipes.push((fin.start + Math.max(0.8, fin.cta * 0.6)).toFixed(2));
rmSync(join(root, "snapshots"), { recursive: true, force: true });
hf("snapshot", "--at", [...mids, ...wipes].sort((a, b) => a - b).join(","));
for (const f of existsSync(join(root, "snapshots")) ? readdirSync(join(root, "snapshots")) : [])
  if (/^contact-sheet.*\.jpg$/.test(f)) copyFileSync(join(root, "snapshots", f), join(renders, f.replace("contact-sheet", "qa-sheet")));
console.log(`scenes: renders/qa-sheet*.jpg at ${mids.join(", ")}s (+ wipes ${wipes.join(", ")}s)`);
if (failed) process.exit(1);
