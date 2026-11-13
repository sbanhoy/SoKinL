// syntax.mjs — node --check mọi sokinl-ai/app/**/*.mjs và sokinl-ai/web/*.js.
// .js có import/export được kiểm như module bằng cách copy sang tmp/ci/syntax/ (node --check theo đuôi file).
import fs from "node:fs";
import path from "node:path";
import { ROOT, run, walk } from "./common.mjs";

const appFiles = walk(path.join(ROOT, "sokinl-ai/app"), [".mjs"]);
const webDir = path.join(ROOT, "sokinl-ai/web");
const webFiles = fs.existsSync(webDir)
  ? fs.readdirSync(webDir).filter((f) => f.endsWith(".js")).map((f) => path.join(webDir, f))
  : [];
const files = [...appFiles, ...webFiles];
const tmp = path.join(ROOT, "tmp/ci/syntax");
fs.mkdirSync(tmp, { recursive: true });

const bad = [];
for (const f of files) {
  let target = f;
  if (f.endsWith(".js")) {
    const src = fs.readFileSync(f, "utf8");
    if (/^\s*(import|export)\s/m.test(src)) {
      target = path.join(tmp, path.basename(f, ".js") + ".mjs");
      fs.writeFileSync(target, src);
    }
  }
  const r = run(`node --check ${JSON.stringify(target)}`);
  if (r.code !== 0) bad.push(`${path.relative(ROOT, f)}: ${r.out.split("\n").slice(0, 3).join(" ")}`);
}

if (bad.length) {
  console.log(`FAIL ${bad.length}/${files.length} file lỗi cú pháp`);
  for (const b of bad.slice(0, 8)) console.log(`  ${b}`);
  process.exit(1);
}
console.log(`ok ${files.length} file (${appFiles.length} app, ${webFiles.length} web)`);
