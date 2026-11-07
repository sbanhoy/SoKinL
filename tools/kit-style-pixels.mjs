#!/usr/bin/env node
// tools/kit-style-pixels.mjs — cổng pixel (Task 3, plan 2026-11-07-kit-style-role-mapping).
//
// Vì sao có tệp này: trước đây "41/41 kit đổi màu" được đo bằng grep source, nên những kit như
// `myth-busting` vẫn báo "đã phủ" trong khi frame render ra nền sáng chữ sáng. Cổng này chỉ tin pixel:
// chụp frame THẬT trước khi áp Style, gọi đúng hàm `applyFramejamStyleToProject()` mà Studio gọi,
// chụp lại, đo độ sáng trung bình bằng ImageMagick, rồi kết luận.
//
// Không dùng `npx`: cache npm trên máy này có tệp root-owned nên `npx` fail (đã kiểm, xem plan Task 3).
// Binary hyperframes đã cache được gọi trực tiếp qua đường dẫn tuyệt đối.
//
// CLI:
//   node tools/kit-style-pixels.mjs --kit <id> [--style <styleId>] [--keep] [--no-swap]
//   node tools/kit-style-pixels.mjs --all [--style <styleId>]
//   node tools/kit-style-pixels.mjs --report            # chỉ in lại JSON đã ghi
//
// Exit code: 1 nếu còn kit `INVERTED` (kể cả khi đã thử hoán đổi paper/ink mà vẫn hỏng).

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE = path.resolve(__dirname, "..");
const KITS_DIR = path.join(WORKSPACE, "kits");
const REPORT_PATH = path.join(WORKSPACE, "sokinl-ai", "docs", "KIT-STYLE-PIXELS.json");
const BRIDGE_PATH = path.join(WORKSPACE, "sokinl-ai", "app", "tools", "framejam-bridge.mjs");
const ROLES_PATH = path.join(WORKSPACE, "sokinl-ai", "app", "tools", "kit-style-roles.mjs");

export const VERDICTS = ["PASS", "PASS-SWAPPED", "NO-EFFECT", "INVERTED"];
export const DEFAULT_STYLE = "midnight-launch";
export const DEFAULT_TIMES = [3, 20, 60];

const SKIP_DIRS = new Set(["node_modules", "snapshots", "renders", "out", "review", "history", ".git", ".cache"]);

/* ---------------------------------------------------------------- luật quyết định */

function mean(values) {
  return values.reduce((sum, v) => sum + Number(v || 0), 0) / values.length;
}

function round3(v) {
  return Math.round(v * 1000) / 1000;
}

/**
 * Luật của plan (Task 3, Step 3): `delta = mean(after) - mean(before)`.
 *  - Style tối: delta <= -0.20 -> PASS · delta >= +0.15 -> INVERTED · còn lại -> NO-EFFECT.
 *  - Style sáng đối xứng.
 * Thêm một chốt thực tế: PASS cần đa số mốc cùng đi đúng hướng ≥ 0.10 (spec §5 "mỗi mốc phải giảm
 * ≥ 0.10"), vì trung bình có thể đạt nhờ 1 mốc nhảy mạnh trong khi 2 mốc đứng yên.
 */
export function decideVerdict({ beforeLums = [], afterLums = [], styleDark = true } = {}) {
  const n = Math.min(beforeLums.length, afterLums.length);
  if (!n) return { verdict: "NO-EFFECT", delta: 0, reason: "không có frame nào để đo" };

  const before = beforeLums.slice(0, n).map(Number);
  const after = afterLums.slice(0, n).map(Number);
  const meanBefore = mean(before);
  const meanAfter = mean(after);
  const delta = round3(meanAfter - meanBefore);
  const perSample = after.map((v, i) => round3(v - before[i]));

  const dir = styleDark ? -1 : 1; // hướng mong muốn của độ sáng
  const needed = Math.min(n, Math.max(2, Math.ceil(n / 2)));
  const moving = perSample.filter((d) => dir * d >= 0.10).length;
  const passMean = styleDark ? delta <= -0.2 : delta >= 0.2;
  const inverted = styleDark ? delta >= 0.15 : delta <= -0.15;

  const label = styleDark ? "tối" : "sáng";
  const facts = `trước ${round3(meanBefore)} → sau ${round3(meanAfter)}, delta ${delta >= 0 ? "+" : ""}${delta}, ${moving}/${n} mốc đổi ≥0.10 (${perSample.map((d) => (d >= 0 ? "+" : "") + d).join(" / ")})`;

  if (passMean && moving >= needed) {
    return { verdict: "PASS", delta, reason: `Style ${label} đi đúng hướng: ${facts}` };
  }
  if (inverted) {
    return { verdict: "INVERTED", delta, reason: `Style ${label} nhưng pixel đi ngược: ${facts}` };
  }
  if (passMean) {
    return { verdict: "NO-EFFECT", delta, reason: `trung bình đủ nhưng chỉ ${moving}/${n} mốc đổi đủ: ${facts}` };
  }
  return { verdict: "NO-EFFECT", delta, reason: `đổi quá ít: ${facts}` };
}

