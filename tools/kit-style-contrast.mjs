#!/usr/bin/env node
// tools/kit-style-contrast.mjs — cổng đo TƯƠNG PHẢN chữ/nền cho kit video sau khi áp Style FrameJam.
//
// Vì sao có tệp này: cổng `kit-style-pixels.mjs` chỉ đo độ sáng trung bình của frame, nên nó báo
// `kit-woodcut-film` PASS (Δ -0.387) trong khi dải caption đáy có tương phản 1.03 (kem trên kem).
// Độ sáng và tương phản là hai phép đo khác nhau; tệp này làm phép đo thứ hai.
//
// Cách làm: KHÔNG tự viết engine tương phản. `hyperframes validate --json` đã chạy headless Chrome
// và trả mảng `contrast[]` gồm selector/text/ratio/wcagAA/large/fg/bg. Tệp này chỉ điều phối,
// phân loại, áp ngưỡng riêng của video, và lint tĩnh token màu literal.
//
// Chạy:
//   node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles   # chạy 1 kit, chỉ in
//   node tools/kit-style-contrast.mjs --both-styles --jobs 3                  # chạy 52 kit + ghi báo cáo
//   node tools/kit-style-contrast.mjs --report                                # đọc báo cáo đã có, in lại
//   node tools/kit-style-contrast.mjs --lint                                  # lint token màu literal
//
// Quy ước trạng thái (đừng gộp):
//   PASS           — không phần tử nào dưới ngưỡng ở cả hai lần đo
//   STYLE-BROKEN   — gốc đạt, sau Style có phần tử dưới ngưỡng  => lỗi do Style, PHẢI SỬA
//   ALREADY-BROKEN — gốc đã có phần tử dưới ngưỡng             => lỗi sẵn của kit, ghi riêng
//   NO-DATA        — validate không trả phần tử tương phản nào  => không được tính là đạt
//   UNMEASURED     — sau khi áp Style, số phần tử đo được tụt mạnh => ĐO BỊ MÙ, không được tính là đạt
//
// Vì sao có UNMEASURED: Chrome serialize `color-mix()` thành `color(srgb ...)`, và hyperframes bỏ qua
// màu không phải rgb()/rgba(). Kit dùng color-mix sẽ biến khỏi danh sách đo và báo "0 lỗi" giả tạo.
// Đã đo thật trên kit-woodcut-film: entries 36 -> 8. Không có verdict này thì cổng nói dối.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE = path.resolve(__dirname, "..");
const KITS_DIR = path.join(WORKSPACE, "kits");
const REPORT_JSON = path.join(WORKSPACE, "sokinl-ai", "docs", "KIT-STYLE-CONTRAST.json");
const REPORT_MD = path.join(WORKSPACE, "sokinl-ai", "docs", "KIT-STYLE-CONTRAST.md");
const BRIDGE_PATH = path.join(WORKSPACE, "sokinl-ai", "app", "tools", "framejam-bridge.mjs");

export const CONTRAST_VERDICTS = ["PASS", "STYLE-BROKEN", "ALREADY-BROKEN", "NO-DATA", "UNMEASURED"];
export const DEFAULT_STYLES = { dark: "midnight-launch", light: "mono-changelog" };
export const AA_NORMAL = 4.5;
export const AA_LARGE = 3.0;

const SKIP_DIRS = new Set(["node_modules", "snapshots", "renders", "out", "review", "history", ".git", ".cache"]);

/* ---------------------------------------------------------------- ngưỡng + phân loại */

/**
 * Ngưỡng FAIL theo WCAG AA thuần: chữ lớn 3.0, còn lại 4.5.
 * Không đặt luật riêng 4.5 cho caption: caption của kit woodcut là 42px, WCAG coi là chữ lớn.
 * Caption mờ dưới 4.5 nhưng trên 3.0 vẫn được báo riêng qua captionWarnings (cảnh báo, không tính là hỏng).
 */
export function captionThreshold(_selector, large) {
  return large ? AA_LARGE : AA_NORMAL;
}

const CAPTION_SELECTOR = /cap|cw|caption|band/i;

/** Caption đạt AA-large (>=3.0) nhưng dưới 4.5: cảnh báo để người đọc biết, KHÔNG đổi verdict. */
export function captionWarnings(entries = []) {
  return entries.filter((e) => CAPTION_SELECTOR.test(String(e.selector || "")) && e.ratio >= AA_LARGE && e.ratio < AA_NORMAL);
}

