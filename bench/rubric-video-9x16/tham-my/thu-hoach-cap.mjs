#!/usr/bin/env node
// thu-hoach-cap.mjs — nhặt cặp hiệu chuẩn mới sau mỗi ca dựng 6h/17h.
//
// Vì sao có file này: bộ 30 cặp cần hai bản CÙNG chủ đề, khác cách dựng. Kho hiện tại
// chỉ có 7 cặp như vậy. Mỗi ca Gemini sản xuất thêm 1-3 bản dựng của cùng một video
// (out/versions/vN.mp4, review/*/versions/vN.mp4), nên mỗi ca cho thêm cặp thật.
//
//   node bench/rubric-video-9x16/tham-my/thu-hoach-cap.mjs          # quét, thêm cặp mới
//   node ... --dry                    # chỉ in sẽ thêm gì
//
// Exit 0 = không lỗi. Cặp mới vào cap-31, cap-32, ... Không bao giờ sửa cap-01..30.

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const BASE = "bench/rubric-video-9x16/tham-my";
const CAP = path.join(BASE, "cap");
const DRY = process.argv.includes("--dry");
const MIN_S = 8, MAX_S = 45, SSIM_MAX = 0.96;  // 30s là ngưỡng tuân thủ, không phải ngưỡng ghép cặp

const sh = (c) => { try { return execSync(c, { encoding: "utf8", maxBuffer: 1e8 }).trim(); } catch { return ""; } };
const probe = (f) => {
  try {
    const j = JSON.parse(sh(`ffprobe -v error -select_streams v:0 -show_entries stream=width,height -show_entries format=duration -of json "${f}"`));
    const s = j.streams?.[0] || {};
    return { f, w: s.width, h: s.height, d: +parseFloat(j.format?.duration || 0).toFixed(2) };
  } catch { return null; }
};