/**
 * Cứu ca INVERTED: hoán đổi `--paper`/`--ink` trong `framejam-style.css` rồi đo lại.
 * "PASS sau khi hoán đổi" có 2 đường, vì kit quy ước ngược thường VỐN ĐÃ tối:
 *  a) bản hoán đổi tự nó qua luật decideVerdict so với baseline; hoặc
 *  b) bản hoán đổi kéo pixel đi đúng hướng ≥ 0.20 so với lần áp SAI (baseline đã tối sẵn nên
 *     so với baseline sẽ ra delta ~0 — đó là ca `myth-busting`: 0.113 gốc, 0.918 khi áp sai,
 *     0.105 sau hoán đổi).
 */
export function rescueVerdict({ beforeLums = [], naiveLums = [], swappedLums = [], styleDark = true } = {}) {
  const direct = decideVerdict({ beforeLums, afterLums: swappedLums, styleDark });
  if (direct.verdict === "PASS") {
    return { verdict: "PASS-SWAPPED", delta: direct.delta, reason: `hoán đổi paper/ink rồi qua luật PASS: ${direct.reason}` };
  }
  const n = Math.min(naiveLums.length, swappedLums.length);
  if (!n) return { verdict: "INVERTED", delta: direct.delta, reason: `không đo lại được sau hoán đổi: ${direct.reason}` };

  const dir = styleDark ? -1 : 1;
  const rescueDelta = round3(mean(swappedLums.slice(0, n)) - mean(naiveLums.slice(0, n)));
  if (dir * rescueDelta >= 0.2) {
    return {
      verdict: "PASS-SWAPPED",
      delta: round3(mean(swappedLums.slice(0, n)) - mean(beforeLums.slice(0, n))),
      reason: `hoán đổi paper/ink sửa hướng: lần áp sai ${round3(mean(naiveLums.slice(0, n)))} → sau hoán đổi ${round3(mean(swappedLums.slice(0, n)))}, lệch ${rescueDelta}`,
    };
  }
  return { verdict: "INVERTED", delta: direct.delta, reason: `hoán đổi paper/ink cũng không cứu được (lệch ${rescueDelta}): ${direct.reason}` };
}

/* ---------------------------------------------------------------- tiện ích môi trường */

function findHyperframes() {
  if (process.env.KSP_HYPERFRAMES && fs.existsSync(process.env.KSP_HYPERFRAMES)) return process.env.KSP_HYPERFRAMES;
  const pinned = path.join(os.homedir(), ".npm", "_npx", "56de3f8b9956197b", "node_modules", ".bin", "hyperframes");
  if (fs.existsSync(pinned)) return pinned;
  // Bản cache khác hash: tìm trong ~/.npm/_npx/*/node_modules/.bin/hyperframes
  try {
    const npx = path.join(os.homedir(), ".npm", "_npx");
    for (const entry of fs.readdirSync(npx)) {
      const candidate = path.join(npx, entry, "node_modules", ".bin", "hyperframes");
      if (fs.existsSync(candidate)) return candidate;
    }
  } catch {}
  throw new Error(
    "không thấy binary hyperframes đã cache trong máy (~/.npm/_npx/*/node_modules/.bin/hyperframes). " +
      "KHÔNG gọi `npx` trên máy này (cache có tệp root-owned). Cài/sửa bằng tay rồi chạy lại, hoặc đặt KSP_HYPERFRAMES=<đường dẫn>."
  );
}

function ffprobeDuration(videoFile) {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", videoFile], {
    encoding: "utf8",
  });
  if (r.status !== 0) return null;
  const d = Number(String(r.stdout || "").trim());
  return Number.isFinite(d) && d > 0 ? d : null;
}

