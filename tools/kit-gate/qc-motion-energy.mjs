#!/usr/bin/env node
// qc-motion-energy.mjs — đo "năng lượng chuyển động" của 1 video để chặn trò lách cổng animation.
//
// Vì sao có file này: `freezedetect=n=-60dB:d=2` trong qc-kit chỉ bắt khung ĐỨNG YÊN TUYỆT ĐỐI.
// Một worker chỉ cần thêm `noise=alls=2` (hạt nhiễu) hoặc dịch camera 1–2% là khung hình "động" giả,
// freezedetect im lặng, video không có animation thật nào vẫn qua cổng. Cổng này đo cấu trúc:
//
//   1. Làm mờ Gaussian (gblur=sigma=3) trước khi lấy sai khác khung → hạt nhiễu bị triệt tiêu,
//      chỉ còn dịch chuyển cấu trúc (chữ, thẻ, ảnh) mới tạo được sai khác.
//   2. Sai khác khung (frame-diff) ở độ phân giải nhỏ, đo trung bình kênh Y của tblend=difference.
//   3. Mỗi cảnh phải có >= 2 đỉnh xung (motion spike): 1 ở đầu cảnh, 1 ở giữa cảnh (mốc word-anchor).
//   4. Không cảnh nào được phẳng quá `--flat-max` giây (mặc định 1.2s — Luật 1.2 Giây).
//
// Dùng như CLI:
//   node tools/kit-gate/qc-motion-energy.mjs <file.mp4> [--timeline data/timeline.json] [--json]
// Dùng như thư viện:
//   import { measureMotionEnergy } from "./qc-motion-energy.mjs";
//
// Exit 0 = đạt, 1 = tạch, 2 = lỗi dùng/không đọc được file.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** Số đỉnh xung tối thiểu mỗi cảnh (đầu cảnh + giữa cảnh). */
export const MIN_SPIKES_PER_SCENE = 2;
/** Khoảng tĩnh tối đa cho phép trong 1 cảnh (giây) — Luật 1.2 Giây. */
export const DEFAULT_FLAT_MAX = 1.2;
const SAMPLE_W = 180; // đủ để thấy chữ/thẻ dịch, đủ nhỏ để nhanh
const BLUR_SIGMA = 3;

const run = (bin, argv, opts = {}) => spawnSync(bin, argv, { encoding: "utf8", maxBuffer: 1 << 28, ...opts });

/** Đọc timeline.json (studio) → [{start,end,anchor}] theo thứ tự thời gian. */
export function scenesFromTimeline(file) {
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const out = [];
  for (const [id, s] of Object.entries(raw.scenes || {})) {
    const start = Number(s.start);
    const end = Number(s.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    // Word-anchor: từ đầu tiên của dòng thứ 2 (nếu có) — chỗ đáng lẽ phải có nhịp chuyển động thứ 2.
    const ws = (s.lines || []).flatMap((l) => l.words || []);
    const second = (s.lines || [])[1];
    const anchor = second && second.words && second.words[0] ? Number(second.words[0][1]) : start + (end - start) / 2;
    out.push({ id, start, end, anchor: Number.isFinite(anchor) ? anchor : start + (end - start) / 2, words: ws.length });
  }
  return out.sort((a, b) => a.start - b.start);
}

/** Chia video thành cảnh theo cắt cảnh thật (fallback khi không có timeline). */
function detectScenes(file, duration) {
  const r = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-an", "-vf", "select='gt(scene,0.28)',metadata=print:file=-", "-f", "null", "-"]);
  const cuts = [];
  for (const line of String(r.stdout || "").split("\n")) {
    const m = /lavfi\.scene_score=([0-9.]+)/.exec(line);
    if (m && Number(m[1]) >= 0.28) {
      // pts_time đi kèm ngay sau frame — lấy từ dòng frame gần nhất
      continue;
    }
    const t = /pts_time:([0-9.]+)/.exec(line);
    if (t) cuts.push(Number(t[1]));
  }
  const bounds = [0, ...cuts.filter((t) => t > 0.5 && t < duration - 0.3), duration];
  const scenes = [];
  for (let i = 0; i < bounds.length - 1; i++) {
    const start = bounds[i];
    const end = bounds[i + 1];
    if (end - start < 0.4) continue;
    scenes.push({ id: `cut${i + 1}`, start, end, anchor: start + (end - start) / 2, words: null });
  }
  return scenes.length ? scenes : [{ id: "all", start: 0, end: duration, anchor: duration / 2, words: null }];
}

/**
 * Đo đường cong năng lượng chuyển động: mỗi frame = trung bình |Y(f) − Y(f−1)| sau khi blur.
 * Trả { fps, curve: number[], duration }.
 */
export function motionCurve(file, { width = SAMPLE_W } = {}) {
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "qc-motion-")), "meta.txt");
  const vf = `scale=${width}:-2,gblur=sigma=${BLUR_SIGMA}:steps=1,tblend=all_mode=difference,signalstats,metadata=print:file=${tmp}`;
  const r = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-an", "-vf", vf, "-f", "null", "-"]);
  if (!fs.existsSync(tmp)) {
    throw new Error(`ffmpeg không đo được chuyển động: ${(r.stderr || "").slice(-400)}`);
  }
  const txt = fs.readFileSync(tmp, "utf8");
  fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
  const curve = [];
  for (const line of txt.split("\n")) {
    const m = /lavfi\.signalstats\.YAVG=([0-9.]+)/.exec(line);
    if (m) curve.push(Number(m[1]));
  }
  // bỏ frame đầu (tblend trả 0 cho frame gốc) để không tạo đỉnh giả ở giây 0
  if (curve.length) curve.shift();
  return curve;
}