function tail(text, n = 6) {
  return String(text || "").trim().split("\n").slice(-n).join("\n");
}

/** Tách JSON từ stdout của `hyperframes validate --json` (stdout có thể có dòng log phía trước). */
export function parseValidateJson(stdout) {
  const raw = String(stdout || "");
  const start = raw.indexOf("{");
  if (start < 0) throw new Error('không đọc được JSON từ hyperframes validate: không thấy ký tự "{" trong stdout');
  let parsed;
  try {
    parsed = JSON.parse(raw.slice(start));
  } catch (err) {
    throw new Error(`không đọc được JSON từ hyperframes validate: ${err.message}`);
  }
  if (!Array.isArray(parsed.contrast)) {
    throw new Error('hyperframes validate trả JSON nhưng không có mảng "contrast" (bản hyperframes này có thể đã đổi định dạng)');
  }
  const entries = parsed.contrast.map((e) => ({
    time: Number(e.time),
    selector: String(e.selector || ""),
    text: String(e.text || ""),
    ratio: Number(e.ratio),
    wcagAA: !!e.wcagAA,
    large: !!e.large,
    fg: String(e.fg || ""),
    bg: String(e.bg || ""),
  })).filter((e) => Number.isFinite(e.ratio));
  return { contrastFailures: Number(parsed.contrastFailures) || 0, entries };
}

const elementKey = (e) => `${e.selector}|${e.text}`;

function worstOf(entries) {
  let worst = null;
  for (const e of entries) if (!worst || e.ratio < worst.ratio) worst = e;
  return worst;
}

/**
 * Phân loại một kit. Thứ tự kiểm quan trọng: một kit vừa có lỗi sẵn vừa bị Style làm hỏng thì
 * báo STYLE-BROKEN (vì đó là việc của mạch này), preexisting vẫn được ghi lại để không giấu.
 */
export function classifyKit({ baseline, styled, noData = false } = {}) {
  const baseEntries = baseline?.entries ?? [];
  const styledEntries = styled?.entries ?? [];
  // counts là SỐ VI PHẠM (không phải số phần tử đo được): báo cáo cần "lỗi gốc / lỗi sau Style".
  const counts = { baseline: 0, styled: 0, entriesBaseline: baseEntries.length, entriesStyled: styledEntries.length };

  // NO-DATA chỉ khi nơi gọi nói rõ là không đo được. Rỗng không tự động là "sạch" cũng không tự
  // động là "hỏng": runKit là nơi biết điều đó và truyền noData.
  if (noData) {
    return { verdict: "NO-DATA", worst: null, introduced: [], preexisting: [], styledViolations: [], captionWarnings: [], counts };
  }

  const violates = (e) => e.ratio < captionThreshold(e.selector, e.large);
  const preexisting = baseEntries.filter(violates);
  const styledViolations = styledEntries.filter(violates);
  const preexistingKeys = new Set(preexisting.map(elementKey));
  const introduced = styledViolations.filter((e) => !preexistingKeys.has(elementKey(e)));

  // Đo bị mù: áp Style xong mà số phần tử đo được tụt dưới 80% thì kết luận "PASS" là giả.
  const measurementCollapsed =
    baseEntries.length >= 5 && styledEntries.length < baseEntries.length * 0.8;

  let verdict = "PASS";
  if (introduced.length) verdict = "STYLE-BROKEN";
  else if (preexisting.length) verdict = "ALREADY-BROKEN";
  else if (measurementCollapsed) verdict = "UNMEASURED";

  counts.baseline = preexisting.length;
  counts.styled = styledViolations.length;

  return {
    verdict,
    worst: worstOf(styledEntries) || worstOf(baseEntries),
    introduced,
    preexisting,
    styledViolations,
    captionWarnings: captionWarnings([...baseEntries, ...styledEntries]),
    measurementCollapsed,
    counts,
  };
}

export function formatRow(entry) {
  const c = entry.counts || {};
  const worst = entry.worst ? `ratio ${Number(entry.worst.ratio).toFixed(2)} @ ${entry.worst.selector}` : "không có phần tử";
  return `${entry.verdict.padEnd(14)} ${String(entry.kit).padEnd(38)} ${String(entry.styleId).padEnd(18)} lỗi gốc ${String(c.baseline ?? 0).padStart(2)} · sau Style ${String(c.styled ?? 0).padStart(2)} · ${worst}`;
}