function resolveTimes(projectDir) {
  let duration = null;
  let source = "fallback 3/20/60s";
  try {
    const timeline = JSON.parse(fs.readFileSync(path.join(projectDir, "data", "timeline.json"), "utf8"));
    const d = Number(timeline?.duration);
    if (Number.isFinite(d) && d > 0) {
      duration = d;
      source = "data/timeline.json";
    }
  } catch {}
  if (!duration) {
    try {
      const rendersDir = path.join(projectDir, "renders");
      const mp4 = fs
        .readdirSync(rendersDir)
        .filter((f) => /\.(mp4|webm|mov)$/i.test(f))
        .sort()[0];
      if (mp4) {
        duration = ffprobeDuration(path.join(rendersDir, mp4));
        if (duration) source = `ffprobe renders/${mp4}`;
      }
    } catch {}
  }

  const raw = duration ? [3, 20, 0.85 * duration] : DEFAULT_TIMES.slice();
  const times = [];
  for (const t of raw) {
    let v = t;
    if (duration) v = Math.min(t, Math.max(0.2, duration - 0.3));
    v = Math.round(v * 100) / 100;
    if (!times.includes(v)) times.push(v);
  }
  return { times, duration, source };
}

function copyKit(kitDir, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  fs.cpSync(kitDir, dest, {
    recursive: true,
    filter: (src) => {
      const rel = path.relative(kitDir, src);
      if (!rel) return true;
      return !rel.split(path.sep).some((seg) => SKIP_DIRS.has(seg));
    },
  });
}

function snapshotFrames(projectDir, times, outName) {
  const hf = findHyperframes();
  const outDir = path.join(projectDir, outName);
  fs.rmSync(outDir, { recursive: true, force: true });
  const args = [
    "snapshot",
    "--at",
    times.join(","),
    "--no-end",
    "--describe",
    "false",
    "--no-browser-gpu",
    "-o",
    outDir,
  ];
  const r = spawnSync(hf, args, {
    cwd: projectDir,
    encoding: "utf8",
    timeout: 30 * 60 * 1000,
    maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, HYPERFRAMES_NO_UPDATE_CHECK: "1" },
  });
  if (r.status !== 0) {
    const tail = `${r.stderr || ""}\n${r.stdout || ""}`.trim().split("\n").slice(-6).join("\n");
    throw new Error(`hyperframes snapshot lỗi (exit ${r.status}) tại ${times.join(",")}s:\n${tail}`);
  }
  let files = [];
  try {
    files = fs.readdirSync(outDir).filter((f) => /^frame-\d+-at-[\d.]+s?\.png$/.test(f));
  } catch {}
  const frames = files
    .map((f) => {
      const m = f.match(/^frame-\d+-at-([\d.]+)s?\.png$/);
      return { file: path.join(outDir, f), time: Number(m[1]) };
    })
    .sort((a, b) => a.time - b.time);
  if (!frames.length) throw new Error(`hyperframes snapshot không sinh frame PNG nào trong ${path.basename(outDir)}`);
  return frames;
}

function frameLuminance(png) {
  const r = spawnSync(
    "magick",
    [png, "-background", "black", "-alpha", "remove", "-alpha", "off", "-resize", "1x1!", "-format", "%[fx:mean]", "info:"],
    { encoding: "utf8" }
  );
  if (r.status !== 0) {
    throw new Error(`magick đo ${path.basename(png)} lỗi (exit ${r.status}): ${String(r.stderr || "").trim().split("\n")[0] || "không rõ"}`);
  }
  const v = parseFloat(String(r.stdout || "").trim());
  if (!Number.isFinite(v)) throw new Error(`magick trả về không phải số cho ${path.basename(png)}: ${JSON.stringify(r.stdout)}`);
  return round3(v);
}

function measureFrames(frames) {
  return frames.map((f) => frameLuminance(f.file));
}

/* ---------------------------------------------------------------- style + hoán đổi */

let _bridge = null;
async function bridgeModule() {
  if (!_bridge) {
    if (!fs.existsSync(BRIDGE_PATH)) throw new Error(`không thấy ${BRIDGE_PATH}`);
    _bridge = await import(pathToFileURL(BRIDGE_PATH).href);
  }
  return _bridge;
}

