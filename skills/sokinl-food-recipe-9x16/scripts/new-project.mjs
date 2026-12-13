// Scaffolds a video project for kit food-recipe. Run from anywhere:
//   node <skill>/scripts/new-project.mjs <project dir> [--recipe=path/to/recipe.json] [--language=vi|en] [--brand=brand.json]
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureDir, parseArgs, writeJson } from "./lib/project-io.mjs";
import { readVoiceMap, readVoicePrefs, resolveProjectVoice } from "./lib/resolve-project-voice.mjs";
import { validateRecipe } from "./lib/validate-recipe.mjs";

const skill = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = parseArgs();
const catalog = JSON.parse(readFileSync(join(skill, "scripts", "lib", "vieneu-voices.json"), "utf8")).voices;

if (args.has("--list-voices")) {
  const REGION = { bac: "Bắc (Northern)", trung: "Trung (Central)", nam: "Nam (Southern)" };
  for (const [r, label] of Object.entries(REGION)) {
    console.log(`${label}:`);
    for (const v of catalog.filter((x) => x.region === r)) console.log(`  ${v.starred ? "*" : " "} ${v.name.padEnd(16)} ${v.gender.padEnd(7)} ${v.style}`);
  }
  process.exit(0);
}

if (args.has("--list-profiles")) {
  const profiles = readVoiceMap().profiles || {};
  for (const [name, p] of Object.entries(profiles))
    console.log(`  ${name.padEnd(18)} ${String(typeof p === "string" ? p : p.voice || "-").padEnd(18)} ${typeof p === "string" ? "" : p.why || ""}`);
  process.exit(0);
}

const target = args.mode && resolve(args.mode);
if (!target) throw new Error("usage: node new-project.mjs <project dir> [--recipe=recipe.json] [--language=en|vi] [--brand=brand.json]");
if (existsSync(join(target, "index.html"))) throw new Error(`${target} already holds a project; pick a new directory`);

const theme = JSON.parse(readFileSync(join(skill, "theme.json"), "utf8"));
const language = args.value("language") || theme.defaultLanguage || "vi";
const musicOnly = theme.narration === "none";
const themeVoice = musicOnly ? null : theme.voices?.[language];
if (!musicOnly && !themeVoice) throw new Error(`theme has no voice for language "${language}" (available: ${Object.keys(theme.voices || {}).join(", ")})`);

const { voice, from: voiceFrom } = musicOnly ? { voice: null, from: "none" } : resolveProjectVoice({
  themeVoice, prefs: readVoicePrefs(), language, catalog,
  profile: args.value("profile") || theme.voiceProfile,
  flags: { engine: args.value("engine"), voice: args.value("voice"), region: args.value("region") },
});
const styles = Object.keys(theme.styles || {});
const style = styles.length ? args.value("style") || theme.defaultStyle || styles[0] : null;

// Validate recipe before creating project if --recipe is provided
const recipeFlag = args.value("recipe");
let customRecipe = null;
if (recipeFlag) {
  const recipePath = resolve(recipeFlag);
  if (!existsSync(recipePath)) throw new Error(`--recipe file not found: ${recipePath}`);
  customRecipe = JSON.parse(readFileSync(recipePath, "utf8"));
  validateRecipe(customRecipe); // Gate A check
}

const aspectSrc = join(skill, "aspect.json");
const aspect = JSON.parse(readFileSync(aspectSrc, "utf8"));

