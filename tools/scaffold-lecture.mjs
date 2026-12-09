// Scaffold kits/kit-animated-lecture từ khung cinematic-explain (css/scenes rỗng, blobs trống).
// Dùng một lần; chạy lại sẽ ghi đè css/scenes nên chỉ chạy khi chưa có code.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const src = "kits/kit-cinematic-explain";
const dst = "kits/kit-animated-lecture";
const keepPlaybook = existsSync(join(dst, "PLAYBOOK.md"))
  ? readFileSync(join(dst, "PLAYBOOK.md"), "utf8")
  : "";

execFileSync("rsync", [
  "-a", "--delete",
  "--exclude", "renders/", "--exclude", "snapshots/",
  "--exclude", "assets/images/", "--exclude", "assets/audio/",
  "--exclude", "data/align/", "--exclude", "data/timeline.json",
  "--exclude", "data/vo-lines.json", "--exclude", "data/vo-envelope.json",
  "--exclude", "data/script.json", "--exclude", "data/storyboard.json",
  "--exclude", "data/render-report.json", "--exclude", "data/music-arrangement.json",
  `${src}/`, `${dst}/`,
], { stdio: "inherit" });

const html = join(dst, "index.html");
let h = readFileSync(html, "utf8");
const blob = (name, value) =>
  new RegExp(`/\\*${name}:BEGIN\\*/[\\s\\S]*?/\\*${name}:END\\*/`)
    .test(h) || (() => { throw new Error(`missing blob ${name}`); })();
blob("TIMING"); blob("BRAND"); blob("STORYBOARD");
h = h.replace(/\/\*TIMING:BEGIN\*\/[\s\S]*?\/\*TIMING:END\*\//,
  `/*TIMING:BEGIN*/window.TIMING={"duration":180,"fps":30,"scenes":{},"captions":[]};/*TIMING:END*/`);
h = h.replace(/\/\*BRAND:BEGIN\*\/[\s\S]*?\/\*BRAND:END\*\//,
  `/*BRAND:BEGIN*/window.BRAND={};/*BRAND:END*/`);
h = h.replace(/\/\*STORYBOARD:BEGIN\*\/[\s\S]*?\/\*STORYBOARD:END\*\//,
  `/*STORYBOARD:BEGIN*/window.STORYBOARD={"meta":{},"scenes":[]};/*STORYBOARD:END*/`);
h = h.replaceAll("cinematic.css", "animated-lecture.css")
  .replaceAll("scenes/cinematic-explain-scenes.js", "scenes/animated-lecture-scenes.js")
  .replaceAll("window.CinematicScenes", "window.LectureScenes")
  .replace('data-duration="30"', 'data-duration="180"');
writeFileSync(html, h);

rmSync(join(dst, "cinematic.css"), { force: true });
rmSync(join(dst, "scenes/cinematic-explain-scenes.js"), { force: true });
rmSync(join(dst, "renders"), { recursive: true, force: true });
if (keepPlaybook) writeFileSync(join(dst, "PLAYBOOK.md"), keepPlaybook);

writeFileSync(join(dst, "animated-lecture.css"),
  "/* animated-lecture.css — bài giảng hoạt hình: nhân vật vector + bảng vẽ dần. Viết lại toàn bộ. */\n"
  + ":root { --lec-ink:#1b1b1f; --lec-paper:#f3efe6; --lec-accent:#d4543c; }\n"
  + "* { box-sizing: border-box; }\n"
  + "html, body { margin:0; padding:0; width:1080px; height:1920px; overflow:hidden; }\n");

writeFileSync(join(dst, "scenes/animated-lecture-scenes.js"),
  "// animated-lecture-scenes.js — dựng timeline GSAP paused cho kit bài giảng hoạt hình.\n"
  + "// API: window.LectureScenes.build(TIMING, STORYBOARD, BRAND) -> gsap.timeline, window.renderAt(t).\n"
  + "(function () {\n  function build() { throw new Error(\"animated-lecture: scenes chưa dựng\"); }\n"
  + "  window.LectureScenes = { build };\n})();\n");

const brandPath = join(dst, "brand.json");
const brand = JSON.parse(readFileSync(brandPath, "utf8"));
brand.slug = "animated-lecture";
writeFileSync(brandPath, JSON.stringify(brand, null, 2) + "\n");

console.log("scaffold ok ->", dst);