/* ---------------------------------------------------------------- hạ tầng: kit, hyperframes, bridge */

export function findHyperframes() {
  if (process.env.KSP_HYPERFRAMES && fs.existsSync(process.env.KSP_HYPERFRAMES)) return process.env.KSP_HYPERFRAMES;
  const pinned = path.join(os.homedir(), ".npm", "_npx", "56de3f8b9956197b", "node_modules", ".bin", "hyperframes");
  if (fs.existsSync(pinned)) return pinned;
  try {
    const npx = path.join(os.homedir(), ".npm", "_npx");
    for (const entry of fs.readdirSync(npx)) {
      const candidate = path.join(npx, entry, "node_modules", ".bin", "hyperframes");
      if (fs.existsSync(candidate)) return candidate;
    }
  } catch {}
  throw new Error(
    "không thấy binary hyperframes đã cache (~/.npm/_npx/*/node_modules/.bin/hyperframes). " +
      "KHÔNG gọi `npx` trên máy này (cache có tệp root-owned). Đặt KSP_HYPERFRAMES=<đường dẫn> rồi chạy lại."
  );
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

export function resolveKitDir(kitId) {
  const looksLikePath = String(kitId).includes(path.sep) || String(kitId).startsWith(".");
  const candidates = [];
  if (looksLikePath) candidates.push(path.resolve(WORKSPACE, kitId), path.resolve(kitId));
  candidates.push(path.join(KITS_DIR, kitId), path.resolve(String(kitId)));
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html")) || fs.existsSync(path.join(dir, "hyperframes.json"))) return dir;
  }
  throw new Error(`không thấy kit "${kitId}" (đã thử: ${[...new Set(candidates)].join(", ")})`);
}

export function listAllKits() {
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

function sanitizeName(v) {
  return String(v).replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 60) || "x";
}

let _bridge = null;
async function bridgeModule() {
  if (!_bridge) {
    if (!fs.existsSync(BRIDGE_PATH)) throw new Error(`không thấy ${BRIDGE_PATH}`);
    _bridge = await import(pathToFileURL(BRIDGE_PATH).href);
  }
  return _bridge;
}

function validateJson(dir) {
  const hf = findHyperframes();
  const r = spawnSync(hf, ["validate", dir, "--json"], {
    encoding: "utf8",
    cwd: WORKSPACE,
    timeout: 10 * 60 * 1000,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, HYPERFRAMES_NO_UPDATE_CHECK: "1" },
  });
  if (r.status !== 0) {
    // Vẫn thử đọc stdout: hyperframes có thể exit khác 0 nhưng vẫn in JSON đầy đủ.
    try {
      return parseValidateJson(r.stdout);
    } catch {
      throw new Error(`hyperframes validate lỗi (exit ${r.status}):\n${tail(r.stderr || r.stdout)}`);
    }
  }
  return parseValidateJson(r.stdout);
}

/* ---------------------------------------------------------------- một kit */

export async function runKit(kitId, opts = {}) {
  const styleId = opts.styleId || DEFAULT_STYLES.dark;
  const kitDir = resolveKitDir(kitId);
  const tmp = path.join(WORKSPACE, "tmp", "ksc", `${sanitizeName(kitId)}__${sanitizeName(styleId)}__${process.pid}-${Date.now()}`);

  const errors = [];
  let baseline = { entries: [], contrastFailures: 0 };
  let styled = { entries: [], contrastFailures: 0 };
  let styleRoles = null;
  let noData = false;

  try {
    copyKit(kitDir, tmp);

    try {
      baseline = validateJson(tmp);
    } catch (err) {
      errors.push(`lần đo gốc: ${err.message}`);
      noData = true;
    }

    try {
      const bridge = await bridgeModule();
      const applied = bridge.applyFramejamStyleToProject(tmp, { styleId, kitId });
      styleRoles = applied?.styleRoles ?? null;
      if (!fs.existsSync(path.join(tmp, "framejam-style.css"))) {
        throw new Error("applyFramejamStyleToProject không sinh framejam-style.css");
      }
      styled = validateJson(tmp);
    } catch (err) {
      errors.push(`lần đo sau Style: ${err.message}`);
      if (baseline.entries.length === 0) noData = true;
    }

    if (baseline.entries.length === 0 && styled.entries.length === 0) noData = true;
    const classified = classifyKit({ baseline, styled, noData });

    return {
      kit: path.basename(kitDir),
      styleId,
      verdict: classified.verdict,
      counts: classified.counts,
      worst: classified.worst,
      introduced: classified.introduced,
      preexisting: classified.preexisting,
      styledViolations: classified.styledViolations,
      captionWarnings: classified.captionWarnings,
      styleRoles,
      errors,
    };
  } finally {
    if (!opts.keepTmp) fs.rmSync(tmp, { recursive: true, force: true });
    else process.stderr.write(`giữ bản tạm: ${tmp}\n`);
  }
}

