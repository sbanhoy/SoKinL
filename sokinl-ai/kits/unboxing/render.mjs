#!/usr/bin/env node
// render.mjs — dựng video "Mở hộp sản phẩm" 9:16 từ storyboard (4 nhịp).
// Dùng: node render.mjs [--img-dir img] [--music <mp3>] [--out out/master-9x16.mp4]
// Luật hình: docs/research/KIT-UNBOXING.md · playbook: kits/unboxing/PLAYBOOK.md
// Ghi chú kỹ thuật: ffmpeg máy này KHÔNG có drawtext (không libfreetype) → chữ render bằng
// make-text.py (PIL) rồi overlay. Zoompan phải chạy trên ảnh tĩnh với d=frames; chạy d=1 trên
// video input thì ảnh đứng yên (freezedetect bắt được).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};

const storyboard = JSON.parse(fs.readFileSync(path.join(HERE, "data/storyboard.json"), "utf8"));
const product = JSON.parse(fs.readFileSync(path.join(HERE, "data/product.json"), "utf8"));
const imgDir = path.resolve(HERE, arg("img-dir", "img"));
// Nhạc nền: mặc định dùng bản CC0 đóng gói trong kit (audio/bgm-cc0.mp3, tự sinh 100%, xem
// audio/MUSIC-LICENSE.md) để máy nào cũng render được; --music để trỏ track khác.
const bundledMusic = path.join(HERE, "audio", "bgm-cc0.mp3");
const music = path.resolve(HERE, arg("music", bundledMusic));
const outFile = path.resolve(HERE, arg("out", "out/master-9x16.mp4"));
const W = 1080, H = 1920, FPS = 30, ZOOM = 1.16;

const beats = storyboard.beats;
const problems = [];
if (beats.length !== 4) problems.push(`cần đúng 4 nhịp, đang có ${beats.length}`);
beats.forEach((b, i) => {
  if (i && b.start !== beats[i - 1].end) problems.push(`nhịp ${b.id} lệch mốc ${b.start} != ${beats[i - 1].end}`);
  if (b.end <= b.start) problems.push(`nhịp ${b.id} dài <= 0`);
  if (b.text.split(/\s+/).length > 6) problems.push(`nhịp ${b.id} quá 6 từ: "${b.text}"`);
  if (!fs.existsSync(path.join(imgDir, path.basename(b.image)))) problems.push(`thiếu ảnh ${b.image}`);
});
const total = beats.reduce((a, b) => a + (b.end - b.start), 0);
if (total !== storyboard.durationSec) problems.push(`tổng ${total}s != ${storyboard.durationSec}s`);
if (!fs.existsSync(music)) problems.push(`thiếu nhạc: ${music}`);
if (problems.length) {
  console.error("DỮ LIỆU CHƯA ĐẠT:\n- " + problems.join("\n- "));
  process.exit(1);
}

const tmp = fs.mkdtempSync("/tmp/unbox-");
const run = (bin, argv, label) => {
  const r = spawnSync(bin, argv, { encoding: "utf8" });
  if (r.status !== 0) {
    console.error(`${label} LỖI:\n` + (r.stderr || "").split("\n").slice(-30).join("\n"));
    process.exit(1);
  }
};

// ---- phase 1: mỗi nhịp thành một clip có zoom thật
const clips = beats.map((b, i) => {
  const dur = b.end - b.start;
  const frames = Math.round(dur * FPS);
  const out = path.join(tmp, `beat${i}.mp4`);
  const vf =
    `scale=${Math.round(W * ZOOM)}:${Math.round(H * ZOOM)}:force_original_aspect_ratio=increase,` +
    `crop=${Math.round(W * ZOOM)}:${Math.round(H * ZOOM)},` +
    `zoompan=z='min(zoom+${(ZOOM - 1) / frames},${ZOOM})':d=${frames}:` +
    `x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${W}x${H}:fps=${FPS},setsar=1`;
  run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-loop", "1", "-framerate", String(FPS),
    "-i", path.join(imgDir, path.basename(b.image)), "-vf", vf, "-t", String(dur),
    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-y", out], `nhịp ${i}`);
  return out;
});

