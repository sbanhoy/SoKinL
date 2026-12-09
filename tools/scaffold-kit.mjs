// Scaffold một kit Hyperframes mới từ khung cinematic-explain: css/scenes rỗng, blobs trống, brand slug mới.
// Dùng: node tools/scaffold-kit.mjs <id> [durationSec] [GlobalName]
//   node tools/scaffold-kit.mjs mascot-3d 14 MascotScenes
// Chỉ chạy khi thư mục kit chưa có code (script ghi đè css/scenes).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const id = process.argv[2];
if (!id || !/^[a-z0-9-]+$/.test(id)) {
  console.error("usage: node tools/scaffold-kit.mjs <kit-id> [durationSec] [GlobalName]");
  process.exit(2);
}
const duration = Number(process.argv[3] || 30);
const globalName = process.argv[4] || id.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase()) + "Scenes";
const src = "kits/kit-cinematic-explain";
const dst = `kits/kit-${id}`;
const keepPlaybook = existsSync(join(dst, "PLAYBOOK.md")) ? readFileSync(join(dst, "PLAYBOOK.md"), "utf8") : "";

execFileSync("rsync", ["-a", "--delete",
  "--exclude", "renders/", "--exclude", "snapshots/",
  "--exclude", "assets/images/", "--exclude", "assets/audio/",
  "--exclude", "data/align/", "--exclude", "data/timeline.json",
  "--exclude", "data/vo-lines.json", "--exclude", "data/vo-envelope.json",
  "--exclude", "data/script.json", "--exclude", "data/storyboard.json",
  "--exclude", "data/render-report.json", "--exclude", "data/music-arrangement.json",
  `${src}/`, `${dst}/`], { stdio: "inherit" });

const html = join(dst, "index.html");
let h = readFileSync(html, "utf8");
for (const name of ["TIMING", "BRAND", "STORYBOARD"]) {
  const re = new RegExp(`/\\*${name}:BEGIN\\*/[\\s\\S]*?/\\*${name}:END\\*/`);
  if (!re.test(h)) throw new Error(`missing blob ${name}`);
}
h = h.replace(/\/\*TIMING:BEGIN\*\/[\s\S]*?\/\*TIMING:END\*\//,
  `/*TIMING:BEGIN*/window.TIMING={"duration":${duration},"fps":30,"scenes":{},"captions":[]};/*TIMING:END*/`);
h = h.replace(/\/\*BRAND:BEGIN\*\/[\s\S]*?\/\*BRAND:END\*\//, `/*BRAND:BEGIN*/window.BRAND={};/*BRAND:END*/`);
h = h.replace(/\/\*STORYBOARD:BEGIN\*\/[\s\S]*?\/\*STORYBOARD:END\*\//,
  `/*STORYBOARD:BEGIN*/window.STORYBOARD={"meta":{},"scenes":[]};/*STORYBOARD:END*/`);
h = h.replaceAll("cinematic.css", `${id}.css`)
  .replace("scenes/cinematic-explain-scenes.js", `scenes/${id}-scenes.js`)
  .replace(/window\.\w*Scenes\.build/, `window.${globalName}.build`)
  .replace(/data-duration="\d+"/, `data-duration="${duration}"`);
writeFileSync(html, h);

rmSync(join(dst, "cinematic.css"), { force: true });
rmSync(join(dst, "scenes/cinematic-explain-scenes.js"), { force: true });
rmSync(join(dst, "renders"), { recursive: true, force: true });
if (keepPlaybook) writeFileSync(join(dst, "PLAYBOOK.md"), keepPlaybook);

writeFileSync(join(dst, `${id}.css`),
  `/* ${id}.css — viết lại toàn bộ. */\n:root { --ink:#1b1b1f; }\n`
  + "* { box-sizing: border-box; }\nhtml, body { margin:0; padding:0; width:1080px; height:1920px; overflow:hidden; }\n");

writeFileSync(join(dst, `scenes/${id}-scenes.js`),
  `// ${id}-scenes.js — timeline GSAP paused. API: window.${globalName}.build(TIMING, STORYBOARD, BRAND).\n`
  + `(function () {\n  function build() { throw new Error("${id}: scenes chưa dựng"); }\n`
  + `  window.${globalName} = { build };\n})();\n`);

const brandPath = join(dst, "brand.json");
const brand = JSON.parse(readFileSync(brandPath, "utf8"));
brand.slug = id;
writeFileSync(brandPath, JSON.stringify(brand, null, 2) + "\n");

console.log(`scaffold ok -> ${dst} (duration ${duration}s, ${globalName})`);
