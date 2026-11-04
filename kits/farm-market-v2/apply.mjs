// apply.mjs — opt an existing farm-market project into the v2 look + motion (idempotent).
//   node farm-market-v2/apply.mjs <project dir>
// Copies the v2 layer into the project and rewrites only four things in index.html:
//   link styles/<style>.css -> styles/v2.css · body class style-<style> -> style-v2
//   script scenes/farm-scenes.js -> scenes/farm-v2-scenes.js · InkTheme.build options (transitions + outro)
// The kit engine (~/.claude/skills/agentvid-motion-farm-market-9x16) is never touched.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const project = process.argv[2] && resolve(process.argv[2]);
if (!project || !existsSync(join(project, "index.html"))) {
  console.error("usage: node farm-market-v2/apply.mjs <project dir with index.html>");
  process.exit(1);
}

for (const dir of ["styles", "scenes"]) mkdirSync(join(project, dir), { recursive: true });
copyFileSync(join(here, "styles/v2.css"), join(project, "styles/v2.css"));
copyFileSync(join(here, "scenes/farm-v2-scenes.js"), join(project, "scenes/farm-v2-scenes.js"));

const file = join(project, "index.html");
let html = readFileSync(file, "utf8");
const before = html;

html = html.replace(/<link rel="stylesheet" href="styles\/[\w-]+\.css">/, '<link rel="stylesheet" href="styles/v2.css">');
html = html.replace(/<body class="style-[\w-]+">/, '<body class="style-v2">');
html = html.replace(/<script src="scenes\/farm-scenes\.js"><\/script>/, '<script src="scenes/farm-v2-scenes.js"></script>');
html = html.replace(
  /InkTheme\.build\(kit,\s*\{[\s\S]*?\}\);/,
  `InkTheme.build(kit, {
          pickTransition: FarmScenes.pickTransition,
          transitions: FarmScenes.transitions,
          outro: FarmScenes.outro,
        });`,
);

if (html === before) {
  console.log("already on v2 (no changes)");
} else {
  writeFileSync(file, html);
  console.log("patched index.html -> v2");
}