// ---- phase 2: chữ bằng PIL
const textPng = (txt, size, name) => {
  const p = path.join(tmp, `${name}.png`);
  run("python3", [path.join(HERE, "make-text.py"), txt, p, String(size)], `chữ ${name}`);
  return p;
};
const Y = [240, 1440, 1440, 1340];
const overlays = beats.map((b, i) => ({ png: textPng(b.text, i === 0 ? 72 : 62, `beat${i}`), y: Y[i], b }));
overlays.push({
  png: textPng(product.disclosure || "hình dàn dựng", 30, "disclosure"),
  y: 1560,
  b: { start: 0, end: storyboard.durationSec },
});

// ---- kiểm vùng an toàn (120px trên, 220px dưới cho UI TikTok)
const TOP = 120, BOTTOM = 1700;
const bad = overlays.filter((o) => {
  const h = (() => { const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=height", "-of", "csv=p=0", o.png], { encoding: "utf8" }); return parseInt(r.stdout.trim(), 10); })();
  return o.y < TOP || o.y + h > BOTTOM;
});
if (bad.length) { console.error("CHỮ RA NGOÀI VÙNG AN TOÀN: " + bad.map((o) => o.b.start + "s").join(", ")); process.exit(1); }

// ---- phase 3: concat + overlay + nhạc
const args = [];
clips.forEach((p) => args.push("-i", p));
const musicIdx = beats.length;
args.push("-stream_loop", "-1", "-i", music);
overlays.forEach((o) => args.push("-loop", "1", "-i", o.png));

const parts = [];
parts.push(beats.map((_, i) => `[${i}:v]`).join("") + `concat=n=${beats.length}:v=1:a=0[vbase]`);
let last = "vbase";
overlays.forEach((o, k) => {
  const idx = beats.length + 1 + k;
  const next = `vo${k}`;
  parts.push(`[${last}][${idx}:v]overlay=x=(W-w)/2:y=${o.y}:enable='between(t,${o.b.start},${o.b.end})'[${next}]`);
  last = next;
});
parts.push(
  `[${musicIdx}:a]atrim=0:${storyboard.durationSec},asetpts=PTS-STARTPTS,` +
    `afade=t=in:st=0:d=0.6,afade=t=out:st=${storyboard.durationSec - 1.2}:d=1.2,` +
    `loudnorm=I=-14:TP=-1.5:LRA=11[aout]`
);

fs.mkdirSync(path.dirname(outFile), { recursive: true });
args.push(
  "-filter_complex", parts.join(";"),
  "-map", `[${last}]`, "-map", "[aout]",
  "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
  "-t", String(storyboard.durationSec), "-y", outFile
);

console.log(`render ${beats.length} nhịp · ${storyboard.durationSec}s · ${W}x${H}@${FPS} → ${path.relative(HERE, outFile)}`);
run("ffmpeg", ["-hide_banner", "-loglevel", "error", ...args], "render");

// ---- phase 4: loudnorm hai lượt. Một lượt (loudnorm trong filter_complex) đo sai 1,5–2 dB
// trên nhạc nền tự sinh — QC bắt loudness -12,1 LUFS thay vì -14. Lượt 1 đo, lượt 2 áp số đo.
function normalizeLoudness(file) {
  const probe = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-map", "0:a:0",
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], { encoding: "utf8" });
  const json = (probe.stderr || "").match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
  if (!json) { console.warn("loudnorm: không đọc được số đo, giữ nguyên audio"); return; }
  let m; try { m = JSON.parse(json[0]); } catch { return; }
  const tmpOut = file.replace(/\.mp4$/, ".loud.mp4");
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", file, "-map", "0:v:0", "-map", "0:a:0",
    "-af", `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmpOut], { encoding: "utf8" });
  if (r.status === 0 && fs.existsSync(tmpOut)) { fs.renameSync(tmpOut, file); console.log(`loudnorm: ${m.input_i} → -14 LUFS (TP ${m.input_tp} → -1,5)`); }
  else { console.warn("loudnorm lượt 2 lỗi, giữ audio gốc: " + (r.stderr || "").split("\n").slice(-3).join(" ")); }
}
normalizeLoudness(outFile);
console.log("xong: " + outFile);
