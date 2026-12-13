// Scaffolds a video project for kit kids-story (kể chuyện thiếu nhi 60-180 s). Run from anywhere:
//   node <skill>/scripts/new-project.mjs <project dir> [--story=path/to/story.json] [--language=vi|en] [--brand=brand.json]
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureDir, parseArgs, writeJson } from "./lib/project-io.mjs";
import { readVoiceMap, readVoicePrefs, resolveProjectVoice } from "./lib/resolve-project-voice.mjs";
import { validateStory } from "./lib/validate-story.mjs";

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
if (!target) throw new Error("usage: node new-project.mjs <project dir> [--story=story.json] [--language=en|vi] [--brand=brand.json]");
if (existsSync(join(target, "index.html"))) {
  // If target already exists, allow re-generating data files
}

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

// Validate story before creating project if --story is provided (Gate A check)
const storyFlag = args.value("story");
let customStory = null;
if (storyFlag) {
  const storyPath = resolve(storyFlag);
  if (!existsSync(storyPath)) throw new Error(`--story file not found: ${storyPath}`);
  customStory = JSON.parse(readFileSync(storyPath, "utf8"));
  validateStory(customStory);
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
  const name = user.name || "Vườn Cổ Tích";
  brand = {
    name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), signature: name, signatureAt: 1.0,
    tagline: "Truyện kể mỗi tối cho bé yêu.", hudLabel: name.toUpperCase(), outroLine: "Chúc các bé ngủ thật ngoan!", url: "", ...user,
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

writeJson(target, "brand.json", brand, 2);
for (const { src, dst } of logoCopies) {
  ensureDir(join(target, dirname(dst)));
  copyFileSync(src, join(target, dst));
}

// Inject style token overrides into index.html
const indexHtmlPath = join(target, "index.html");
if (existsSync(indexHtmlPath)) {
  let html = readFileSync(indexHtmlPath, "utf8");
  html = html.replaceAll("{{WIDTH}}", aspect.width).replaceAll("{{HEIGHT}}", aspect.height).replaceAll("{{STYLE}}", style);
  writeFileSync(indexHtmlPath, html, "utf8");
}

const examples = join(target, "data");

// Story setup & validation
if (customStory) {
  writeJson(target, "data/story.json", customStory, 2);
} else {
  const exampleStory = join(examples, "story.example.json");
  if (existsSync(exampleStory)) {
    customStory = JSON.parse(readFileSync(exampleStory, "utf8"));
    writeJson(target, "data/story.json", customStory, 2);
  }
}

// Validate story in project target (Gate A check)
const projectStoryFile = join(target, "data/story.json");
if (existsSync(projectStoryFile)) {
  const projectStory = JSON.parse(readFileSync(projectStoryFile, "utf8"));
  validateStory(projectStory);

  // Compile script and storyboard directly from story.json (Đúng 7 cảnh chuẩn)
  const storyTitle = projectStory.title || "Truyện Thiếu Nhi";
  const source = projectStory.source || "";
  const refrain = projectStory.refrain || "Trời lạnh rồi, mình cùng chia sẻ nhé!";
  const moral = projectStory.moral || "";
  const beats = projectStory.beats || [];
  const char0 = projectStory.characters?.[0] || { name: "Thỏ Trắng", desc: "Thỏ Trắng tốt bụng", color: "#FFFFFF" };

  const scriptVoice = voiceFrom === "theme" ? { ...voice, ...(projectStory.voice || {}) } : { ...voice };
  const scriptCompiled = {
    language,
    voice: scriptVoice,
    align: "auto",
    scenes: [
      {
        id: "s01-hook",
        lines: [
          { text: "Mùa đông lạnh giá đã về trên cánh rừng xanh." },
          { text: `Bé ${char0.name} khoác chiếc khăn ấm, vui vẻ bước ra khỏi hang nhỏ để đi tìm thức ăn.` }
        ]
      },
      {
        id: "s02-problem",
        lines: [
          { text: "Gió bấc thổi từng cơn lành lạnh qua những tán cây." },
          { text: "Tuyết trắng phủ kín khắp các lối đi, che lấp hết cỏ non và hạt dẻ." },
          { text: `${char0.name} vừa đi vừa xoa hai tai cho đỡ rét.` }
        ]
      },
      {
        id: "s03-beat1",
        lines: [
          { text: beats[0]?.text || "May sao, Thỏ Trắng nhổ được hai củ cải ngọt. Thỏ reo lên: Trời lạnh rồi, mình cùng chia sẻ nhé!" }
        ]
      },
      {
        id: "s04-beat2",
        lines: [
          { text: beats[1]?.text || "Thỏ mang củ cải sang nhà Dê con." }
        ]
      },
      {
        id: "s05-beat3",
        lines: [
          { text: beats[2]?.text || "Dê con về thấy củ cải, lại mang tặng Hươu con." }
        ]
      },
      {
        id: "s06-refrain",
        lines: [
          { text: `Sáng hôm sau tỉnh dậy, ${char0.name} ngạc nhiên khi thấy củ cải vẫn ở trên bàn.` },
          { text: "Hiểu ra tình cảm ấm áp của những người bạn thân, tất cả cùng mỉm cười hạnh phúc:" },
          { text: refrain }
        ]
      },
      {
        id: "s07-moral",
        lines: [
          { text: `Bài học cho bé: ${moral}` },
          { text: "Các bé hãy luôn biết chia sẻ với bạn bè và người thân nhé." },
          { text: "Chúc các bé yêu có những giấc mơ thật đẹp và ngủ thật ngoan." }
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
        type: "hook-character",
        transition: "none",
        title: storyTitle,
        character: char0,
        caption: beats[0]?.charCaption || `${char0.name} Tốt Bụng`
      },
      {
        id: "s02-problem",
        type: "problem",
        transition: "fade",
        title: "Mùa Đông Lạnh Giá",
        caption: "Mùa Đông Lạnh Giá"
      },
      {
        id: "s03-beat1",
        type: "beat-1",
        transition: "rise",
        title: beats[0]?.title || "Tìm Thấy Củ Cải",
        caption: beats[0]?.caption || "Tìm Thấy Củ Cải",
        refrain: refrain
      },
      {
        id: "s04-beat2",
        type: "beat-2",
        transition: "fade",
        title: beats[1]?.title || "Tặng Bạn Dê Con",
        caption: beats[1]?.caption || "Tặng Bạn Dê Con"
      },
      {
        id: "s05-beat3",
        type: "beat-3",
        transition: "rise",
        title: beats[2]?.title || "Vòng Tròn Yêu Thương",
        caption: beats[2]?.caption || "Vòng Tròn Yêu Thương"
      },
      {
        id: "s06-refrain",
        type: "refrain",
        transition: "fade",
        title: "Câu Nói Yêu Thương",
        caption: "Mình Cùng Chia Sẻ Nhé",
        refrain: refrain
      },
      {
        id: "s07-moral",
        type: "moral",
        transition: "fade",
        title: "Bài Học Cho Bé",
        caption: "Yêu Thương Và Chia Sẻ",
        moral: moral,
        storyTitle: storyTitle,
        source: source,
        credit: `${storyTitle} · ${source}`,
        outro: true
      }
    ]
  };
  writeJson(target, "data/storyboard.json", storyboardCompiled, 2);
}

// Copy other examples like cues, timeline-config
const exampleBases = new Set(readdirSync(examples).map((f) => /^([^.]+)\.example\./.exec(f)?.[1]).filter((b) => b && !["script", "storyboard", "style"].includes(b)));
for (const base of exampleBases) {
  const file = join(examples, `${base}.example.json`);
  if (existsSync(file) && !existsSync(join(examples, `${base}.json`))) {
    copyFileSync(file, join(examples, `${base}.json`));
  }
}

// Ensure timeline-config.json has appropriate settings for kids story
const tcPath = join(target, "data/timeline-config.json");
const existingTc = existsSync(tcPath) ? JSON.parse(readFileSync(tcPath, "utf8")) : {};
writeJson(target, "data/timeline-config.json", {
  duration: 78,
  fps: 30,
  tempo: voice?.tempo || 0.95,
  kick: [],
  drops: [],
  anchors: {},
  outroBed: null,
  musicDb: -14,
  segPost: 0.5,
  ...existingTc
}, 2);

console.log(`Kids story project ready: ${target}`);
console.log(`  Language: ${language}, Voice: ${voice?.engine}/${voice?.voice || "default"}, Style: ${style}`);