/* ---------------------------------------------------------------- lint tĩnh token màu literal */

const HEX_RE = /#([0-9a-fA-F]{6})\b/g;
const HEX3_RE = /#([0-9a-fA-F]{3})\b/g;
const RGBA_RE = /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([\d.]+)\s*)?\)/g;
const DATA_URI_STROKE_RE = /stroke=['"]%23([0-9a-fA-F]{6}|[0-9a-fA-F]{3})['"]/g;

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  if (h.length === 3) return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function closeTo(rgb, target, tolerance = 3) {
  if (!target) return false;
  return Math.abs(rgb[0] - target[0]) <= tolerance && Math.abs(rgb[1] - target[1]) <= tolerance && Math.abs(rgb[2] - target[2]) <= tolerance;
}

/**
 * Tìm màu LITERAL trùng họ palette gốc mà không đi qua var(). Đây đúng lớp lỗi của kít woodcut:
 * 5 token phụ khai rgba literal nên đứng yên khi Style đổi --paper/--ink.
 * Bỏ qua literal nằm trong `var(--x, #hex)` vì đó là fallback đúng.
 */
export function lintLiteralPalette(cssText, { paperHex, inkHex } = {}) {
  const paper = paperHex ? hexToRgb(paperHex) : null;
  const ink = inkHex ? hexToRgb(inkHex) : null;
  if (!paper && !ink) return [];

  const text = String(cssText || "");
  if (!text) return [];

  // Chỉ bỏ literal NẰM TRONG `var(--x, #hex)` (đó là fallback hợp lệ). Bản trước bỏ cả dòng khi
  // dòng có chữ "var(" — CSS minify một dòng sẽ ra 0 hit, tức lint im lặng bỏ sót đúng lớp lỗi cần bắt.
  const varRanges = [];
  for (const m of text.matchAll(/var\(/g)) {
    let depth = 0;
    for (let i = m.index; i < text.length; i++) {
      if (text[i] === "(") depth++;
      else if (text[i] === ")" && --depth === 0) {
        varRanges.push([m.index, i + 1]);
        break;
      }
    }
  }
  const inVar = (idx) => varRanges.some(([a, b]) => idx >= a && idx < b);
  const lineOf = (idx) => {
    let n = 1;
    for (let i = 0; i < idx; i++) if (text[i] === "\n") n++;
    return n;
  };
  // Prop gần nhất TRƯỚC vị trí match, để dòng nhiều khai báo vẫn báo đúng tên.
  const propAt = (idx) => {
    const before = text.slice(0, idx);
    const boundary = Math.max(before.lastIndexOf(";"), before.lastIndexOf("{"), before.lastIndexOf("}"), before.lastIndexOf("\n"));
    const m = before.slice(boundary + 1).match(/(--?[\w-]+)\s*:/);
    return m ? m[1] : null;
  };

  const hits = [];
  const push = (idx, value, rgb, alpha, propOverride) => {
    if (inVar(idx)) return;
    const hit = { line: lineOf(idx), prop: propOverride || propAt(idx), value, alpha, matches: null };
    if (closeTo(rgb, paper)) hits.push({ ...hit, matches: "paper" });
    else if (closeTo(rgb, ink)) hits.push({ ...hit, matches: "ink" });
  };

  for (const m of text.matchAll(RGBA_RE)) {
    const rgb = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (rgb.some((v) => v > 255)) continue;
    push(m.index, m[0], rgb, m[4] !== undefined ? Number(m[4]) : 1);
  }
  for (const m of text.matchAll(DATA_URI_STROKE_RE)) push(m.index, `stroke %23${m[1]}`, hexToRgb(m[1]), 1, "data-uri");
  for (const m of text.matchAll(HEX_RE)) push(m.index, `#${m[1]}`, hexToRgb(m[1]), 1);
  for (const m of text.matchAll(HEX3_RE)) push(m.index, `#${m[1]}`, hexToRgb(m[1]), 1);
  return hits;
}

/** Chỉ lấy stylesheet mà index.html nạp thật (theo link + @import), bỏ rác scaffold không link. */
export function collectKitStylesheets(kitDir) {
  const out = [];
  const seen = new Set();
  const push = (file) => {
    const abs = path.resolve(file);
    if (seen.has(abs) || !fs.existsSync(abs)) return;
    seen.add(abs);
    out.push(abs);
    let text = "";
    try {
      text = fs.readFileSync(abs, "utf8");
    } catch {
      return;
    }
    for (const m of text.matchAll(/@import\s+(?:url\()?['"]?([^'")\s]+)['"]?\)?/g)) push(path.resolve(path.dirname(abs), m[1]));
  };

  for (const name of ["index.html", "index.htm"]) {
    const html = path.join(kitDir, name);
    if (!fs.existsSync(html)) continue;
    const text = fs.readFileSync(html, "utf8");
    for (const m of text.matchAll(/<link\b[^>]*href=['"]([^'"]+)['"][^>]*>/gi)) {
      if (!/\.css$/i.test(m[1])) continue;
      push(path.resolve(kitDir, m[1]));
    }
  }
  if (!out.length) {
    // Kit không link CSS: quét mọi .css trừ bản của Style, chấp nhận rủi ro rác scaffold.
    const walk = (dir) => {
      let entries = [];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const e of entries) {
        if (SKIP_DIRS.has(e.name)) continue;
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full);
        else if (/\.css$/i.test(e.name) && e.name !== "framejam-style.css") push(full);
      }
    };
    walk(kitDir);
  }
  return out;
}

