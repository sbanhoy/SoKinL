// Profile intro: data/profile.json -> scene timing fitted to a measured music track -> assets/audio/mix.m4a,
// data/timeline-config.json and index.html (profile data, scene slots, style, accent). Replaces the narrated
// pipeline's build-timeline for this music-only theme; render with scripts/render-and-verify.mjs afterwards.
// Usage: node scripts/build-profile.mjs [--dry] [--no-audio] [--music=drive|cinematic|minimal]
//   --dry       print the plan (scenes, music edit, SFX) and exit
//   --no-audio  keep the existing mix (text/photo edits that do not change any scene length)
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { checkProfile, expandWallPhotos } from "./lib/check-profile.mjs";
import { injectProfile } from "./lib/profile-inject.mjs";
import { renderProfileMix, sfxCues } from "./lib/profile-audio.mjs";
import { computeSlots } from "./lib/profile-slots.mjs";
import { computeTeaserSlots, isTeaserAspect } from "./lib/profile-teaser.mjs";
import { parseArgs, projectRoot, readJson, readJsonIf, writeJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const profile = readJson(root, "data/profile.json");
const theme = readJsonIf(root, "data/theme.json", {});
const aspect = readJson(root, "data/aspect.json");

expandWallPhotos(profile, root);
const { errors, warnings } = checkProfile(profile, root);
for (const w of warnings) console.warn(`profile: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`profile: ${e}`);
  process.exit(1);
}

const library = readJson(root, "assets/audio/music/library.json");
const trackId = args.value("music") || profile.music || library.default;
const track = library.tracks[trackId];
if (!track) throw new Error(`unknown music "${trackId}" (library: ${Object.keys(library.tracks).join(", ")})`);

// style: the default look needs nothing; another style needs a --styles build of the skill (styles.css in the project)
const style = profile.style || theme.defaultStyle;
const hasStyles = existsSync(join(root, "styles.css"));
if (style && style !== theme.defaultStyle && !hasStyles)
  throw new Error(`style "${style}" needs the skill built with --styles (no styles.css in this project); use "${theme.defaultStyle}" or rebuild`);
if (hasStyles && style && !existsSync(join(root, "styles", style)))
  throw new Error(`style "${style}" is not installed in this project (styles/: ${existsSync(join(root, "styles")) ? "see folder" : "missing"})`);

// a portrait canvas (new-project --aspect=portrait-9x16) is the 15 s teaser: four scenes, its own compositions, no HUD
const teaser = isTeaserAspect(aspect);
const slots = teaser ? computeTeaserSlots(track) : computeSlots(profile, track);
if (teaser) {
  const from = join(root, "scripts/lib/teaser");
  for (const f of readdirSync(from).filter((n) => n.endsWith(".html"))) copyFileSync(join(from, f), join(root, "compositions", f));
}
const beat0 = Math.round(((track.drop % 0.5) + 0.5) % 0.5 * 1000) / 1000;
console.log(`music "${trackId}" (${track.mood})`);
console.log(`  edit: ${slots.music.segments.map(([a, b]) => `${a}–${b}`).join(" + ")}${slots.music.slack ? `, slack ${slots.music.slack}s` : ""}${slots.music.synthHit ? ", dip + hit made in the mix" : ""}`);
for (const s of slots.scenes) console.log(`  ${s.label.padEnd(18)} ${String(s.start).padStart(6)} → ${(s.start + s.duration).toFixed(2).padStart(6)}  (${s.duration}s)`);
console.log(`  hit ${slots.music.hit}s, total ${slots.duration}s${slots.optional.length ? `, off: ${slots.optional.join(", ")}` : ""}`);
if (args.has("--dry")) {
  console.log(`  sfx: ${sfxCues(slots).map((c) => `${c.id}@${c.t}`).join(", ")}`);
  process.exit(0);
}

if (!args.has("--no-audio")) {
  const mix = renderProfileMix(root, track, slots);
  console.log(`mix: ${mix.duration.toFixed(2)}s, ${mix.lufs} LUFS, true peak ${mix.truePeak} dBFS, ${mix.cues.length} sfx -> assets/audio/mix.m4a`);
}

const cfg = readJsonIf(root, "data/timeline-config.json", {});
writeJson(root, "data/timeline-config.json", { ...cfg, duration: slots.duration, fps: 30, tempo: undefined }, 2);
writeJson(root, "data/timeline.json", { track: trackId, beat0, ...slots }, 1);
const html = join(root, "index.html");
writeFileSync(html, injectProfile(readFileSync(html, "utf8"), {
  profile, slots, beat0, width: aspect.width, height: aspect.height,
  style: hasStyles ? style : null, hud: !teaser,
}));
console.log(`index.html: ${slots.scenes.length} scenes${teaser ? "" : " + HUD"}, ${slots.duration}s${hasStyles ? `, style ${style}` : ""}${profile.accent ? `, accent ${profile.accent}` : ""}`);
