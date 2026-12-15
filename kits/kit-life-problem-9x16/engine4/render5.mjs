#!/usr/bin/env node
/**
 * render.mjs — engine4/_data.js → PNG frames (Chrome) → MP4 (+ audio, poster).
 *
 * Dùng:
 *   node engine/render.mjs --out out/<id> --fps 30
 *
 * Không dùng CSS transition: app.js tự dựng hình theo thời gian T, nên mỗi frame
 * chụp ra là kết quả tất định (render lại cho ra đúng frame cũ).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

const args = process.argv.slice(2);
const getArg = (k, d = null) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const has = (k) => args.includes(`--${k}`);

const outDir = path.resolve(KIT, getArg("out", "out/sample"));
const fps = Number(getArg("fps", 30));
const keepFrames = has("keep-frames");
fs.mkdirSync(outDir, { recursive: true });

/* ---- puppeteer-core (lấy từ workspace, không cài thêm) ---- */
function resolvePuppeteer() {
  const cands = [process.env.PUPPETEER_CORE];
  let dir = KIT;
  for (let i = 0; i < 5; i++) {
    cands.push(path.join(dir, "node_modules/puppeteer-core"), path.join(dir, "hypit-lab/lib/node_modules/puppeteer-core"));
    dir = path.dirname(dir);
  }
  cands.push(path.join(process.env.HOME, "VScode/Content Creater/hypit-lab/lib/node_modules/puppeteer-core"));
  cands.push("/opt/homebrew/lib/node_modules/puppeteer-core");
  for (const c of cands.filter(Boolean)) {
    try { return require(c); } catch (e) { /* next */ }
  }
  throw new Error("Không tìm thấy puppeteer-core. Đặt PUPPETEER_CORE=/đường/dẫn/puppeteer-core");
}
const CHROME = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const dataSrc = path.join(KIT, "engine4/_data.js");
if (!fs.existsSync(dataSrc)) throw new Error("Thiếu engine4/_data.js — chạy build.mjs trước.");
const data = JSON.parse(fs.readFileSync(dataSrc, "utf8").replace(/^window\.__DATA__\s*=\s*/, "").replace(/;\s*$/, ""));
const total = data.meta.total;
/* --from / --to (giây): render 1 đoạn để soi nhanh cú chuyển cảnh, mặc định cả bài */
const fromSec = Number(getArg("from", 0));
const toSec = Number(getArg("to", total));
const startFrame = Math.max(0, Math.round(fromSec * fps));
const endFrame = Math.min(Math.ceil(total * fps), Math.round(toSec * fps));
const frames = Math.max(1, endFrame - startFrame);
const frameDir = path.join(outDir, "frames");
fs.rmSync(frameDir, { recursive: true, force: true });
fs.mkdirSync(frameDir, { recursive: true });

const puppeteer = resolvePuppeteer();
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--allow-file-access-from-files", "--font-render-hinting=none", "--force-color-profile=srgb",
    "--hide-scrollbars", "--no-sandbox", "--use-gl=angle", "--use-angle=metal", "--enable-unsafe-swiftshader"]
});
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto("file://" + path.join(KIT, "engine4/template5.html"), { waitUntil: "load" });
await page.waitForFunction("window.__ready === true", { timeout: 120000 });
if (!has("no-preload")) {
  const n = await page.evaluate(async () => (window.__preloadFar ? window.__preloadFar() : 0));
  console.log(`[render] preload cảnh xa: ${n} mốc`);
}

const t0 = Date.now();
let fi = 0;
for (let i = startFrame; i < startFrame + frames; i++) {
  const t = i / fps;
  await page.evaluate((tt) => window.__seek(tt), t);
  if (fi % 6 === 0) await page.evaluate(() => (window.__idle ? window.__idle() : null));
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({
    path: path.join(frameDir, `f_${String(fi).padStart(5, "0")}.png`),
    type: "png", optimizeForSpeed: true, captureBeyondViewport: false
  });
  if (fi % 90 === 0) process.stdout.write(`\r[render] ${fi}/${frames} frame · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  fi++;
}
await browser.close();
console.log(`\r[render] ${frames} frame xong trong ${((Date.now() - t0) / 1000).toFixed(1)}s`);

/* ---- audio: chuẩn hoá −14 LUFS lặp 2 vòng (đo thật, không đoán) ---- */
function measureLoudness(f) {
  let out = "";
  try {
    out = execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${f}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1`], { encoding: "utf8" });
  } catch (e) { out = String(e.stdout || "") + String(e.stderr || ""); }
  const i = out.match(/"input_i"\s*:\s*"(-?[\d.]+)"/);
  const t = out.match(/"input_tp"\s*:\s*"(-?[\d.]+)"/);
  return { lufs: i ? Number(i[1]) : null, tp: t ? Number(t[1]) : null };
}

const vo = path.join(outDir, "vo.wav");
const isSeg = startFrame > 0 || endFrame < Math.ceil(total * fps);   // render đoạn → không ghép tiếng
let audioArgs = [];
const tmpAudio = path.join(outDir, "mix.wav");
if (!isSeg && fs.existsSync(vo)) {
  let gain = 0;
  for (let pass = 0; pass < 3; pass++) {
    execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-i", vo,
      "-af", `volume=${(gain + 0.0).toFixed(2)}dB,alimiter=limit=0.84:level=false,apad=pad_dur=${(total + 0.5).toFixed(2)}`, "-ar", "48000", "-ac", "2", tmpAudio]);
    const m = measureLoudness(tmpAudio);
    const delta = -14 - (m.lufs ?? -14);
    console.log(`[render] audio pass ${pass + 1}: ${m.lufs?.toFixed(2)} LUFS · TP ${m.tp?.toFixed(2)} → gain ${gain.toFixed(2)} dB (cần ${delta > 0 ? "+" : ""}${delta.toFixed(2)})`);
    if (Math.abs(delta) <= 0.35) break;
    gain += delta;
  }
  audioArgs = ["-i", tmpAudio];
}

/* ---- ghép hình + tiếng ---- */
const master = path.join(outDir, "master.mp4");
execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error",
  "-framerate", String(fps), "-i", path.join(frameDir, "f_%05d.png"),
  ...audioArgs,
  "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
  "-profile:v", "high", "-level", "4.1", "-g", String(fps * 2), "-movflags", "+faststart",
  ...(audioArgs.length ? ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-shortest"] : ["-an"]),
  master], { stdio: "inherit" });

/* ---- poster ---- */
const posterT = Math.max(0.5, total * (data.meta.posterAt ?? 0.62));
execFileSync("ffmpeg", ["-y", "-hide_banner", "-loglevel", "error", "-ss", (isSeg ? Math.min(0.4, (endFrame-startFrame)/fps*0.5) : posterT).toFixed(2), "-i", master,
  "-frames:v", "1", "-q:v", "3", path.join(outDir, "poster.jpg")], { stdio: "inherit" });

if (!keepFrames) fs.rmSync(frameDir, { recursive: true, force: true });
console.log(`[render] master → ${path.relative(KIT, master)} · poster.jpg · ${total.toFixed(2)}s @ ${fps}fps`);
