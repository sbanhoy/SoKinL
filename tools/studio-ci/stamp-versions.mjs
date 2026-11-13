#!/usr/bin/env node
// stamp-versions.mjs — đặt ?v=<8 hex sha256 của NỘI DUNG file> cho mọi <script src>/<link href> nội bộ (.js/.css) trong HTML.
// Vì sao: server trả file có ?v= với Cache-Control immutable 1 năm. Sửa JS/CSS mà quên đổi ?v= thì người dùng cũ giữ bản cũ mãi.
//   node tools/studio-ci/stamp-versions.mjs sokinl-ai/web/studio-next.html          # ghi lại ?v=
//   node tools/studio-ci/stamp-versions.mjs sokinl-ai/web/studio-next.html --check  # chỉ kiểm, exit 1 nếu lệch
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const check = process.argv.includes("--check");
if (!files.length) { console.error("cách dùng: stamp-versions.mjs <file.html>... [--check]"); process.exit(2); }
let bad = 0, changed = 0, seen = 0;
for (const html of files) {
  const dir = path.dirname(html);
  const src = fs.readFileSync(html, "utf8");
  const out = src.replace(/\b(src|href)=(["'])(?!https?:|\/\/|data:|#)([^"'?#]+\.(?:js|css))(?:\?v=[^"'#]*)?\2/g, (m, attr, q, rel) => {
    const file = path.join(dir, rel.replace(/^\.?\//, ""));
    if (!fs.existsSync(file)) return m; // route động (vd /kit-samples.js) giữ nguyên
    seen++;
    const h = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
    const next = `${attr}=${q}${rel}?v=${h}${q}`;
    if (next !== m) { if (check) { bad++; console.log(`LỆCH ${html}: ${rel} cần ?v=${h}`); } else changed++; }
    return next;
  });
  if (!check && out !== src) fs.writeFileSync(html, out);
}
if (check) { console.log(bad ? `FAIL ${bad}/${seen} tham chiếu lệch phiên bản` : `PASS ${seen} tham chiếu, mọi ?v= khớp nội dung file`); process.exit(bad ? 1 : 0); }
console.log(`Đã đóng dấu ${changed}/${seen} tham chiếu`);
