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
//   NO-TEXT        — validate chạy được nhưng không có phần tử CHỮ nào đo được => kit không dựng
//                    chữ bằng DOM/CSS. Tách khỏi NO-DATA và tách khỏi mẫu số đạt/không đạt:
//                    không tính là đạt, cũng không phải kit tương phản kém. Cờ --include-legacy
//                    để đưa nhóm này vào mẫu số khi cần nhìn nợ đo.
//   NO-DATA        — validate KHÔNG đo được (lỗi/crash) => không được tính là đạt
//   UNMEASURED     — sau khi áp Style, số phần tử đo được tụt mạnh => ĐO BỊ MÙ, không được tính là đạt
//   VANISHED       — so DANH TÍNH phần tử (selector + text): có phần tử đo được ở lần gốc mà BIẾN MẤT
//                    ở lần Style => ĐO BỊ MÙ CẤP PHẦN TỬ, không được tính là đạt. Ca thật: kit farm,
//                    `.cta`, 25 -> 24 phần tử (-4%) nên ngưỡng tụt 20% của UNMEASURED không bắt được,
//                    trong khi tương phản thật của phần tử đó ~2.1. Cờ --allow-vanish tắt nhóm này.
//
// Vì sao tách NO-TEXT khỏi NO-DATA: NO-DATA là "cổng mù, phải sửa cổng", NO-TEXT là "kit này không
// có chữ DOM để đo, phải sửa kỳ vọng". Gộp hai thứ đó làm mẫu số đạt/không đạt sai: 5 kit video
// render sẵn bị tính là nợ tương phản trong khi chúng không hề có phần tử chữ nào để đo.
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

// CONTRAST_VERDICTS = các kết luận ĐO ĐƯỢC (dùng để chấm đạt/không đạt). NO-TEXT đứng ngoài danh
// sách này có chủ ý: nó là nhãn "không đo được vì không có chữ", không phải một kết luận tương phản.
// VANISHED cũng đứng ngoài để giữ nguyên hợp đồng cũ của mảng này (báo cáo/consumer đã đọc 5 nhãn);
// nó là nhãn CHẤT LƯỢNG PHÉP ĐO (đo bị mù cấp phần tử), vẫn nằm trong ALL_VERDICTS và KHÔNG tính là đạt.
export const CONTRAST_VERDICTS = ["PASS", "STYLE-BROKEN", "ALREADY-BROKEN", "NO-DATA", "UNMEASURED"];
export const NO_TEXT_VERDICT = "NO-TEXT";
export const VANISHED_VERDICT = "VANISHED";
export const ALL_VERDICTS = [...CONTRAST_VERDICTS, NO_TEXT_VERDICT, VANISHED_VERDICT];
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

