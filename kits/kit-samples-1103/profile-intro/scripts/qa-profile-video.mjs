// QA before render: hyperframes check, a contact sheet at every scene midpoint, and a glyph proof that renders every
// non-ASCII string of the profile in the font it will use (serif / sans / mono, with the chosen style) and marks a
// line ✗ when any character falls back to another font (width differs between two fallback stacks) — the class
// of bug `check` cannot see (a font without Vietnamese marks).
// Usage: node scripts/qa-profile-video.mjs [--skip-check]
// Writes renders/qa-sheet*.jpg and renders/qa-glyphs.png; exits 1 when check fails. Read the glyph sheet: ✗ on a
// letter = that font lacks it (fix the text or the style); ✗ on a symbol such as → is a harmless fallback.
import { spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ensureDir, parseArgs, projectRoot, readJson } from "./lib/project-io.mjs";

const HF = "hyperframes@0.8.81";
const root = projectRoot(import.meta.url);
const args = parseArgs();
const hf = (cwd, ...a) => spawnSync(`npx --yes ${HF} ${a.join(" ")}`, { cwd, shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const renders = ensureDir(join(root, "renders"));
let failed = false;

// 1. check
if (!args.has("--skip-check")) {
  const r = hf(root, "check");
  const summary = (r.stdout + r.stderr).split(/\r?\n/).filter((l) => /error\(s\)|✗|Check (passed|failed)/.test(l));
  console.log(summary.join("\n"));
  if (r.status !== 0 || /Check failed/.test(r.stdout + r.stderr)) failed = true;
}

// 2. contact sheet at scene midpoints
const tl = readJson(root, "data/timeline.json");
const mids = tl.scenes.map((s) => (s.start + s.duration * 0.6).toFixed(2));
rmSync(join(root, "snapshots"), { recursive: true, force: true });
hf(root, "snapshot", "--at", mids.join(","));
for (const f of existsSync(join(root, "snapshots")) ? readdirSync(join(root, "snapshots")) : [])
  if (/^contact-sheet.*\.jpg$/.test(f)) copyFileSync(join(root, "snapshots", f), join(renders, f.replace("contact-sheet", "qa-sheet")));
console.log(`scenes: renders/qa-sheet*.jpg at ${mids.join(", ")}s`);

// 3. glyph proof
const p = readJson(root, "data/profile.json");
const person = p.person || {}, ev = p.events || {}, eco = p.ecosystem || {}, ph = p.philosophy || {};
const nodes = (eco.nodes || []).map((n) => (typeof n === "string" ? n : `${n.label} ${n.tag || ""}`));
const roles = {
  serif: [p.open?.kicker, ...(p.open?.tagline || []), person.name, person.ghost, person.outroLine, ...(p.journey?.stations || []).map((s) => s.title),
    ...(p.stats?.items || []).map((s) => s.label), p.wall?.line, eco.hub, eco.focus?.caption, ph.whisper],
  sans: [p.open?.word, p.open?.ghost, ...(person.nameLines || [String(person.name || "").toUpperCase()]), ev.title, ...(ev.items || []).map((e) => e.name),
    ...(ph.slams || []).flatMap((s) => [s[0], s[1]])],
  mono: [p.hudTitle, person.role, person.roleLine, ...(person.chips || []), p.open?.subtitle, ...(p.open?.tools || []), p.journey?.label,
    ...(p.journey?.stations || []).map((s) => s.detail), ev.subtitle, ...(ev.items || []).map((e) => e.meta), p.wall?.kicker, eco.kicker, eco.hubSub,
    ...nodes, ph.whisperSub, ...(ph.slams || []).map((s) => s[2]), person.url],
};
const weight = { serif: 500, sans: 900, mono: 400 };
const lines = Object.entries(roles).flatMap(([role, list]) =>
  [...new Set(list.filter((s) => s && /[^\x00-\x7f]/.test(s)))].map((text) => ({ role, text })));
const dir = join(root, ".qa-glyphs");
// Windows can hold the snapshot browser's lock on the folder for a moment: retry, and never fail QA on cleanup
const clean = (d) => { try { rmSync(d, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch (e) { console.warn(`cleanup: ${e.code} ${d}`); } };
clean(dir);
mkdirSync(dir, { recursive: true });
for (const f of ["fonts.css", "styles.css", "styles-fonts.css", "hyperframes.json"]) if (existsSync(join(root, f))) copyFileSync(join(root, f), join(dir, f));
cpSync(join(root, "assets/fonts"), join(dir, "assets/fonts"), { recursive: true });
const style = /data-style="([^"]+)"/.exec(readFileSync(join(root, "index.html"), "utf8"))?.[1] || "";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const rows = lines.map((l, i) => `<div class="ln" data-role="${l.role}"><b class="mk" id="mk${i}">·</b><span class="tx" id="tx${i}">${esc(l.text)}</span></div>`).join("\n");
const perCol = Math.ceil(lines.length / 2) || 1;
const size = Math.max(16, Math.min(34, Math.floor(980 / perCol)));
writeFileSync(join(dir, "index.html"), `<!doctype html><html lang="vi"><head><meta charset="UTF-8">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<link rel="stylesheet" href="fonts.css">${existsSync(join(root, "styles.css")) ? '<link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="styles-fonts.css">' : ""}
<style>:root{--serif:"Lora",serif;--sans:"Be Vietnam Pro",sans-serif;--mono:"JetBrains Mono",monospace}
*{margin:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden;background:#fff}
#root{position:relative;width:100%;height:100%;padding:40px 50px;column-count:2;column-gap:60px;background:#fff;color:#111;font-variant-numeric:lining-nums}
.ln{display:flex;gap:14px;align-items:baseline;font-size:${size}px;line-height:1.5;white-space:nowrap;overflow:hidden;break-inside:avoid}
.ln[data-role=serif] .tx{font-family:var(--serif);font-weight:500}.ln[data-role=sans] .tx{font-family:var(--sans);font-weight:900}.ln[data-role=mono] .tx{font-family:var(--mono);font-weight:400}
.mk{font:700 ${size}px monospace;width:1.4em}.ok{color:#1b7f3b}.bad{color:#d0021b}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="1" data-width="1920" data-height="1080" ${style ? `data-style="${style}"` : ""}>
${rows}
</div>
<script>
const W = ${JSON.stringify(weight)};
const cv = document.createElement("canvas").getContext("2d");
const fam = (role) => getComputedStyle(document.getElementById("root")).getPropertyValue("--" + role).split(",")[0].trim();
// Width with two different fallback stacks: equal widths = every glyph came from the named font.
function mark() {
  document.querySelectorAll(".ln").forEach((ln, i) => {
    const role = ln.dataset.role, text = ln.querySelector(".tx").textContent;
    const w = (fb) => { cv.font = W[role] + " 60px " + fam(role) + ", " + fb; return cv.measureText(text).width; };
    const ok = Math.abs(w("serif") - w("monospace")) < 0.5;
    const mk = ln.querySelector(".mk");
    mk.textContent = ok ? "✓" : "✗"; mk.className = "mk " + (ok ? "ok" : "bad");
    ln.dataset.ok = ok ? "1" : "0";
  });
}
const tl = gsap.timeline({ paused: true });
tl.to({ v: 0 }, { v: 1, duration: 1, ease: "none", onUpdate: mark });
window.__timelines["main"] = tl;
</script></body></html>`);
clean(join(dir, "snapshots"));
hf(dir, "snapshot", "--at", "0.5");
const shot = join(dir, "snapshots", readdirSync(join(dir, "snapshots")).find((f) => f.endsWith(".png")) || "");
if (existsSync(shot)) copyFileSync(shot, join(renders, "qa-glyphs.png"));
console.log(`glyphs: ${lines.length} non-ASCII line(s) -> renders/qa-glyphs.png (✓ = every character from the named font, ✗ = fallback)`);
clean(dir);
if (failed) {
  console.error("qa: check failed");
  process.exit(1);
}
