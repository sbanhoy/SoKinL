#!/usr/bin/env node
// multi-hook.mjs — xuất bộ 3 biến thể Hook A/B/C cho cùng một thân video.
//
// Ý tưởng (đề xuất V5, §4.1): không ai đoán trúng câu hook nào nổ view trước khi đăng, nên
// render thân video `s02..sN` ĐÚNG MỘT LẦN, rồi chỉ render lại cảnh `s01` (2–3 giây) cho từng
// hook candidate và ghép bằng ffmpeg concat. Ba bản ra:
//   out/master-hookA.mp4  (hook đã chọn — bản giao chính)
//   out/master-hookB.mp4  (angle result_or_stat)
//   out/master-hookC.mp4  (angle curiosity_question)
//
// Cách render lại s01 mà không đụng bản gốc: dựng một "sub-project" tạm gồm
//   - symlink tới assets/ runtime/ scenes/ styles/ *.css của project (không copy GB),
//   - index.html copy nguyên bản, chỉ thay khối /*TIMING:BEGIN*/…/*TIMING:END*/ và
//     /*STORYBOARD:BEGIN*/…/*STORYBOARD:END*/ cho cảnh hook của biến thể đó,
// rồi gọi `hyperframes render` trên sub-project (chỉ ~90–110 khung hình).
//
// Âm thanh: mặc định 3 biến thể dùng chung track mix của bản gốc (`--audio shared`), vì TTS
// tiếng Việt cho từng câu hook là bước riêng (xem --audio note trong manifest). Khi bạn đã có
// voice riêng cho từng hook, truyền `--audio a.wav,b.wav,c.wav` để mux đúng giọng.
//
// Dùng:
//   node sokinl-ai/app/tools/multi-hook.mjs <projectDir> [--variants data/hook-variants.json]
//        [--master out/master-9x16.mp4] [--hook-end 3.2] [--audio shared|a.wav,b.wav,c.wav]
//        [--no-render] [--dry-run]
//
// Exit 0 = đủ 3 file, 1 = lỗi, 2 = sai cách dùng.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { openVideoInFramejam } from "./framejam-bridge.mjs";

const HYPERFRAMES = "hyperframes@0.8.75";
const LABELS = ["A", "B", "C"];

