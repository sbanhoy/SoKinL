#!/usr/bin/env node
// Lead final QC for "TỪ VƯỢN ĐẾN NGƯỜI" — one command, objective gates.
// Usage: node human-evolution-10min/scripts/lead/final-qc.mjs
// Writes out/qc-report.txt + out/stills/*.jpg + out/poster.jpg + out/contact-sheet.jpg + captions SRTs.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "out");
const STILLS = join(OUT, "stills");
mkdirSync(STILLS, { recursive: true });

const lines = [];
const add = (s = "") => { lines.push(s); console.log(s); };
const gate = (name, ok, detail) => { add(`[${ok ? "PASS" : "FAIL"}] ${name} — ${detail}`); if (!ok) failures.push(name); };
const failures = [];
const sh = (cmd, args) => execFileSync(cmd, args, { maxBuffer: 64 * 1024 * 1024 }).toString();
// ffmpeg writes filter logs (loudnorm JSON, blackdetect) to stderr -> must capture both
const shAll = (cmd, args) => {
  const r = spawnSync(cmd, args, { maxBuffer: 64 * 1024 * 1024 });
  return `${r.stdout?.toString() ?? ""}\n${r.stderr?.toString() ?? ""}`;
};
const probe = (f) => JSON.parse(sh("ffprobe", ["-v", "error", "-show_entries",
  "format=duration,size:stream=index,codec_type,codec_name,width,height,r_frame_rate,nb_frames,pix_fmt,sample_rate,channels",
  "-of", "json", f]));

const master = join(OUT, "master-16x9.mp4");
if (!existsSync(master)) { add("!! thiếu out/master-16x9.mp4 — chạy scripts/lead/assemble.sh trước"); process.exit(1); }

add("=== QC — TỪ VƯỢN ĐẾN NGƯỜI (10 phút) ===");
add(`master: ${master}`);

// 1) container / streams / duration
const p = probe(master);
const v = p.streams.find((s) => s.codec_type === "video");
const a = p.streams.find((s) => s.codec_type === "audio");
const dur = Number(p.format.duration);
gate("duration 600s ±2", Math.abs(dur - 600) <= 2, `${dur.toFixed(2)} s`);
gate("video 1920×1080", v?.width === 1920 && v?.height === 1080, `${v?.width}×${v?.height} ${v?.codec_name} ${v?.pix_fmt}`);
gate("fps 30", v?.r_frame_rate === "30/1", v?.r_frame_rate);
gate("audio AAC 48k", a?.codec_name === "aac" && a?.sample_rate === "48000", `${a?.codec_name} ${a?.sample_rate}`);
gate("frame count 18000 ±60", Math.abs(Number(v?.nb_frames) - 18000) <= 60, `nb_frames=${v?.nb_frames}`);

