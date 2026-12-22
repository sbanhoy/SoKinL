#!/usr/bin/env node
// house-review — video review nhà/chung cư 9:16 từ số liệu + (tuỳ chọn) ảnh.
// Dùng: node tools/house-review/build.mjs --config out/house-review/<id>/project.json
//       … --from 0 --to 120 --no-encode      (dựng thử một đoạn)
//       … --no-render --qc                    (chỉ QC lại mp4 có sẵn)
// Engine: CDP + Chrome headless (dùng lại render-frames.mjs của map-video) → ffmpeg.
//
// PALETTE FRAMEJAM STYLE (HM#1): engine đọc palette Style của project rồi ghi
// `work/framejam-style.css`, nhúng SAU `<style>` của template (template dùng
// `var(--token, <hex gốc>)` nên KHÔNG có Style = look cũ y hệt).
//   · nguồn: `<project>/framejam-style.css`, `data/framejam-style.css`,
//            `theme.json` / `data/theme.json` có entry `framejam-*`
//   · hoặc chỉ định tay: `--style <thư-mục|tệp.css|tệp.json>`
//   · Chrome trong môi trường chặn sandbox: `MAPVIDEO_CHROME_NO_SANDBOX=1`
import { readFileSync, writeFileSync, mkdirSync, existsSync, symlinkSync, copyFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import path from "node:path";
import { resolveStylePalette, writeStyleSheet } from "../map-video/style-palette.mjs";

const HERE = path.dirname(decodeURIComponent(new URL(import.meta.url).pathname));
const MAPVIDEO = path.join(HERE, "..", "map-video");
const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
const flag = (k) => args.includes("--" + k);

const cfgPath = arg("config");
if (!cfgPath) { console.error("thiếu --config"); process.exit(2); }
const CFG = JSON.parse(readFileSync(cfgPath, "utf8"));
const ROOT = path.resolve(path.dirname(cfgPath));
const OUT = path.resolve(arg("out", path.join(HERE, "..", "..", "out", "house-review", CFG.id)));
const WORK = path.join(OUT, "work");
const FRAMES = path.join(OUT, "frames");
mkdirSync(WORK, { recursive: true });
mkdirSync(FRAMES, { recursive: true });

const log = (...a) => console.log("[house-review]", ...a);

/* ---------- 0. palette FrameJam Style (không có -> null = giữ mặc định) ---------- */
const PAL = resolveStylePalette({ projectDir: ROOT, stylePath: arg("style") });
if (PAL) log(`Style palette: ${PAL.styleId || "?"} · paper ${PAL.paper} · ink ${PAL.ink} · accent ${PAL.accent} (${PAL.kind})`);
else if (arg("style")) log(`Style palette: CẢNH BÁO --style ${arg("style")} không đọc được palette — dùng màu mặc định`);
else log("Style palette: không có — dùng màu mặc định của template");

const FPS = CFG.fps || 30;
let DURATION = CFG.duration || 32;

/* ---------- 0b. nội dung từ data/storyboard.json (lượt tiếp31 21/12/2026) ----------
 * Chữ hiển thị nằm ở <project>/data/storyboard.json → { scenes:{hook,map,stats,chips,price,outro}, sources:[] }
 * (bộ điền chữ Studio board-fill ghi file này). Có thì thắng project.json.scenes theo từng cảnh; không có thì
 * dùng project.json như cũ. Cảnh nào rỗng chữ hoặc { "skip": true } thì bỏ, mốc giờ tự chia lại. */
const SB_PATH = path.join(ROOT, "data", "storyboard.json");
if (existsSync(SB_PATH)) {
  const sb = JSON.parse(readFileSync(SB_PATH, "utf8"));
  if (sb && sb.scenes && typeof sb.scenes === "object" && !Array.isArray(sb.scenes)) {
    CFG.scenes = Object.assign({}, CFG.scenes || {}, sb.scenes);
  }
  if (Array.isArray(sb && sb.sources) && sb.sources.length) CFG.sources = sb.sources;
  log("nội dung: data/storyboard.json");
}
// Video dài bằng audio (-shortest): khai duration dài hơn audio thì cảnh cuối bị cắt mất → lấy theo audio.
{
  const a = arg("audio") || CFG.audio;
  const p = a ? path.resolve(ROOT, a) : null;
  if (p && existsSync(p)) {
    try {
      const d = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).toString().trim();
      if (Number.isFinite(d) && d > 1 && d < DURATION - 0.05) { log(`duration ${DURATION}s > audio ${d.toFixed(2)}s → dùng ${d.toFixed(2)}s`); DURATION = d; }
    } catch {}
  }
}
const ORDER = ["hook", "map", "stats", "chips", "price", "outro"];
const BASE_SEC = { hook: 3.6, map: 14.8, stats: 4.2, chips: 3.6, price: 3.1, outro: 2.7 };
const hasText = (v) => typeof v === "string" ? v.trim() !== "" : typeof v === "number" ? true
  : Array.isArray(v) ? v.some(hasText) : (v && typeof v === "object") ? Object.entries(v).some(([k, x]) => k !== "skip" && hasText(x)) : false;