/** Palette gốc của kít: đọc --paper/--ink literal trong :root, kể cả dạng var(--x, #hex). */
export function kitPalette(kitDir) {
  let paperHex = null;
  let inkHex = null;
  for (const file of collectKitStylesheets(kitDir)) {
    if (!/[:/\\]framejam-style\.css$/i.test(file)) {
      const text = fs.readFileSync(file, "utf8");
      const grab = (name) => {
        const direct = text.match(new RegExp(`--${name}\\s*:\\s*(#[0-9a-fA-F]{3,6})`));
        if (direct) return direct[1];
        const fallback = text.match(new RegExp(`var\\(--${name}\\s*,\\s*(#[0-9a-fA-F]{3,6})`));
        return fallback ? fallback[1] : null;
      };
      paperHex = paperHex || grab("paper") || grab("bg") || grab("background");
      inkHex = inkHex || grab("ink") || grab("text") || grab("fg");
    }
  }
  return { paperHex, inkHex };
}

export function runLint(kitIds) {
  const results = [];
  for (const kitId of kitIds) {
    let kitDir;
    try {
      kitDir = resolveKitDir(kitId);
    } catch (err) {
      results.push({ kit: kitId, error: err.message, hits: [] });
      continue;
    }
    const palette = kitPalette(kitDir);
    const hits = [];
    for (const file of collectKitStylesheets(kitDir)) {
      if (/framejam-style\.css$/i.test(file)) continue;
      const found = lintLiteralPalette(fs.readFileSync(file, "utf8"), palette);
      for (const h of found) hits.push({ ...h, file: path.relative(kitDir, file) });
    }
    results.push({ kit: kitId, palette, hits });
  }
  return results;
}

/* ---------------------------------------------------------------- tổng hợp + báo cáo */

export function summarize(entries = []) {
  const out = { pass: 0, styleBroken: 0, alreadyBroken: 0, noData: 0, unmeasured: 0, total: entries.length };
  for (const e of entries) {
    if (e.verdict === "PASS") out.pass++;
    else if (e.verdict === "STYLE-BROKEN") out.styleBroken++;
    else if (e.verdict === "ALREADY-BROKEN") out.alreadyBroken++;
    else if (e.verdict === "UNMEASURED") out.unmeasured++;
    else out.noData++;
  }
  return out;
}