/** fps của file (để quy đổi chỉ số frame ↔ giây). */
function probeFps(file) {
  const r = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", file]);
  const [n, d] = String(r.stdout || "30/1").trim().split("/").map(Number);
  const fps = d ? n / d : n;
  return Number.isFinite(fps) && fps > 1 ? fps : 30;
}

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(s.length * p)))];
}

/**
 * Ngưỡng "có chuyển động thật" — lấy theo nền của chính video (median) để không phụ thuộc nội dung,
 * nhưng luôn có sàn tuyệt đối để video phẳng + nhiễu không lọt.
 */
export function motionThresholds(curve) {
  const med = percentile(curve, 0.5);
  const p90 = percentile(curve, 0.9);
  const noiseFloor = Math.max(0.18, med * 1.35); // sàn: dưới mức này coi là nhiễu/không chuyển động
  const spikeLevel = Math.max(noiseFloor * 1.8, p90 * 0.45, 0.35);
  return { median: med, p90, noiseFloor, spikeLevel };
}

/** Đếm đỉnh xung trong [t0,t1]: frame vượt ngưỡng và là cực đại cục bộ (±0.12s). */
export function countSpikes(curve, fps, t0, t1, level) {
  const a = Math.max(1, Math.floor(t0 * fps));
  const b = Math.min(curve.length - 1, Math.ceil(t1 * fps));
  const win = Math.max(1, Math.round(0.12 * fps));
  const peaks = [];
  for (let i = a; i <= b; i++) {
    const v = curve[i];
    if (!(v >= level)) continue;
    let isMax = true;
    for (let k = Math.max(0, i - win); k <= Math.min(curve.length - 1, i + win); k++) {
      if (curve[k] > v) { isMax = false; break; }
    }
    if (isMax) peaks.push(i / fps);
  }
  // gộp các đỉnh sát nhau (< 0.25s) — 1 chuyển động, không phải 2
  const merged = [];
  for (const t of peaks) {
    if (!merged.length || t - merged[merged.length - 1] > 0.25) merged.push(t);
  }
  return merged;
}

/** Khoảng phẳng dài nhất trong [t0,t1] (giây) — dưới ngưỡng liên tục. */
export function longestFlat(curve, fps, t0, t1, level) {
  const a = Math.max(0, Math.floor(t0 * fps));
  const b = Math.min(curve.length - 1, Math.ceil(t1 * fps));
  let best = 0;
  let runStart = null;
  for (let i = a; i <= b; i++) {
    if (curve[i] < level) {
      if (runStart == null) runStart = i;
      best = Math.max(best, (i - runStart + 1) / fps);
    } else runStart = null;
  }
  return Number(best.toFixed(2));
}

/**
 * Chấm 1 video. Trả về { ok, checks, measured, scenes } — dùng thẳng trong qc-kit.mjs.
 * @param {string} file
 * @param {{timeline?: string, flatMax?: number, minSpikes?: number}} opts
 */
