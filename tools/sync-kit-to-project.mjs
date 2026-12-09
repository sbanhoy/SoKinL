#!/usr/bin/env node
// tools/sync-kit-to-project.mjs — Đồng bộ runtime/template/scripts từ kits/<kit> sang project cũ (giữ nguyên data/ và assets/)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projectArg = process.argv[2];
const kitArg = process.argv[3] || "kit-kids-story";

if (!projectArg) {
  console.error("Usage: node tools/sync-kit-to-project.mjs <projectDir> [kitDirName]");
  process.exit(1);
}

const projectDir = path.resolve(projectArg);
const kitDir = path.resolve(REPO_ROOT, "kits", kitArg.startsWith("kit-") ? kitArg : `kit-${kitArg}`);

if (!fs.existsSync(kitDir)) {
  console.error(`Kit directory not found: ${kitDir}`);
  process.exit(2);
}

const SYNC_PATHS = [
  "index.html",
  "runtime/scene-registry.js",
  "scenes/page-flip.js",
  "scenes/cinematic-scenes.js",
  "scenes/kids-scenes.js",
  "styles/page-turn.css",
  "styles/cinematic.css",
  "styles/kids-scenes.css",
  "scripts/lib/inject-timing.mjs",
  "scripts/build-timeline.mjs",
  "scripts/generate-art.mjs",
  "scripts/generate-clips.mjs",
  "scripts/voice-director.mjs",
];

let copied = 0;
for (const rel of SYNC_PATHS) {
  const src = path.join(kitDir, rel);
  const dst = path.join(projectDir, rel);
  if (fs.existsSync(src)) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    copied++;
  }
}
console.log(`==> [sync-kit-to-project] Đã đồng bộ ${copied} file runtime/template từ ${path.basename(kitDir)} sang ${path.basename(projectDir)} (giữ nguyên data/ và assets/).`);
