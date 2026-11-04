/* Tính lại ?v=<hash> cho CSS/JS của studio sau mỗi lần sửa.
   Chạy: node sokinl-ai/scripts/hash-assets.mjs
   Vì sao: asset được cache `immutable` với ?v=, nên đổi nội dung PHẢI đổi hash. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..", "web");
const h = (p) => createHash("md5").update(readFileSync(join(web, p))).digest("hex").slice(0, 8);

const css = h("studio-3d-live.css");
const js = h("studio-3d-live.js");
const htmlPath = join(web, "studio-3d-live.html");
let html = readFileSync(htmlPath, "utf8");
html = html
  .replace(/studio-3d-live\.css\?v=[0-9a-f]+/, `studio-3d-live.css?v=${css}`)
  .replace(/studio-3d-live\.js\?v=[0-9a-f]+/, `studio-3d-live.js?v=${js}`);
writeFileSync(htmlPath, html);
console.log(`css?v=${css}  js?v=${js}`);