function mdCell(v) {
  return String(v ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

export function writeReports(entries, { jsonPath = REPORT_JSON, mdPath = REPORT_MD, command = "" } = {}) {
  const summary = summarize(entries);
  const payload = {
    generatedAt: new Date().toISOString(),
    command,
    styles: DEFAULT_STYLES,
    thresholds: { normal: AA_NORMAL, large: AA_LARGE },
    summary,
    kits: entries,
  };
  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2) + "\n");

  const broken = entries.filter((e) => e.verdict === "STYLE-BROKEN");
  const already = entries.filter((e) => e.verdict === "ALREADY-BROKEN");
  const noData = entries.filter((e) => e.verdict === "NO-DATA");
  const unmeasured = entries.filter((e) => e.verdict === "UNMEASURED");
  const lines = [];

  lines.push("# KIT-STYLE-CONTRAST: tương phản chữ/nền sau khi áp Style");
  lines.push("");
  lines.push(`- Sinh lúc: ${payload.generatedAt} · Style: tối \`${DEFAULT_STYLES.dark}\`, sáng \`${DEFAULT_STYLES.light}\` · Lệnh: \`${command}\``);
  lines.push(`- Ngưỡng: chữ lớn **${AA_LARGE}**, chữ thường **${AA_NORMAL}** (WCAG AA, chặt hơn mức độ sáng trung bình của cổng pixel)`);
  lines.push(`- Đo bằng \`hyperframes validate --json\` (audit WCAG của hyperframes, headless Chrome), không tự viết engine.`);
  lines.push("");
  lines.push("## 1. Tổng kết");
  lines.push("");
  lines.push("| Kết luận | Số kit | Nghĩa |");
  lines.push("|---|---|---|");
  lines.push(`| PASS | ${summary.pass} | Không phần tử nào dưới ngưỡng ở cả hai lần đo |`);
  lines.push(`| STYLE-BROKEN | ${summary.styleBroken} | Gốc đạt, sau Style hỏng — lỗi do Style, phải sửa |`);
  lines.push(`| ALREADY-BROKEN | ${summary.alreadyBroken} | Gốc đã dưới ngưỡng — lỗi sẵn của kit, không tính là đạt |`);
  lines.push(`| NO-DATA | ${summary.noData} | Không đo được phần tử tương phản nào — không tính là đạt |`);
  lines.push(`| UNMEASURED | ${summary.unmeasured} | Đo bị mù: số phần tử tụt sau Style — không tính là đạt |`);
  lines.push(`| **Tổng** | **${summary.total}** |  |`);
  lines.push("");

  if (broken.length) {
    lines.push("## 2. Kit bị Style làm mất tương phản (STYLE-BROKEN)");
    lines.push("");
    lines.push("| Kit | Style | Selector | Chữ | Ratio | Màu chữ | Màu nền |");
    lines.push("|---|---|---|---|---|---|---|");
    for (const e of broken) {
      for (const v of e.introduced.slice(0, 6)) {
        lines.push(`| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | \`${mdCell(v.selector)}\` | ${mdCell(v.text)} | **${Number(v.ratio).toFixed(2)}** | \`${mdCell(v.fg)}\` | \`${mdCell(v.bg)}\` |`);
      }
    }
    lines.push("");
  }

  if (already.length) {
    lines.push("## 3. Kit vốn đã dưới ngưỡng (ALREADY-BROKEN)");
    lines.push("");
    lines.push("| Kit | Style | Selector | Ratio |");
    lines.push("|---|---|---|---|");
    for (const e of already) {
      const w = e.preexisting[0] || e.worst;
      if (w) lines.push(`| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | \`${mdCell(w.selector)}\` | ${Number(w.ratio).toFixed(2)} |`);
    }
    lines.push("");
  }

  if (unmeasured.length) {
    lines.push("## 5. Kit đo bị mù sau khi áp Style (UNMEASURED)");
    lines.push("");
    lines.push("Số phần tử đo được tụt dưới 80% so với lúc chưa áp Style. Thường vì kit dùng `color-mix()`:");
    lines.push("Chrome serialize thành `color(srgb ...)` và hyperframes bỏ qua, nên `contrastFailures = 0` ở đây là giả.");
    lines.push("Sửa bằng `rgb(var(--<prefix>-ink-rgb) / a)` (style CSS đã cấp `--ink-rgb`/`--paper-rgb`).");
    lines.push("");
    lines.push("| Kit | Style | Phần tử gốc | Phần tử sau Style |");
    lines.push("|---|---|---|---|");
    for (const e of unmeasured) lines.push(`| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | ${e.counts?.entriesBaseline ?? "?"} | ${e.counts?.entriesStyled ?? "?"} |`);
    lines.push("");
  }

  if (noData.length) {
    lines.push("## 6. Kit không đo được (NO-DATA)");
    lines.push("");
    lines.push(noData.map((e) => `- \`${e.kit}\` (${e.styleId})${e.errors?.length ? `: ${mdCell(e.errors[0])}` : ""}`).join("\n"));
    lines.push("");
  }

  lines.push("## 7. Hạn chế của phép đo");
  lines.push("");
  lines.push("- `validate` chỉ đo ở các mốc thời gian nó tự chọn, không phải mọi frame. Caption chỉ xuất hiện ngoài các mốc đó có thể lọt. Đây là lý do báo cáo ghi từng phần tử kèm `time`, không tuyên bố phủ 100% frame.");
  lines.push("- Caption \"chưa đọc tới\" được thiết kế mờ có chủ ý. Nếu ratio nằm trong khoảng 3.0–4.5, cổng ghi cảnh báo riêng (`captionWarnings`) chứ không tính là hỏng: 3.0 là ngưỡng WCAG cho chữ lớn, và caption là chữ lớn.");
  lines.push("- Kit phủ toàn khung bằng ảnh/video hoặc renderer không dựng DOM chữ sẽ ra `NO-DATA`/ít phần tử. Không được đọc là \"đã đạt\".");
  lines.push("");
  lines.push("## 8. Lệnh tái lập");
  lines.push("");
  lines.push("```bash");
  lines.push("node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles");
  lines.push("node tools/kit-style-contrast.mjs --both-styles --jobs 3");
  lines.push("node tools/kit-style-contrast.mjs --lint");
  lines.push("```");
  lines.push("");

  fs.mkdirSync(path.dirname(mdPath), { recursive: true });
  fs.writeFileSync(mdPath, lines.join("\n"));
  return { jsonPath, mdPath, summary };
}