function relativeLuminance(hex) {
  const h = String(hex || "").replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const channel = (i) => {
    const c = parseInt(full.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

async function resolveStyle(styleId) {
  const bridge = await bridgeModule();
  const catalog = bridge.listFramejamCatalog();
  const style = (catalog.styles || []).find((s) => s.id === styleId);
  if (!style) throw new Error(`Style "${styleId}" không có trong FrameJam catalog (${(catalog.styles || []).length} style)`);
  const pal = style.palette || {};
  const paper = pal.paper || pal.background || pal.bg;
  const ink = pal.ink || pal.text || pal.foreground;
  const paperLum = relativeLuminance(paper);
  const inkLum = relativeLuminance(ink);
  if (paperLum === null || inkLum === null) {
    throw new Error(`Style "${styleId}" thiếu palette paper/ink hex hợp lệ để biết tối/sáng`);
  }
  // Mốc chia hai cực lấy từ chính palette của Style (không hardcode): frame đúng cực tối phải nằm
  // gần paper (nền) hơn ink (chữ), và ngược lại.
  const midpoint = (paperLum + inkLum) / 2;
  return { style, paper, ink, paperLum, inkLum, midpoint, styleDark: paperLum < 0.4 };
}

/**
 * Kit vốn đã cùng cực với Style (vd kit nền tối sẵn + Style tối) thì pixel gần như không đổi, nên
 * luật delta tương đối sẽ báo NO-EFFECT oan. Chỉ nâng thành PASS khi có bằng chứng Style thật sự đã
 * chạm pixel: bridge tìm được biến vai trò trong CSS kit (bgVar/fgVar) và đã ghi CSS/theme.
 */
function samePolarityPass({ beforeLums, afterLums, style }) {
  if (!beforeLums.length || !afterLums.length) return null;
  const before = mean(beforeLums.slice(0, Math.min(beforeLums.length, afterLums.length)));
  const after = mean(afterLums.slice(0, Math.min(beforeLums.length, afterLums.length)));
  const onStyleSide = (v) => (style.styleDark ? v <= style.midpoint : v >= style.midpoint);
  if (!onStyleSide(before) || !onStyleSide(after)) return null;
  return { before, after };
}

async function applyStyle(projectDir, styleId, kitId) {
  const bridge = await bridgeModule();
  const result = bridge.applyFramejamStyleToProject(projectDir, { styleId, kitId });
  const cssPath = path.join(projectDir, "framejam-style.css");
  if (!fs.existsSync(cssPath)) throw new Error("applyFramejamStyleToProject không sinh framejam-style.css");
  return { cssPath, result };
}

/** Hoán đổi giá trị hex/rgb của paper↔ink, bg↔text, paper-rgb↔ink-rgb trong framejam-style.css. */
export function swapStyleCss(text) {
  const swapPair = (src, nameA, nameB) => {
    const re = (n) => new RegExp(`(--${n}:\\s*)([^;\\n]+)(;)`);
    const mA = src.match(re(nameA));
    const mB = src.match(re(nameB));
    if (!mA || !mB) return src;
    const vA = mA[2].trim();
    const vB = mB[2].trim();
    if (vA === vB) return src;
    if (vA.startsWith("var(") || vB.startsWith("var(")) return src;
    const P1 = "__KSP_SWAP_A__";
    const P2 = "__KSP_SWAP_B__";
    let out = src.replace(re(nameA), (_m, p1, _v, p3) => `${p1}${P1}${p3}`);
    out = out.replace(re(nameB), (_m, p1, _v, p3) => `${p1}${P2}${p3}`);
    out = out.replace(P1, vB).replace(P2, vA);
    return out;
  };
  let out = text;
  out = swapPair(out, "paper", "ink");
  out = swapPair(out, "bg", "text");
  out = swapPair(out, "paper-rgb", "ink-rgb");
  return out;
}

function swapStyleSheet(cssPath) {
  const before = fs.readFileSync(cssPath, "utf8");
  const after = swapStyleCss(before);
  if (after === before) throw new Error("không hoán đổi được --paper/--ink trong framejam-style.css");
  fs.writeFileSync(cssPath, after);
  return true;
}

/* ---------------------------------------------------------------- vai trò palette (Task 1) */

function walkFiles(root, extensions, out = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) walkFiles(full, extensions, out);
    else if (entry.isFile() && extensions.has(path.extname(entry.name).toLowerCase())) out.push(full);
  }
  return out;
}

async function detectRoles(kitDir) {
  try {
    if (!fs.existsSync(ROLES_PATH)) return null;
    const mod = await import(pathToFileURL(ROLES_PATH).href);
    if (typeof mod.detectPaletteRoles !== "function") return null;
    const sources = [];
    for (const file of walkFiles(kitDir, new Set([".css"]))) {
      if (path.basename(file) === "framejam-style.css") continue;
      sources.push({ file: path.relative(kitDir, file), text: fs.readFileSync(file, "utf8") });
    }
    for (const file of walkFiles(kitDir, new Set([".html", ".htm"]))) {
      const html = fs.readFileSync(file, "utf8");
      const blocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
      if (blocks.length) sources.push({ file: path.relative(kitDir, file), text: blocks.join("\n") });
    }
    if (!sources.length) return null;
    const roles = mod.detectPaletteRoles(sources);
    if (!roles) return null;
    return { bgVar: roles.bgVar ?? null, fgVar: roles.fgVar ?? null, inverted: !!roles.inverted };
  } catch {
    return null; // kit-style-roles.mjs của Task 1 chưa xong -> vẫn chạy được cổng pixel
  }
}

/* ---------------------------------------------------------------- một kit */

function sanitizeTmpName(kitId) {
  return String(kitId).replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 60) || "kit";
}

