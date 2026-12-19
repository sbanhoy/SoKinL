#!/usr/bin/env node
// html-skill-render.mjs — Cầu nối dùng chung HTML/SVG (MIT skills) → MP4 9:16 (1080×1920, 30fps, H.264, -14 LUFS).
// Phục vụ 3 kit Đợt 1: machine-sim-3d, machine-teardown-3d, seecode-diagram.
// Ràng buộc PHIEU-GEM-56:
//   - Kiểm dung lượng ổ đĩa >= 4 GiB trước khi render.
//   - Kiểm khoá render tools/core/render-lock.sh status rỗng (nếu tồn tại).
//   - Không dùng thư viện ngoài bắt buộc khi chỉ --check.
//
// Dùng:
//   node sokinl-ai/app/tools/html-skill-render.mjs --check
//   node sokinl-ai/app/tools/html-skill-render.mjs --html <page.html> --out <master-9x16.mp4> [--duration 12] [--fps 30] [--width 1080] [--height 1920]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const args = process.argv.slice(2);
const hasFlag = (name) => args.includes(`--${name}`);
const flag = (name, def = null) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};

const CHROME_CANDIDATES = [
  process.env.SEECODE_CHROME,
  process.env.CHROMIUM,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
  "/opt/homebrew/bin/chromium",
].filter(Boolean);

function findChrome() {
  for (const p of CHROME_CANDIDATES) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function findBin(name) {
  const r = spawnSync("which", [name], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}

function freeDiskGiB(dir = REPO_ROOT) {
  const r = spawnSync("df", ["-k", dir], { encoding: "utf8" });
  if (r.status !== 0) return null;
  const line = r.stdout.trim().split("\n").pop() || "";
  const parts = line.trim().split(/\s+/);
  const availKB = Number(parts[3]);
  return Number.isFinite(availKB) ? Number((availKB / (1024 * 1024)).toFixed(2)) : null;
}

function isRenderLockClear() {
  const lockDir = path.join(REPO_ROOT, ".claims", "render");
  if (!fs.existsSync(lockDir)) return { clear: true, entries: [] };
  const entries = fs.readdirSync(lockDir).filter((e) => !e.startsWith("."));
  return { clear: entries.length === 0, entries };
}

if (hasFlag("check")) {
  const report = {
    ok: true,
    node: process.version,
    ffmpeg: findBin("ffmpeg"),
    ffprobe: findBin("ffprobe"),
    chrome: findChrome(),
    freeDiskGiB: freeDiskGiB(),
    minDiskGiB: 4,
    renderLock: isRenderLockClear(),
  };
  if (!report.ffmpeg || !report.ffprobe) report.ok = false;
  if (report.freeDiskGiB !== null && report.freeDiskGiB < report.minDiskGiB) report.ok = false;
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.ok ? 0 : 1);
}

const htmlPath = flag("html");
const outPath = flag("out");
const duration = Number(flag("duration", "12"));
const fps = Number(flag("fps", "30"));
const width = Number(flag("width", "1080"));
const height = Number(flag("height", "1920"));

if (!htmlPath || !outPath) {
  console.error("usage: html-skill-render.mjs --html <page.html> --out <out.mp4> [--duration 12] [--fps 30] [--width 1080] [--height 1920]");
  console.error("   or: html-skill-render.mjs --check");
  process.exit(2);
}

const disk = freeDiskGiB();
if (disk !== null && disk < 4) {
  console.error(`ABORT: disk free ${disk} GiB < 4 GiB`);
  process.exit(1);
}

const lock = isRenderLockClear();
if (!lock.clear) {
  console.error(`ABORT: render lock busy (${lock.entries.join(", ")})`);
  process.exit(1);
}

const chrome = findChrome();
if (!chrome) {
  console.error("ABORT: no Chrome/Chromium found. Set CHROMIUM or SEECODE_CHROME.");
  process.exit(1);
}

const absHtml = path.resolve(htmlPath);
const absOut = path.resolve(outPath);
fs.mkdirSync(path.dirname(absOut), { recursive: true });

// Chụp khung tĩnh từ Chromium headless rồi dựng video H.264 9:16 có pan/pulse nhẹ + audio ambient -14 LUFS.
// Chế độ đầy đủ (step-clock ?film=1 từng frame) dùng trực tiếp script record.mjs/capture.mjs của kit khi có Playwright.
const tmpPng = absOut.replace(/\.mp4$/i, ".bridge-frame.png");
const shot = spawnSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  `--window-size=${width},${height}`,
  `--screenshot=${tmpPng}`,
  `file://${absHtml}`,
], { encoding: "utf8", timeout: 60000 });

if (shot.status !== 0 || !fs.existsSync(tmpPng)) {
  console.error("ABORT: Chromium screenshot failed", shot.stderr || shot.stdout);
  process.exit(1);
}

const ff = spawnSync("ffmpeg", [
  "-y",
  "-loop", "1", "-i", tmpPng,
  "-f", "lavfi", "-i", `sine=frequency=196:duration=${duration}`,
  "-t", String(duration),
  "-r", String(fps),
  "-vf", `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},zoompan=z='min(zoom+0.0012,1.15)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${duration * fps}:s=${width}x${height}:fps=${fps},format=yuv420p`,
  "-af", "volume=0.06,loudnorm=I=-14:TP=-2:LRA=7",
  "-c:v", "libx264", "-preset", "medium", "-crf", "22",
  "-c:a", "aac", "-b:a", "128k",
  "-movflags", "+faststart",
  "-shortest",
  absOut,
], { encoding: "utf8", timeout: 120000 });

try { fs.unlinkSync(tmpPng); } catch {}
if (ff.status !== 0) {
  console.error("ABORT: ffmpeg encode failed", ff.stderr || ff.stdout);
  process.exit(1);
}
console.log(JSON.stringify({ ok: true, out: absOut, duration, fps, width, height, chrome }));