// 2) loudness
const ln = JSON.parse(shAll("ffmpeg", ["-hide_banner", "-nostats", "-v", "info", "-i", master, "-vn", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"]).replace(/^[^{]*/, "").replace(/[^}]*$/, "") || "{}");
const I = Number(ln.input_i), TP = Number(ln.input_tp), LRA = Number(ln.input_lra);
gate("loudness -16 LUFS ±1", Math.abs(I + 16) <= 1, `I=${I} LUFS, TP=${TP} dBTP, LRA=${LRA}`);
gate("true peak ≤ -1.5 dBTP", TP <= -1.5, `${TP} dBTP`);
writeFileSync(join(OUT, "loudness.txt"), `I=${I} LUFS\nTP=${TP} dBTP\nLRA=${LRA} LU\n${JSON.stringify(ln, null, 2)}\n`);

// 3) black frames (allow intentional, flag runs >0.25s)
const bd = shAll("ffmpeg", ["-hide_banner", "-nostats", "-v", "info", "-i", master, "-vf", "blackdetect=d=0.25:pix_th=0.06", "-an", "-f", "null", "-"]);
const blacks = [...bd.matchAll(/black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)/g)]
  .map((m) => ({ start: Number(m[1]), end: Number(m[2]), dur: Number(m[3]) }));
writeFileSync(join(OUT, "blackdetect.txt"), blacks.map((b) => `black ${b.start.toFixed(2)}-${b.end.toFixed(2)} (${b.dur.toFixed(2)}s)`).join("\n") + "\n");
// dip 0.3–0.5s tại ranh giới chương là fade đen chủ đích (src/Video.jsx crossfade 14/28 frame);
// credits (>=571s) dùng nền #050707 + chữ thưa nên blackdetect xếp vào "black" theo thiết kế -> xem stills.
const abnormalBlacks = blacks.filter((b) => b.start > 20 && b.end < 555 && b.dur > 0.6);
gate("không có black run bất thường (>0.6s, trừ intro/credits)", abnormalBlacks.length === 0,
  blacks.length
    ? `dip chuyển chương ≤0.6s: ${blacks.filter((b) => b.start > 20 && b.end < 555).map((b) => `${b.start.toFixed(1)}-${b.end.toFixed(1)}(${b.dur.toFixed(2)}s)`).join(", ").slice(0, 220) || "không"}`
    : "0 run");

// 4) stills at checkpoints (karaoke/era/chapter/map/timeline/end)
const captionsPath = join(ROOT, "data", "captions.json");
const captions = existsSync(captionsPath) ? JSON.parse(readFileSync(captionsPath, "utf8")) : { words: [], lines: [] };
const pts = [3, 18, 30, 45, 75, 110, 150, 200, 250, 300, 350, 400, 450, 500, 540, 575, 592];
// add 6 caption-driven points: mid of a line in each chapter
const segs = ["intro", "ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "ch7", "outro"];
for (const seg of segs) {
  const l = captions.lines?.find((x) => x.seg === seg);
  if (l) pts.push(Math.round((l.s + l.e) / 2));
}
const uniq = [...new Set(pts)].sort((x, y) => x - y);
for (const t of uniq) {
  const f = join(STILLS, `t${String(t).padStart(3, "0")}.jpg`);
  try { sh("ffmpeg", ["-v", "error", "-y", "-ss", String(t), "-i", master, "-frames:v", "1", "-q:v", "3", f]); } catch { /* skip */ }
}
const nStills = uniq.filter((t) => existsSync(join(STILLS, `t${String(t).padStart(3, "0")}.jpg`))).length;
gate("stills kiểm tra", nStills >= 12, `${nStills} stills ở out/stills/`);

// 5) poster: prefer title frame 26s else first still
const poster = join(OUT, "poster.jpg");
try { sh("ffmpeg", ["-v", "error", "-y", "-ss", "26", "-i", master, "-frames:v", "1", "-q:v", "2", poster]); }
catch { copyFileSync(join(STILLS, `t${String(uniq[0]).padStart(3, "0")}.jpg`), poster); }
gate("poster", existsSync(poster), poster);

// 6) contact sheet (1 frame every 50 s)
const sheet = join(OUT, "contact-sheet.jpg");
try {
  sh("ffmpeg", ["-v", "error", "-y", "-i", master, "-vf", "fps=1/50,scale=480:-1,tile=4x3", "-frames:v", "1", sheet]);
} catch { /* newer ffmpeg tile filter may need -vsync */ }
gate("contact sheet", existsSync(sheet), sheet);

// 7) captions SRTs from data/captions.json (global word times)
function fmt(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), mm = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(mm).padStart(3, "0")}`;
}
if (captions.lines?.length) {
  const srt = captions.lines.map((l, i) => `${i + 1}\n${fmt(l.s)} --> ${fmt(l.e)}\n${l.text}\n`).join("\n");
  writeFileSync(join(OUT, "captions.srt"), srt);
  const kara = captions.lines.map((l, i) => {
    const w = l.words?.length ? l.words : [];
    const text = w.length ? w.map((x) => x.w).join(" ") : l.text;
    const start = w.length ? w[0].s : l.s;
    const end = w.length ? w[w.length - 1].e : l.e;
    return `${i + 1}\n${fmt(start)} --> ${fmt(end)}\n${text}\n`;
  }).join("\n");
  writeFileSync(join(OUT, "captions-karaoke.srt"), kara);
  gate("captions.srt + captions-karaoke.srt", existsSync(join(OUT, "captions.srt")), `${captions.lines.length} lines`);
  gate("caption word timing trong 0..600s", captions.lines.every((l) => l.s >= 0 && l.e <= 601), "ok");
} else {
  gate("captions.json", false, "không tìm thấy data/captions.json");
}

// 8) credits vs assets
const assetsPath = join(ROOT, "data", "assets.json");
const creditsPath = join(ROOT, "CREDITS.md");
if (existsSync(assetsPath) && existsSync(creditsPath)) {
  const assets = JSON.parse(readFileSync(assetsPath, "utf8"));
  const files = (assets.shots || []).flatMap((s) => s.files || (s.file ? [{ file: s.file }] : []));
  const credits = readFileSync(creditsPath, "utf8").split("\n").filter((l) => l.includes("commons.wikimedia.org/wiki/File"));
  gate("CREDITS.md phủ đủ ảnh", credits.length >= files.length * 0.95, `${credits.length} credit / ${files.length} file`);
} else {
  gate("CREDITS.md + assets.json", false, "thiếu file");
}

// 9) watermark sanity: logo present in public/brand
for (const f of ["logo-dark-bg.png", "logo-mark.png"]) {
  gate(`brand asset ${f}`, existsSync(join(ROOT, "public", "brand", f)), f);
}

add("");
add(failures.length ? `KẾT LUẬN: FAIL (${failures.length}) — ${failures.join("; ")}` : "KẾT LUẬN: PASS tất cả gate máy kiểm.");
add("Ghi chú: vẫn phải xem 6 still đại diện (karaoke, era label, chapter card, map, timeline, end card) trước khi giao.");
writeFileSync(join(OUT, "qc-report.txt"), lines.join("\n") + "\n");
process.exit(failures.length ? 1 : 0);
