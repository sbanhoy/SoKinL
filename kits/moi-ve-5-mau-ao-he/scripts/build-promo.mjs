// Product promo: data/product.json -> scene timing fitted to a measured music track -> assets/audio/mix.m4a,
// data/timeline-config.json, compositions/pp-card-<n>.html and index.html. Replaces the narrated pipeline's
// build-timeline for this music-only theme; render with scripts/render-and-verify.mjs afterwards.
// Usage: node scripts/build-promo.mjs [--dry] [--no-audio] [--music=drive|cinematic|minimal]
//   --dry       print the plan (scenes, music edit, SFX) and exit
//   --no-audio  keep the existing mix (text/photo edits that do not change any scene length)
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkProduct, normaliseProducts } from "./lib/check-product.mjs";
import { cardComposition, injectPromo, onScreenText } from "./lib/promo-inject.mjs";
import { renderPromoMix, sfxCues } from "./lib/promo-audio.mjs";
import { MAX_PRODUCTS, computeSlots } from "./lib/promo-slots.mjs";
import { parseArgs, projectRoot, readJson, readJsonIf, writeJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const data = normaliseProducts(readJson(root, "data/product.json"));
const theme = readJsonIf(root, "data/theme.json", {});
const aspect = readJson(root, "data/aspect.json");
data.style = data.style || theme.defaultStyle;
const { errors, warnings } = checkProduct(data, root, Object.keys(theme.styles || { [data.style]: 1 })); // sees the whole list: it warns when products are dropped
data.products = (data.products || []).slice(0, MAX_PRODUCTS);
for (const w of warnings) console.warn(`product: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`product: ${e}`);
  process.exit(1);
}

const library = readJson(root, "assets/audio/music/library.json");
const trackId = args.value("music") || data.music || library.default;
const track = library.tracks[trackId];
if (!track) throw new Error(`unknown music "${trackId}" (library: ${Object.keys(library.tracks).join(", ")})`);

const slots = computeSlots(data, track);
console.log(`music "${trackId}" (${track.mood}), look ${data.style}`);
console.log(`  edit: ${slots.music.segments.map(([a, b]) => `${a}–${b}`).join(" + ")}${slots.music.slack ? `, slack ${slots.music.slack}s on the grid` : ""}${slots.music.synthHit ? ", impact made in the mix" : ""}`);
for (const s of slots.scenes) console.log(`  ${s.id.padEnd(8)} ${String(s.start).padStart(6)} → ${(s.start + s.duration).toFixed(2).padStart(6)}  (${s.duration}s)`);
console.log(`  hit ${slots.music.hit}s, total ${slots.duration}s`);
const words = (data.slam?.words || []).length;
if (args.has("--dry")) {
  console.log(`  sfx: ${sfxCues(slots, words, data.style).map((c) => `${c.id}@${c.t}`).join(", ")}`);
  process.exit(0);
}

if (!args.has("--no-audio")) {
  const mix = renderPromoMix(root, track, slots, words, data.style);
  console.log(`mix: ${mix.duration.toFixed(2)}s, ${mix.lufs} LUFS, true peak ${mix.truePeak} dBFS, ${mix.cues.length} sfx -> assets/audio/mix.m4a`);
  if (!(mix.lufs >= -15.5 && mix.lufs <= -13) || mix.truePeak > -1) console.warn(`mix: outside the -14 LUFS / -1 dBTP target (render-and-verify will fail it): pick another --music or fix the track`);
}

// one composition per product from the shared card template
const here = dirname(fileURLToPath(import.meta.url));
const CARD_TEMPLATE = { "soft-luxe": "pp-card-luxe", "pop-sticker": "pp-card-pop", "editorial-mono": "pp-card-mono" }; // the fast looks share pp-card
const cardTemplate = readFileSync(join(here, `lib/templates/${CARD_TEMPLATE[data.style] || "pp-card"}.html`), "utf8");
for (const f of readdirSync(join(root, "compositions"))) if (/^pp-card-\d+\.html$/.test(f)) rmSync(join(root, "compositions", f)); // fewer products than last build
data.products.forEach((_, i) => writeFileSync(join(root, "compositions", `pp-card-${i + 1}.html`), cardComposition(cardTemplate, i)));

const cfg = readJsonIf(root, "data/timeline-config.json", {});
writeJson(root, "data/timeline-config.json", { ...cfg, duration: slots.duration, fps: 30, tempo: undefined }, 2);
writeJson(root, "data/timeline.json", { track: trackId, ...slots }, 1);
writeJson(root, "data/profile.json", onScreenText(data), 2); // text the viewer reads: input of the shared review gates

// BRAND: read project brand.json (or kit default) to inject into index.html
const brand = readJsonIf(root, "brand.json", null) || readJsonIf(join(here, ".."), "brand.default.json", {});
const html = join(root, "index.html");
writeFileSync(html, injectPromo(readFileSync(html, "utf8"), { data, slots, style: data.style, width: aspect.width, height: aspect.height, brand }));
console.log(`index.html: ${slots.scenes.length} scenes, ${slots.duration}s, style ${data.style}${data.accent ? `, accent ${data.accent}` : ""}`);
