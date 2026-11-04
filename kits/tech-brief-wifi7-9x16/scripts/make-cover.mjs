// make-cover.mjs: thumbnail / cover image of a tech-brief project, in the look of the video (night-teal or grid-whiteboard).
//   node scripts/make-cover.mjs [--style=night-teal|grid-whiteboard] [--data=data/cover.json] [--out=renders/cover.png]
//                               [--size=1080x1920|1080x1350] [--square] [--browser=<exe>]
// data/cover.json: see data/cover.example.json and references/storyboard-reference.md ("Cover"). Writes cover.html (project root,
// regenerated each run) and the PNG; --square also writes <out>-square.png (1080x1350, same data).
// Screenshot = one headless Chromium-family run (HyperFrames / puppeteer / Playwright cache first, then Edge / Chrome). The browser
// process is started with a private profile folder, stopped when it ends or after 60 s (whole process tree), and the profile is removed.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { browsers, killTree } from "./lib/headless-browser.mjs";
import { brandLogo, coverHtml, SIZES, validateCover } from "./lib/cover-html.mjs";
import { ensureDir, parseArgs, projectRoot, readJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const TIMEOUT_MS = 60_000;

/** one screenshot of `page` (file) into `png`; resolves true when the browser wrote the file */
function shoot(exe, page, png, [w, h]) {
  const profile = mkdtempSync(join(tmpdir(), "tb-cover-"));
  return new Promise((done) => {
    const p = spawn(exe, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--force-device-scale-factor=1", "--virtual-time-budget=4000",
      `--user-data-dir=${profile}`, `--window-size=${w},${h}`, `--screenshot=${png}`, `file:///${page.replaceAll("\\", "/")}`], { stdio: "ignore" });
    const timer = setTimeout(() => {
      killTree(p); // the whole tree of THIS browser only
    }, TIMEOUT_MS);
    const end = () => { clearTimeout(timer); rmSync(profile, { recursive: true, force: true }); done(existsSync(png)); };
    p.on("exit", end);
    p.on("error", end);
  });
}

async function renderOne(cover, style, size, out, brand, exes) {
  // brand = { name, logo, logoOnly } (see main)
  const page = join(root, "cover.html");
  writeFileSync(page, coverHtml(cover, { style, size, brand: brand.name, logo: brand.logo, logoOnly: brand.logoOnly }), "utf8");
  rmSync(out, { force: true });
  try {
    for (const exe of exes) if (await shoot(exe, page, out, SIZES[size])) return console.log(`cover ${size} (${style}) -> ${out}`);
    throw new Error("the browser wrote no screenshot (tried: " + exes.join(", ") + ")");
  } finally {
    rmSync(page, { force: true });
  }
}

async function main() {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const style = args.value("style") || /data-style="([\w-]+)"/.exec(html)?.[1] || "night-teal";
  if (!existsSync(join(root, "styles", `${style}.css`))) throw new Error(`unknown style "${style}": no styles/${style}.css in this project`);
  const size = args.value("size") || "1080x1920";
  if (!SIZES[size]) throw new Error(`--size must be one of ${Object.keys(SIZES).join(", ")}`);
  const dataRel = args.value("data") || "data/cover.json";
  if (!existsSync(join(root, dataRel))) throw new Error(`${dataRel} not found: copy data/cover.example.json to data/cover.json and edit it`);
  const cover = readJson(root, dataRel);
  const errors = validateCover(cover, { exists: (rel) => existsSync(resolve(root, rel)) });
  if (errors.length) throw new Error(`${dataRel}:\n - ${errors.join("\n - ")}`);
  const brandJson = existsSync(join(root, "brand.json")) ? readJson(root, "brand.json") : {};
  let logo = brandLogo(brandJson, style); // "" for the default AgentVid brand: text wordmark only
  if (logo && !existsSync(resolve(root, logo))) { console.warn(`brand logo not found (${logo}): the cover wordmark shows the name only`); logo = ""; }
  const brand = { name: brandJson.name || "AgentVid", logo, logoOnly: brandJson.wordmarkLogoOnly === true };
  const out = resolve(root, args.value("out") || "renders/cover.png");
  ensureDir(join(out, ".."));
  const exes = browsers(args.value("browser"));
  await renderOne(cover, style, size, out, brand, exes);
  if (args.has("--square")) await renderOne(cover, style, "1080x1350", out.replace(/\.png$/, "-square.png"), brand, exes);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
