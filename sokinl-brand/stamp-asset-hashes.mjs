#!/usr/bin/env node
// stamp-asset-hashes.mjs — cập nhật ?v=<hash> cho mọi ảnh trong web studio.
// Chạy sau khi đổi ảnh trong sokinl-ai/web: node sokinl-brand/stamp-asset-hashes.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, "..", "sokinl-ai", "web");
const TARGETS = ["studio-3d-live.html", "index.html", "studio-v2.html", "manifest.json"];

const hashOf = (file) =>
  crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 8);

let changedTotal = 0;
for (const name of TARGETS) {
  const file = path.join(WEB, name);
  if (!fs.existsSync(file)) continue;
  const before = fs.readFileSync(file, "utf8");
  const after = before.replace(/([\w./-]+\.(?:png|ico|svg))\?v=[0-9a-f]{6,}/g, (m, rel) => {
    const abs = path.join(WEB, rel.replace(/^\//, ""));
    if (!fs.existsSync(abs)) return m;
    return `${rel}?v=${hashOf(abs)}`;
  });
  if (after !== before) {
    fs.writeFileSync(file, after);
    const n = (before.match(/\?v=[0-9a-f]{6,}/g) || []).length;
    console.log(`✓ ${name}: cập nhật ${n} hash`);
    changedTotal += n;
  } else {
    console.log(`· ${name}: đã đúng`);
  }
}
console.log(changedTotal ? `\nđổi ${changedTotal} hash` : "\nkhông có hash nào cần đổi");
