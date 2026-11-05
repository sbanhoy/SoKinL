#!/usr/bin/env node
// qc-kit.mjs — đo 1 file mp4 và ghi qc.json chuẩn bàn giao kit (cùng schema với kits/unboxing/out/qc.json).
//
// Dùng: node tools/kit-gate/qc-kit.mjs <file.mp4> --kit <id> [--expect-sec 30] [--aspect 9:16] [--out <path>]
//        [--timeline data/timeline.json] [--flat-max 1.2]
// Ngoài container/loudness/black/freeze, cổng còn chấm `motionEnergy` (xem qc-motion-energy.mjs):
// video chỉ có hạt nhiễu hoặc dịch 1px trên khung tĩnh KHÔNG còn qua được cổng này.
// Mặc định ghi qc.json cạnh file mp4. Exit 0 = verdict pass, 1 = fail, 2 = lỗi dùng/không đọc được file.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { measureMotionEnergy } from "./qc-motion-energy.mjs";

const args = process.argv.slice(2);
const src = args.find((a) => !a.startsWith("--") && a !== args[args.indexOf("--kit") + 1]);
const flag = (name, def = null) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def;
};

if (!src || !fs.existsSync(src)) {
  console.error("usage: qc-kit.mjs <file.mp4> --kit <id> [--expect-sec N] [--aspect 9:16] [--out path]");
  process.exit(2);
}
const kit = flag("kit");
const expectSec = Number(flag("expect-sec", "0")) || 0;
const aspect = flag("aspect", "9:16");
const [aw, ah] = aspect.split(":").map(Number);
const outPath = flag("out", path.join(path.dirname(src), "qc.json"));

const run = (bin, argv) => {
  const r = spawnSync(bin, argv, { encoding: "utf8" });
  return { ok: r.status === 0, out: `${r.stdout || ""}`, err: `${r.stderr || ""}` };
};
const ffprobe = (extra) =>
  run("ffprobe", ["-v", "error", "-print_format", "json", ...extra, src]).out;

// ---- container/stream
let probe;
try {
  probe = JSON.parse(ffprobe(["-show_format", "-show_streams"]));
} catch (e) {
  console.error("ffprobe lỗi:", e.message);
  process.exit(2);
}
const v = probe.streams.find((s) => s.codec_type === "video") || {};
const a = probe.streams.find((s) => s.codec_type === "audio");
const durationSec = Number(probe.format?.duration || v.duration || 0);
const width = Number(v.width || 0);
const height = Number(v.height || 0);
const fps = v.r_frame_rate || "";
const sar = v.sample_aspect_ratio || "1:1";

// ---- frame checks: đen / đứng hình
const ffmpeg = (filters) => {
  const r = run("ffmpeg", ["-hide_banner", "-nostats", "-i", src, "-vf", filters, "-an", "-f", "null", "-"]);
  return `${r.out}${r.err}`;
};
const countEvents = (txt, needle) => txt.split("\n").filter((l) => l.includes(needle)).length;
const blackEvents = countEvents(ffmpeg("blackdetect=d=0.1:pix_th=0.10"), "black_start:");
// Đứng hình ≥2s mới là lỗi; video có thẻ tiêu đề giữ 0.5–1s là bình thường.
const FREEZE_MIN = 2;
const freezeEvents = countEvents(ffmpeg(`freezedetect=n=-60dB:d=${FREEZE_MIN}`), "freeze_start:");

// ---- loudness (EBU R128)
let loudnessLUFS = null;
let truePeakDBTP = null;
{
  const r = run("ffmpeg", ["-hide_banner", "-nostats", "-i", src, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const tail = `${r.out}${r.err}`.split("Summary:").pop();
  loudnessLUFS = Number((tail.match(/I:\s*(-?[0-9.]+)\s*LUFS/) || [])[1] ?? NaN);
  truePeakDBTP = Number((tail.match(/Peak:\s*(-?[0-9.]+)\s*dBFS/) || [])[1] ?? NaN);
}

// ---- motion energy (chặn trò lách cổng animation: grain / dịch 1px vẫn phải là animation thật)
// Mỗi cảnh phải có >= 2 đỉnh xung chuyển động cấu trúc (đo sau gblur=sigma=3 nên hạt nhiễu bị triệt tiêu).
let motion = null;
try {
  motion = measureMotionEnergy(src, { timeline: flag("timeline"), flatMax: flag("flat-max") });
} catch (e) {
  motion = { ok: false, checks: { motionEnergy: false }, measured: { error: e.message }, scenes: [] };
}

// ---- checks
const near = (x, y, tol) => Number.isFinite(x) && Math.abs(x - y) <= tol;
const rate = (r) => { const [n, d] = String(r).split("/").map(Number); return d ? n / d : n; };
const checks = {
  duration: expectSec ? near(durationSec, expectSec, 1.0) : durationSec > 0,
  aspect: width > 0 && height > 0 && Math.abs(width / height - aw / ah) < 0.01,
  fps: Math.abs(rate(fps) - 30) < 0.5,
  sar,
  audioTrack: Boolean(a),
  loudness: near(loudnessLUFS, -14, 2),
  truePeak: truePeakDBTP <= -1,
  noBlackFrames: blackEvents === 0,
  noFrozenFrames: freezeEvents === 0,
  motionEnergy: Boolean(motion && motion.checks.motionEnergy),
};
checks.sar = sar === "1:1" || sar === "0:1" || sar === "N/A";

const report = {
  kit: kit || path.basename(path.dirname(src)),
  style: flag("style", "—"),
  file: path.relative(process.cwd(), src),
  measured: {
    durationSec: Number(durationSec.toFixed(2)),
    width,
    height,
    fps,
    sar,
    loudnessLUFS: Number.isFinite(loudnessLUFS) ? Number(loudnessLUFS.toFixed(2)) : null,
    truePeakDBTP: Number.isFinite(truePeakDBTP) ? Number(truePeakDBTP.toFixed(2)) : null,
    blackEvents,
    freezeEvents,
    freezeMinSec: FREEZE_MIN,
    videoCodec: v.codec_name || "",
    audioCodec: a?.codec_name || "",
    sizeBytes: fs.statSync(src).size,
    motion: motion ? { ...motion.measured, scenes: motion.scenes } : null,
  },
  checks,
  verdict: Object.values(checks).every(Boolean) ? "pass" : "fail",
  checkedAt: new Date().toISOString(),
};

fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n");
const bad = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);
console.log(`${report.verdict.toUpperCase()} ${path.relative(process.cwd(), src)} → ${path.relative(process.cwd(), outPath)}`);
if (bad.length) console.log(`  tạch: ${bad.join(", ")}`);
process.exit(report.verdict === "pass" ? 0 : 1);