/**
 * Chỉ cập nhật các dòng vừa đo vào báo cáo đã có, không cần quét lại 52 kit.
 * Dùng khi vừa sửa 1-2 kit: `--only <kit> --both-styles --write`.
 */
export function mergeReportRows(entries, { jsonPath = REPORT_JSON, mdPath = REPORT_MD, command = "" } = {}) {
  const old = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, "utf8")) : { kits: [] };
  const byKey = new Map((old.kits || []).map((k) => [`${k.kit}|${k.styleId}`, k]));
  for (const e of entries) byKey.set(`${e.kit}|${e.styleId}`, e);
  const merged = [...byKey.values()].sort((a, b) => `${a.kit}|${a.styleId}`.localeCompare(`${b.kit}|${b.styleId}`));
  return writeReports(merged, { jsonPath, mdPath, command: command || old.command || "" });
}

export function readReport(jsonPath = REPORT_JSON) {
  if (!fs.existsSync(jsonPath)) throw new Error(`chưa có báo cáo ${jsonPath} — chạy cổng trước rồi hãy --report`);
  return JSON.parse(fs.readFileSync(jsonPath, "utf8"));
}

/* ---------------------------------------------------------------- CLI */

function parseArgs(argv) {
  const out = { only: null, style: null, bothStyles: false, jobs: 3, lint: false, report: false, keep: false, write: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--only") out.only = argv[++i];
    else if (a === "--style") out.style = argv[++i];
    else if (a === "--jobs") out.jobs = Math.max(1, Number(argv[++i]) || 3);
    else if (a === "--both-styles") out.bothStyles = true;
    else if (a === "--lint") out.lint = true;
    else if (a === "--report") out.report = true;
    else if (a === "--keep") out.keep = true;
    else if (a === "--write") out.write = true;
    else if (a === "--help" || a === "-h") out.help = true;
  }
  return out;
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const i = cursor++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return results;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(
      [
        "Cổng tương phản chữ/nền cho kit sau khi áp Style FrameJam.",
        "",
        "  --only <kit>        chạy 1 kit, chỉ in ra, KHÔNG ghi báo cáo",
        "  --both-styles       chạy cả Style tối và sáng",
        "  --style <id>        chạy 1 Style cụ thể",
        "  --jobs <n>          số kit chạy song song (mặc định 3)",
        "  --lint              lint token màu literal trùng palette gốc",
        "  --report            đọc báo cáo đã có và in lại (không chạy)",
        "  --keep              giữ thư mục tạm để soi",
        "  --write             với --only: cập nhật đúng dòng vừa đo vào báo cáo đã có",
        "",
        "Mặc định (không có --only) chạy toàn bộ 52 kit và GHI báo cáo.",
        "",
      ].join("\n")
    );
    return 0;
  }

  if (args.report && !args.only && !args.bothStyles && !args.style) {
    const report = readReport();
    process.stdout.write(`${report.generatedAt} · ${report.command}\n`);
    for (const e of report.kits) process.stdout.write(formatRow(e) + "\n");
    process.stdout.write(`\n${JSON.stringify(report.summary)}\n`);
    return report.summary.styleBroken > 0 || (report.summary.unmeasured || 0) > 0 ? 1 : 0;
  }

  if (args.lint) {
    const kits = args.only ? [args.only] : listAllKits();
    const results = runLint(kits);
    const dirty = results.filter((r) => r.hits.length > 0);
    process.stdout.write(`lint: ${dirty.length}/${results.length} kit còn màu literal trùng palette gốc\n\n`);
    for (const r of dirty.sort((a, b) => b.hits.length - a.hits.length)) {
      process.stdout.write(`${String(r.hits.length).padStart(2)}  ${r.kit}\n`);
      for (const h of r.hits.slice(0, 8)) {
        process.stdout.write(`      ${h.file}:${h.line}  ${h.value}  ~ ${h.matches}\n`);
      }
    }
    return dirty.length > 0 ? 1 : 0;
  }

  const kits = args.only ? [args.only] : listAllKits();
  const styles = args.bothStyles ? [DEFAULT_STYLES.dark, DEFAULT_STYLES.light] : [args.style || DEFAULT_STYLES.dark];
  const jobs = [];

  process.stderr.write(`chạy ${kits.length} kit × ${styles.length} style, jobs=${args.jobs}\n`);
  const tasks = kits.map((kit) => ({ kit, styleId: styles[0] }));
  if (styles.length > 1) for (const kit of kits) for (const s of styles.slice(1)) tasks.push({ kit, styleId: s });

  const entries = await mapLimit(tasks, args.jobs, async (t) => {
    try {
      const r = await runKit(t.kit, { styleId: t.styleId, keepTmp: args.keep });
      process.stderr.write(formatRow(r) + (r.errors.length ? `  [${r.errors.length} lỗi]` : "") + "\n");
      return r;
    } catch (err) {
      const failed = { kit: t.kit, styleId: t.styleId, verdict: "NO-DATA", counts: { baseline: 0, styled: 0 }, worst: null, introduced: [], preexisting: [], captionWarnings: [], errors: [err.message] };
      process.stderr.write(formatRow(failed) + `  [${err.message}]\n`);
      return failed;
    }
  });

  if (args.only) {
    for (const e of entries) {
      process.stdout.write(formatRow(e) + "\n");
      for (const v of e.introduced) process.stdout.write(`   vi phạm mới: ${v.selector} "${v.text}" ratio ${Number(v.ratio).toFixed(2)} fg ${v.fg} bg ${v.bg}\n`);
      for (const w of e.captionWarnings) process.stdout.write(`   cảnh báo caption: ${w.selector} "${w.text}" ratio ${Number(w.ratio).toFixed(2)} (>=3.0, <4.5, chủ ý thiết kế)\n`);
      for (const err of e.errors) process.stdout.write(`   lỗi: ${err}\n`);
    }
    if (args.write) {
      const { summary } = mergeReportRows(entries, { command: `node tools/kit-style-contrast.mjs ${process.argv.slice(2).join(" ")}`.trim() });
      process.stdout.write(`\nđã cập nhật báo cáo: ${JSON.stringify(summary)}\n`);
    }
    return entries.every((e) => e.verdict === "PASS") ? 0 : 1;
  }

  const { summary } = writeReports(entries, { command: `node tools/kit-style-contrast.mjs ${process.argv.slice(2).join(" ")}`.trim() });
  process.stdout.write(`\n${JSON.stringify(summary)}\n`);
  process.stdout.write(`báo cáo: ${path.relative(WORKSPACE, REPORT_JSON)} · ${path.relative(WORKSPACE, REPORT_MD)}\n`);
  return summary.styleBroken > 0 || summary.unmeasured > 0 ? 1 : 0;
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (invokedDirectly) {
  main()
    .then((code) => process.exit(code))
    .catch((err) => {
      process.stderr.write(`\nLỖI: ${err?.message || err}\n`);
      process.exit(2);
    });
}
