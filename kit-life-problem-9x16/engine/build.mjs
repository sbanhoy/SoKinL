#!/usr/bin/env node
/**
 * build.mjs — script.json → giọng đọc (1 take) → timeline + captions + engine/_data.js
 *
 * Dùng:
 *   node engine/build.mjs --script data/sample-metro.json [--out out/<id>] [--no-voice]
 *
 * Vì sao 1 take: kit khác đều lỗi khi synth từng cảnh (giọng lệch giữa cảnh).
 * Ở đây synth NGUYÊN script một lần, rồi cắt mốc beat bằng word-timing thật.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TTS = path.join(process.env.HOME, ".claude/skills/ds-tao-video/scripts/tts-vi.sh");

const args = process.argv.slice(2);
const getArg = (k, d = null) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const has = (k) => args.includes(`--${k}`);

const scriptPath = path.resolve(KIT, getArg("script", "data/sample-metro.json"));
const script = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
const theme = JSON.parse(fs.readFileSync(path.join(KIT, "theme.json"), "utf8"));
const outDir = path.resolve(KIT, getArg("out", `out/${script.id}`));
fs.mkdirSync(outDir, { recursive: true });

const noVoice = has("no-voice");
const voiceName = script.voice || theme.voice.default;

/* ---------- 1. giọng đọc ---------- */
const scriptTxt = path.join(outDir, "script.txt");
const voText = script.beats.map((b) => b.say.trim()).join("\n");
fs.writeFileSync(scriptTxt, voText + "\n", "utf8");

let words = [], srtText = "", voWav = path.join(outDir, "vo.wav");
if (!noVoice) {
  console.log(`[build] TTS ${voiceName} — ${voText.length} ký tự`);
  execFileSync("bash", [TTS, "--file", scriptTxt, "--out", path.join(outDir, "vo"), "--voice", voiceName], {
    stdio: "inherit", env: { ...process.env }
  });
  words = JSON.parse(fs.readFileSync(path.join(outDir, "vo.words.json"), "utf8"));
  srtText = fs.readFileSync(path.join(outDir, "vo.srt"), "utf8");
} else if (fs.existsSync(path.join(outDir, "vo.words.json"))) {
  words = JSON.parse(fs.readFileSync(path.join(outDir, "vo.words.json"), "utf8"));
  srtText = fs.readFileSync(path.join(outDir, "vo.srt"), "utf8");
}

