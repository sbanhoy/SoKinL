#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function printUsage() {
  console.log(`
Usage:
  node bin/generate.mjs [options]

Options:
  --srt <file>         Path to SRT subtitle file (required if --words not given)
  --words <file>       Path to word-level timings JSON file (optional)
  --plan <file>        Path to plan JSON file with scene timeline & props (required)
  --brand <file>       Path to brand JSON file (optional, defaults to tokens/brand)
  --audio <file>       Path to audio file (required)
  --out <path>         Output path for author.svml or target project directory (required)
`);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const val = args[i + 1];
      if (val && !val.startsWith("--")) {
        options[key] = val;
        i++;
      } else {
        options[key] = true;
      }
    }
  }
  return options;
}

function parseSrt(srtContent) {
  const pattern = /(\d+)\s*\n(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*\n((?:[^\n]+\n?)+)/g;
  const cues = [];
  let m;
  while ((m = pattern.exec(srtContent)) !== null) {
    const idx = parseInt(m[1], 10);
    const s1 = parseInt(m[2], 10) * 3600 + parseInt(m[3], 10) * 60 + parseInt(m[4], 10) + parseInt(m[5], 10) / 1000.0;
    const s2 = parseInt(m[6], 10) * 3600 + parseInt(m[7], 10) * 60 + parseInt(m[8], 10) + parseInt(m[9], 10) / 1000.0;
    const text = m[10].trim().replace(/\r?\n/g, " ");

    const words = text.split(/\s+/).filter(Boolean);
    const totalChars = words.reduce((acc, w) => acc + w.length, 0);
    const dur = Math.max(0.1, s2 - s1);
    let currT = s1;
    const wordList = words.map(w => {
      const wDur = dur * (w.length / Math.max(1, totalChars));
      const item = {
        word: w,
        start: Number(currT.toFixed(3)),
        end: Number((currT + wDur).toFixed(3))
      };
      currT += wDur;
      return item;
    });

    cues.push({
      idx,
      start: Number(s1.toFixed(3)),
      end: Number(s2.toFixed(3)),
      text,
      words: wordList
    });
  }
  return cues;
}

function escapeXmlAttr(val) {
  if (val === undefined || val === null) return "";
  return String(val)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function main() {
  const opts = parseArgs();
  if (opts.help || !opts.plan || !opts.audio || !opts.out || (!opts.srt && !opts.words)) {
    printUsage();
    process.exit(opts.help ? 0 : 1);
  }

  // 1. Resolve output paths
  let outSvmlPath = path.resolve(opts.out);
  let projectDir = path.dirname(outSvmlPath);
  let svmlBasename = path.basename(outSvmlPath);

  if (!outSvmlPath.endsWith(".svml")) {
    projectDir = outSvmlPath;
    svmlBasename = "author.svml";
    outSvmlPath = path.join(projectDir, svmlBasename);
  }
  fs.mkdirSync(projectDir, { recursive: true });

  // 2. Read brand
  let brand = {
    colors: { bgDark: "#0b1a24" },
    logo: "assets/logo-dark-bg.png"
  };
  const brandPath = opts.brand
    ? path.resolve(opts.brand)
    : path.resolve(__dirname, "../../sokinl-brand/brand.default.json");
  if (fs.existsSync(brandPath)) {
    try {
      const bData = JSON.parse(fs.readFileSync(brandPath, "utf-8"));
      brand = { ...brand, ...bData };
    } catch (e) {}
  }

  // 3. Process karaoke cues
  let cues = [];
  if (opts.words && fs.existsSync(opts.words)) {
    console.log(`[generate.mjs] Loading word-level timing from ${opts.words}`);
    try {
      const wData = JSON.parse(fs.readFileSync(opts.words, "utf-8"));
      cues = Array.isArray(wData) ? wData : (wData.cues || wData.words || []);
    } catch (e) {
      console.error(`[generate.mjs] Error parsing words file: ${e.message}`);
    }
  } else if (opts.srt && fs.existsSync(opts.srt)) {
    console.error("[generate.mjs] CẢNH BÁO: Không có file word-timing (--words). Tự động phân rã word-timing theo tỉ lệ độ dài ký tự từ các cue SRT.");
    const srtContent = fs.readFileSync(opts.srt, "utf-8");
    cues = parseSrt(srtContent);
    console.log(`[generate.mjs] Parsed ${cues.length} cues from SRT.`);
  }

  // Write cues.json into assets
  const assetsDir = path.join(projectDir, "assets");
  fs.mkdirSync(assetsDir, { recursive: true });
  const cuesJsonPath = path.join(assetsDir, "cues.json");
  fs.writeFileSync(cuesJsonPath, JSON.stringify(cues, null, 2), "utf-8");

  // Also copy/update cues into packages/karaoke if accessible
  const pkgKaraokeCues = path.resolve(__dirname, "../packages/karaoke/dist/cues.json");
  try {
    fs.writeFileSync(pkgKaraokeCues, JSON.stringify(cues, null, 2), "utf-8");
  } catch (e) {}

  // 4. Read plan
  const planRaw = JSON.parse(fs.readFileSync(opts.plan, "utf-8"));
  const scenes = Array.isArray(planRaw) ? planRaw : (planRaw.scenes || []);
  if (scenes.length === 0) {
    console.error("[generate.mjs] Plan must contain at least one scene!");
    process.exit(1);
  }

  // Compute total duration
  let maxEnd = 0;
  for (const s of scenes) {
    if (s.end > maxEnd) maxEnd = s.end;
  }
  const totalDuration = planRaw.duration || maxEnd;

  // 5. Build component alias mapping and imports
  const uniqueComps = [...new Set(scenes.map(s => s.component))];
  const compImports = uniqueComps.map(comp => {
    // alias matches component or sanitized name
    const alias = comp.replace(/[^a-zA-Z0-9]/g, "");
    return `  <import as="${alias}" from="@sokinl/${comp}@1"/>`;
  }).join("\n");

  // Relative audio and logo paths from projectDir
  let audioRel = path.relative(projectDir, path.resolve(opts.audio));
  if (!audioRel.startsWith(".")) audioRel = "./" + audioRel;

  let logoRel = "./assets/logo-dark-bg.png";
  if (fs.existsSync(path.join(projectDir, "assets/logo-dark-bg.png"))) {
    logoRel = "./assets/logo-dark-bg.png";
  }

  // 6. Generate Windows for scenes
  const windowsXml = scenes.map(s => {
    const cleanId = s.id.replace(/[^a-zA-Z0-9_-]/g, "");
    return `    <time:Window id="win-${cleanId}" from="${s.start}s" until="${s.end}s"/>`;
  }).join("\n");

  // 7. Generate Scene tags
  const sceneElementsXml = scenes.map(s => {
    const cleanId = s.id.replace(/[^a-zA-Z0-9_-]/g, "");
    const alias = s.component.replace(/[^a-zA-Z0-9]/g, "");
    const props = s.props || {};
    const propAttrs = Object.entries(props)
      .map(([k, v]) => `${k}="${escapeXmlAttr(v)}"`)
      .join(" ");
    return `  <${alias}:Scene id="${cleanId}-scene" timeline={main-timeline.timeline} within={vertical.bounds} during={main-timeline.win-${cleanId}} ${propAttrs}/>`;
  }).join("\n");

  // 8. Generate Film Tracks
  const filmTracksXml = scenes.map(s => {
    const cleanId = s.id.replace(/[^a-zA-Z0-9_-]/g, "");
    return `    <film:Track source={${cleanId}-scene.visual}/>`;
  }).join("\n");

  // 9. Full SVML assembly
  const svml = `<?svml using="@hypit/markup@1"?>
<svml>
  <import as="asset" from="@hypit/media@1"/>
  <import as="visual" from="@hypit/visual-track@1"/>
  <import as="audio" from="@hypit/audio-track@1"/>
  <import as="mediaop" from="@hypit/media-operations@1"/>
  <import as="time" from="@hypit/timeline-author@1"/>
  <import as="space" from="@hypit/spatial@1"/>
  <import as="film" from="@hypit/film@1"/>
  <import as="html" from="@hypit/html-video@1"/>
  <import as="style" source="./style.svs"/>

${compImports}
  <import as="karaoke" from="@sokinl/karaoke@1"/>

  <space:Canvas id="vertical" width="1080" height="1920"/>
  <space:Frame id="full-frame" within={vertical.bounds} left="0%" top="0%" right="100%" bottom="100%"/>
  <space:Frame id="logo-frame" within={vertical.bounds} left="60px" top="60px" right="260px" bottom="116px"/>
  <space:Frame id="caption-frame" within={vertical.bounds} left="40px" top="1500px" right="1040px" bottom="1780px"/>

  <space:Extent id="logo-extent" width="1200" height="307"/>

  <time:Clock id="clock" frame-rate="30"/>

  <asset:Audio id="mix" src="${audioRel}"/>
  <mediaop:Normalize id="audio-media" source={mix} video="none" audio="default" span-authority="audio" clock={clock}/>

  <asset:Image id="logo-img" src="${logoRel}"/>

  <time:Timeline id="main-timeline" clock={clock} end="${totalDuration}s">
    <time:Window id="full-window" from="start" until="${totalDuration}s"/>
${windowsXml}
  </time:Timeline>

  <audio:Track id="mix-track" timeline={main-timeline.timeline}>
    <audio:Clip id="mix-clip" source={audio-media.media} during={main-timeline.full-window}/>
  </audio:Track>

  <visual:Track id="logo-track" timeline={main-timeline.timeline}>
    <visual:Clip id="logo-clip" image={logo-img} extent={logo-extent} frame={logo-frame} z="90" fit="contain" during={main-timeline.full-window}/>
  </visual:Track>

${sceneElementsXml}
  <karaoke:Scene id="karaoke-scene" timeline={main-timeline.timeline} within={caption-frame} during={main-timeline.full-window}/>

  <film:Film id="main" canvas={vertical.canvas} timeline={main-timeline.timeline} appearance={style.film.main}>
    <film:Track source={mix-track.audio}/>
${filmTracksXml}
    <film:Track source={logo-track.visual}/>
    <film:Track source={karaoke-scene.visual}/>
  </film:Film>

  <html:Video id="final" composition={main.composition} timeline={main-timeline.timeline}/>
</svml>
`;

  fs.writeFileSync(outSvmlPath, svml, "utf-8");
  console.log(`[generate.mjs] Wrote SVML -> ${outSvmlPath}`);

  // 10. Write author.svrun
  const svrunPath = path.join(projectDir, "author.svrun");
  const svrun = `<?svml using="@hypit/markup/run@1"?>

<svrun version="1">
  <author source="./${svmlBasename}"/>
  <target output="final.video"/>
</svrun>
`;
  fs.writeFileSync(svrunPath, svrun, "utf-8");
  console.log(`[generate.mjs] Wrote SVRUN -> ${svrunPath}`);

  // 11. Write style.svs
  const svsPath = path.join(projectDir, "style.svs");
  const svs = `<?svml using="@hypit/recipe@1"?>
<sheet version="1">
  film.main { background: ${brand.colors?.bgDark || "#0b1a24"}; }
</sheet>
`;
  fs.writeFileSync(svsPath, svs, "utf-8");
  console.log(`[generate.mjs] Wrote SVS -> ${svsPath}`);

  console.log("[generate.mjs] Generation complete! Ready to build with Hypit.");
}

main();
