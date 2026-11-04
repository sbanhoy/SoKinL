import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillDir = join(__dirname, "skill");
const demosDir = join(__dirname, "demos");
const workspaceRoot = resolve(__dirname, "../..");
const lockDir = join(workspaceRoot, ".claims/render");

mkdirSync(demosDir, { recursive: true });

const styles = ["card-table", "terminal-amber", "titanium-select", "industrial-panel"];

const timing = {
  duration: 5.0,
  fps: 30,
  language: "vi",
  aspect: { width: 1080, height: 1920, safe: { top: 360, right: 180, bottom: 300, left: 80 }, captions: { maxWords: 5, maxChars: 30, bottom: 300, width: 820, fontSize: 52 } },
  beat0: 0.0,
  beatLen: 0.517241,
  kick: [],
  drops: [],
  outroBeat: null,
  scenes: {
    "s1_stack": {
      start: 0.0,
      end: 5.0,
      outro: false,
      lines: [
        {
          on: 0.4,
          off: 4.6,
          words: [
            ["bon", 0.4, 0.7],
            ["cong", 0.7, 1.0],
            ["nghe", 1.0, 1.3],
            ["ai", 1.3, 1.6],
            ["de", 1.6, 2.0],
            ["nham", 2.0, 2.4],
            ["nhat", 2.4, 2.8],
            ["hien", 2.8, 3.2],
            ["nay", 3.2, 3.6]
          ]
        }
      ]
    }
  },
  captions: [
    {
      start: 0.4,
      end: 4.6,
      words: [
        ["Bốn", 0.4],
        ["công", 0.8],
        ["nghệ", 1.2],
        ["AI", 1.6],
        ["dễ", 2.0],
        ["nhầm", 2.4],
        ["nhất", 2.8]
      ]
    }
  ],
  sfx: [],
  env: Array(150).fill(1)
};

const brand = {
  name: "SoKinL AI",
  slug: "sokinl-ai",
  signature: "SoKinL AI",
  signatureAt: 1.0,
  tagline: "AI Studio",
  hudLabel: "SOKINL AI",
  outroLine: "Học AI cùng SoKinL",
  url: "sokinl.com",
  colors: {
    primary: "#3fe0b0",
    secondary: "#4d8dff",
    accent: "#ff3b4f"
  }
};

const storyboard = {
  options: [
    { name: "PROMPT", icon: "message-square" },
    { name: "RAG", icon: "database" },
    { name: "FINE-TUNE", icon: "cpu" },
    { name: "AGENT", icon: "bot" }
  ],
  scenes: [
    {
      id: "s1_stack",
      type: "stack",
      count: { unit: "CÔNG NGHỆ" },
      items: [
        { opt: 1, at: 0.5 },
        { opt: 2, at: 1.2 },
        { opt: 3, at: 1.9 },
        { opt: 4, at: 2.6 }
      ],
      alert: { text: "DỄ NHẦM LẪN", at: 3.3 }
    }
  ]
};

function acquireLock() {
  mkdirSync(dirname(lockDir), { recursive: true });
  try {
    mkdirSync(lockDir);
    console.log(`[Lock] Acquired render lock at ${lockDir}`);
  } catch (err) {
    if (err.code === "EEXIST") {
      console.warn(`[Lock] Render lock already exists at ${lockDir}, proceeding carefully...`);
    } else {
      throw err;
    }
  }
}

function releaseLock() {
  try {
    rmdirSync(lockDir);
    console.log(`[Lock] Released render lock at ${lockDir}`);
  } catch (err) {
    // Ignore if already deleted
  }
}