// 0. Cổng rẻ: chưa có mp4 mới kể từ lần chạy trước thì thoát ngay,
//    khỏi quét và đo SSIM (mỗi lượt trước đây tốn vài chục giây ffmpeg vô ích).
const STAMP = path.join(BASE, "cap", ".lan-quet");
const lastScan = fs.existsSync(STAMP) ? +fs.readFileSync(STAMP, "utf8").trim() : 0;
// danh sách gốc phải TRÙNG với lần quét đầy đủ bên dưới, nếu không cổng bỏ sót file mới
const gateRoots = ["out", "kits", "demo", "work", "tmp", "sokinl-ai/out", "verify-fix-1105",
  ...fs.readdirSync(".", { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith(".") && !["node_modules", "tmp", "kits", "out", "demo", "work", "sokinl-ai", "verify-fix-1105", "music-lib", "bench", "tools", "sokinl-brand", "studio-groups", "skills"].includes(d.name))
    .filter((d) => fs.existsSync(path.join(d.name, "renders")) || fs.existsSync(path.join(d.name, "out")))
    .map((d) => d.name)].filter((r) => fs.existsSync(r));
// macOS find KHÔNG hiểu -newermt @epoch; phải dùng file mốc + -newer
const STAMPFILE = path.join(BASE, "cap", ".moc-quet");
const stampOk = fs.existsSync(STAMPFILE);
const newest = !stampOk || !lastScan ? "cold" : sh(`find ${gateRoots.join(" ")} -name "*.mp4" -newer "${STAMPFILE}" -not -path "*/history/*" -not -path "*/node_modules/*" -not -path "*/framejam-store/*" -not -path "*/quarantine/*" -not -path "*/skills/*" -size +200k 2>/dev/null | head -1`);
if (!newest && lastScan > 0) { console.log("không có mp4 mới từ lần quét trước, bỏ qua"); process.exit(0); }
// 1. Gom bản dựng 9:16 theo project
// thư mục gốc + mọi thư mục project ở cấp 1 có out/ hoặc renders/ (ca dựng tạo project mới ở đây)
const roots = ["out", "kits", "demo", "work", "sokinl-ai/out", "verify-fix-1105", "tmp",
  ...fs.readdirSync(".", { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith(".") && !["node_modules", "tmp", "kits", "out", "demo", "work", "sokinl-ai", "verify-fix-1105", "music-lib", "bench", "tools", "sokinl-brand", "studio-groups", "skills"].includes(d.name))
    .filter((d) => fs.existsSync(path.join(d.name, "renders")) || fs.existsSync(path.join(d.name, "out")))
    .map((d) => d.name)].filter((r) => fs.existsSync(r));
const files = sh(`find ${roots.join(" ")} -name "*.mp4" -not -path "*/history/*" -not -path "*/node_modules/*" -not -path "*/framejam-store/*" -not -path "*/public/*" -not -path "*/assets/*" -not -path "*/stock/*" -not -path "*/ref/*" -size +200k 2>/dev/null || true`)
  .split("\n").filter(Boolean);
const recs = files.map(probe).filter((r) => r && r.w === 1080 && r.h === 1920 && r.d >= MIN_S && r.d <= MAX_S);

const projectOf = (f) => {
  const m = f.match(/^(.*?)\/(?:out|review\/[^/]+)\/versions\//);
  if (m) return m[1];
  const m2 = f.match(/^(.*?)\/(?:renders|out)\//);
  if (m2) return m2[1];
  // project dạng work/<ngày>-<việc>/<bên>/output/final_master*.mp4 (cùng clip, khác bên dựng)
  const m4 = f.match(/^(work\/[^/]+)\/(?:dsh|pro|gem|output)[^/]*\/.*final[_-]?master.*\.mp4$/i);
  if (m4) return m4[1];
  // ca dựng: tmp/Ngay04_comic_v1_6h_Basic.mp4 + tmp/Ngay04_comic_v2_17h_Pro.mp4 = cùng một cặp
  const m3 = f.match(/(?:^|\/)(Ngay\d+)_([a-z0-9-]+?)_v\d+_(?:6h|17h)_(?:Basic|Pro)\.mp4$/i);
  if (m3) return "shift:" + m3[1] + "_" + m3[2];
  return null;
};
const groups = {};
for (const r of recs) { const p = projectOf(r.f); if (p) (groups[p] ??= []).push(r); }

// 2. Cặp đã có
const existing = new Set();
for (const d of fs.existsSync(CAP) ? fs.readdirSync(CAP) : []) {
  const meta = path.join(CAP, d, "meta.json");
  if (!fs.existsSync(meta)) continue;
  try { const m = JSON.parse(fs.readFileSync(meta, "utf8")); existing.add([m.a, m.b].sort().join("|")); } catch {}
}

const md = path.join(BASE, "DANH-SACH-30-CAP.md");
if (fs.existsSync(md)) for (const line of fs.readFileSync(md, "utf8").split("\n")) {
  const m = line.match(/^\| \d+ \|[^|]*\| `([^`]+)` \| `([^`]+)`/);
  if (m) existing.add([m[1], m[2]].sort().join("|"));
}

// 3. Đo SSIM, giữ cặp khác nhau thật
const ssim = (a, b) => {
  const o = sh(`ffmpeg -v info -i "${a}" -i "${b}" -filter_complex "[0:v][1:v]ssim" -f null - 2>&1`);
  const m = o.match(/All:([\d.]+)/);
  return m ? parseFloat(m[1]) : null;
};

const fresh = [];
for (const [proj, v] of Object.entries(groups)) {
  if (v.length < 2) continue;
  for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
    const key = [v[i].f, v[j].f].sort().join("|");
    if (existing.has(key)) continue;
    if (Math.abs(v[i].d - v[j].d) > 6) continue;
    const s = ssim(v[i].f, v[j].f);
    if (s === null || s >= SSIM_MAX) continue;
    fresh.push({ proj, a: v[i], b: v[j], ssim: s });
  }
}

if (!fresh.length) { console.log("không có cặp mới"); process.exit(0); }
if (DRY) { fresh.forEach((p) => console.log("sẽ thêm:", p.proj, p.a.d, "vs", p.b.d, "ssim", p.ssim.toFixed(3))); process.exit(0); }

// 4. Ghi cặp mới, đánh số tiếp
let n = Math.max(0, ...(fs.existsSync(CAP) ? fs.readdirSync(CAP).map((d) => parseInt((d.match(/(\d+)$/) || [])[1] || 0)) : [0]));
const added = [];
const perProj = {};
const capped = fresh.filter((p) => { perProj[p.proj] = (perProj[p.proj] || 0) + 1; return perProj[p.proj] <= 3; }).slice(0, 12);
for (const p of capped) {
  n += 1;
  const nn = String(n).padStart(2, "0");
  const dir = path.join(CAP, "cap-" + nn);
  fs.mkdirSync(dir, { recursive: true });
  for (const [t, r] of [["A", p.a], ["B", p.b]]) fs.symlinkSync(path.resolve(r.f), path.join(dir, t + ".mp4"));
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({ topic: p.proj, a: p.a.f, b: p.b.f, da: p.a.d, db: p.b.d, ssim: +p.ssim.toFixed(3) }, null, 1));
  added.push({ n: nn, ...p });
}
fs.mkdirSync(path.dirname(STAMP), { recursive: true });
fs.writeFileSync(STAMP, String(Math.floor(Date.now() / 1000)));
fs.writeFileSync(STAMPFILE, "");  // chạm file mốc: lần sau chỉ tìm file mới hơn nó
console.log(`thêm ${added.length} cặp thật: ${added.map((x) => "cap-" + x.n).join(", ")}`);
console.log("nhắc: mở DANH-SACH-30-CAP.md và thay cặp KHÁC chủ đề bằng cặp mới nếu đủ.");