function resolveKitDir(kitId) {
  const looksLikePath = kitId.includes(path.sep) || kitId.startsWith(".");
  const candidates = [];
  if (looksLikePath) candidates.push(path.resolve(WORKSPACE, kitId), path.resolve(kitId));
  candidates.push(path.join(KITS_DIR, kitId), path.resolve(kitId));
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html")) || fs.existsSync(path.join(dir, "hyperframes.json"))) return dir;
  }
  throw new Error(`không thấy kit "${kitId}" (đã thử: ${[...new Set(candidates)].join(", ")})`);
}

export async function runKit(kitId, opts = {}) {
  const styleId = opts.styleId || DEFAULT_STYLE;
  const keep = !!opts.keep;
  const allowSwap = opts.noSwap !== true;

  const kitDir = resolveKitDir(kitId);
  const style = await resolveStyle(styleId);
  const jobs = [];
  const tmpDir = path.join(os.tmpdir(), `ksp-${sanitizeTmpName(path.basename(kitDir))}${keep ? "" : `-${process.pid}`}`);
  if (!tmpDir.startsWith(path.join(os.tmpdir(), "ksp-"))) throw new Error(`thư mục tạm ngoài ý muốn: ${tmpDir}`);

  try {
    copyKit(kitDir, tmpDir);
    const { times, duration, source } = resolveTimes(tmpDir);

    // 1) baseline: frame gốc của kit
    const beforeFrames = snapshotFrames(tmpDir, times, "snapshots-before");
    const beforeLums = measureFrames(beforeFrames);
    jobs.push({ phase: "before", frames: beforeFrames.length, lums: beforeLums });

    // 2) áp Style đúng như Studio gọi
    const { cssPath, result } = await applyStyle(tmpDir, styleId, path.basename(kitDir));

    // 3) đo lại sau khi áp Style
    const naiveFrames = snapshotFrames(tmpDir, times, "snapshots-after");
    const naiveLums = measureFrames(naiveFrames);
    jobs.push({ phase: "after", frames: naiveFrames.length, lums: naiveLums });

    let verdict = decideVerdict({ beforeLums, afterLums: naiveLums, styleDark: style.styleDark });
    let afterLums = naiveLums;
    let swapped = false;
    const styleRoles = result?.styleRoles || null;
    const injectionApplied = Array.isArray(result?.styleInjection?.applied) ? result.styleInjection.applied : [];
    const styleReachedPixels =
      result?.styleInjection?.ok !== false && (!!styleRoles?.bgVar || !!styleRoles?.fgVar || injectionApplied.some((a) => a !== "none"));

    // 3b) Kit vốn đã cùng cực với Style -> delta tương đối ~0 nhưng frame vẫn đúng cực, không lật.
    // Chỉ nâng thành PASS khi Style được chứng minh đã chạm pixel (không phải "inject rồi bỏ qua").
    if (verdict.verdict === "NO-EFFECT" && styleReachedPixels) {
      const samePole = samePolarityPass({ beforeLums, afterLums: naiveLums, style });
      if (samePole) {
        verdict = {
          verdict: "PASS",
          delta: verdict.delta,
          reason:
            `kit vốn đã ${style.styleDark ? "tối" : "sáng"} sẵn và Style ${style.styleDark ? "tối" : "sáng"} áp đúng cực ` +
            `(trước ${round3(samePole.before)} → sau ${round3(samePole.after)}, cùng phía mốc ${round3(style.midpoint)}), không lật; ` +
            `bằng chứng Style chạm pixel: roles bg=${styleRoles?.bgVar || "?"} fg=${styleRoles?.fgVar || "?"}` +
            `${styleRoles?.swapped ? " (bridge đã hoán đổi palette)" : ""}, inject=${injectionApplied.join("+") || "?"}`,
        };
      }
    }

    // 4) sai hướng -> thử mapping hoán đổi paper/ink
    if (verdict.verdict === "INVERTED" && allowSwap) {
      swapStyleSheet(cssPath);
      swapped = true;
      const swapFrames = snapshotFrames(tmpDir, times, "snapshots-swapped");
      const swapLums = measureFrames(swapFrames);
      jobs.push({ phase: "swapped", frames: swapFrames.length, lums: swapLums });
      const rescued = rescueVerdict({ beforeLums, naiveLums, swappedLums: swapLums, styleDark: style.styleDark });
      verdict = rescued;
      afterLums = swapLums;
    }

    const roles = await detectRoles(kitDir);

    return {
      entry: {
        kit: path.basename(kitDir),
        styleId,
        verdict: verdict.verdict,
        beforeLums,
        afterLums,
        delta: verdict.delta,
        reason: verdict.reason,
        roles,
        styleRoles,
        swapped,
        bridgeSwapped: styleRoles?.swapped === true,
        times,
        duration,
        timesSource: source,
        styleDark: style.styleDark,
        stylePaper: style.paper,
        styleInk: style.ink,
        polarityMidpoint: round3(style.midpoint),
        appliedVia: "applyFramejamStyleToProject",
        injected: result?.styleInjection?.applied || null,
      },
      jobs,
      tmpDir: keep ? tmpDir : null,
    };
  } finally {
    if (!keep) {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {}
    }
  }
}