const sceneOn = (k) => k === "map" ? !!(CFG.map && CFG.map.spokes && CFG.map.spokes.length)
  : !!(CFG.scenes && CFG.scenes[k] && CFG.scenes[k].skip !== true && hasText(CFG.scenes[k]));
function planTiming() {
  const on = ORDER.filter(sceneOn);
  const g = CFG.timing;
  let T = {};
  if (g && ORDER.every((k) => Array.isArray(g[k]) === on.includes(k))) {
    const end = Math.max(...on.map((k) => g[k][1]));
    const f = Math.abs(end - DURATION) > 0.3 ? DURATION / end : 1;
    on.forEach((k) => { T[k] = [+(g[k][0] * f).toFixed(2), +(g[k][1] * f).toFixed(2)]; });
    if (f !== 1) log(`timing co theo ${DURATION.toFixed(2)}s (×${f.toFixed(3)})`);
  } else {
    // Hook giữ nhịp ngắn (≤ 4,5 s) dù bỏ cảnh; phần thời gian còn lại chia theo tỷ lệ cảnh mẫu.
    const sum = on.reduce((s, k) => s + BASE_SEC[k], 0) || 1;
    const hookSec = on.includes("hook") ? Math.min(4.5, BASE_SEC.hook * DURATION / sum) : 0;
    const rest = on.filter((k) => k !== "hook"), sumRest = rest.reduce((s, k) => s + BASE_SEC[k], 0) || 1;
    let c = 0;
    on.forEach((k) => { const d = k === "hook" ? hookSec : BASE_SEC[k] * (DURATION - hookSec) / sumRest; T[k] = [+c.toFixed(2), +(c + d).toFixed(2)]; c += d; });
    log("timing tự chia:", on.map((k) => `${k} ${T[k][0]}–${T[k][1]}`).join(" · "));
  }
  ORDER.filter((k) => !on.includes(k)).forEach((k) => { T[k] = [DURATION + 5, DURATION + 6]; });
  CFG.timing = T;
  CFG.duration = DURATION;
  if (!on.includes("map")) delete CFG.map;
}

