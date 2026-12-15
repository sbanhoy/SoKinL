#!/usr/bin/env node
/**
 * qc.mjs — QC cứng cho master của kit life-problem.
 *   node engine/qc.mjs --out out/<id>
 * Ra: <out>/qc.json + <out>/qc-report.txt. Exit 1 nếu có mục FAIL cứng.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const getArg = (k, d = null) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const outDir = path.resolve(KIT, getArg("out", "out/sample"));
const master = path.join(outDir, "master.mp4");
if (!fs.existsSync(master)) { console.error("Thiếu master.mp4"); process.exit(2); }

function readLoudness(f) {
  // loudnorm in JSON ra STDERR → phải gộp 2>&1 rồi mới parse
  try {
    return execFileSync("bash", ["-c", `ffmpeg -hide_banner -nostats -i "${f}" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1`], { encoding: "utf8" });
  } catch (e) {
    return String(e.stdout || "") + String(e.stderr || "");
  }
}

const ffprobe = (f) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-print_format", "json",
  "-show_format", "-show_streams", f], { encoding: "utf8" }));
const probe = ffprobe(master);
const v = probe.streams.find((s) => s.codec_type === "video");
const a = probe.streams.find((s) => s.codec_type === "audio");
const [num, den] = (v.r_frame_rate || "0/1").split("/").map(Number);
const fps = den ? num / den : 0;
const duration = Number(probe.format.duration);
const timeline = JSON.parse(fs.readFileSync(path.join(outDir, "timeline.json"), "utf8"));

// loudness
let lufs = null, tp = null;
if (a) {
  const out = readLoudness(master);
  const mi = out.match(/"input_i"\s*:\s*"(-?[\d.]+)"/), mt = out.match(/"input_tp"\s*:\s*"(-?[\d.]+)"/);
  lufs = mi ? Number(mi[1]) : null; tp = mt ? Number(mt[1]) : null;
}

// black frames
let blackFrames = 0;
try {
  const out = execFileSync("ffmpeg", ["-hide_banner", "-i", master, "-vf", "blackdetect=d=0.25:pix_th=0.06", "-an", "-f", "null", "-"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  blackFrames = (out.match(/black_start/g) || []).length;
} catch (e) {
  blackFrames = (String(e.stderr || "").match(/black_start/g) || []).length;
}

const checks = [];
const add = (id, label, ok, detail, hard = true) => checks.push({ id, label, ok: !!ok, detail, hard });

add("aspect", "1080×1920 dọc", v.width === 1080 && v.height === 1920, `${v.width}×${v.height}`);
add("fps", "30 fps", Math.abs(fps - 30) < 0.01, `${fps.toFixed(3)} fps`);
add("duration", "dài 30–75 s (khung kit)", duration >= 30 && duration <= 75, `${duration.toFixed(2)} s`);
add("codec", "H.264 yuv420p", v.codec_name === "h264" && v.pix_fmt === "yuv420p", `${v.codec_name} / ${v.pix_fmt}`);
add("audio", "có tiếng, 48 kHz stereo", !!a && Number(a.sample_rate) === 48000 && a.channels === 2, a ? `${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch` : "không có audio");
add("lufs", "−14 ± 1 LUFS", lufs !== null && Math.abs(lufs + 14) <= 1, `${lufs?.toFixed(2)} LUFS`);
add("truepeak", "TP ≤ −1.0 dBTP", tp !== null && tp <= -1.0, `${tp?.toFixed(2)} dBTP`);
add("black", "không có khung đen ≥0.25 s", blackFrames === 0, `${blackFrames} đoạn đen`, false);
add("beats", "đủ beat trong timeline", timeline.beats.length >= 6, `${timeline.beats.length} beat`);
add("captions", "caption có mặt & đều", timeline.captions.length >= timeline.beats.length * 2,
  `${timeline.captions.length} cụm / ${timeline.beats.length} beat`, false);
add("pace", "nhịp beat 2,5–7 s", timeline.beats.every((b) => b.t1 - b.t0 >= 2.5 && b.t1 - b.t0 <= 7),
  `min ${Math.min(...timeline.beats.map((b) => b.t1 - b.t0)).toFixed(2)}s / max ${Math.max(...timeline.beats.map((b) => b.t1 - b.t0)).toFixed(2)}s`, false);
add("lastBeat", "beat cuối chạm đúng độ dài audio", Math.abs(timeline.beats.at(-1).t1 - duration) < 1.0,
  `${timeline.beats.at(-1).t1.toFixed(2)}s vs ${duration.toFixed(2)}s`);

const hardFail = checks.filter((c) => !c.ok && c.hard);
const report = {
  kit: "life-problem",
  project: path.basename(outDir),
  generatedAt: new Date().toISOString(),
  master: path.relative(KIT, master),
  video: { width: v.width, height: v.height, fps, duration, codec: v.codec_name, pixFmt: v.pix_fmt },
  audio: a ? { codec: a.codec_name, sampleRate: Number(a.sample_rate), channels: a.channels, lufs, truePeak: tp } : null,
  checks,
  pass: hardFail.length === 0,
  score: `${checks.filter((c) => c.ok).length}/${checks.length}`,
  failed: hardFail.map((c) => c.id)
};
fs.writeFileSync(path.join(outDir, "qc.json"), JSON.stringify(report, null, 2), "utf8");

const lines = [
  `QC — ${report.project} (${report.generatedAt})`,
  `master: ${report.master} · ${v.width}x${v.height} · ${fps.toFixed(2)}fps · ${duration.toFixed(2)}s`,
  a ? `audio: ${lufs?.toFixed(2)} LUFS · TP ${tp?.toFixed(2)} dBTP · ${a.sample_rate}Hz ${a.channels}ch` : "audio: KHÔNG CÓ",
  "",
  ...checks.map((c) => `${c.ok ? "ĐẠT " : c.hard ? "FAIL" : "CẢNH"}  ${c.label} — ${c.detail}`),
  "",
  report.pass ? `KẾT LUẬN: ĐẠT (${report.score})` : `KẾT LUẬN: KHÔNG ĐẠT (${report.score}) — ${report.failed.join(", ")}`
];
fs.writeFileSync(path.join(outDir, "qc-report.txt"), lines.join("\n") + "\n", "utf8");
console.log(lines.join("\n"));
process.exit(report.pass ? 0 : 1);