/* ---------------------------------------------------------------- báo cáo JSON */

export function readReport() {
  try {
    return JSON.parse(fs.readFileSync(REPORT_PATH, "utf8"));
  } catch {
    return null;
  }
}

function summarize(kits) {
  const byVerdict = {};
  for (const v of VERDICTS) byVerdict[v] = 0;
  for (const k of kits) byVerdict[k.verdict || "UNSUPPORTED"] = (byVerdict[k.verdict || "UNSUPPORTED"] || 0) + 1;
  return { total: kits.length, byVerdict };
}

export function mergeReport({ styleId, entries, command }) {
  const prev = readReport();
  let kits = entries;
  if (prev && prev.styleId === styleId && Array.isArray(prev.kits)) {
    const byKit = new Map(prev.kits.map((k) => [k.kit, k]));
    for (const entry of entries) byKit.set(entry.kit, entry);
    kits = [...byKit.values()];
  }
  kits = kits.slice().sort((a, b) => String(a.kit).localeCompare(String(b.kit)));
  const report = {
    generatedAt: new Date().toISOString(),
    styleId,
    command: command || `node tools/kit-style-pixels.mjs --all --style ${styleId}`,
    kits,
    summary: summarize(kits),
  };
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2) + "\n");
  return report;
}

function formatRow(entry) {
  const delta = `${entry.delta >= 0 ? "+" : ""}${entry.delta.toFixed(3)}`;
  const before = (entry.beforeLums || []).map((v) => v.toFixed(3)).join(", ");
  const after = (entry.afterLums || []).map((v) => v.toFixed(3)).join(", ");
  return `${String(entry.kit).padEnd(30)} ${String(entry.verdict).padEnd(13)} Δ ${delta.padStart(7)}   [${before}] → [${after}]`;
}