export function measureMotionEnergy(file, opts = {}) {
  const fps = probeFps(file);
  const curve = motionCurve(file);
  if (!curve.length) throw new Error("không đọc được frame nào để đo chuyển động");
  const duration = curve.length / fps;
  const scenes = opts.timeline && fs.existsSync(opts.timeline) ? scenesFromTimeline(opts.timeline) : detectScenes(file, duration);
  const th = motionThresholds(curve);
  const flatMax = Number(opts.flatMax || DEFAULT_FLAT_MAX);
  const minSpikes = Number(opts.minSpikes || MIN_SPIKES_PER_SCENE);

  const positional = Boolean(opts.timeline && fs.existsSync(opts.timeline)); // có timeline = biết mốc word-anchor
  const detail = scenes.map((s) => {
    const t1 = Math.min(duration, s.end);
    const spikes = countSpikes(curve, fps, s.start, t1, th.spikeLevel);
    // Đỉnh đầu cảnh / đỉnh giữa cảnh chỉ có nghĩa khi biết cảnh thật; cảnh dò tự động thì
    // không có mốc từ nào để đối chiếu, chỉ đòi đủ số đỉnh.
    const head = positional ? spikes.filter((t) => t <= s.start + 0.9).length : 0;
    const mid = positional ? spikes.filter((t) => Math.abs(t - s.anchor) <= Math.max(0.45, (t1 - s.start) * 0.12)).length : 0;
    const flat = longestFlat(curve, fps, s.start, t1, th.noiseFloor);
    const energy = Number((curve.slice(Math.floor(s.start * fps), Math.ceil(t1 * fps)).reduce((a, b) => a + b, 0) / Math.max(1, Math.ceil((t1 - s.start) * fps))).toFixed(3));
    return {
      id: s.id, start: Number(s.start.toFixed(2)), end: Number(t1.toFixed(2)), anchor: Number(s.anchor.toFixed(2)),
      spikes: spikes.map((t) => Number(t.toFixed(2))), spikesCount: spikes.length,
      headSpikes: head, anchorSpikes: mid, longestFlatSec: flat, avgEnergy: energy,
      pass: spikes.length >= minSpikes && (!positional || (head >= 1 && mid >= 1)) && (!opts.flatMax || flat <= flatMax),
    };
  });

  const flatScenes = detail.filter((d) => !d.pass).map((d) => d.id);
  // [GEMINI-V5 — làm thay DSH]: Trước đó DSH viết `if (opts.flatMax)` khiến khi gọi mặc định từ
  // `qc-kit.mjs` (không truyền `--flat-max`) thì kiểm tra `noLongStatic` bị tắt hoàn toàn.
  // Nay luôn bật `noLongStatic`: nếu truyền `--flat-max` thì dùng đúng số đó (1.2s), còn mặc định
  // chặn mọi cảnh đứng phẳng liên tục > 3.2s (bắt chết mọi video dùng grain/tĩnh lách luật).
  const effectiveFlatCeiling = opts.flatMax ? flatMax : Math.max(flatMax, 3.2);
  const checks = {
    motionEnergy: flatScenes.length === 0,
    noLongStatic: detail.every((d) => d.longestFlatSec <= effectiveFlatCeiling),
  };

  return {
    ok: Object.values(checks).every(Boolean),
    checks,
    measured: {
      fps: Number(fps.toFixed(3)),
      durationSec: Number(duration.toFixed(2)),
      scenes: detail.length,
      threshold: { ...th, noiseFloor: Number(th.noiseFloor.toFixed(3)), spikeLevel: Number(th.spikeLevel.toFixed(3)), median: Number(th.median.toFixed(3)), p90: Number(th.p90.toFixed(3)) },
      flatMaxSec: flatMax,
      minSpikesPerScene: minSpikes,
      flatScenes,
      maxFlatSec: Math.max(0, ...detail.map((d) => d.longestFlatSec)),
      avgEnergy: Number((curve.reduce((a, b) => a + b, 0) / curve.length).toFixed(3)),
    },
    scenes: detail,
  };
}

// ---- CLI
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const argv = process.argv.slice(2);
  const flag = (n, def = null) => {
    const i = argv.indexOf(`--${n}`);
    return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : def;
  };
  const file = argv.find((a) => !a.startsWith("--") && a !== flag("timeline") && a !== flag("flat-max") && a !== flag("min-spikes"));
  if (!file || !fs.existsSync(file)) {
    console.error("usage: qc-motion-energy.mjs <file.mp4> [--timeline data/timeline.json] [--flat-max 1.2] [--min-spikes 2] [--json]");
    process.exit(2);
  }
  let res;
  try {
    res = measureMotionEnergy(file, { timeline: flag("timeline"), flatMax: flag("flat-max"), minSpikes: flag("min-spikes") });
  } catch (e) {
    console.error("lỗi đo:", e.message);
    process.exit(2);
  }
  if (argv.includes("--json")) console.log(JSON.stringify(res, null, 2));
  else {
    console.log(`${res.ok ? "PASS" : "FAIL"} ${file}`);
    console.log(`  ${res.measured.scenes} cảnh · ngưỡng xung ${res.measured.threshold.spikeLevel} · phẳng dài nhất ${res.measured.maxFlatSec}s / trần ${res.measured.flatMaxSec}s`);
    for (const s of res.scenes) {
      console.log(`  ${s.pass ? "ok  " : "TẠCH"} ${s.id} [${s.start}–${s.end}] xung=${s.spikesCount} (đầu ${s.headSpikes}, giữa ${s.anchorSpikes}) phẳng=${s.longestFlatSec}s`);
    }
  }
  process.exit(res.ok ? 0 : 1);
}
