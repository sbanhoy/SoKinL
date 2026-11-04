// Lift a person's own website into a draft profile: capture every URL in parallel, download ALL original photos
// the pages reference (capture itself stops at an asset cap), shrink them to 1600 px JPG, number them on a contact
// sheet, and write data/facts.md (every text line with its source URL) + data/profile.draft.json (only values the
// pages state, each with a source; everything else "—"). No LLM: the agent turns the draft into data/profile.json.
// Usage: node scripts/extract-profile.mjs <url> [<url>...] [--max-photos=60]
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, join, sep } from "node:path";
import { accentFromColors, captureSlugs, eventCandidates, imageUrls, statCandidates, visibleLines, yearCandidates } from "./lib/extract-helpers.mjs";
import { ensureDir, parseArgs, projectRoot, writeJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const urls = process.argv.slice(2).filter((a) => /^https?:\/\//i.test(a));
if (!urls.length) throw new Error("usage: node scripts/extract-profile.mjs <url> [<url>...]");
const maxPhotos = Number(args.value("max-photos")) || 60;
const t0 = Date.now();
const secs = () => `${((Date.now() - t0) / 1000).toFixed(1)}s`;

const run = (cmd, argv, opts = {}) => new Promise((ok, fail) => {
  const p = spawn(cmd, argv, { shell: process.platform === "win32" && cmd === "npx", ...opts });
  let err = "";
  p.stderr?.on("data", (d) => (err += d));
  p.on("close", (code) => (code === 0 ? ok() : fail(new Error(`${cmd} ${argv[0]} exit ${code}: ${err.slice(-400)}`))));
});
const pool = async (items, n, fn) => {
  const out = [];
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k).catch((e) => ({ error: e.message })); }
  }));
  return out;
};
const slugs = captureSlugs(urls);
const slugOf = new Map(urls.map((u, i) => [u, slugs[i]]));
const slug = (u) => slugOf.get(u);

// 1. capture every page at once
const capDir = ensureDir(join(root, "capture"));
await pool(urls, urls.length, (u) => run("npx", ["--yes", "hyperframes@0.8.81", "capture", u, "-o", `capture/${slug(u)}`, "--skip-vision"], { cwd: root }));
console.log(`capture: ${urls.length} page(s) (${secs()})`);

// 2. text + tokens per page
const pages = urls.map((u) => {
  const dir = join(capDir, slug(u), "extracted");
  const read = (f) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : "");
  return { url: u, html: read("page.html"), lines: visibleLines(read("visible-text.txt")), tokens: JSON.parse(read("tokens.json") || "{}") };
});

// 3. every original photo, downloaded in parallel and shrunk
const ogImages = pages.map((p) => p.tokens.ogImage).filter(Boolean); // capture keeps it in tokens, not page.html
const photoUrls = [...new Set([...ogImages, ...pages.flatMap((p) => imageUrls(p.html, p.url))])].slice(0, maxPhotos);
const photoDir = ensureDir(join(root, "assets/profile/photos"));
// Sites that inline images as data: URIs (Wix, some builders) leave nothing to download: fall back to the files
// hyperframes capture already saved (photos only: no icons, favicons, contact sheets or tiny images).
const captured = urls.flatMap((u) => {
  const dir = join(capDir, slug(u), "assets");
  return existsSync(dir) ? readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f) && !/icon|favicon|contact-sheet|logo/i.test(f))
    .map((f) => join(dir, f)).filter((f) => statSync(f).size > 30 * 1024) : [];
});
const sources = [...photoUrls, ...(photoUrls.length < 8 ? captured : [])].slice(0, maxPhotos);
const photos = (await pool(sources, 6, async (u, i) => {
  const raw = join(photoDir, `raw-${i}`);
  if (/^https?:/i.test(u)) {
    const res = await fetch(u);
    if (!res.ok) throw new Error(`${res.status} ${u}`);
    writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  } else copyFileSync(u, raw);
  // cut-out portraits keep their transparency (PNG); everything else becomes a 1600 px JPG
  const pixFmt = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt", "-of", "csv=p=0", raw], { encoding: "utf8" }).stdout.trim();
  const ext = /^(rgba|ya|argb|bgra|abgr|pal8)/.test(pixFmt) ? "png" : "jpg";
  const base = /^https?:/i.test(u) ? decodeURIComponent(u.split("?")[0].split("/").pop()) : basename(u);
  const name = `${String(i + 1).padStart(2, "0")}-${base.replace(/\.[A-Za-z0-9_-]{6,}(?=\.\w+$)/, "").replace(/\.\w+$/, "").replace(/[^a-z0-9-]+/gi, "-").slice(0, 40)}.${ext}`;
  await run("ffmpeg", ["-v", "error", "-y", "-i", raw, "-vf", "scale='min(1600,iw)':-2", ...(ext === "jpg" ? ["-q:v", "3"] : []), join(photoDir, name)]);
  rmSync(raw, { force: true });
  return { file: `assets/profile/photos/${name}`, source: /^https?:/i.test(u) ? u : `capture: ${u.slice(root.length + 1).split(sep).join("/")}` };
}));
const failed = photos.filter((p) => p?.error);
if (failed.length) console.warn(`photos: ${failed.length} failed, e.g. ${failed.slice(0, 3).map((p) => p.error.slice(0, 160)).join(" | ")}`);
photos.splice(0, photos.length, ...photos.filter((p) => p && !p.error));
console.log(`photos: ${photos.length}/${sources.length} saved (${photoUrls.length} from page urls, ${sources.length - photoUrls.length} from the capture) (${secs()})`);