function printReport(report) {
  if (!report) {
    console.error(`chưa có báo cáo ${path.relative(WORKSPACE, REPORT_PATH)} — chạy --kit hoặc --all trước`);
    return;
  }
  console.log(`Style: ${report.styleId} · tạo lúc ${report.generatedAt} · ${report.kits.length} kit`);
  for (const entry of report.kits) console.log(formatRow(entry));
  const s = report.summary || summarize(report.kits);
  console.log(
    `Tổng: ${s.total} = ` +
      Object.entries(s.byVerdict || {})
        .map(([k, v]) => `${k} ${v}`)
        .join(" · ")
  );
}

/* ---------------------------------------------------------------- CLI */

function parseArgs(argv) {
  const args = { styleId: DEFAULT_STYLE, keep: false, all: false, report: false, kit: null, noSwap: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--kit") args.kit = argv[++i];
    else if (a.startsWith("--kit=")) args.kit = a.slice("--kit=".length);
    else if (a === "--style") args.styleId = argv[++i];
    else if (a.startsWith("--style=")) args.styleId = a.slice("--style=".length);
    else if (a === "--all") args.all = true;
    else if (a === "--report") args.report = true;
    else if (a === "--keep") args.keep = true;
    else if (a === "--no-swap") args.noSwap = true;
    else if (a === "--help" || a === "-h") args.help = true;
    else if (a.startsWith("-")) throw new Error(`tham số lạ: ${a}`);
    else if (!args.kit) args.kit = a; // cho phép truyền kit trần
  }
  return args;
}

function listAllKits() {
  return fs
    .readdirSync(KITS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("_") && !e.name.startsWith("."))
    .filter((e) => {
      const dir = path.join(KITS_DIR, e.name);
      return fs.existsSync(path.join(dir, "index.html")) || fs.existsSync(path.join(dir, "hyperframes.json"));
    })
    .map((e) => e.name)
    .sort();
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(`node tools/kit-style-pixels.mjs --kit <id> [--style <id>] [--keep] [--no-swap]
node tools/kit-style-pixels.mjs --all [--style <id>]
node tools/kit-style-pixels.mjs --report`);
    return 0;
  }
  if (args.report) {
    printReport(readReport());
    return 0;
  }
  if (!args.all && !args.kit) throw new Error("cần --kit <id>, --all hoặc --report");

  const targets = args.all ? listAllKits() : [args.kit];
  const command = args.all
    ? `node tools/kit-style-pixels.mjs --all --style ${args.styleId}`
    : `node tools/kit-style-pixels.mjs --kit ${args.kit} --style ${args.styleId}`;
  console.log(`Cổng pixel · style ${args.styleId} · ${targets.length} kit · binary ${findHyperframes()}`);

  const entries = [];
  const failures = [];
  for (const kitId of targets) {
    const startedAt = Date.now();
    try {
      const { entry, tmpDir } = await runKit(kitId, { styleId: args.styleId, keep: args.keep, noSwap: args.noSwap });
      entries.push(entry);
      console.log(`${formatRow(entry)}   ${((Date.now() - startedAt) / 1000).toFixed(1)}s`);
      if (tmpDir) console.log(`   giữ thư mục tạm: ${tmpDir}`);
      if (entry.verdict === "INVERTED") failures.push(entry);
    } catch (err) {
      if (!args.all) throw err;
      const entry = {
        kit: kitId,
        styleId: args.styleId,
        verdict: "UNSUPPORTED",
        beforeLums: [],
        afterLums: [],
        delta: 0,
        reason: `cổng pixel lỗi: ${err.message}`,
        roles: null,
        swapped: false,
        times: [],
      };
      entries.push(entry);
      console.log(`${formatRow(entry)}   lỗi: ${err.message.split("\n")[0]}`);
    }
    // ghi dần để --all chết giữa đường vẫn còn số liệu
    mergeReport({ styleId: args.styleId, entries, command });
  }

  const report = mergeReport({ styleId: args.styleId, entries, command });
  const s = report.summary || summarize(entries);
  console.log(
    `Ghi ${path.relative(WORKSPACE, REPORT_PATH)} · tổng ${s.total} kit = ` +
      Object.entries(s.byVerdict || {})
        .map(([k, v]) => `${k} ${v}`)
        .join(" · ")
  );
  if (failures.length) {
    console.error(`CÓ ${failures.length} KIT INVERTED: ${failures.map((f) => f.kit).join(", ")}`);
    return 1;
  }
  return 0;
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath === __filename) {
  main()
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error(`✖ ${err.message}`);
      process.exit(1);
    });
}