/* ---------- khổ ra: CFG.width × CFG.height (mặc định 720×1280) ----------
 * `template.html` vẽ trên khung thiết kế cố định 720×1280 CSS px (px tuyệt đối), nên không
 * kéo giãn layout: chụp ở deviceScaleFactor = width/720 để Chrome vẽ lại ở mực ảnh cao hơn
 * (canvas Maplibre + chữ rasterize ở khổ thật) → frame 1080×1920 thật, không phóng ảnh 720.
 * Không khai width/height → DSF 1, hành vi cũ y hệt từng byte.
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

/* ---------- 1. trang ---------- */
function writePage() {
  for (const key of ["photos", "logo"]) {
    if (!CFG[key]) continue;
    const list = Array.isArray(CFG[key]) ? CFG[key] : [CFG[key]];
    for (const item of list) {
      const src = path.resolve(ROOT, typeof item === "string" ? item : item.image);
      if (!existsSync(src)) throw new Error("thiếu asset: " + src);
      copyFileSync(src, path.join(WORK, path.basename(src)));
      if (typeof item === "string") CFG[key][list.indexOf(item)] = path.basename(src);
      else item.image = path.basename(src);
    }
  }
  // Bản đồ: project.json trỏ tới file spokes (do tools/house-review/geo.mjs sinh ra).
  if (CFG.mapSpokes) {
    const sp = path.resolve(ROOT, CFG.mapSpokes);
    if (!existsSync(sp)) throw new Error("thiếu file spokes: " + sp + " (chạy tools/house-review/geo.mjs)");
    CFG.map = Object.assign({}, CFG.map || {}, JSON.parse(readFileSync(sp, "utf8")));
    // Tinh chỉnh camera khai trong project.json (mapCam) — đổi số ở đây, không phải sửa template
    if (CFG.mapCam) CFG.map.cam = Object.assign({}, CFG.mapCam, CFG.map.cam || {});
    // Bản đồ cũ của mẫu (template copy sang project mới) không khớp tên điểm trong storyboard → bỏ cảnh map,
    // không chiếu tuyến của dự án khác. Muốn có map: sửa map.json rồi chạy geo.mjs, đặt scenes.map.origin trùng origin.label.
    const want = String(((CFG.scenes || {}).map || {}).origin || "").trim().toLowerCase();
    const got = String((CFG.map.origin || {}).label || "").trim().toLowerCase();
    if (want && got && want !== got) {
      log(`bản đồ: map-spokes.json là "${CFG.map.origin.label}" ≠ scenes.map.origin "${CFG.scenes.map.origin}" → bỏ cảnh map`);
      delete CFG.map;
    }
  }
  planTiming();
  writeFileSync(path.join(WORK, "cfg.js"), "window.__CFG=" + JSON.stringify(CFG) + ";");
  let tpl = readFileSync(path.join(HERE, "template.html"), "utf8")
    .replace('<link rel="stylesheet" href="manrope.css">',
             '<script src="vendor/gsap.min.js"></script>\n<script src="vendor/SplitText.min.js"></script>\n<script src="cfg.js"></script>\n<link rel="stylesheet" href="manrope.css">');
  if (CFG.map) {
    tpl = tpl.replace('</head>',
      '<link rel="stylesheet" href="maplibre-gl.css">\n<script src="maplibre-gl.js"></script>\n' +
      '<script src="presets/style-dark.js"></script>\n</head>');
  }
  // Palette Style: nhúng sau <style> của template để thắng :root mặc định.
  const styleSheet = writeStyleSheet(WORK, "house", PAL, `project: ${path.basename(ROOT)}`);
  if (styleSheet) tpl = tpl.replace("</head>", '<link rel="stylesheet" href="framejam-style.css">\n</head>');
  writeFileSync(path.join(WORK, "page.html"), tpl);
  const link = (f, to) => {
    const dest = path.join(WORK, to || f);
    if (!existsSync(dest)) symlinkSync(path.join(MAPVIDEO, f), dest);
  };
  ["manrope.css"].forEach((f) => link(f));
  for (const f of ["manrope-600-latin.woff2", "manrope-600-vietnamese.woff2",
                   "manrope-800-latin.woff2", "manrope-800-vietnamese.woff2"]) link(f);
  // vendor: gsap + splittext local
  const vDest = path.join(WORK, "vendor");
  if (!existsSync(vDest)) symlinkSync(path.join(HERE, "vendor"), vDest);
  // bản đồ: dùng lại maplibre + style tối của map-video
  if (CFG.map) {
    ["maplibre-gl.js", "maplibre-gl.css"].forEach((f) => link(f));
    mkdirSync(path.join(WORK, "presets"), { recursive: true });
    const pSt = path.join(WORK, "presets", "style-dark.js");
    if (!existsSync(pSt)) symlinkSync(path.join(MAPVIDEO, "presets", "style-dark.js"), pSt);
  }
  log("trang:", path.join(WORK, "page.html"));
}

/* ---------- 2. frame ---------- */
function renderFrames(from, to) {
  const page = "file://" + path.join(WORK, "page.html");
  const last = to || Math.round(FPS * DURATION);
  log("render frame", from, "→", last);
  execFileSync(process.execPath, [path.join(MAPVIDEO, "render-frames.mjs"), page, FRAMES,
    String(FPS), String(DURATION), String(DESIGN_W), String(DESIGN_H), String(from), String(last),
    String(DSF)], { stdio: "inherit" });
}