async function renderStyle(style) {
  const tmpDir = `/tmp/demo-build-${style}-${Date.now()}`;
  console.log(`\n========================================`);
  console.log(`Rendering demo for style: ${style}`);
  console.log(`Staging dir: ${tmpDir}`);
  console.log(`========================================`);

  try {
    // 1. Scaffold project
    const scaffoldRes = spawnSync(process.execPath, [
      join(skillDir, "scripts/new-project.mjs"),
      tmpDir,
      `--style=${style}`,
      "--language=vi"
    ], { stdio: "inherit" });
    if (scaffoldRes.status !== 0) throw new Error(`Scaffold failed for ${style}`);

    // 2. Inject demo data
    const indexPath = join(tmpDir, "index.html");
    let html = readFileSync(indexPath, "utf8");
    html = html.replace(/\/\*TIMING:BEGIN\*\/[\s\S]*?\/\*TIMING:END\*\//, `/*TIMING:BEGIN*/window.TIMING=${JSON.stringify(timing)};/*TIMING:END*/`);
    html = html.replace(/\/\*BRAND:BEGIN\*\/[\s\S]*?\/\*BRAND:END\*\//, `/*BRAND:BEGIN*/window.BRAND=${JSON.stringify(brand)};/*BRAND:END*/`);
    html = html.replace(/\/\*STORYBOARD:BEGIN\*\/[\s\S]*?\/\*STORYBOARD:END\*\//, `/*STORYBOARD:BEGIN*/window.STORYBOARD=${JSON.stringify(storyboard)};/*STORYBOARD:END*/`);
    html = html.replace(/(<div\b[^>]*?\bid="root"[^>]*?data-duration=")[\d.]+"/, `$15.0"`);
    html = html.replace(/(<audio\b[^>]*?\bid="mix"[^>]*?data-duration=")[\d.]+"/, `$15.0"`);
    writeFileSync(indexPath, html);

    // 3. Generate 5.0s audio mix
    const mixAudioPath = join(tmpDir, "assets/audio/mix.m4a");
    const rawBgmPath = join(tmpDir, "assets/audio/music/bgm-raw.mp3");
    execFileSync("ffmpeg", [
      "-y", "-i", rawBgmPath, "-t", "5.0",
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
      mixAudioPath
    ], { stdio: "ignore" });

    // 4. Render with hyperframes
    const rawOutPath = join(tmpDir, "raw-out.mp4");
    acquireLock();
    try {
      const renderRes = spawnSync("npx", [
        "--yes", "hyperframes@0.8.75", "render",
        "-q", "high", "-f", "30", "--strict",
        "-o", rawOutPath
      ], { cwd: tmpDir, stdio: "inherit", shell: true });
      if (renderRes.status !== 0) throw new Error(`HyperFrames render failed for ${style} with status ${renderRes.status}`);
    } finally {
      releaseLock();
    }

    // 5. Remux final demo MP4 with audio
    const finalOutPath = join(demosDir, `${style}.mp4`);
    execFileSync("ffmpeg", [
      "-v", "error", "-y",
      "-i", rawOutPath,
      "-i", mixAudioPath,
      "-map", "0:v:0",
      "-map", "1:a:0",
      "-c:v", "copy",
      "-c:a", "aac",
      "-b:a", "192k",
      "-ar", "48000",
      "-ac", "2",
      "-shortest",
      "-movflags", "+faststart",
      finalOutPath
    ]);

    console.log(`[Success] Generated ${finalOutPath}`);

    // Verify with ffprobe
    const probe = JSON.parse(execFileSync("ffprobe", [
      "-v", "error",
      "-show_entries", "stream=width,height,codec_name,r_frame_rate:format=duration",
      "-of", "json",
      finalOutPath
    ], { encoding: "utf8" }));

    const vStream = probe.streams.find(s => s.codec_name === "h264" || s.width);
    const aStream = probe.streams.find(s => s.codec_name === "aac");

    console.log(`Verification:`);
    console.log(`  Video: ${vStream.width}x${vStream.height} @ ${vStream.r_frame_rate} (${vStream.codec_name})`);
    console.log(`  Audio: ${aStream.codec_name}`);
    console.log(`  Duration: ${probe.format.duration}s`);
  } finally {
    // Clean up temporary dir
    try {
      rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Ignore
    }
  }
}

async function main() {
  for (const style of styles) {
    await renderStyle(style);
  }
  console.log(`\nAll 4 demos rendered successfully in ${demosDir}!`);
}

main().catch(err => {
  console.error("Fatal error:", err);
  releaseLock();
  process.exit(1);
});
