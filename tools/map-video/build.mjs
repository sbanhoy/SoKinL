#!/usr/bin/env node
// map-video — dựng video bản đồ tuyến (9:16) từ danh sách ga/điểm dừng.
// Dùng: node tools/map-video/build.mjs --config <project.json> [--frames-only] [--from 0 --to 1080]
//       node tools/map-video/build.mjs --config ... --qc
//
// PALETTE FRAMEJAM STYLE (HM#1): engine này đọc palette Style từ project rồi ghi
// `work/framejam-style.css` và nhúng SAU `<style>` của template. Template chỉ dùng
// `var(--token, <hex gốc>)`, nên KHÔNG có Style = look cũ y hệt từng pixel.
//   · nguồn: `<project>/framejam-style.css`, `<project>/data/framejam-style.css`,
//            `<project>/theme.json` / `data/theme.json` có entry `framejam-*`
//   · hoặc chỉ định tay: `--style <thư-mục|tệp.css|tệp.json>`
//   · xem trước palette: `node tools/map-video/style-palette.mjs --project <dir> --engine map`
// Chrome headless trong môi trường bị chặn sandbox (macOS seatbelt) thì đặt
// `MAPVIDEO_CHROME_NO_SANDBOX=1` để thêm `--no-sandbox --disable-crashpad`.
import { readFileSync, writeFileSync, mkdirSync, existsSync, symlinkSync, copyFileSync, rmSync, readdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import os from "node:os";
import { resolveStylePalette, writeStyleSheet } from "./style-palette.mjs";

const HERE = path.dirname(decodeURIComponent(new URL(import.meta.url).pathname));
const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const flag = (k) => args.includes("--" + k);

const cfgPath = arg("config");
if (!cfgPath) { console.error("thiếu --config"); process.exit(2); }
const ROOT = path.resolve(path.dirname(cfgPath));
const CFG = applyText(JSON.parse(readFileSync(cfgPath, "utf8")), ROOT);

/* ---------- 0c. chữ lên hình lấy từ file data (tiếp 31, 21/12/2026) ----------
 * project.json khai `"textFrom": "data/storyboard.json"` thì chữ lên hình lấy ở file đó (Studio/board-fill
 * điền theo đề; geometry, giờ, ảnh vẫn ở project.json). Khoá đọc, chỉ chuỗi:
 *   title.{kicker,line1,line2} · hook.disclosure · photos[i].cap · stations[i].name · labels.{dest,stop,km,min} · credit
 * Ô thiếu → giữ giá trị project.json. Không khai textFrom → hành vi cũ y hệt.
 */
function applyText(cfg, root) {
  if (!cfg.textFrom) return cfg;
  const p = path.resolve(root, cfg.textFrom);
  if (!existsSync(p)) { console.error(`textFrom: không thấy ${p}`); process.exit(2); }
  const T = JSON.parse(readFileSync(p, "utf8"));
  const pick = (base, over, keys) => {
    const o = { ...(base || {}) };
    for (const k of keys) if (typeof over?.[k] === "string") o[k] = over[k];
    return o;
  };
  const out = { ...cfg };
  out.title = pick(cfg.title, T.title, ["kicker", "line1", "line2"]);
  out.hook = pick(cfg.hook, T.hook, ["disclosure"]);
  if (T.labels || cfg.labels) out.labels = pick(cfg.labels, T.labels, ["dest", "stop", "km", "min"]);
  if (typeof T.credit === "string") out.credit = T.credit;
  if (Array.isArray(cfg.photos)) out.photos = cfg.photos.map((ph, i) => pick(ph, T.photos?.[i], ["cap"]));
  if (Array.isArray(cfg.stations)) out.stations = cfg.stations.map((s, i) => pick(s, T.stations?.[i], ["name"]));
  const miss = ["line1", "line2"].filter((k) => typeof out.title[k] !== "string" || !out.title[k].trim());
  if (miss.length) { console.error(`textFrom ${cfg.textFrom}: thiếu title.${miss.join(", title.")}`); process.exit(2); }
  return out;
}
const OUT = path.resolve(arg("out", path.join(HERE, "..", "..", "out", "map-video", CFG.id)));
const WORK = path.join(OUT, "work");
const FRAMES = path.join(OUT, "frames");
mkdirSync(WORK, { recursive: true });
mkdirSync(FRAMES, { recursive: true });

const log = (...a) => console.log("[map-video]", ...a);

/* ---------- 0a. khổ ra: CFG.width × CFG.height ----------
 * `template.html` vẽ trên khung thiết kế cố định 720×1280 CSS px (px tuyệt đối trong CSS +
 * trong JS `map.project()`), nên KHÔNG kéo giãn layout. Muốn video 1080×1920 thì chụp ở
 * deviceScaleFactor = width/720: Chrome vẽ lại ở mực ảnh cao hơn (canvas Maplibre đọc
 * devicePixelRatio, chữ/SVG rasterize ở khổ thật) → PNG/frame đúng 1080×1920, KHÔNG phải
 * phóng to ảnh 720. Không khai `width`/`height` → 720×1280, DSF 1: hành vi cũ y hệt từng byte.
 */
const DESIGN_W = 720, DESIGN_H = 1280;
const OUT_W = Math.round(+(CFG.width || DESIGN_W));
const OUT_H = Math.round(+(CFG.height || DESIGN_H));
const DSF = OUT_W / DESIGN_W;
if (Math.abs(OUT_H - OUT_W * (DESIGN_H / DESIGN_W)) > 0.5) {
  console.error(`khổ ra phải 9:16 — ${OUT_W}×${OUT_H} không khớp khung 720×1280`);
  process.exit(2);
}
if (OUT_W !== DESIGN_W) log(`khổ ra ${OUT_W}×${OUT_H} · khung thiết kế ${DESIGN_W}×${DESIGN_H} CSS px · deviceScaleFactor ${DSF}`);

/* ---------- 0. palette FrameJam Style (không có -> null = giữ mặc định) ---------- */
const PAL = resolveStylePalette({ projectDir: ROOT, stylePath: arg("style") });
if (PAL) log(`Style palette: ${PAL.styleId || "?"} · paper ${PAL.paper} · ink ${PAL.ink} · accent ${PAL.accent} (${PAL.kind})`);
else if (arg("style")) log(`Style palette: CẢNH BÁO --style ${arg("style")} không đọc được palette — dùng màu mặc định`);
else log("Style palette: không có — dùng màu mặc định của template");
const hav = (a, b) => Math.hypot((b[0] - a[0]) * Math.cos((a[1] * Math.PI) / 180), b[1] - a[1]) * 111.32;
const cumDist = (L) => { const c = [0]; for (let i = 1; i < L.length; i++) c.push(c[i - 1] + hav(L[i - 1], L[i])); return c; };
const r5 = (n) => Math.round(n * 1e5) / 1e5;

/* ---------- 1. tuyến ---------- */
async function buildRoute() {
  const R = CFG.route;
  let line;
  if (R.line) line = R.line;
  else if (R.waypoints) {
    const q = R.waypoints.map((p) => `${p[0]},${p[1]}`).join(";");
    const prof = R.profile || "driving";
    const url = `https://router.project-osrm.org/route/v1/${prof}/${q}?overview=full&geometries=geojson&steps=false`;
    const r = await fetch(url, { headers: { "User-Agent": "map-video/1.0" } });
    if (!r.ok) throw new Error("OSRM " + r.status);
    const d = await r.json();
    line = d.routes[0].geometry.coordinates;
  } else if (R.corridor) {
    line = R.corridor; // đã dựng sẵn (xa lộ/tuyến cố định)
  } else throw new Error("route cần line | waypoints | corridor");

  const cum = cumDist(line);
  const total = cum[cum.length - 1];
  const at = (km) => {
    for (let i = 1; i < cum.length; i++) if (cum[i] >= km) {
      const f = (km - cum[i - 1]) / (cum[i] - cum[i - 1] || 1), a = line[i - 1], b = line[i];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    return line[line.length - 1];
  };

  let stations = CFG.stations || [];
  if (stations.length && stations[0].km === undefined) {
    // chia đều theo km nếu không khai báo
    stations = stations.map((s, i) => ({ ...s, km: (i / (stations.length - 1)) * total }));
  }
  stations = stations.map((s) => ({ ...s, coord: s.coord || at(s.km), km: +s.km }));
  if (!stations.length) log("không khai báo ga — HUD chỉ hiện km/phút");
  log(`tuyến ${total.toFixed(2)} km · ${line.length} điểm · ${stations.length} ga`);
  return { line: line.map((p) => [r5(p[0]), r5(p[1])]), stations, km: +total.toFixed(2) };
}

/* ---------- 2. trang ---------- */
function writePage(D) {
  if (CFG.hook?.image) {
    const src = path.resolve(ROOT, CFG.hook.image);
    copyFileSync(src, path.join(WORK, path.basename(src)));
    CFG.hook.image = path.basename(src);
  }
  if (Array.isArray(CFG.photos)) {
    for (const ph of CFG.photos) {
      const src = path.resolve(ROOT, ph.image);
      copyFileSync(src, path.join(WORK, path.basename(src)));
      ph.image = path.basename(src);
    }
  }
  const data = { line: D.line, stations: D.stations, km: D.km };
  writeFileSync(path.join(WORK, "data.js"), "window.__DATA=" + JSON.stringify(data) + ";");
  const cfg = { ...CFG, credit: CFG.credit || "Bản đồ © OpenStreetMap contributors" };
  writeFileSync(path.join(WORK, "cfg.js"), "window.__CFG=" + JSON.stringify(cfg) + ";");

  const tpl = readFileSync(path.join(HERE, "template.html"), "utf8")
    .replace('<script src="data.js"></script>', '<script src="cfg.js"></script>\n<script src="data.js"></script>');
  // Palette Style: có nguồn thì nhúng ngay sau <style> của template (thắng :root của template);
  // không có thì không nhúng gì — fallback nằm trong `var(--token, #hex)` của template.
  const style = writeStyleSheet(WORK, "map", PAL, `project: ${path.basename(ROOT)}`);
  const page = style
    ? tpl.replace("</head>", '<link rel="stylesheet" href="framejam-style.css">\n</head>')
    : tpl;
  writeFileSync(path.join(WORK, "page.html"), page);

  const link = (f, to) => { const p = path.join(WORK, to || f); if (!existsSync(p)) symlinkSync(path.join(HERE, f), p); };
  ["maplibre-gl.js", "maplibre-gl.css", "manrope.css"].forEach((f) => link(f));
  for (const f of ["manrope-600-latin.woff2", "manrope-600-vietnamese.woff2", "manrope-800-latin.woff2", "manrope-800-vietnamese.woff2"]) link(f);
  mkdirSync(path.join(WORK, "presets"), { recursive: true });
  if (!existsSync(path.join(WORK, "presets", "style-dark.js"))) symlinkSync(path.join(HERE, "presets", "style-dark.js"), path.join(WORK, "presets", "style-dark.js"));

}

/* ---------- 3. frame ---------- */
function renderFrames(from, to) {
  const page = "file://" + path.join(WORK, "page.html");
  const a = [path.join(HERE, "render-frames.mjs"), page, FRAMES,
    String(CFG.fps || 30), String(CFG.duration), String(DESIGN_W), String(DESIGN_H),
    String(from), String(to || (CFG.fps || 30) * CFG.duration), String(DSF)];
  log("render frame", from, "→", a[a.length - 2], `@${OUT_W}×${OUT_H}`);
  execFileSync(process.execPath, a, { stdio: "inherit" });
  // chốt chặn: PNG đầu tiên phải đúng khổ ra, không im lặng ra 720×1280
  const p0 = path.join(FRAMES, `f_${String(from).padStart(4, "0")}.png`);
  if (existsSync(p0)) {
    const b = readFileSync(p0).subarray(0, 24);
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    if (w !== OUT_W || h !== OUT_H) {
      console.error(`frame sai khổ: PNG ${w}×${h}, cần ${OUT_W}×${OUT_H}`);
      process.exit(3);
    }
  }
}

/* ---------- 4. encode ---------- */
function encode(audio) {
  const mp4 = path.join(OUT, `${CFG.id}.mp4`);
  const a = ["-y", "-framerate", String(CFG.fps || 30), "-i", path.join(FRAMES, "f_%04d.png")];
  if (audio) a.push("-i", audio);
  a.push("-c:v", "libx264", "-preset", "medium", "-crf", String(CFG.crf || 18),
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", mp4);
  if (!audio) a.splice(a.indexOf("-c:a"), 4);
  execFileSync("ffmpeg", a, { stdio: "inherit" });
  log("mp4:", mp4);
  return mp4;
}

/* ---------- 5. qc ---------- */
function qc(mp4) {
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_entries",
    "format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate", "-of", "json", mp4]).toString());
  const dur = +probe.format.duration;
  const v = probe.streams.find((s) => s.codec_name === "h264");
  const loud = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4,
    "-af", "loudnorm=print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr || "";
  const m = /"input_i"\s*:\s*"([-\d.]+)"/.exec(loud);
  const tp = /"input_tp"\s*:\s*"([-\d.]+)"/.exec(loud);
  const black = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mp4, "-vf",
    "blackdetect=d=0.4:pix_th=0.06", "-f", "null", "-"], { encoding: "utf8" }).stderr || "";
  const blacks = (black.match(/black_start/g) || []).length;
  const report = {
    file: path.basename(mp4), duration: +dur.toFixed(2), w: v.width, h: v.height,
    fps: v.r_frame_rate, bitrate: +(+probe.format.bit_rate / 1e6).toFixed(2),
    lufs: m ? +m[1] : null, truePeak: tp ? +tp[1] : null, blackSegments: blacks,
    durationOk: Math.abs(dur - CFG.duration) < 0.15,
    loudOk: m ? Math.abs(+m[1] + 14) <= 1.0 : false,
  };
  writeFileSync(path.join(OUT, "qc.json"), JSON.stringify(report, null, 1));
  log("QC", JSON.stringify(report));
  return report;
}

/* ---------- run ---------- */
const D = await buildRoute();
writePage(D);
if (!flag("no-render")) renderFrames(+arg("from", 0), arg("to") ? +arg("to") : undefined);
const audio = arg("audio") ? path.resolve(ROOT, arg("audio")) : null;
// 21/12/2026: --no-render = khung đã có, vẫn encode (Studio chạy render --no-encode rồi encode --no-render --qc);
// trước đây --no-render bỏ luôn encode → qc ffprobe file chưa có (lỗi kit property lượt đổi mẫu).
// Bước "route" (--no-render, chưa có khung) chỉ dựng trang: không encode khi thư mục frames trống.
const hasFrames = existsSync(FRAMES) && readdirSync(FRAMES).some((f) => /^f_\d+\.png$/.test(f));
const skipEncode = flag("no-encode") || (flag("no-render") && !hasFrames);
const mp4 = skipEncode ? path.join(OUT, `${CFG.id}.mp4`) : encode(audio);
if (!skipEncode && ((!flag("no-render") && !flag("no-encode")) || flag("qc"))) qc(mp4);