/* ---------- 2. mốc beat từ word timing ---------- */
const norm = (s) => String(s).toLowerCase().replace(/[.,!?;:…"'“”()\-–—]/g, "").trim();
const wordsNorm = words.map((w) => norm(w.text));

function beatStartIndex(beat, from) {
  const tokens = beat.say.split(/\s+/).map(norm).filter(Boolean);
  // mốc tìm: 3 token đầu KHÔNG phải số (số có thể được đọc thành chữ)
  const probe = tokens.filter((t) => !/^\d+([.,]\d+)?$/.test(t)).slice(0, 3);
  if (!probe.length) return from;
  for (let i = from; i < wordsNorm.length; i++) {
    if (wordsNorm[i] !== probe[0]) continue;
    let ok = true;
    for (let k = 1; k < probe.length; k++) {
      if (wordsNorm[i + k] !== probe[k]) { ok = false; break; }
    }
    if (ok) return i;
  }
  return -1;
}

const lastTail = script.beats[script.beats.length - 1].tail || 0;
const totalAudio = words.length ? words[words.length - 1].end + 0.42 + lastTail : script.beats.length * 4;
let times = [];
if (words.length) {
  let cursor = 0;
  script.beats.forEach((b, i) => {
    let idx = i === 0 ? 0 : beatStartIndex(b, cursor);
    if (idx < 0) idx = -1;
    times.push(idx);
    if (idx >= 0) cursor = idx + 1;
  });
  // fallback: beat nào không tìm được thì nội suy theo số từ
  const known = times.map((t, i) => ({ t, i })).filter((x) => x.t >= 0);
  if (known.length < 2) {
    times = script.beats.map((_, i) => Math.round((i / script.beats.length) * words.length));
  } else {
    for (let i = times.length - 1; i >= 0; i--) {
      if (times[i] < 0) {
        const next = times.slice(i + 1).find((x) => x >= 0);
        times[i] = next !== undefined ? Math.max(0, next - 6) : words.length - 1;
      }
    }
    for (let i = 0; i < times.length; i++) if (times[i] < 0) times[i] = 0;
    for (let i = 1; i < times.length; i++) if (times[i] <= times[i - 1]) times[i] = Math.min(words.length - 1, times[i - 1] + 3);
  }
}

const beats = script.beats.map((b, i) => {
  const startIdx = times[i] ?? 0;
  const endIdx = (times[i + 1] ?? words.length) - 1;
  const t0 = words.length ? words[Math.max(0, Math.min(startIdx, words.length - 1))].start : i * 4;
  const tEndWord = words.length ? words[Math.max(0, Math.min(endIdx, words.length - 1))].end : (i + 1) * 4;
  return {
    ...b,
    t0: Math.max(0, t0 - 0.16),
    t1: Math.min(totalAudio, tEndWord + (b.tail ?? 0.5))
  };
});
// nối liền mạch, không để khoảng trống
for (let i = 0; i < beats.length - 1; i++) beats[i].t1 = Math.max(beats[i].t0 + 1.2, Math.min(beats[i].t1, beats[i + 1].t0));
beats[beats.length - 1].t1 = totalAudio;

/* ---------- 3. captions từ word timing (≤5 từ/cụm) ---------- */
const MAXW = (theme.captions && theme.captions.maxWords) || 5;
const caps = [];

// --- chống tách giữa cụm: từ nối + cụm danh từ riêng ---
const NO_END = new Set(["phẩy", "và", "của", "là", "có", "tới", "trong", "ra", "khỏi", "với", "cho",
  "nên", "chỉ", "một", "trên", "dưới", "đi", "về", "từ", "đến", "các", "những", "mà", "thì", "ở"]);
const PROTECT = ["bốn cây", "mươi cây", "một cây", "hai mươi", "ba mươi", "bốn mươi", "năm mươi", "mười bốn", "mười một", "mười hai", "mười ba", "một trăm", "cây số", "phẩy bốn", "một phẩy", "Suối Tiên", "Bến Thành", "Nhà hát Thành phố", "Ba Son", "Thủ Đức",
  "Khu Công nghệ cao", "Đại học Quốc gia", "Bến xe Suối Tiên", "Sài Gòn", "Metro số 1"];
const protectTokens = new Set();
for (const ph of PROTECT) {
  const parts = ph.toLowerCase().split(/\s+/).filter(Boolean);
  for (let i = 1; i < parts.length; i++) protectTokens.add(parts.slice(i - 1, i + 1).join(" "));
}
const NO_BREAK_BEFORE = new Set(["trên", "dưới", "trong", "ra", "vào", "tới", "đến", "của", "cho", "với", "ở", "khỏi", "qua", "ngang", "cây", "km", "mét", "ga", "phút", "tầng"]);
const clean = (w) => String(w).toLowerCase().replace(/[.,!?;:…"'“”()\-–—]/g, "").trim();

if (words.length) {
  let cur = [];
  const canBreakAfter = (i) => {
    // i = chỉ số từ cuối; xét cặp từ i, i+1
    const a = clean(cur[i] ? cur[i].text : "");
    const b = clean(cur[i + 1] ? cur[i + 1].text : "");
    if (!b) return true;
    if (NO_END.has(a)) return false;
    if (NO_BREAK_BEFORE.has(b)) return false;
    if (protectTokens.has((a + " " + b).trim())) return false;
    return true;
  };
  const pushCue = (arr) => {
    caps.push({
      t0: Math.max(0, arr[0].start - 0.04),
      t1: arr[arr.length - 1].end + 0.06,
      text: arr.map((w) => w.text.replace(/\s+/g, " ").trim()).join(" ").toUpperCase()
    });
  };
  const flushAt = (idx) => {           // cắt tại vị trí an toàn đã chọn (idx = số từ giữ lại)
    if (idx <= 0) { return; }
    pushCue(cur.slice(0, idx));
    cur = cur.slice(idx);
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (cur.length) {
      const gap = w.start - cur[cur.length - 1].end;
      const prevEndsClause = /[.,!?…]$/.test(cur[cur.length - 1].text);
      if (prevEndsClause || gap > 0.34) { pushCue(cur); cur = []; }
    }
    cur.push(w);
    // vượt 6 từ: cắt ở vị trí an toàn GẦN CUỐI NHẤT (để không chẻ "hai mươi"/"cây số")
    if (cur.length > 6) {
      // chọn điểm cắt AN TOÀN cân nhất (tránh chẻ "hai mươi", "cây số")
      let best = -1, bestScore = -1;
      for (let k = 3; k <= cur.length - 1; k++) {
        if (!canBreakAfter(k - 1)) continue;
        const score = Math.min(k, cur.length - k) * 10 - Math.abs(k - Math.round(cur.length / 2));
        if (score > bestScore) { bestScore = score; best = k; }
      }
      if (best > 0) flushAt(best);
      else if (cur.length >= 9) flushAt(cur.length - 1);
    }
  }
  if (cur.length) pushCue(cur);
  for (let i = 0; i < caps.length - 1; i++) {
    if (caps[i].t1 - caps[i].t0 < 0.42) { caps[i + 1].t0 = caps[i].t0; caps.splice(i, 1); i--; }
  }
}

/* ---------- 4. data cho engine ---------- */
const data = {
  meta: { id: script.id, title: script.title, total: totalAudio, bannerVariant: script.bannerVariant || "ticket" },
  theme,
  route: script.route || { points: [], stations: [] },
  beats: beats.map((b) => ({
    id: b.id, t0: +b.t0.toFixed(3), t1: +b.t1.toFixed(3),
    banner: b.banner || null,
    camera: b.camera || null,
    routeReveal: b.routeReveal ?? 1,
    mode: b.mode || "map",
    annotations: b.annotations || [],
    mascot: b.mascot || null,
    big: b.big || null
  })),
  captions: caps
};

fs.writeFileSync(path.join(KIT, "engine/_data.js"), `window.__DATA__ = ${JSON.stringify(data, null, 1)};\n`, "utf8");
fs.writeFileSync(path.join(outDir, "timeline.json"), JSON.stringify(data, null, 1), "utf8");
fs.writeFileSync(path.join(outDir, "captions.srt"), caps.map((c, i) =>
  `${i + 1}\n${srtTime(c.t0)} --> ${srtTime(c.t1)}\n${c.text}\n`).join("\n"), "utf8");

function srtTime(t) {
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = Math.floor(t % 60), ms = Math.round((t % 1) * 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

console.log(`[build] ${beats.length} beat · ${totalAudio.toFixed(2)}s · ${caps.length} caption`);
beats.forEach((b) => console.log(`  ${b.t0.toFixed(2).padStart(6)} → ${b.t1.toFixed(2).padStart(6)}  ${b.id.padEnd(12)} ${(b.banner && b.banner.text) || ""}`));
console.log(`[build] data → engine/_data.js · ${path.relative(KIT, outDir)}/timeline.json`);