const argv = process.argv.slice(2);
const flag = (n, def = null) => {
  const i = argv.indexOf(`--${n}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : def;
};
const has = (n) => argv.includes(`--${n}`);
const projectDir = path.resolve(argv.find((a) => !a.startsWith("--") && !LABELS.includes(a)) || ".");
if (!fs.existsSync(path.join(projectDir, "index.html"))) {
  console.error("usage: multi-hook.mjs <projectDir> [--variants data/hook-variants.json] [--master out/master-9x16.mp4] [--hook-end 3.2] [--audio shared|a,b,c]");
  process.exit(2);
}

const readJson = (p, def) => {
  try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return def; }
};
const run = (bin, args, opts = {}) => spawnSync(bin, args, { encoding: "utf8", maxBuffer: 1 << 28, ...opts });

// ---- 1. hook candidates -------------------------------------------------
const variantsFile = path.resolve(projectDir, flag("variants", "data/hook-variants.json"));
let variants = readJson(variantsFile, null);
if (Array.isArray(variants?.candidates)) variants = variants.candidates;
if (!Array.isArray(variants) || !variants.length) {
  // fallback: lấy hook_candidates từ script.json của draft (nếu có)
  const script = readJson(path.join(projectDir, "data", "script.json"), {});
  variants = script.hook_selection?.hook_candidates || script.hookCandidates || [];
}
if (!Array.isArray(variants) || variants.length < 2) {
  console.error(`cần >= 2 hook candidate trong ${path.relative(process.cwd(), variantsFile)} (hoặc hook_selection.hook_candidates trong data/script.json)`);
  process.exit(2);
}
const hooks = variants.slice(0, 3).map((v, i) => ({
  label: LABELS[i],
  angle: v.angle || `variant_${i + 1}`,
  text: String(v.text || v.hook || "").trim(),
}));
if (hooks.some((h) => !h.text)) {
  console.error("có hook candidate rỗng — kiểm tra lại data/hook-variants.json");
  process.exit(2);
}

// ---- 2. mốc cắt: hết cảnh hook ----------------------------------------
const timeline = readJson(path.join(projectDir, "data", "timeline.json"), null);
const scenePairs = timeline ? (Array.isArray(timeline.scenes) ? timeline.scenes.map((v, i) => [v.id || `s${i}`, v]) : Object.entries(timeline.scenes)) : [];
const hookScene = scenePairs[0]?.[1];
const hookEnd = Number(flag("hook-end") || (hookScene ? hookScene.end : 0) || 3.2);
const masterRel = flag("master", "out/master-9x16.mp4");
const master = path.resolve(projectDir, masterRel);
if (!fs.existsSync(master)) {
  console.error(`không thấy master: ${masterRel} — chạy Deliver (hoặc render) trước`);
  process.exit(2);
}
const outDir = path.resolve(projectDir, flag("out-dir", "out"));
fs.mkdirSync(outDir, { recursive: true });

// ---- 3. mỗi biến thể: sub-project 3s + render ---------------------------
const html = fs.readFileSync(path.join(projectDir, "index.html"), "utf8");
const audioArg = flag("audio", "shared");
const audioPaths = audioArg === "shared" ? null : audioArg.split(",").map((p) => path.resolve(p));
if (audioPaths && audioPaths.length !== hooks.length) {
  console.error(`--audio cần đúng ${hooks.length} file, nhận ${audioPaths.length}`);
  process.exit(2);
}

/** Chia từ của hook thành word timings đều trong [on, off] — TTS chưa align thì đây là xấp xỉ tốt nhất. */
function wordTimings(text, on, off) {
  const words = String(text).normalize("NFC").split(/\s+/).filter(Boolean);
  const span = Math.max(0.3, off - on);
  const step = span / Math.max(1, words.length);
  return words.map((w, i) => [w.toLowerCase().replace(/[.,!?;:…"“”]/g, ""), Number((on + i * step).toFixed(3)), Number((on + (i + 1) * step).toFixed(3))]);
}

function buildSubProject(hook) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `multihook-${hook.label}-`));
  // symlink mọi thứ cần cho engine, trừ những thư mục sẽ tự sinh / quá nặng
  const skip = new Set(["data", "out", "renders", "snapshots", ".git", "node_modules", "review", "scripts-local"]);
  for (const entry of fs.readdirSync(projectDir)) {
    if (skip.has(entry) || entry === "index.html") continue;
    fs.symlinkSync(path.join(projectDir, entry), path.join(dir, entry));
  }
  const on = 0.2;
  const off = Math.max(on + 0.8, hookEnd - 0.35);
  const words = wordTimings(hook.text, on, off);
  const timingRaw = /\/\*TIMING:BEGIN\*\/([\s\S]*?)\/\*TIMING:END\*\//.exec(html)?.[1];
  let baseTiming = {};
  try {
    baseTiming = JSON.parse(String(timingRaw || "").replace(/^window\.TIMING=/, "").replace(/;$/, ""));
  } catch {
    baseTiming = { fps: 30, language: "vi" };
  }
  baseTiming.duration = hookEnd;
  const sid = hookScene?.id || Object.keys(baseTiming.scenes || {})[0] || "s01-hook";
  baseTiming.scenes = {
    [sid]: { ...(baseTiming.scenes?.[sid] || {}), start: 0, end: hookEnd, outro: false, lines: [{ on, off, words }] },
  };
  baseTiming.captions = [{ start: Math.max(0, on - 0.12), end: off, words: words.map(([w, t]) => [w, t]) }];
  baseTiming.sfx = (baseTiming.sfx || []).filter((s) => (s.t || 0) < hookEnd).map((s) => ({ ...s, t: s.t === 0 ? 0 : s.t }));

  const sbRaw = /\/\*STORYBOARD:BEGIN\*\/([\s\S]*?)\/\*STORYBOARD:END\*\//.exec(html)?.[1] || "";
  let board = {};
  try { board = JSON.parse(sbRaw.replace(/^window\.STORYBOARD=/, "").replace(/;$/, "")); } catch {}
  const first = (board.scenes || [])[0] || { id: sid, type: "hook" };
  const firstLineAt = (first.lines?.[0]?.at) || words[0]?.[0] || "";
  board.scenes = [{ ...first, id: sid, lines: [{ text: hook.text, at: firstLineAt }] }];

  let outHtml = html
    .replace(/\/\*TIMING:BEGIN\*\/[\s\S]*?\/\*TIMING:END\*\//, `/*TIMING:BEGIN*/window.TIMING=${JSON.stringify(baseTiming)};/*TIMING:END*/`)
    .replace(/\/\*STORYBOARD:BEGIN\*\/[\s\S]*?\/\*STORYBOARD:END\*\//, `/*STORYBOARD:BEGIN*/window.STORYBOARD=${JSON.stringify(board)};/*STORYBOARD:END*/`);
  // video clip của khách: bỏ, để engine tự vẽ nền như bản gốc không có clip
  outHtml = outHtml.replace(/<video[^>]*id="clip"[^>]*>[\s\S]*?<\/video>/, "");
  // #root và <audio> khai data-duration của CẢ video (37.5s); sub-project chỉ render cảnh hook,
  // nên phải ép về hookEnd, không thì hyperframes render đủ 37.5s rồi concat ra gấp đôi độ dài.
  outHtml = outHtml.replace(/data-duration="[0-9.]+"/g, `data-duration="${hookEnd}"`);
  if (audioPaths) outHtml = outHtml.replace(/src="assets\/audio\/mix\.m4a"/, `src="assets/audio/mix.m4a" data-multi-hook-audio="${path.basename(audioPaths[LABELS.indexOf(hook.label)])}"`);
  fs.writeFileSync(path.join(dir, "index.html"), outHtml);
  return { dir, hook, audio: audioPaths ? audioPaths[LABELS.indexOf(hook.label)] : null };
}

const clips = [];
for (const hook of hooks) {
  const sub = buildSubProject(hook);
  const clip = path.join(outDir, `.hook${hook.label}.mp4`);
  if (has("dry-run") || has("no-render")) {
    console.log(`[dry-run] sub-project ${hook.label}: ${sub.dir}`);
    clips.push({ ...hook, clip: null, sub: sub.dir });
    continue;
  }
  // âm thanh riêng cho hook (nếu có): mux trước khi render để <audio> đọc đúng file
  if (sub.audio) {
    const mix = path.join(sub.dir, "assets", "audio", "mix-hook.m4a");
    const r = run("ffmpeg", ["-v", "error", "-y", "-i", sub.audio, "-t", String(hookEnd), "-c:a", "aac", "-b:a", "192k", mix]);
    if (r.status !== 0) throw new Error(`mux hook audio ${hook.label} lỗi: ${r.stderr}`);
    const idx = fs.readFileSync(path.join(sub.dir, "index.html"), "utf8").replace('src="assets/audio/mix.m4a"', 'src="assets/audio/mix-hook.m4a"');
    fs.writeFileSync(path.join(sub.dir, "index.html"), idx);
  }
  console.log(`> render hook ${hook.label} (${hookEnd}s): "${hook.text}"`);
  const r = run(`npx --yes ${HYPERFRAMES} render -q high -f 30 --strict -o ${JSON.stringify(clip)}`, [], { cwd: sub.dir, shell: true, stdio: "inherit" });
  if (r.status !== 0) throw new Error(`render hook ${hook.label} lỗi (exit ${r.status})`);
  clips.push({ ...hook, clip, sub: sub.dir });
}

// ---- 4. thân video s02..sN + concat ------------------------------------
const body = path.join(outDir, ".body.mp4");
{
  const r = run("ffmpeg", ["-v", "error", "-y", "-ss", String(hookEnd), "-i", master, "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", body]);
  if (r.status !== 0) throw new Error(`cắt thân video lỗi: ${r.stderr}`);
}

const manifest = { generatedAt: new Date().toISOString(), master: path.relative(projectDir, master), hookEndSec: hookEnd, audio: audioPaths ? "per-variant" : "shared", variants: [] };
for (const c of clips) {
  const out = path.join(outDir, `master-hook${c.label}.mp4`);
  if (c.clip) {
    const listFile = path.join(outDir, `.concat-${c.label}.txt`);
    fs.writeFileSync(listFile, [c.clip, body].map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n") + "\n");
    const r = run("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listFile, "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]);
    if (r.status !== 0) throw new Error(`concat hook ${c.label} lỗi: ${r.stderr}`);
    fs.rmSync(listFile, { force: true });
    console.log(`✓ ${path.relative(process.cwd(), out)} — hook ${c.label} (${c.angle})`);
  }
  manifest.variants.push({ label: c.label, angle: c.angle, text: c.text, file: `master-hook${c.label}.mp4` });
}
fs.rmSync(body, { force: true });
for (const c of clips) if (c.clip) fs.rmSync(c.clip, { force: true });
fs.writeFileSync(path.join(outDir, "multi-hook.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`→ ${path.relative(process.cwd(), path.join(outDir, "multi-hook.json"))} (${manifest.variants.length} biến thể)`);
if (!has("dry-run") && !has("no-render") && clips.some((c) => c.clip)) {
  try {
    const firstOut = path.join(outDir, `master-hook${clips[0].label}.mp4`);
    openVideoInFramejam(projectDir, { videoPath: fs.existsSync(firstOut) ? firstOut : master, label: "Multi-hook A/B/C" });
  } catch (err) {
    console.warn(`[multi-hook] không cập nhật được data/versions.json: ${err.message}`);
  }
}