// 4. numbered contact sheet (8 per row) to pick portrait, events and wall photos by number
if (photos.length) {
  const cols = 8, rows = Math.ceil(photos.length / cols), W = 320, H = 213;
  const inputs = photos.flatMap((p) => ["-i", join(root, p.file)]);
  const cells = photos.map((_, i) => `[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},drawtext=text='${i + 1}':x=8:y=6:fontsize=28:fontcolor=yellow:box=1:boxcolor=black@0.7[c${i}]`);
  const layout = photos.map((_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join("|");
  const stack = photos.length > 1 ? `${photos.map((_, i) => `[c${i}]`).join("")}xstack=inputs=${photos.length}:layout=${layout}:fill=black[out]` : "[c0]null[out]";
  await run("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", [...cells, stack].join(";"), "-map", "[out]", "-frames:v", "1", join(root, "assets/profile/contact-sheet.jpg")])
    .catch((e) => console.warn(`contact sheet: ${e.message}`));
  console.log(`contact sheet: assets/profile/contact-sheet.jpg (${rows} row(s))`);
}

// 5. facts.md: every visible line with its page, so each on-screen claim can cite a source
const facts = ["# Facts (extracted, verbatim)", "", ...pages.flatMap((p) => [`## ${p.url}`, "", ...p.lines.map((l) => `- [${l.tag}] ${l.text}`), ""])];
writeFileSync(join(root, "data/facts.md"), facts.join("\n"));

// 6. draft: stated values only, each with its source
const EVENT_PAGE = /event|su-kien|speaking|talks|media/i;
const home = pages[0];
const title = (home.tokens.title || "").split("|")[0].trim();
const h1 = home.lines.find((l) => l.tag === "h1")?.text || "";
const ogImage = home.tokens.ogImage;
const photoFor = (u) => photos.find((p) => p.source === (u && new URL(u, home.url).href))?.file || "—";
const draft = {
  _doc: "DRAFT from extract-profile: every value states its source; '—' = not stated on the site. Copy to data/profile.json, fill the narrative lines (open, philosophy, outroLine) in the person's own words, confirm roles at the review gate.",
  language: /[àáảãạăâđêôơư]/i.test(facts.join(" ")) ? "vi" : "en",
  accent: accentFromColors(pages.flatMap((p) => p.tokens.colors || [])) || "—",
  person: { name: h1 || title || "—", nameSource: h1 ? `${home.url} h1` : title ? `${home.url} <title>` : "—", role: "—", portrait: photoFor(ogImage), url: new URL(home.url).host.replace(/^www\./, "") },
  statCandidates: pages.flatMap((p) => statCandidates(p.lines, p.url)).filter((x, i, all) => all.findIndex((y) => y.value === x.value) === i).slice(0, 8),
  journeyCandidates: pages.flatMap((p) => yearCandidates(p.lines, p.url)).slice(0, 8),
  // a dedicated events page wins: dated h3s elsewhere are usually posts, not appearances
  eventCandidates: (pages.some((p) => EVENT_PAGE.test(p.url)) ? pages.filter((p) => EVENT_PAGE.test(p.url)) : pages)
    .flatMap((p) => eventCandidates(p.lines, p.url)).filter((e, i, all) => all.findIndex((x) => x.name === e.name) === i).slice(0, 12),
  photos: photos.map((p, i) => ({ n: i + 1, ...p })),
};
writeJson(root, "data/profile.draft.json", draft, 2);
console.log(`draft: data/profile.draft.json — ${draft.statCandidates.length} stats, ${draft.journeyCandidates.length} years, ${draft.eventCandidates.length} events, accent ${draft.accent} (${secs()})`);