// Brand setup
const defaults = JSON.parse(readFileSync(join(skill, "brand.default.json"), "utf8"));
const userBrandPath = args.value("brand");
let brand = defaults;
const logoCopies = [];
if (userBrandPath) {
  if (!existsSync(userBrandPath)) throw new Error(`--brand file not found: ${userBrandPath}`);
  const user = JSON.parse(readFileSync(userBrandPath, "utf8"));
  const name = user.name || "Brand";
  brand = {
    name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), signature: name, signatureAt: 1.0,
    tagline: "", hudLabel: name.toUpperCase(), outroLine: "", url: "", ...user,
    colors: { ...defaults.colors, ...user.colors },
  };
  for (const key of ["logo", "logoOnLight", "logoMark"]) {
    if (!user[key]) continue;
    const src = resolve(dirname(userBrandPath), user[key]);
    if (!existsSync(src)) throw new Error(`--brand "${key}" file not found: ${src}`);
    const dst = `assets/brand/${key}${extname(src)}`;
    logoCopies.push({ key: user[key], src, dst });
    brand[key] = dst;
  }
}

// Scaffold project
ensureDir(target);
cpSync(join(skill, "template"), target, { recursive: true });
cpSync(join(skill, "scripts"), join(target, "scripts"), {
  recursive: true,
  filter: (src) => !/[\\/](tests|__pycache__)([\\/]|$)/.test(src) && basename(src) !== "new-project.mjs",
});

copyFileSync(aspectSrc, join(target, "data", "aspect.json"));
copyFileSync(join(skill, "theme.json"), join(target, "data", "theme.json"));

const html = join(target, "index.html");
writeFileSync(html, readFileSync(html, "utf8")
  .replaceAll("{{WIDTH}}", aspect.width)
  .replaceAll("{{HEIGHT}}", aspect.height)
  .replaceAll("{{STYLE}}", style || ""));

if (logoCopies.length) {
  ensureDir(join(target, "assets", "brand"));
  for (const { src, dst } of logoCopies) copyFileSync(src, join(target, dst));
}
writeJson(target, "brand.json", brand, 2);

const examples = join(target, "data");

// If custom recipe given, write it, else use template recipe.example.json
if (customRecipe) {
  writeJson(target, "data/recipe.json", customRecipe, 2);
} else {
  const exampleRecipe = join(examples, "recipe.example.json");
  if (existsSync(exampleRecipe)) {
    copyFileSync(exampleRecipe, join(examples, "recipe.json"));
  }
}

// Validate recipe in project target (Gate A check)
const projectRecipeFile = join(target, "data/recipe.json");
if (existsSync(projectRecipeFile)) {
  const projectRecipe = JSON.parse(readFileSync(projectRecipeFile, "utf8"));
  validateRecipe(projectRecipe);
}

// Generate or copy script and storyboard
const scriptPath = join(examples, `script.example.${language}.json`);
if (existsSync(scriptPath)) {
  const scriptData = JSON.parse(readFileSync(scriptPath, "utf8"));
  const scriptVoice = voiceFrom === "theme" ? { ...voice, ...scriptData.voice } : { ...voice };
  writeJson(target, "data/script.json", { ...scriptData, language, voice: scriptVoice }, 2);
}

const boardPath = join(examples, `storyboard.example.${language}.json`);
if (existsSync(boardPath)) {
  copyFileSync(boardPath, join(examples, "storyboard.json"));
}

// Copy other examples like cues, timeline-config
const exampleBases = new Set(readdirSync(examples).map((f) => /^([^.]+)\.example\./.exec(f)?.[1]).filter((b) => b && !["script", "storyboard", "style"].includes(b)));
for (const base of exampleBases) {
  const file = join(examples, `${base}.example.json`);
  if (existsSync(file) && !existsSync(join(examples, `${base}.json`))) {
    copyFileSync(file, join(examples, `${base}.json`));
  }
}

if (voice?.tempo) {
  const tcPath = join(examples, "timeline-config.json");
  if (existsSync(tcPath)) {
    const tc = JSON.parse(readFileSync(tcPath, "utf8"));
    writeJson(target, "data/timeline-config.json", { ...tc, tempo: voice.tempo }, 2);
  }
}

console.log(`Food recipe project ready: ${target}`);
console.log(`  Language: ${language}, Voice: ${voice?.engine}/${voice?.voice || "default"}, Style: ${style}`);
