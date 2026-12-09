// Scaffolds a video project for kit book-summary (tóm tắt sách 90 giây). Run from anywhere:
//   node <skill>/scripts/new-project.mjs <project dir> [--book=path/to/book.json] [--language=vi|en] [--brand=brand.json]
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureDir, parseArgs, writeJson } from "./lib/project-io.mjs";
import { readVoiceMap, readVoicePrefs, resolveProjectVoice } from "./lib/resolve-project-voice.mjs";
import { validateBook } from "./lib/validate-book.mjs";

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
if (!target) throw new Error("usage: node new-project.mjs <project dir> [--book=book.json] [--language=en|vi] [--brand=brand.json]");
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

// Validate book before creating project if --book is provided (Gate A check)
const bookFlag = args.value("book");
let customBook = null;
if (bookFlag) {
  const bookPath = resolve(bookFlag);
  if (!existsSync(bookPath)) throw new Error(`--book file not found: ${bookPath}`);
  customBook = JSON.parse(readFileSync(bookPath, "utf8"));
  validateBook(customBook);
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

// Scaffolding target directory
ensureDir(target);
cpSync(join(skill, "template"), target, { recursive: true });
cpSync(join(skill, "scripts"), join(target, "scripts"), {
  recursive: true,
  filter: (src) => !/[\\/](tests|__pycache__)([\\/]|$)/.test(src) && basename(src) !== "new-project.mjs",
});

copyFileSync(aspectSrc, join(target, "data", "aspect.json"));
copyFileSync(join(skill, "theme.json"), join(target, "data", "theme.json"));
if (existsSync(join(skill, "styles"))) cpSync(join(skill, "styles"), join(target, "styles"), { recursive: true });

const html = join(target, "index.html");
writeFileSync(html, readFileSync(html, "utf8").replaceAll("{{WIDTH}}", aspect.width).replaceAll("{{HEIGHT}}", aspect.height).replaceAll("{{STYLE}}", style || ""));

if (logoCopies.length) {
  ensureDir(join(target, "assets", "brand"));
  for (const { key, src, dst } of logoCopies) copyFileSync(src, join(target, dst));
}
writeJson(target, "brand.json", brand, 2);

const examples = join(target, "data");

// Handle custom or example book
if (customBook) {
  writeJson(target, "data/book.json", customBook, 2);
} else {
  const exampleBook = join(examples, "book.example.json");
  if (existsSync(exampleBook)) {
    copyFileSync(exampleBook, join(examples, "book.json"));
  }
}

// Validate book in project target (Gate A check)
const projectBookFile = join(target, "data/book.json");
if (existsSync(projectBookFile)) {
  const projectBook = JSON.parse(readFileSync(projectBookFile, "utf8"));
  validateBook(projectBook);

  // If customBook was provided, compile script and storyboard directly from book.json
  if (customBook) {
    const qText = customBook.quote?.text || "";
    const source = customBook.quote?.chapter || customBook.quote?.page || "";
    const bookTitle = customBook.title || "";
    const author = customBook.author || "";

    const scriptVoice = voiceFrom === "theme" ? { ...voice, ...(customBook.voice || {}) } : { ...voice };
    const scriptCompiled = {
      language,
      voice: scriptVoice,
      align: "auto",
      scenes: [
        {
          id: "s01-hook",
          lines: [{ text: qText }]
        },
        {
          id: "s02-stakes",
          lines: [{ text: customBook.stakes }]
        },
        {
          id: "s03-idea1",
          lines: [
            { text: `Ý một, ${customBook.ideas[0].concept}` },
            { text: customBook.ideas[0].example },
            { text: customBook.ideas[0].action }
          ]
        },
        {
          id: "s04-idea2",
          lines: [
            { text: `Ý hai, ${customBook.ideas[1].concept}` },
            { text: customBook.ideas[1].example },
            { text: customBook.ideas[1].action }
          ]
        },
        {
          id: "s05-idea3",
          lines: [
            { text: `Ý ba, ${customBook.ideas[2].concept}` },
            { text: customBook.ideas[2].example },
            { text: customBook.ideas[2].action }
          ]
        },
        {
          id: "s06-action",
          lines: [
            { text: customBook.doThis },
            { text: "Lưu lại video này để tự nhắc nhở bản thân mỗi sáng nhé." }
          ],
          outro: true
        }
      ]
    };
    writeJson(target, "data/script.json", scriptCompiled, 2);

    const storyboardCompiled = {
      captions: true,
      scenes: [
        {
          id: "s01-hook",
          type: "hook",
          transition: "none",
          title: bookTitle,
          author: author,
          quote: qText,
          source: source
        },
        {
          id: "s02-stakes",
          type: "stakes",
          transition: "fade",
          tag: "THỰC TẾ CUỘC SỐNG",
          stakes: customBook.stakes
        },
        {
          id: "s03-idea1",
          type: "idea",
          transition: "rise",
          n: 1,
          numLabel: "Ý 01 / 03",
          concept: customBook.ideas[0].concept,
          example: customBook.ideas[0].example,
          action: customBook.ideas[0].action
        },
        {
          id: "s04-idea2",
          type: "idea",
          transition: "fade",
          n: 2,
          numLabel: "Ý 02 / 03",
          concept: customBook.ideas[1].concept,
          example: customBook.ideas[1].example,
          action: customBook.ideas[1].action
        },
        {
          id: "s05-idea3",
          type: "idea",
          transition: "rise",
          n: 3,
          numLabel: "Ý 03 / 03",
          concept: customBook.ideas[2].concept,
          example: customBook.ideas[2].example,
          action: customBook.ideas[2].action
        },
        {
          id: "s06-action",
          type: "action",
          transition: "fade",
          header: "HÀNH ĐỘNG 24H TỚI",
          doThis: customBook.doThis,
          cta: "Lưu video để áp dụng mỗi ngày",
          bookTitle: bookTitle,
          author: `${author} (Public Domain)`,
          outro: true
        }
      ]
    };
    writeJson(target, "data/storyboard.json", storyboardCompiled, 2);
  }
}

// Generate or copy script and storyboard if not already created
if (!customBook) {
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

console.log(`Book summary project ready: ${target}`);
console.log(`  Language: ${language}, Voice: ${voice?.engine}/${voice?.voice || "default"}, Style: ${style}`);