/** Đếm số lần xuất hiện của từng DANH TÍNH phần tử (selector + text) trong một lần đo. */
export function identityCounts(entries = []) {
  const counts = new Map();
  for (const e of entries) {
    const key = elementKey(e);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

/**
 * So DANH TÍNH phần tử giữa lần đo gốc và lần áp Style.
 *
 * Vì sao cần: Chrome serialize `color-mix()` thành `color(srgb …)` và `hyperframes validate` bỏ qua
 * màu đó, nên phần tử BIẾN MẤT khỏi mảng `contrast[]`. Tổng số phần tử có thể chỉ tụt 1 (25 -> 24 =
 * 4%), dưới ngưỡng 20% của UNMEASURED, nên cổng vẫn báo PASS trong khi tương phản thật của phần tử
 * vừa mất có thể ~2.1 (ca thật: kit farm, `.cta`).
 *
 * So theo MULTISET của `selector|text`: caption lặp cùng một câu ở nhiều mốc thời gian là bình thường
 * (mỗi lần đo được tính 1), nên chỉ báo biến mất khi số lần xuất hiện ở lần Style ÍT HƠN lần gốc.
 * `appeared` là chiều ngược lại, chỉ để chẩn đoán, không đổi verdict.
 */
export function vanishedElements(baselineEntries = [], styledEntries = []) {
  const baseCounts = identityCounts(baselineEntries);
  const styledLeft = identityCounts(styledEntries);

  const vanished = [];
  for (const e of baselineEntries) {
    const key = elementKey(e);
    const left = styledLeft.get(key) || 0;
    if (left > 0) styledLeft.set(key, left - 1);
    else vanished.push(e);
  }

  const baseLeft = new Map(baseCounts);
  const appeared = [];
  for (const e of styledEntries) {
    const key = elementKey(e);
    const left = baseLeft.get(key) || 0;
    if (left > 0) baseLeft.set(key, left - 1);
    else appeared.push(e);
  }

  return { vanished, appeared };
}

function worstOf(entries) {
  let worst = null;
  for (const e of entries) if (!worst || e.ratio < worst.ratio) worst = e;
  return worst;
}

/**
 * Phân loại một kit. Thứ tự kiểm quan trọng: một kit vừa có lỗi sẵn vừa bị Style làm hỏng thì
 * báo STYLE-BROKEN (vì đó là việc của mạch này), preexisting vẫn được ghi lại để không giấu.
 *
 * noText: nơi gọi đã đo được (validate chạy OK) nhưng không có phần tử CHỮ nào ⇒ NO-TEXT.
 * Khác noData: noData là validate lỗi nên cổng mù. Không truyền cờ nào ⇒ giữ nguyên hành vi cũ.
 * allowVanish: tắt nhóm VANISHED (cờ --allow-vanish) ⇒ quay lại đúng hành vi trước khi có nhóm này.
 */
export function classifyKit({ baseline, styled, noData = false, noText = false, allowVanish = false } = {}) {
  const baseEntries = baseline?.entries ?? [];
  const styledEntries = styled?.entries ?? [];
  // counts là SỐ VI PHẠM (không phải số phần tử đo được): báo cáo cần "lỗi gốc / lỗi sau Style".
  const counts = { baseline: 0, styled: 0, entriesBaseline: baseEntries.length, entriesStyled: styledEntries.length };
  // So danh tính phần tử: chạy TRƯỚC các nhánh return sớm để mọi verdict đều mang theo bằng chứng.
  const vanish = allowVanish ? { vanished: [], appeared: [] } : vanishedElements(baseEntries, styledEntries);
  const vanished = vanish.vanished;
  const appeared = vanish.appeared;

  // NO-TEXT: kit không dựng chữ bằng DOM/CSS nên không có gì để đo. Tách khỏi NO-DATA (cổng mù),
  // và nơi tổng hợp sẽ trừ nhóm này khỏi mẫu số đạt/không đạt.
  if (noText) {
    return {
      verdict: NO_TEXT_VERDICT,
      reason: "không có phần tử chữ nào đo được (entriesBaseline = 0): kit không dựng chữ bằng DOM/CSS, không phải kit tương phản kém",
      worst: null,
      introduced: [],
      preexisting: [],
      styledViolations: [],
      captionWarnings: [],
      vanished: [],
      appeared: [],
      counts,
    };
  }

  // NO-DATA chỉ khi nơi gọi nói rõ là không đo được. Rỗng không tự động là "sạch" cũng không tự
  // động là "hỏng": runKit là nơi biết điều đó và truyền noData.
  if (noData) {
    return { verdict: "NO-DATA", worst: null, introduced: [], preexisting: [], styledViolations: [], captionWarnings: [], vanished: [], appeared: [], counts };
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
  // Tụt mạnh (>=20%) vẫn là UNMEASURED như cũ; VANISHED chỉ bắt phần tụt NHỎ mà ngưỡng 20% bỏ lọt.
  else if (measurementCollapsed) verdict = "UNMEASURED";
  else if (vanished.length) verdict = VANISHED_VERDICT;

  counts.baseline = preexisting.length;
  counts.styled = styledViolations.length;
  counts.vanished = vanished.length;

  return {
    verdict,
    reason:
      verdict === VANISHED_VERDICT
        ? `đo bị mù cấp phần tử: ${vanished.length}/${baseEntries.length} phần tử đo được ở lần gốc BIẾN MẤT sau khi áp Style (thường do color-mix() bị hyperframes bỏ qua)`
        : undefined,
    worst: worstOf(styledEntries) || worstOf(baseEntries),
    introduced,
    preexisting,
    styledViolations,
    captionWarnings: captionWarnings([...baseEntries, ...styledEntries]),
    vanished,
    appeared,
    measurementCollapsed,
    counts,
  };
}

export function formatRow(entry) {
  const c = entry.counts || {};
  const worst = entry.worst ? `ratio ${Number(entry.worst.ratio).toFixed(2)} @ ${entry.worst.selector}` : "không có phần tử";
  const vanish = c.vanished ? ` · mất ${c.vanished}` : "";
  return `${entry.verdict.padEnd(14)} ${String(entry.kit).padEnd(38)} ${String(entry.styleId).padEnd(18)} lỗi gốc ${String(c.baseline ?? 0).padStart(2)} · sau Style ${String(c.styled ?? 0).padStart(2)}${vanish} · ${worst}`;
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
  let baselineMeasured = false;

  try {
    copyKit(kitDir, tmp);

    try {
      baseline = validateJson(tmp);
      baselineMeasured = true;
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
    // Đo được (validate chạy OK) mà không có phần tử chữ nào ⇒ NO-TEXT, không phải NO-DATA.
    const noText = baselineMeasured && baseline.entries.length === 0 && styled.entries.length === 0;
    const classified = classifyKit({
      baseline,
      styled,
      noData: noData && !noText,
      noText,
      allowVanish: !!opts.allowVanish,
    });

    return {
      kit: path.basename(kitDir),
      styleId,
      verdict: classified.verdict,
      reason: classified.reason,
      counts: classified.counts,
      worst: classified.worst,
      introduced: classified.introduced,
      preexisting: classified.preexisting,
      styledViolations: classified.styledViolations,
      vanished: classified.vanished,
      appeared: classified.appeared,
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
const CSS_COMMENT_RE = /\/\*[\s\S]*?\*\//g;

/** Thuộc tính TÔ MÀU CHỮ/NỀN thật: đổi màu ở đây thì tương phản đổi theo. */
export const PAINT_PROPERTIES = new Set([
  "color",
  "background",
  "background-color",
  "fill",
  "stroke",
  "-webkit-text-fill-color",
]);

/**
 * Token gốc của palette (`--paper`, `--ink`, ...) là NGUỒN của màu chứ không phải literal lệch:
 * kitPalette() đọc chính chúng để biết palette, nên bắt chúng là tự bắt chính mình. Chỉ bắt literal
 * ở token PHÁI SINH (`--wc-paper-42`, `--band-ink`, ...) vì chúng đứng yên khi Style đổi palette.
 */
export const PALETTE_ROOT_PROPERTIES = new Set([
  "--paper",
  "--ink",
  "--bg",
  "--background",
  "--text",
  "--fg",
]);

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
 * Thay chú thích CSS bằng khoảng trắng, GIỮ nguyên số dòng và offset ký tự.
 * Không làm bước này thì hex nằm trong chú thích (`/* nền giấy #FFFDF5 *\/`) bị tính là hit: 10 kit
 * dính đúng lớp nhiễu này và prop đọc ra còn sai (`-teal` từ chữ "night-teal:" trong chú thích).
 */
export function stripCssComments(cssText) {
  return String(cssText || "").replace(CSS_COMMENT_RE, (m) => m.replace(/[^\n]/g, " "));
}

/**
 * Với mỗi vị trí ký tự, trả về TÊN THUỘC TÍNH của khai báo đang chứa nó (null nếu không nằm trong
 * khai báo nào). Theo dõi dấu nháy + độ sâu ngoặc nên `;` trong `url("data:...;utf8,...")` hay `:`
 * trong `data:image/svg+xml` không bị đọc nhầm thành ranh giới khai báo.
 * Đây là chỗ sửa lỗi cũ: propAt() cắt theo `;` gần nhất nên `border-bottom:` ra prop `-bottom`,
 * `background-image:` ra `-image`, và mọi literal trang trí lọt qua như khai báo màu thật.
 */
export function declarationProps(cssText) {
  const text = String(cssText || "");
  const props = new Array(text.length).fill(null);
  let segStart = 0;
  let depth = 0;
  let quote = null;
  let current = null; // null = chưa gặp ':' khai báo · "" = vùng không phải khai báo
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") {
        props[i] = current;
        i++;
        if (i < text.length) props[i] = current;
        continue;
      }
      if (ch === quote) quote = null;
      props[i] = current;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      props[i] = current;
      continue;
    }
    if (ch === "(") {
      depth++;
      props[i] = current;
      continue;
    }
    if (ch === ")") {
      depth = Math.max(0, depth - 1);
      props[i] = current;
      continue;
    }
    if (depth === 0 && (ch === "{" || ch === "}" || ch === ";")) {
      segStart = i + 1;
      current = null;
      props[i] = null;
      continue;
    }
    if (depth === 0 && ch === ":" && current === null) {
      const name = text.slice(segStart, i).trim();
      current = /^-{0,2}[A-Za-z][\w-]*$/.test(name) ? name : "";
    }
    props[i] = current;
  }
  return props;
}

/**
 * Quyền sở hữu màu: khai báo này có thật sự tô chữ/nền không?
 *  - `color`, `background`, `background-color`, `fill`, `stroke`, `-webkit-text-fill-color` ⇒ CÓ.
 *  - thuộc tính trang trí (`box-shadow`, `text-shadow`, `mask*`, `border*`, `outline*`,
 *    `background-image`, `filter`, ...) ⇒ KHÔNG: bóng đổ/mask/pattern/viền không quyết định tương
 *    phản chữ/nền nên bắt chúng làm cổng báo 45/52 và không ai tin.
 *  - token `--*`: CÓ (token phái sinh giữ literal là đúng lớp lỗi woodcut), trừ token gốc palette.
 */
export function ownsTextOrBackgroundPaint(prop) {
  if (prop === null || prop === undefined) return false;
  const name = String(prop).trim().toLowerCase();
  if (!name) return false;
  if (name.startsWith("--")) return !PALETTE_ROOT_PROPERTIES.has(name);
  return PAINT_PROPERTIES.has(name);
}

// Hàm sinh ẢNH/PATTERN: literal màu nằm trong đó là điểm dừng của gradient/ảnh nền, không phải màu
// tô phẳng của chữ/nền. Spec gọi nhóm này là "pattern/ảnh nền trang trí" nên bỏ qua.
const PATTERN_FN_RE = /(?:-webkit-)?(?:repeating-)?(?:linear-|radial-|conic-)?gradient\(|url\(|image-set\(|cross-fade\(|element\(|paint\(/gi;

/** Khoảng [start, end) của mọi hàm sinh ảnh/pattern trong CSS. */
export function patternRanges(cssText) {
  const text = String(cssText || "");
  const ranges = [];
  for (const m of text.matchAll(PATTERN_FN_RE)) {
    let depth = 0;
    for (let i = m.index; i < text.length; i++) {
      if (text[i] === "(") depth++;
      else if (text[i] === ")" && --depth === 0) {
        ranges.push([m.index, i + 1]);
        break;
      }
    }
  }
  return ranges;
}

/**
 * Tìm màu LITERAL trùng họ palette gốc mà không đi qua var(). Đây đúng lớp lỗi của kít woodcut:
 * 5 token phụ khai rgba literal nên đứng yên khi Style đổi --paper/--ink.
 * Bỏ qua: literal trong `var(--x, #hex)` (fallback hợp lệ), literal trong chú thích, literal thuộc
 * khai báo TRANG TRÍ (xem ownsTextOrBackgroundPaint), literal trong hàm gradient/url (pattern), và
 * (khi nơi gọi truyền paintTokens) token chết không được var() nào dùng để vẽ.
 */
export function lintLiteralPalette(cssText, { paperHex, inkHex, paintTokens = null } = {}) {
  const paper = paperHex ? hexToRgb(paperHex) : null;
  const ink = inkHex ? hexToRgb(inkHex) : null;
  if (!paper && !ink) return [];

  const text = stripCssComments(cssText);
  if (!text.trim()) return [];
  const props = declarationProps(text);
  const patterns = patternRanges(text);
  const inPattern = (idx) => patterns.some(([a, b]) => idx >= a && idx < b);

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

  const hits = [];
  // displayProp: tên hiển thị trong báo cáo (`data-uri` cho hit trong data URI, hợp đồng cũ).
  // declProp: thuộc tính THẬT sở hữu màu, dùng để lọc chữ/nền vs trang trí.
  const push = (idx, value, rgb, alpha, displayProp = null, { allowInPattern = false } = {}) => {
    if (inVar(idx)) return;
    // Pattern/ảnh nền là trang trí nên bỏ qua, TRỪ stroke trong data URI: icon SVG vẽ bằng --ink
    // cũng là chỗ tô màu thật, bỏ qua thì lint im lặng tha đúng lớp lỗi ink cứng.
    if (!allowInPattern && inPattern(idx)) return;
    const declProp = props[idx] || null;
    if (!ownsTextOrBackgroundPaint(declProp)) return;
    // Token chết (không var() nào dùng để vẽ) không tô gì nên không thể sai tương phản.
    if (paintTokens && declProp && String(declProp).startsWith("--") && !paintTokens.has(declProp)) return;
    const hit = { line: lineOf(idx), prop: displayProp || declProp, declProp, value, alpha, matches: null };
    if (closeTo(rgb, paper)) hits.push({ ...hit, matches: "paper" });
    else if (closeTo(rgb, ink)) hits.push({ ...hit, matches: "ink" });
  };

  for (const m of text.matchAll(RGBA_RE)) {
    const rgb = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (rgb.some((v) => v > 255)) continue;
    push(m.index, m[0], rgb, m[4] !== undefined ? Number(m[4]) : 1);
  }
  for (const m of text.matchAll(DATA_URI_STROKE_RE)) push(m.index, `stroke %23${m[1]}`, hexToRgb(m[1]), 1, "data-uri", { allowInPattern: true });
  for (const m of text.matchAll(HEX_RE)) push(m.index, `#${m[1]}`, hexToRgb(m[1]), 1);
  for (const m of text.matchAll(HEX3_RE)) push(m.index, `#${m[1]}`, hexToRgb(m[1]), 1);
  return hits;
}

/* ---------------------------------------------------------------- màu chữ ĐO MÙ (BLIND-TEXT) */

/**
 * Hàm màu mà `hyperframes validate` (audit WCAG) KHÔNG đọc được: Chrome serialize `color-mix()`
 * thành `color(srgb ...)`, và hyperframes chỉ nhận `rgb()/rgba()`. Khai báo `color:` dùng các hàm
 * này biến khỏi danh sách đo ở CẢ lần gốc lẫn lần Style, nên số phần tử không tụt và verdict
 * UNMEASURED (dựa trên tụt số phần tử) không bắt được: cổng mù im lặng.
 * `hsl()` không nằm trong nhóm này: Chrome quy nó về `rgb()` nên vẫn đo được.
 */
export const BLIND_TEXT_PROPERTIES = new Set(["color", "fill", "-webkit-text-fill-color"]);
export const BLIND_COLOR_FUNCTIONS = ["color-mix", "color", "lab", "lch", "oklab", "oklch", "hwb"];
const BLIND_COLOR_FN_RE = /(?:^|[^\w-])(color-mix|color|lab|lch|oklab|oklch|hwb)\(/i;

/** Có phải giá trị màu "đo mù" (không phải rgb()/rgba()/hex/var() trần)? */
export function isBlindColorValue(value) {
  const raw = String(value || "").trim();
  if (!raw) return false;
  return BLIND_COLOR_FN_RE.test(raw);
}

/**
 * Liệt kê khai báo MÀU CHỮ mà cổng không đo được: prop `color`/`fill`/`-webkit-text-fill-color`
 * với giá trị dùng `color-mix(`/`color(`/`lab(`/`oklch(`/`hwb(`...
 * Chỉ để BÁO CÁO (không phải vi phạm chặn): mục đích là không im lặng bỏ qua chỗ đo bị mù.
 */
export function detectBlindTextColor(cssText) {
  const text = stripCssComments(cssText);
  if (!text.trim()) return [];
  const out = [];
  const seen = new Set();
  for (const m of text.matchAll(/(?:^|[;{])\s*([-A-Za-z][\w-]*)\s*:/g)) {
    const prop = m[1];
    if (!BLIND_TEXT_PROPERTIES.has(prop.toLowerCase())) continue;
    // Giá trị khai báo: từ sau ':' tới ';' / '}' ở cùng độ sâu.
    const start = m.index + m[0].length;
    let depth = 0;
    let quote = null;
    let end = text.length;
    for (let i = start; i < text.length; i++) {
      const ch = text[i];
      if (quote) {
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === "(") depth++;
      else if (ch === ")") depth = Math.max(0, depth - 1);
      else if (depth === 0 && (ch === ";" || ch === "}")) {
        end = i;
        break;
      }
    }
    const rawValue = text.slice(start, end);
    const value = rawValue.replace(/\s+/g, " ").trim();
    if (!isBlindColorValue(value)) continue;
    const valueStart = start + (rawValue.length - rawValue.trimStart().length);
    const hit = { line: lineOfIndex(text, valueStart), prop, value, selector: selectorAt(text, start) };
    const key = `${hit.line}|${prop}|${value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(hit);
  }
  return out;
}

function lineOfIndex(text, idx) {
  let n = 1;
  for (let i = 0; i < idx && i < text.length; i++) if (text[i] === "\n") n++;
  return n;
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

/** Selector của rule đang chứa vị trí idx (dùng cho báo cáo BLIND-TEXT). */
export function selectorAt(cssText, idx) {
  const text = String(cssText || "");
  const open = text.lastIndexOf("{", idx);
  if (open < 0) return "";
  const prevBoundary = Math.max(text.lastIndexOf("}", open), text.lastIndexOf(";", open));
  return text
    .slice(prevBoundary + 1, open)
    .replace(/\s+/g, " ")
    .trim();
}

// Selector khai báo palette gốc: chỉ :root/html/body/* mới là palette của kit, không phải biến thể
// theo Style (`#root[data-style="kinetic-brutal"]`) vốn chỉ đúng cho một look.
const ROOT_SELECTOR_RE = /(^|,)\s*(:root|html|body|\*)\s*($|,)/i;

/**
 * Palette gốc của kít: đọc --paper/--ink literal trong :root, kể cả dạng var(--x, #hex).
 * Theo CASCADE thật (link order, khai báo sau thắng) chứ không phải "file đầu tiên thắng":
 * bản cũ lấy --paper của theme.css (#efe2c6) trong khi styles/gift.css link sau đặt #f5ecda,
 * nên `--kraft: #efe2c8` bị báo là "trùng palette" trong khi palette thật của look là #f5ecda.
 * Đây là false positive của phép đọc palette, không phải lỗi của kit.
 */
export function kitPalette(kitDir) {
  let paperHex = null;
  let inkHex = null;
  let paperFallback = null;
  let inkFallback = null;
  const pick = (text, names) => {
    let fallback = null;
    for (const name of names) {
      let direct = null;
      for (const m of text.matchAll(new RegExp(`--${name}\\s*:\\s*(#[0-9a-fA-F]{3,6})`, "g"))) {
        if (ROOT_SELECTOR_RE.test(selectorAt(text, m.index))) direct = m[1]; // khai báo sau thắng
      }
      for (const m of text.matchAll(new RegExp(`var\\(--${name}\\s*,\\s*(#[0-9a-fA-F]{3,6})`, "g"))) {
        fallback = fallback || m[1];
      }
      if (direct) return { direct, fallback };
    }
    return { direct: null, fallback };
  };
  for (const file of collectKitStylesheets(kitDir)) {
    if (/framejam-style\.css$/i.test(file)) continue;
    const text = stripCssComments(fs.readFileSync(file, "utf8"));
    const p = pick(text, ["paper", "bg", "background"]);
    const i = pick(text, ["ink", "text", "fg"]);
    if (p.direct) paperHex = p.direct;
    if (i.direct) inkHex = i.direct;
    paperFallback = paperFallback || p.fallback;
    inkFallback = inkFallback || i.fallback;
  }
  return { paperHex: paperHex || paperFallback, inkHex: inkHex || inkFallback };
}

/**
 * Tập token `--*` được dùng làm MÀU VẼ trong chính kit (var(--x) nằm trong khai báo color/background/
 * background-color/fill/stroke/-webkit-text-fill-color, tính cả index.html).
 * Dùng để bỏ token chết: `--void: #0b0b0b` không được var() nào gọi thì không tô gì cả, không thể
 * làm sai tương phản. Chỉ áp dụng khi runLint truyền ngữ cảnh; lint một chuỗi CSS đơn lẻ thì bỏ qua.
 */
export function collectPaintTokens(texts = []) {
  const out = new Set();
  for (const raw of [].concat(texts)) {
    const text = stripCssComments(raw);
    if (!text) continue;
    const props = declarationProps(text);
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) {
      const owner = props[m.index];
      if (owner && PAINT_PROPERTIES.has(String(owner).toLowerCase())) out.add(m[1]);
    }
  }
  return out;
}

export function runLint(kitIds) {
  const results = [];
  for (const kitId of kitIds) {
    let kitDir;
    try {
      kitDir = resolveKitDir(kitId);
    } catch (err) {
      results.push({ kit: kitId, error: err.message, hits: [], blindText: [] });
      continue;
    }
    const palette = kitPalette(kitDir);
    const files = collectKitStylesheets(kitDir);
    const texts = [];
    for (const file of files) {
      if (/framejam-style\.css$/i.test(file)) continue;
      texts.push(fs.readFileSync(file, "utf8"));
    }
    // index.html có thể chứa style inline dùng var(--token): tính vào ngữ cảnh "token còn sống".
    for (const htmlName of ["index.html", "index.htm"]) {
      const htmlPath = path.join(kitDir, htmlName);
      if (fs.existsSync(htmlPath)) texts.push(fs.readFileSync(htmlPath, "utf8"));
    }
    const paintTokens = collectPaintTokens(texts);
    const hits = [];
    const blindText = [];
    for (const file of files) {
      if (/framejam-style\.css$/i.test(file)) continue;
      const text = fs.readFileSync(file, "utf8");
      const found = lintLiteralPalette(text, { ...palette, paintTokens });
      for (const h of found) hits.push({ ...h, file: path.relative(kitDir, file) });
      for (const b of detectBlindTextColor(text)) blindText.push({ ...b, file: path.relative(kitDir, file) });
    }
    results.push({ kit: kitId, palette, hits, blindText });
  }
  return results;
}

/* ---------------------------------------------------------------- tổng hợp + báo cáo */

/**
 * Đếm kết luận. `extended: true` thêm `noText` + `sample` (mẫu số đạt/không đạt, đã trừ NO-TEXT).
 * Mặc định giữ đúng hợp đồng cũ (5 khoá) để caller/test cũ không vỡ; NO-TEXT không bị gộp vào noData.
 */
export function summarize(entries = [], { extended = false } = {}) {
  const out = { pass: 0, styleBroken: 0, alreadyBroken: 0, noData: 0, unmeasured: 0, total: entries.length };
  let noText = 0;
  let vanished = 0;
  for (const e of entries) {
    if (e.verdict === "PASS") out.pass++;
    else if (e.verdict === "STYLE-BROKEN") out.styleBroken++;
    else if (e.verdict === "ALREADY-BROKEN") out.alreadyBroken++;
    else if (e.verdict === "UNMEASURED") out.unmeasured++;
    else if (e.verdict === VANISHED_VERDICT) vanished++;
    else if (e.verdict === NO_TEXT_VERDICT) noText++;
    else out.noData++;
  }
  // VANISHED đếm RIÊNG, không gộp vào PASS/UNMEASURED: đây là "đo mù cấp phần tử", không phải đạt.
  // Ở chế độ cũ chỉ thêm khoá khi có ca thật để giữ đúng hợp đồng 5 khoá cho caller/test cũ.
  if (vanished || extended) out.vanished = vanished;
  if (!extended) return out;
  // NO-TEXT ra khỏi mẫu số: kit không có phần tử chữ thì không thể "đạt" hay "không đạt" tương phản.
  return { ...out, noText, sample: out.total - noText };
}

function mdCell(v) {
  return String(v ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

export function writeReports(entries, { jsonPath = REPORT_JSON, mdPath = REPORT_MD, command = "", includeLegacy = false, allowVanish = false } = {}) {
  const counted = summarize(entries, { extended: true });
  // Mẫu số đạt/không đạt: mặc định trừ nhóm NO-TEXT; --include-legacy thì tính cả nhóm đó (để nhìn nợ đo).
  const sample = includeLegacy ? counted.total : counted.sample;
  const summary = { ...counted, sample };
  const payload = {
    generatedAt: new Date().toISOString(),
    command,
    styles: DEFAULT_STYLES,
    thresholds: { normal: AA_NORMAL, large: AA_LARGE },
    includeLegacy,
    allowVanish,
    summary,
    kits: entries,
  };
  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2) + "\n");

  const broken = entries.filter((e) => e.verdict === "STYLE-BROKEN");
  const already = entries.filter((e) => e.verdict === "ALREADY-BROKEN");
  const noData = entries.filter((e) => e.verdict === "NO-DATA");
  const unmeasured = entries.filter((e) => e.verdict === "UNMEASURED");
  const vanished = entries.filter((e) => e.verdict === VANISHED_VERDICT);
  const noText = entries.filter((e) => e.verdict === NO_TEXT_VERDICT);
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
  lines.push(`| VANISHED | ${summary.vanished || 0} | Đo mù cấp phần tử: có phần tử ở lần gốc biến mất sau Style — không tính là đạt |`);
  lines.push(`| NO-TEXT | ${summary.noText} | Không có phần tử CHỮ để đo (kit không dựng chữ bằng DOM/CSS) — tách khỏi mẫu số |`);
  lines.push(`| **Tổng** | **${summary.total}** | mẫu số đạt/không đạt: **${sample}** |`);
  lines.push("");
  lines.push(
    `NO-TEXT ra khỏi mẫu số nên mẫu số đạt/không đạt là **${sample}**, không phải ${summary.total}.` +
      (includeLegacy ? " Lần này chạy với `--include-legacy`: nhóm NO-TEXT được tính vào mẫu số." : " Chạy `--include-legacy` để tính cả nhóm này vào mẫu số.")
  );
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

  if (vanished.length) {
    lines.push("## 4. Phần tử đo được ở lần gốc nhưng BIẾN MẤT sau Style (VANISHED)");
    lines.push("");
    lines.push("So DANH TÍNH phần tử (`selector` + `text`) giữa hai lần đo. Phần tử có ở lần gốc mà không còn");
    lines.push("ở lần Style nghĩa là nó bị `hyperframes validate` bỏ qua sau khi Style áp màu — thường vì");
    lines.push("`color-mix()` bị Chrome serialize thành `color(srgb …)`. Tổng số phần tử có thể chỉ tụt vài %,");
    lines.push("dưới ngưỡng 20% của UNMEASURED, nên nhóm này bắt đúng ca cổng báo PASS giả.");
    lines.push("Cờ `--allow-vanish` tắt nhóm này (quay lại hành vi trước 08/11/2026).");
    lines.push("");
    lines.push("| Kit | Style | Phần tử gốc | Phần tử sau Style | Selector | Chữ |");
    lines.push("|---|---|---|---|---|---|");
    for (const e of vanished) {
      const list = (e.vanished || []).slice(0, 8);
      if (!list.length) {
        lines.push(`| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | ${e.counts?.entriesBaseline ?? "?"} | ${e.counts?.entriesStyled ?? "?"} | ? | ? |`);
        continue;
      }
      for (const v of list) {
        lines.push(
          `| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | ${e.counts?.entriesBaseline ?? "?"} | ${e.counts?.entriesStyled ?? "?"} | \`${mdCell(v.selector)}\` | ${mdCell(v.text)} |`
        );
      }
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

  if (noText.length) {
    lines.push("## 6b. Kit không có phần tử chữ để đo (NO-TEXT)");
    lines.push("");
    lines.push("Validate chạy được nhưng không trả phần tử chữ nào (`counts.entriesBaseline = 0`):");
    lines.push("kit không dựng chữ bằng DOM/CSS nên không có gì để chấm tương phản.");
    lines.push("Nhóm này KHÔNG tính là đạt và cũng KHÔNG phải kit tương phản kém; mặc định nó ra khỏi mẫu số.");
    lines.push("");
    lines.push("| Kit | Style | Phần tử chữ đo được |");
    lines.push("|---|---|---|");
    for (const e of noText) lines.push(`| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | ${e.counts?.entriesBaseline ?? 0} |`);
    lines.push("");
  }

  lines.push("## 7. Hạn chế của phép đo");
  lines.push("");
  lines.push("- `validate` chỉ đo ở các mốc thời gian nó tự chọn, không phải mọi frame. Caption chỉ xuất hiện ngoài các mốc đó có thể lọt. Đây là lý do báo cáo ghi từng phần tử kèm `time`, không tuyên bố phủ 100% frame.");
  lines.push("- Caption \"chưa đọc tới\" được thiết kế mờ có chủ ý. Nếu ratio nằm trong khoảng 3.0–4.5, cổng ghi cảnh báo riêng (`captionWarnings`) chứ không tính là hỏng: 3.0 là ngưỡng WCAG cho chữ lớn, và caption là chữ lớn.");
  lines.push("- Kit phủ toàn khung bằng ảnh/video hoặc renderer không dựng DOM chữ sẽ ra `NO-TEXT` (không có phần tử chữ) hoặc `NO-DATA` (validate lỗi). Không được đọc là \"đã đạt\".");
  lines.push("- Màu chữ khai bằng `color-mix()`/`color()`/`lab()`/`oklch()`/`hwb()` bị Chrome serialize thành dạng hyperframes bỏ qua ⇒ phần tử đó KHÔNG được đo. `--lint` liệt kê các khai báo này ở nhóm BLIND-TEXT để không im lặng bỏ qua.");
  lines.push("- Nhóm VANISHED so `selector` + `text`. Vì `validate` tự chọn mốc thời gian, một phần tử CHỈ xuất hiện ngoài các mốc đó có thể bị báo \"biến mất\" oan. Cờ `--allow-vanish` để tắt khi nghi báo động giả; mặc định BẬT vì bỏ lọt ca đo mù nguy hiểm hơn.");
  lines.push("");
  lines.push("## 8. Lệnh tái lập");
  lines.push("");
  lines.push("```bash");
  lines.push("node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles");
  lines.push("node tools/kit-style-contrast.mjs --both-styles --jobs 3");
  lines.push("node tools/kit-style-contrast.mjs --lint");
  lines.push("node tools/kit-style-contrast.mjs --both-styles --include-legacy   # tính cả nhóm NO-TEXT vào mẫu số");
  lines.push("node tools/kit-style-contrast.mjs --both-styles --allow-vanish    # tắt nhóm VANISHED (đo mù cấp phần tử)");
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
export function mergeReportRows(entries, { jsonPath = REPORT_JSON, mdPath = REPORT_MD, command = "", includeLegacy = false, allowVanish = false } = {}) {
  const old = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, "utf8")) : { kits: [] };
  const byKey = new Map((old.kits || []).map((k) => [`${k.kit}|${k.styleId}`, k]));
  for (const e of entries) byKey.set(`${e.kit}|${e.styleId}`, e);
  const merged = [...byKey.values()].sort((a, b) => `${a.kit}|${a.styleId}`.localeCompare(`${b.kit}|${b.styleId}`));
  return writeReports(merged, {
    jsonPath,
    mdPath,
    command: command || old.command || "",
    includeLegacy: includeLegacy || !!old.includeLegacy,
    allowVanish: allowVanish || !!old.allowVanish,
  });
}

export function readReport(jsonPath = REPORT_JSON) {
  if (!fs.existsSync(jsonPath)) throw new Error(`chưa có báo cáo ${jsonPath} — chạy cổng trước rồi hãy --report`);
  return JSON.parse(fs.readFileSync(jsonPath, "utf8"));
}

/* ---------------------------------------------------------------- CLI */

function parseArgs(argv) {
  const out = { only: null, style: null, bothStyles: false, jobs: 3, lint: false, report: false, keep: false, write: false, includeLegacy: false, allowVanish: false, help: false };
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
    else if (a === "--include-legacy") out.includeLegacy = true;
    else if (a === "--allow-vanish") out.allowVanish = true;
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
        "  --lint              lint token màu literal trùng palette gốc + báo nhóm BLIND-TEXT",
        "  --report            đọc báo cáo đã có và in lại (không chạy)",
        "  --keep              giữ thư mục tạm để soi",
        "  --write             với --only: cập nhật đúng dòng vừa đo vào báo cáo đã có",
        "  --include-legacy    tính cả kit NO-TEXT (không có phần tử chữ đo được) vào mẫu số",
        "  --allow-vanish      TẮT nhóm VANISHED (đo mù cấp phần tử) — quay lại hành vi trước 08/11/2026",
        "",
        "Nhãn NO-TEXT: kit không dựng chữ bằng DOM/CSS nên không có phần tử chữ để đo. Nhóm này ra",
        "khỏi mẫu số đạt/không đạt (không tính là đạt, cũng không phải kit tương phản kém);",
        "chỉ tính vào mẫu số khi có --include-legacy.",
        "",
        "Nhãn VANISHED (đo mù cấp phần tử, KHÔNG tính là đạt): so danh tính phần tử (selector + text)",
        "giữa lần đo gốc và lần áp Style. Phần tử có ở lần gốc mà biến mất sau Style thường do",
        "color-mix() bị Chrome serialize thành color(srgb …) và hyperframes bỏ qua. Ca thật: kit farm,",
        "`.cta`, 25 -> 24 phần tử (-4%) nên ngưỡng tụt 20% của UNMEASURED bỏ lọt, tương phản thật ~2.1.",
        "Dùng --allow-vanish để tắt nhóm này khi nghi báo động giả.",
        "",
        "Nhóm BLIND-TEXT (chỉ để báo, KHÔNG đổi exit code): khai báo màu CHỮ dùng color-mix()/color()/",
        "lab()/oklch()/hwb() nên hyperframes bỏ qua ⇒ phần tử đó không được đo (đo mù im lặng).",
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
    for (const e of report.kits) {
      process.stdout.write(formatRow(e) + "\n");
      if (e.verdict === NO_TEXT_VERDICT && e.reason) process.stdout.write(`   lý do: ${e.reason}\n`);
      for (const v of (e.vanished || []).slice(0, 8)) process.stdout.write(`   biến mất: ${v.selector} "${v.text}"\n`);
    }
    // Tổng kết đọc từ JSON có sẵn; entry cũ (sinh trước khi có NO-TEXT) vẫn đọc được.
    const summary = summarize(report.kits, { extended: true });
    const sample = args.includeLegacy ? summary.total : summary.sample;
    process.stdout.write(`\n${JSON.stringify({ ...summary, sample })}\n`);
    if (summary.noText) {
      process.stdout.write(
        `NO-TEXT: ${summary.noText} dòng không có phần tử chữ để đo — mặc định ra khỏi mẫu số (mẫu số ${sample}/${summary.total}).\n`
      );
    } else {
      // Báo cáo sinh trước khi có nhãn NO-TEXT: các dòng NO-DATA không có lỗi mà entriesBaseline = 0
      // nhiều khả năng chính là NO-TEXT. Không tự sửa số liệu, chỉ nhắc quét lại.
      const legacyish = report.kits.filter((e) => e.verdict === "NO-DATA" && !(e.errors || []).length && (e.counts?.entriesBaseline ?? -1) === 0);
      if (legacyish.length) {
        process.stdout.write(`báo cáo cũ: ${legacyish.length} dòng NO-DATA có entriesBaseline = 0 nhiều khả năng là NO-TEXT — chạy lại quét để phân loại lại.\n`);
      }
    }
    return report.summary.styleBroken > 0 || (report.summary.unmeasured || 0) > 0 || (report.summary.vanished || 0) > 0 ? 1 : 0;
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
    // BLIND-TEXT: khai báo màu CHỮ mà hyperframes không đo được. CHỈ BÁO CÁO, không tính vi phạm,
    // không đổi exit code: đây là lỗ hổng của phép đo, không phải lỗi tương phản đã chứng minh.
    const blind = results.filter((r) => (r.blindText || []).length > 0);
    process.stdout.write(`\nmàu chữ đo mù: ${blind.length}/${results.length} kit có khai báo màu chữ không đo được (color-mix/color/lab/oklch/hwb)\n`);
    for (const r of blind) {
      process.stdout.write(`\n${String(r.blindText.length).padStart(2)}  ${r.kit}\n`);
      for (const b of r.blindText.slice(0, 8)) {
        process.stdout.write(`      ${b.file}:${b.line}  ${b.prop}: ${b.value}${b.selector ? `   [${b.selector}]` : ""}\n`);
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
      const r = await runKit(t.kit, { styleId: t.styleId, keepTmp: args.keep, allowVanish: args.allowVanish });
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
      if (e.verdict === NO_TEXT_VERDICT && e.reason) process.stdout.write(`   lý do: ${e.reason}\n`);
      if (e.verdict === VANISHED_VERDICT && e.reason) process.stdout.write(`   lý do: ${e.reason}\n`);
      for (const v of (e.vanished || []).slice(0, 12)) {
        process.stdout.write(`   biến mất: ${v.selector} "${v.text}" (lần gốc đo được, lần Style không còn)\n`);
      }
      for (const err of e.errors) process.stdout.write(`   lỗi: ${err}\n`);
    }
    if (args.write) {
      const { summary } = mergeReportRows(entries, {
        command: `node tools/kit-style-contrast.mjs ${process.argv.slice(2).join(" ")}`.trim(),
        includeLegacy: args.includeLegacy,
        allowVanish: args.allowVanish,
      });
      process.stdout.write(`\nđã cập nhật báo cáo: ${JSON.stringify(summary)}\n`);
    }
    return entries.every((e) => e.verdict === "PASS") ? 0 : 1;
  }

  const { summary } = writeReports(entries, {
    command: `node tools/kit-style-contrast.mjs ${process.argv.slice(2).join(" ")}`.trim(),
    includeLegacy: args.includeLegacy,
    allowVanish: args.allowVanish,
  });
  process.stdout.write(`\n${JSON.stringify(summary)}\n`);
  process.stdout.write(`báo cáo: ${path.relative(WORKSPACE, REPORT_JSON)} · ${path.relative(WORKSPACE, REPORT_MD)}\n`);
  return summary.styleBroken > 0 || summary.unmeasured > 0 || (summary.vanished || 0) > 0 ? 1 : 0;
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