/* ---------- 2b. lưu bản cũ trước khi ghi đè ----------
   Rule 2026-11-01 (AGENTS.local §8): KHÔNG BAO GIỜ để mất bản render cũ.
   Mỗi lần encode, bản đang có được chép sang history/ kèm mốc thời gian.
   Tên người-đọc: <id>.vN-<nhãn>.mp4 do người đặt — history/ chỉ là lưới an toàn. */
function archivePrev(mp4) {
  if (!existsSync(mp4)) return;
  const hist = path.join(OUT, "history");
  mkdirSync(hist, { recursive: true });
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
  const dest = path.join(hist, `${CFG.id}__${stamp}.mp4`);
  copyFileSync(mp4, dest);
  log("lưu bản cũ:", dest);
}

/* ---------- 3. encode ---------- */
function encode(audio) {
  const mp4 = path.join(OUT, `${CFG.id}.mp4`);
  archivePrev(mp4);
  const a = ["-y", "-framerate", String(FPS), "-i", path.join(FRAMES, "f_%04d.png")];
  if (audio) a.push("-i", audio);
  a.push("-c:v", "libx264", "-preset", "medium", "-crf", String(CFG.crf || 18),
    "-pix_fmt", "yuv420p", "-movflags", "+faststart");
  a.push("-c:a", "aac", "-b:a", "160k", "-shortest", mp4);
  execFileSync("ffmpeg", a, { stdio: "inherit" });
  log("mp4:", mp4);
  return mp4;
}

/* ---------- 4. qc ---------- */
// [FIX 2026-11-05]: video dài bằng audio thật, nên so với audio chứ không so với CFG.duration.
// Trước đây project khai duration 36 nhưng audio 32s → QC luôn durationOk:false dù bản dựng đúng.
function expectedDuration() {
  const src = arg("audio") || CFG.audio;
  if (src) {
    const p = path.resolve(ROOT, src);
    if (existsSync(p)) {
      try {
        const d = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).toString().trim();
        if (Number.isFinite(d) && d > 0) return { seconds: d, from: "audio" };
      } catch {}
    }
  }
  return { seconds: DURATION, from: "config" };
}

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
  const expect = expectedDuration();
  const report = {
    file: path.basename(mp4), duration: +dur.toFixed(2), w: v.width, h: v.height,
    fps: v.r_frame_rate, bitrate: +(+probe.format.bit_rate / 1e6).toFixed(2),
    lufs: m ? +m[1] : null, truePeak: tp ? +tp[1] : null, blackSegments: blacks,
    expectDuration: +expect.seconds.toFixed(2), durationFrom: expect.from,
    durationOk: Math.abs(dur - expect.seconds) < 0.5,
    loudOk: m ? Math.abs(+m[1] + 14) <= 1.5 : false,
  };
  writeFileSync(path.join(OUT, "qc.json"), JSON.stringify(report, null, 1));
  log("QC", JSON.stringify(report));
  return report;
}

/* ---------- run ---------- */
writePage();
if (!flag("no-render")) renderFrames(+arg("from", 0), arg("to") ? +arg("to") : undefined);

const audioSrc = arg("audio") || CFG.audio;
const mp4 = path.join(OUT, `${CFG.id}.mp4`);
if (!flag("no-render") && !flag("no-encode")) {
  let audio = null;
  if (audioSrc) {
    audio = path.resolve(ROOT, audioSrc);
    if (!existsSync(audio)) throw new Error("thiếu audio: " + audio);
  }
  encode(audio);
  // poster lấy từ frame 1,2s
  const posterFrame = path.join(FRAMES, "f_" + String(Math.round(FPS * (CFG.posterAt ?? 1.2))).padStart(4, "0") + ".png");
  if (existsSync(posterFrame)) execFileSync("ffmpeg", ["-y", "-i", posterFrame, "-q:v", "3", path.join(OUT, "poster.jpg")], { stdio: "ignore" });
}
if ((!flag("no-render") && !flag("no-encode")) || flag("qc")) qc(mp4);
