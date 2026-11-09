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
//   SURFACE-STUCK  — Style tối đã làm nền tối (biến giữ vai trò NỀN có L < 60) nhưng còn KHỐI
//                    (diện tích >= 2000px², CẢ HAI chiều >= 16px) có computed background-color gần trắng tuyệt đối
//                    (cả 3 kênh >= 235). Đây là nợ audit v12 mục c: card `#fff` cứng không đi qua
//                    --surface nên vẫn trắng chói giữa nền tối. Tính vào exit code như STYLE-BROKEN;
//                    cờ --allow-surface-stuck tắt nhóm này khi nghi báo động giả.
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
import { createRequire } from "node:module";
import zlib from "node:zlib";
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
export const SURFACE_STUCK_VERDICT = "SURFACE-STUCK";
export const ALL_VERDICTS = [...CONTRAST_VERDICTS, NO_TEXT_VERDICT, VANISHED_VERDICT, SURFACE_STUCK_VERDICT];
export const DEFAULT_STYLES = { dark: "midnight-launch", light: "mono-changelog" };
export const AA_NORMAL = 4.5;
export const AA_LARGE = 3.0;
// Độ phủ tối thiểu của lớp đo chữ: unmeasured/samples > ngưỡng này thì kit KHÔNG được PASS.
// Hạ từ 20% xuống 5% sau khi có PIXEL PLATE: nền gradient/ảnh/texture pseudo-element đã đo được bằng
// pixel, nên phần còn UNMEASURED phải rất nhỏ mới được coi là "đã đo".
export const TEXT_MAX_UNMEASURED_RATIO = 0.05;

// SURFACE-STUCK (audit v12 mục c): Style tối đã làm nền tối nhưng khối card/panel/tile vẫn giữ
// background-color gần trắng tuyệt đối (literal #fff cứng, không đi qua --surface/--paper), nên
// một khối trắng chói nằm giữa nền tối. Ngưỡng đo (không được nới khi chưa có ca thật):
//   - SURFACE_WHITE_MIN = 235: cả 3 kênh R,G,B đều >= 235 (0–255) mới coi là "gần trắng tuyệt đối".
//   - SURFACE_MIN_AREA = 2000 px²: chỉ xét KHỐI có diện tích đáng kể; chấm/nhãn nhỏ không tính.
//   - SURFACE_DARK_L = 60: nền sau Style phải TỐI theo độ sáng tương đối L (thang 0–100, công thức
//     WCAG: chuẩn hoá kênh 0–1, c = c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4,
//     L = (0.2126*R + 0.7152*G + 0.0722*B) * 100). L >= 60 thì Style không phải Style tối ⇒ không báo.
export const SURFACE_WHITE_MIN = 235;
export const SURFACE_MIN_AREA = 2000;
export const SURFACE_DARK_L = 60;
export const SURFACE_MIN_ALPHA = 0.5;
// Khối phải THẬT SỰ NHÌN THẤY: flash/fade chuyển cảnh giữ `opacity: 0` lúc nghỉ nên nền trắng của
// chúng không bao giờ hiện thành "card trắng chói". Bỏ phần tử có độ mờ hiệu dụng (tích opacity của
// chính nó + tổ tiên) dưới ngưỡng này; đây là lọc HIỂN THỊ, không phải nới ngưỡng trắng/diện tích.
export const SURFACE_MIN_VISIBLE_OPACITY = 0.05;
// Khối phải có CẢ HAI CHIỀU đủ lớn: vạch lưới 1px×2000px hay thanh tiến trình 1080×6px đều vượt ngưỡng
// DIỆN TÍCH 2000px² nhưng không phải "nền khối" (chúng là đường kẻ/thanh mảnh, nền trắng ở đó là màu
// mực theo thiết kế). Vì vậy đo thêm cạnh nhỏ nhất: min(width, height) >= 16px.
export const SURFACE_MIN_SIDE = 16;
export const SURFACE_REPORT_JSON = path.join(WORKSPACE, "sokinl-ai", "docs", "KIT-SURFACE-STUCK.json");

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

/* ---------------------------------------------------------------- SURFACE-STUCK (nền khối cứng) */

/**
 * Đọc một chuỗi màu computed của Chrome thành `{ r, g, b, a }` (0–255 cho kênh).
 * Nhận: `rgb()/rgba()` (dấu phẩy hoặc khoảng trắng + `/ alpha`), `color(srgb r g b / a)` (dạng Chrome
 * serialize `color-mix()`), hex 3/6, `transparent`/rỗng. Không đọc được ⇒ null (nơi gọi bỏ qua phần tử,
 * không tự coi là trắng).
 */
export function parseColor(value) {
  const raw = String(value ?? "").trim();
  if (!raw || /^transparent$/i.test(raw)) return null;
  const hex = raw.match(/^#([0-9a-fA-F]{3,8})$/);
  if (hex) {
    const h = hex[1];
    const expand = (s) => parseInt(s.length === 1 ? s + s : s, 16);
    if (h.length === 3 || h.length === 4) {
      return { r: expand(h[0]), g: expand(h[1]), b: expand(h[2]), a: h.length === 4 ? expand(h[3]) / 255 : 1 };
    }
    if (h.length === 6 || h.length === 8) {
      return {
        r: parseInt(h.slice(0, 2), 16),
        g: parseInt(h.slice(2, 4), 16),
        b: parseInt(h.slice(4, 6), 16),
        a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
      };
    }
    return null;
  }
  const rgb = raw.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (parts.length < 3 || !parts.slice(0, 3).every((v) => Number.isFinite(v))) return null;
    const a = parts.length > 3 && Number.isFinite(parts[3]) ? parts[3] : 1;
    return { r: parts[0], g: parts[1], b: parts[2], a };
  }
  const srgb = raw.match(/^color\(\s*srgb\s+([^)]+)\)$/i);
  if (srgb) {
    const parts = srgb[1].split(/[\s/]+/).filter(Boolean).map(Number);
    if (parts.length < 3 || !parts.slice(0, 3).every((v) => Number.isFinite(v))) return null;
    const a = parts.length > 3 && Number.isFinite(parts[3]) ? parts[3] : 1;
    return { r: parts[0] * 255, g: parts[1] * 255, b: parts[2] * 255, a };
  }
  return null;
}

/**
 * Độ sáng tương đối L theo công thức WCAG, thang 0–100 (để so ngưỡng SURFACE_DARK_L = 60).
 * Ghi rõ công thức trong code vì spec yêu cầu: chuẩn hoá kênh về 0–1, gamma-expand
 * c = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ^ 2.4, rồi
 * L = (0.2126*R + 0.7152*G + 0.0722*B) * 100.
 */
export function relativeLuminance100(color) {
  const c = color || {};
  const linear = (v) => {
    const n = Math.max(0, Math.min(255, Number(v) || 0)) / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  };
  return (0.2126 * linear(c.r) + 0.7152 * linear(c.g) + 0.0722 * linear(c.b)) * 100;
}

/** Khối có nền "gần trắng tuyệt đối": cả 3 kênh >= SURFACE_WHITE_MIN và không phải lớp phủ trong suốt. */
export function isNearWhiteSurface(color) {
  if (!color) return false;
  const alpha = color.a === undefined ? 1 : Number(color.a);
  if (!Number.isFinite(alpha) || alpha < SURFACE_MIN_ALPHA) return false;
  return color.r >= SURFACE_WHITE_MIN && color.g >= SURFACE_WHITE_MIN && color.b >= SURFACE_WHITE_MIN;
}

/**
 * Có phải "khối nền" đúng nghĩa? PHẢI đủ CẢ BA:
 *  - diện tích >= SURFACE_MIN_AREA (2000px²),
 *  - có số đo HAI CHIỀU (thiếu width/height ⇒ không kết luận được hình dạng ⇒ không phải khối),
 *  - min(width, height) >= SURFACE_MIN_SIDE (16px): loại vạch 1×2000px và thanh 1080×6px.
 */
export function isBlockLike(block = {}) {
  const area = Number(block.area);
  const width = Number(block.width);
  const height = Number(block.height);
  if (!Number.isFinite(area) || area < SURFACE_MIN_AREA) return false;
  if (!Number.isFinite(width) || !Number.isFinite(height)) return false;
  return Math.min(width, height) >= SURFACE_MIN_SIDE;
}

/**
 * Lọc danh sách khối đo được thành các ca SURFACE-STUCK.
 * Điều kiện: (1) Style đã tối thật (probe.dark = biến giữ vai trò NỀN có L < SURFACE_DARK_L),
 * (2) là KHỐI theo `isBlockLike` (diện tích + cả hai chiều), (3) computed background-color gần trắng.
 * `--allow-surface-stuck` (allowSurfaceStuck) ⇒ trả rỗng, đúng hành vi trước khi có nhóm này.
 * Probe lỗi (probe.ok = false) ⇒ trả rỗng và nơi gọi ghi lỗi vào `errors`, KHÔNG tự coi là đạt.
 */
export function surfaceStuckElements(probe = null, { allowSurfaceStuck = false } = {}) {
  if (allowSurfaceStuck) return [];
  if (!probe || !probe.ok || !probe.dark) return [];
  const blocks = Array.isArray(probe.blocks) ? probe.blocks : [];
  return blocks
    .filter((b) => isBlockLike(b) && isNearWhiteSurface(parseColor(b.bg)))
    // Lọc HIỂN THỊ: khối opacity 0 (flash/fade chuyển cảnh) không phải card trắng chói đang thấy.
    .filter((b) => b.opacity === undefined || !(Number(b.opacity) < SURFACE_MIN_VISIBLE_OPACITY))
    .map((b) => ({
      selector: String(b.selector || ""),
      bg: String(b.bg || ""),
      area: Number(b.area) || 0,
      width: Number(b.width),
      height: Number(b.height),
      ...(b.opacity !== undefined ? { opacity: Number(b.opacity) } : {}),
      ...(b.text ? { text: String(b.text).slice(0, 80) } : {}),
    }));
}

/* ------------------------------------------------- màu chữ ĐO ĐƯỢC (getComputedStyle) */

// Vì sao có lớp đo này: `hyperframes validate` chỉ nhận `rgb()/rgba()` cho `color`/`fill`, nên khai báo
// `color-mix()` (Chrome serialize thành `color(srgb …)`) biến khỏi danh sách đo ⇒ cổng mù im lặng
// (nhóm BLIND-TEXT ở `--lint`). `getComputedStyle(el).color` trả màu ĐÃ TÍNH, luôn đọc được. Vì vậy
// lượt mở Chrome sẵn có (xem `probeSurfaces`) thu thêm mẫu chữ, rồi phần thuần Node dưới đây tự tính
// WCAG: 4.5 cho chữ thường, 3.0 cho chữ lớn (>= 24px, hoặc >= 18.66px + weight >= 700).
// Không đo được (nền gradient/ảnh, cỡ chữ lạ, màu không parse được) ⇒ `ok: false` = UNMEASURED, KHÔNG
// bao giờ là PASS. Đây là điều kiện để BLIND-TEXT 0/52 có nghĩa: mọi khai báo đều có đường đo.
export const TEXT_LARGE_MIN_PX = 24;
export const TEXT_LARGE_BOLD_MIN_PX = 18.66;
export const TEXT_LARGE_BOLD_MIN_WEIGHT = 700;
/** Nền canvas mặc định của trình duyệt là trắng: dùng làm đáy khi html/body đều trong suốt. */
const CANVAS_WHITE = { r: 255, g: 255, b: 255, a: 1 };
const TRANSPARENT_RE = /^rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/;

/** Đọc `font-size` computed (luôn là px với phần tử hiển thị) → số px; đơn vị khác ⇒ null. */
export function parseFontSizePx(value) {
  const raw = String(value ?? "").trim();
  const m = raw.match(/^([\d.]+)\s*px$/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Đọc `font-weight` computed (`normal`/`bold`/số) → số; không đọc được ⇒ null. */
export function parseFontWeight(value) {
  const raw = String(value ?? "").trim().toLowerCase();
  if (!raw) return null;
  if (raw === "normal") return 400;
  if (raw === "bold") return 700;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** WCAG: chữ lớn khi >= 24px, hoặc >= 18.66px với weight >= 700. Không đọc được cỡ ⇒ false. */
export function isLargeText(fontSizePx, fontWeight) {
  const size = Number(fontSizePx);
  if (!Number.isFinite(size) || size <= 0) return false;
  if (size >= TEXT_LARGE_MIN_PX) return true;
  const weight = parseFontWeight(fontWeight);
  return weight !== null && weight >= TEXT_LARGE_BOLD_MIN_WEIGHT && size >= TEXT_LARGE_BOLD_MIN_PX;
}

/** Ghép `fg` (có thể trong suốt) LÊN `bg` (coi như đáy) → màu đục sau khi blend alpha. */
export function compositeColorOver(fg, bg) {
  const f = fg || { r: 0, g: 0, b: 0, a: 0 };
  const b = bg || CANVAS_WHITE;
  const fa = Math.max(0, Math.min(1, f.a === undefined ? 1 : Number(f.a)));
  const ba = Math.max(0, Math.min(1, b.a === undefined ? 1 : Number(b.a)));
  const a = fa + ba * (1 - fa);
  if (!(a > 0)) return { r: 0, g: 0, b: 0, a: 0 };
  const mix = (fc, bc) => (fc * fa + bc * ba * (1 - fa)) / a;
  return { r: mix(f.r, b.r), g: mix(f.g, b.g), b: mix(f.b, b.b), a };
}

/** Tỉ lệ tương phản WCAG giữa 2 màu đục (0–255), công thức (L1+0.05)/(L2+0.05). */
export function contrastRatio(a, b) {
  const la = relativeLuminance100(a) / 100;
  const lb = relativeLuminance100(b) / 100;
  const light = Math.max(la, lb);
  const dark = Math.min(la, lb);
  return (light + 0.05) / (dark + 0.05);
}

/** Màu chữ thật của phần tử: SVG `<text>` dùng `fill`, HTML dùng `-webkit-text-fill-color` → `color`. */
function textPaintValue(sample = {}) {
  const tag = String(sample.tag || "").toLowerCase();
  const svgText = sample.svgText === true || tag === "text" || tag === "tspan" || tag === "textpath";
  if (svgText) {
    const fill = String(sample.fill ?? "").trim();
    if (fill && !/^none$/i.test(fill) && !/^currentcolor$/i.test(fill)) return { value: fill, source: "fill" };
  }
  const textFill = String(sample.textFillColor ?? "").trim();
  if (textFill && !/^currentcolor$/i.test(textFill) && !TRANSPARENT_RE.test(textFill)) {
    return { value: textFill, source: "-webkit-text-fill-color" };
  }
  return { value: String(sample.color ?? "").trim(), source: "color" };
}

/** Đáy canvas mặc định là trắng khi cả html lẫn body đều trong suốt (quy ước của trình duyệt). */
const CANVAS_FALLBACK = { r: 255, g: 255, b: 255, a: 1 };
const MEDIA_TAGS = new Set(["img", "video", "canvas", "iframe", "svg", "picture", "object", "embed"]);
/** Sai số cho phép giữa các điểm lấy mẫu trên cùng một vùng chữ (kênh 0–255). */
export const PAINT_POINT_TOLERANCE = 8;

function isTransparentColor(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return true;
  if (/^transparent$/i.test(raw)) return true;
  if (/^rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/i.test(raw)) return true;
  return false;
}

function layerOpacity(layer = {}) {
  const raw = Number(layer?.opacity);
  return Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 1;
}

/** Lớp có VẼ lên pixel không: opacity hiệu dụng 0 thì không vẽ gì (layer fade/flash lúc nghỉ). */
function layerHasPaint(layer = {}) {
  if (layerOpacity(layer) <= 0) return false;
  const image = String(layer?.image ?? "none").trim();
  if (image && !/^none$/i.test(image)) return true;
  if (isTransparentColor(layer?.color)) return false;
  const color = parseColor(layer?.color);
  if (!color) return true; // giá trị lạ: coi như có vẽ, không được bỏ qua
  return (color.a === undefined ? 1 : color.a) > 0;
}

/**
 * Ghép nền theo ĐÚNG THỨ TỰ SƠN từ bằng chứng `paintPoints` do Chrome thu bằng
 * `document.elementsFromPoint()` (trả về thứ tự TRƯỚC→SAU: phần tử vẽ trên cùng đứng trước).
 *
 * Vì sao phải làm thế này (bug audit 2026-11-08 phát hiện): bản trước chỉ đi lên tổ tiên và
 * short-circuit ở tổ tiên ĐỤC đầu tiên, nên bỏ qua mọi lớp SIBLING/overlay vẽ giữa tổ tiên đó và
 * chữ (vd `#glow` radial-gradient tối nằm trên `#stage-bg` sáng). Kết quả: PASS giả (16.67 trong khi
 * pixel thật 1.09) và FAIL giả ở chiều ngược lại.
 *
 * Quy tắc:
 *  - mảng `layers` là thứ tự SƠN trước→sau; ghép từ CUỐI về `idx` (html → body → … → chính phần tử chữ)
 *    trên nền trắng mặc định;
 *  - lớp nào có ảnh/gradient/media, hoặc `mix-blend-mode` khác normal, hoặc không parse được màu ⇒
 *    `ok:false` (UNMEASURED), KHÔNG đoán trắng;
 *  - có lớp CÓ VẼ nằm TRƯỚC chữ (overlay/vignette phủ lên chữ) ⇒ UNMEASURED;
 *  - có lớp `pointer-events:none` (elementsFromPoint không thấy) có vẽ trong vùng chữ ⇒ UNMEASURED;
 *  - nhiều điểm lấy mẫu lệch nhau quá PAINT_POINT_TOLERANCE ⇒ UNMEASURED (nền không đồng nhất).
 */
export function resolvePaintBackground(sample = {}) {
  const points = Array.isArray(sample?.paintPoints) ? sample.paintPoints : null;
  if (!points || !points.length) return { ok: false, reason: "không có dữ liệu thứ tự sơn (paint stack)" };
  const colors = [];
  for (const point of points) {
    const layers = Array.isArray(point?.layers) ? point.layers : [];
    const idx = Number(point?.idx);
    if (!Number.isFinite(idx) || idx < 0) {
      return { ok: false, reason: "không xác định được phần tử chữ trong thứ tự sơn" };
    }
    if (point?.unknownOverlay) {
      return { ok: false, reason: "có lớp vẽ pointer-events:none trong vùng chữ (không đọc được nền)" };
    }
    // Chuỗi phía sau chữ, gần→xa (idx = chính phần tử chữ).
    const behind = layers.slice(Math.min(idx, layers.length));
    // Lớp ĐỤC gần chữ nhất chặn mọi lớp xa hơn: chỉ lớp gần hơn nó (index nhỏ hơn) mới ảnh hưởng pixel.
    let solidAt = -1;
    for (let i = 0; i < behind.length; i += 1) {
      const layer = behind[i];
      if (!layer) continue;
      const opacity = layerOpacity(layer);
      if (opacity <= 0) continue;
      const tag = String(layer.tag || "").toLowerCase();
      const image = String(layer.image ?? "none").trim();
      if (layer.media === true || MEDIA_TAGS.has(tag)) continue; // không đục được
      if (image && !/^none$/i.test(image)) continue;
      const color = parseColor(layer.color);
      if (!color) continue;
      const alpha = (color.a === undefined ? 1 : color.a) * opacity;
      if (alpha >= 1) {
        solidAt = i;
        break;
      }
    }
    const visible = solidAt >= 0 ? behind.slice(0, solidAt + 1) : behind;
    let base = CANVAS_FALLBACK;
    // Ghép BACK-TO-FRONT: từ lớp xa nhất trong `visible` về lớp gần chữ nhất.
    for (let i = visible.length - 1; i >= 0; i -= 1) {
      const layer = visible[i];
      if (!layer) continue;
      const opacity = layerOpacity(layer);
      if (opacity <= 0) continue;
      const blend = String(layer.blend || "normal");
      if (blend !== "normal") return { ok: false, reason: `nền dùng mix-blend-mode:${blend}` };
      const tag = String(layer.tag || "").toLowerCase();
      if (layer.media === true || MEDIA_TAGS.has(tag)) {
        return { ok: false, reason: "nền có ảnh/video/canvas/svg (không ghép được màu sau chữ)" };
      }
      const image = String(layer.image ?? "none").trim();
      if (image && !/^none$/i.test(image)) {
        return { ok: false, reason: "nền có gradient/ảnh (không ghép được màu sau chữ)" };
      }
      if (isTransparentColor(layer.color)) continue; // lớp không vẽ gì
      const color = parseColor(layer.color);
      if (!color) return { ok: false, reason: `không đọc được màu nền "${String(layer.color ?? "")}"` };
      const alpha = (color.a === undefined ? 1 : color.a) * opacity;
      if (alpha > 0) base = compositeColorOver({ ...color, a: alpha }, base);
    }
    colors.push(base);
  }
  const first = colors[0];
  for (const c of colors.slice(1)) {
    if (
      Math.abs(c.r - first.r) > PAINT_POINT_TOLERANCE ||
      Math.abs(c.g - first.g) > PAINT_POINT_TOLERANCE ||
      Math.abs(c.b - first.b) > PAINT_POINT_TOLERANCE
    ) {
      return { ok: false, reason: "nền không đồng nhất dưới chữ (các điểm lấy mẫu lệch màu)" };
    }
  }
  return { ok: true, color: first, points: colors.length, bgSource: "paint-stack" };
}

/**
 * Ghép nền cho mẫu KHÔNG có `paintPoints` (dữ liệu cũ/tổng hợp tay). Chỉ chấp nhận khi mọi lớp nằm
 * trên một chuỗi TỔ TIÊN duy nhất; có lớp sibling (`behindLayers`) mà không có thứ tự sơn thật ⇒
 * UNMEASURED, vì không thể biết lớp nào đè lớp nào.
 */
function resolveLegacyBackground(sample = {}) {
  const behindLayers = Array.isArray(sample.behindLayers) ? sample.behindLayers : [];
  if (behindLayers.length) {
    return { ok: false, reason: "có lớp sibling phía sau chữ nhưng thiếu thứ tự sơn (paint stack)" };
  }
  const ancestorLayers = Array.isArray(sample.backgroundLayers) ? sample.backgroundLayers : [];
  const hasCanvas = !!(sample.canvas && (sample.canvas.html || sample.canvas.body));
  if (!ancestorLayers.length && !hasCanvas) {
    return { ok: false, reason: "không có dữ liệu nền (thiếu paint stack)" };
  }
  let base = CANVAS_FALLBACK;
  // ancestorLayers là gần→xa; đảo lại để ghép xa→gần.
  for (let i = ancestorLayers.length - 1; i >= 0; i -= 1) {
    const layer = ancestorLayers[i];
    const image = String(layer?.image ?? "none").trim();
    if (image && !/^none$/i.test(image)) return { ok: false, reason: "nền có gradient/ảnh (không ghép được màu sau chữ)" };
    if (isTransparentColor(layer?.color)) continue;
    const color = parseColor(layer?.color);
    if (!color) return { ok: false, reason: `không đọc được màu nền "${String(layer?.color ?? "")}"` };
    const opacity = Number.isFinite(Number(layer?.opacity)) ? Math.max(0, Math.min(1, Number(layer.opacity))) : 1;
    const alpha = (color.a === undefined ? 1 : color.a) * opacity;
    if (alpha > 0) base = compositeColorOver({ ...color, a: alpha }, base);
  }
  const canvas = sample.canvas || {};
  const htmlBg = parseColor(canvas.html);
  const bodyBg = parseColor(canvas.body);
  if (htmlBg && (htmlBg.a === undefined ? 1 : htmlBg.a) >= 1) base = compositeColorOver(base, htmlBg);
  else if (bodyBg && (bodyBg.a === undefined ? 1 : bodyBg.a) >= 1) base = compositeColorOver(base, bodyBg);
  return { ok: true, color: base, points: 0, bgSource: "layer" };
}

function resolveBackground(sample = {}) {
  if (Array.isArray(sample?.paintPoints) && sample.paintPoints.length) return resolvePaintBackground(sample);
  if (sample?.unknownOverlay === true) {
    return { ok: false, reason: "có lớp vẽ pointer-events:none trong vùng chữ (không đọc được nền)" };
  }
  return resolveLegacyBackground(sample);
}

/**
 * Tầng vẽ NẰM TRÊN chữ (vignette/fade/grain...). Cần biết vì pixel người xem thấy là màu chữ/nền
 * đã bị các lớp này phủ lên. Trả `{ ok, layers, covered }`:
 *  - `ok:false` khi lớp phủ là ảnh/media hoặc màu không parse được (không tính được),
 *  - `covered >= 0,98` ⇒ chữ bị phủ kín, không còn gì để chấm (nơi gọi xếp `skipped`),
 *  - `layers` là chuỗi lớp (gần chữ → trên cùng) để ghép lên cả màu chữ lẫn màu nền.
 */
export function resolvePaintAbove(point = {}) {
  const layers = Array.isArray(point?.layers) ? point.layers : [];
  const idx = Number(point?.idx);
  if (!Number.isFinite(idx) || idx <= 0) return { ok: true, layers: [], covered: 0 };
  const chain = [];
  let covered = 0;
  for (let i = Math.min(idx, layers.length) - 1; i >= 0; i -= 1) {
    const layer = layers[i];
    if (!layer || layer.insideText) continue;
    const opacity = layerOpacity(layer);
    if (opacity <= 0) continue;
    const tag = String(layer.tag || "").toLowerCase();
    if (layer.media === true || MEDIA_TAGS.has(tag)) {
      return { ok: false, reason: "có lớp ảnh/video phía trên chữ" };
    }
    const image = String(layer.image ?? "none").trim();
    if (image && !/^none$/i.test(image)) {
      return { ok: false, reason: "có lớp gradient phía trên chữ" };
    }
    if (isTransparentColor(layer.color)) continue;
    const color = parseColor(layer.color);
    if (!color) return { ok: false, reason: `không đọc được màu lớp phủ "${String(layer.color ?? "")}"` };
    const a = (color.a === undefined ? 1 : color.a) * opacity;
    if (a > 0) {
      chain.push({ ...color, a });
      covered = a + covered * (1 - a);
      // Chữ đã bị phủ KÍN: các lớp xa hơn không còn ảnh hưởng, khỏi xét tiếp.
      if (covered >= 0.999) break;
    }
  }
  return { ok: true, layers: chain, covered };
}

/**
 * Đo MỘT mẫu chữ do Chrome thu (xem `probeSurfaces`): trả
 *  - `{ ok: true, ratio, large, threshold, passes, fg, bg, bgSource, bgPoints }` khi đo được,
 *  - `{ ok: false, skipped: true, reason }` khi phần tử không hiển thị / chữ trong suốt (không tính),
 *  - `{ ok: false, reason }` khi KHÔNG đo được (nền gradient/ảnh/media/overlay, cỡ chữ lạ…) — luôn là
 *    UNMEASURED, không bao giờ PASS.
 * Ngưỡng KHÔNG được nới: chữ thường 4.5, chữ lớn 3.0.
 */
/** Đường đo bằng COMPUTED STYLE (thứ tự sơn + overlay phía trên). */
function resolveComputedPath(sample = {}, ctx = {}) {
  const above = ctx.above;
  if (above && above.ok && above.covered >= 0.98) {
    return { ok: false, skipped: true, reason: "chữ bị lớp phủ che ở mốc đo" };
  }
  const bg = resolveBackground(sample);
  if (!bg.ok) return { ok: false, reason: above && !above.ok ? above.reason : bg.reason };
  if (above && !above.ok) return { ok: false, reason: above.reason };
  let fg = compositeColorOver({ ...ctx.fgColor, a: ctx.fgAlpha }, bg.color);
  let bgColor = bg.color;
  for (const layer of (above?.layers || [])) {
    fg = compositeColorOver(layer, fg);
    bgColor = compositeColorOver(layer, bgColor);
  }
  const ratio = contrastRatio(fg, bgColor);
  return {
    ok: true,
    ratio,
    passes: ratio >= ctx.threshold,
    fg,
    bg: bgColor,
    overlayCoverage: Math.round((above?.covered || 0) * 1000) / 1000,
    bgSource: bg.bgSource || "layer",
    bgPoints: bg.points || 0,
  };
}

/**
 * Đường đo bằng PIXEL PLATE (ảnh chụp): nền thật = cụm màu trên ảnh B, màu chữ thật = cụm màu
 * pixel đổi giữa ảnh A và B. Chấm TẤT CẢ cụm nền × các cụm chữ, lấy ratio XẤU NHẤT.
 */
function resolvePixelPath(sample = {}, ctx = {}) {
  const invisible = sample?.pixelInvisible === true;
  // Chữ không hiện vì bị lớp phủ KÍN ⇒ không chấm. Nhưng nếu chữ trùng màu nền (không có lớp phủ
  // kín) thì đó là tương phản 1.00 = FAIL thật (audit v3 repro j3), nên vẫn đo tiếp.
  if (invisible && ctx.above?.ok && ctx.above.covered >= 0.98) {
    return { ok: false, skipped: true, reason: "chữ bị lớp phủ kín ở mốc đo" };
  }
  const clusters = Array.isArray(sample?.pixelBg) ? sample.pixelBg : null;
  if (!clusters || !clusters.length) return { ok: false, reason: "chưa có dữ liệu pixel-plate" };
  let fgPlate = compositeColorOver({ ...ctx.fgColor, a: ctx.fgAlpha }, CANVAS_FALLBACK);
  if (ctx.above?.ok) for (const layer of ctx.above.layers) fgPlate = compositeColorOver(layer, fgPlate);
  // MÀU CHỮ: ưu tiên "core mode" đọc từ ảnh A (đã bỏ anti-alias/erode) — audit v3 fix 1: không lấy
  // cụm chữ xấu nhất (nền/viền/overlay) làm màu chữ. Chỉ fallback màu computed khi không có dữ liệu.
  const fgCandidates = [];
  if (invisible) fgCandidates.push({ color: fgPlate, share: 1 });
  if (sample?.fgCore && Number.isFinite(sample.fgCore.r)) {
    fgCandidates.push({ color: { r: sample.fgCore.r, g: sample.fgCore.g, b: sample.fgCore.b, a: 1 }, share: Number(sample.fgCore.share) || 0 });
  } else if (Array.isArray(sample?.pixelFg) && sample.pixelFg.length) {
    const mode = sample.pixelFg.reduce((w, c) => (!w || c.share > w.share ? c : w), null);
    fgCandidates.push({ color: { r: mode.r, g: mode.g, b: mode.b, a: 1 }, share: Number(mode.share) || 0 });
  } else if (ctx.above?.ok) {
    fgCandidates.push({ color: fgPlate, share: 1 });
  }
  if (!fgCandidates.length && invisible) fgCandidates.push({ color: fgPlate, share: 1 });
  if (!fgCandidates.length) return { ok: false, reason: ctx.above?.reason || "không đọc được màu chữ đã hiện" };
  const fg = fgCandidates[0].color;
  let worst = null;
  for (const c of clusters) {
    const clusterColor = { r: c.r, g: c.g, b: c.b, a: 1 };
    const ratio = contrastRatio(fg, clusterColor);
    if (!worst || ratio < worst.ratio) worst = { ratio, bg: clusterColor, share: c.share };
  }
  const overlayFlag = ctx.overlayAbove === true;
  return {
    ok: true,
    ratio: worst.ratio,
    passes: worst.ratio >= ctx.threshold,
    fg,
    bg: worst.bg,
    bgSource: "pixel-plate",
    bgPoints: clusters.length,
    bgPixel: `rgb(${Math.round(worst.bg.r)}, ${Math.round(worst.bg.g)}, ${Math.round(worst.bg.b)})`,
    bgPixelShare: Math.round((Number(worst.share) || 0) * 1000) / 1000,
    fgPixel: `rgb(${Math.round(fg.r)}, ${Math.round(fg.g)}, ${Math.round(fg.b)})`,
    fgPixelShare: Math.round((Number(fgCandidates[0].share) || 0) * 1000) / 1000,
    fgCompositedByOverlay: overlayFlag,
    ...(invisible ? { textInvisible: true, invisibleReason: "A–B không đổi: chữ không tách được khỏi nền" } : {}),
    ...(sample?.inkBBox ? { inkBBox: sample.inkBBox } : {}),
    ...(sample?.usedFullBox ? { usedFullBox: true } : {}),
    pixelClusters: clusters.map((c) => ({ r: c.r, g: c.g, b: c.b, share: Math.round((Number(c.share) || 0) * 1000) / 1000 })),
    pixelClustersTotal: clusters.length,
  };
}

/**
 * Đo MỘT mẫu chữ do Chrome thu (xem `probeSurfaces`): trả
 *  - `{ ok: true, ratio, large, threshold, passes, fg, bg, bgSource, bgPoints }` khi đo được,
 *  - `{ ok: false, skipped: true, reason }` khi phần tử không hiển thị / chữ trong suốt (không tính),
 *  - `{ ok: false, reason }` khi KHÔNG đo được — luôn là UNMEASURED, không bao giờ PASS.
 * Đo bằng HAI đường khi có dữ liệu pixel (computed style + pixel plate) và lấy ratio XẤU NHẤT: audit v2
 * chỉ ra texture pseudo-element và lớp phủ phía trên không thấy được bằng computed style.
 * Ngưỡng KHÔNG được nới: chữ thường 4.5, chữ lớn 3.0.
 */
export function resolveTextColor(sample = {}) {
  const selector = String(sample?.selector || "");
  const text = String(sample?.text || "");
  const base = { selector, text, large: false, threshold: AA_NORMAL };
  if (sample?.visible === false) return { ok: false, skipped: true, reason: "không hiển thị ở mốc đo", ...base };
  const opacity = Number.isFinite(Number(sample?.opacity)) ? Math.max(0, Math.min(1, Number(sample.opacity))) : 1;
  const paint = textPaintValue(sample);
  const fgColor = parseColor(paint.value);
  if (!fgColor) return { ok: false, reason: `không đọc được màu chữ "${paint.value}"`, ...base };
  const fgAlpha = (fgColor.a === undefined ? 1 : fgColor.a) * opacity;
  if (!(fgAlpha > 0)) return { ok: false, skipped: true, reason: "màu chữ trong suốt ở mốc đo", ...base };
  const fontPx = parseFontSizePx(sample?.fontSize);
  if (fontPx === null) return { ok: false, reason: `cỡ chữ không đọc được "${String(sample?.fontSize ?? "")}"`, ...base };
  const large = isLargeText(fontPx, sample?.fontWeight);
  const threshold = large ? AA_LARGE : AA_NORMAL;
  const verdictBase = { ...base, large, threshold, paint: paint.source, fgValue: paint.value };
  if (sample?.backgroundClipText === true) {
    return { ok: false, reason: "chữ tô bằng nền (background-clip: text)", ...verdictBase };
  }
  const above = resolvePaintAbove(Array.isArray(sample?.paintPoints) ? sample.paintPoints[0] : null);
  // Cờ "màu chữ có bị lớp phủ phía trên pha màu": để người audit biết ca nào dễ sai.
  const overlayAbove = !above.ok || (above.ok && above.covered > 0.001);
  const ctx = { fgColor, fgAlpha, fontPx, large, threshold, above, overlayAbove };
  const computed = resolveComputedPath(sample, ctx);
  const hasPixel = Array.isArray(sample?.pixelBg) && sample.pixelBg.length > 0;
  // `box-shadow: inset` của CHÍNH phần tử chữ vẽ đè lên nền trong hộp ⇒ computed style không thấy;
  // phải có pixel plate mới kết luận được (audit v3 fix 2: repro j2 PASS giả 18,88).
  if (sample?.insetShadowRisk === true && !hasPixel) {
    return {
      ok: false,
      reason: "chữ có box-shadow: inset (vẽ trong hộp chữ) nhưng không chụp được pixel để kiểm",
      ...verdictBase,
    };
  }
  const pixel = hasPixel ? resolvePixelPath(sample, ctx) : null;
  const oks = [computed, pixel].filter((r) => r && r.ok);
  if (oks.length >= 2) {
    // Hai đường đều đo được ⇒ lấy XẤU NHẤT (an toàn trước, không chọn cái đẹp).
    const worst = oks.reduce((a, b) => (b.ratio < a.ratio ? b : a));
    const other = worst === computed ? pixel : computed;
    return {
      ...verdictBase,
      ...worst,
      bgSource: "computed+pixel",
      otherRatio: Math.round(other.ratio * 100) / 100,
      otherBgSource: other.bgSource,
      bgPixel: pixel?.bgPixel || computed?.bgPixel,
      fgPixel: pixel?.fgPixel,
      fgPixelShare: pixel?.fgPixelShare,
      fgCompositedByOverlay: pixel?.fgCompositedByOverlay ?? overlayAbove,
      inkBBox: pixel?.inkBBox,
      usedFullBox: pixel?.usedFullBox,
      pixelClusters: pixel?.pixelClusters,
      pixelClustersTotal: pixel?.pixelClustersTotal,
      bgPixelShare: pixel?.bgPixelShare,
      overlayCoverage: computed?.overlayCoverage,
    };
  }
  if (oks.length === 1) {
    const only = oks[0];
    const single = only === pixel ? { ...only, fgCompositedByOverlay: only.fgCompositedByOverlay ?? overlayAbove } : only;
    // Có pseudo-element nền nhưng KHÔNG chụp được ảnh ⇒ không đủ căn cứ PASS (tránh PASS giả kiểu 17.68).
    if (only === computed && sample?.pseudoRisk === true) {
      return {
        ok: false,
        reason: "vùng chữ có pseudo-element nền (texture) nhưng không chụp được ảnh để kiểm",
        ...verdictBase,
      };
    }
    return { ...verdictBase, ...single };
  }
  if (computed?.skipped || pixel?.skipped) {
    // Ưu tiên lý do "chữ không hiện trong ảnh" (đo được bằng A/B) hơn lý do computed style.
    return { ok: false, skipped: true, reason: pixel?.reason || computed?.reason, ...verdictBase };
  }
  return { ok: false, reason: computed?.reason || pixel?.reason || "không đo được nền", ...verdictBase };
}

/**
 * Danh tính phần tử để so giữa lần đo gốc và lần áp Style: selector + CHỈ SỐ DOM (`index`) + text.
 * Chỉ số là bắt buộc: nhiều scene dùng cùng selector+text (`span.w.rv "9"`), gộp theo selector|text
 * sẽ coi nhiều phần tử là một (audit 2026-11-08, hạn chế 2).
 */
export function textKey(item = {}) {
  const index = item?.index === undefined || item?.index === null ? "" : `#${item.index}`;
  return `${item.selector || ""}${index}|${item.text || ""}`;
}

/**
 * Gộp các mẫu chữ THU Ở NHIỀU MỐC THỜI GIAN về 1 mẫu đại diện cho mỗi phần tử (selector+text).
 * Lý do: kit dựng DOM theo timeline, cùng một phần tử có mặt ở mốc này mà chưa có ở mốc kia. Quy tắc:
 *  - có trạng thái ĐỤC (opacity >= minSolidOpacity) đo được ⇒ lấy trạng thái TỆ NHẤT trong số đó
 *    (một frame đục mà tương phản kém là nợ thật, không phải bóng mờ chuyển cảnh);
 *  - không có trạng thái đục nào đo được ⇒ lấy mẫu đục nhất còn đo được (để báo "đang mờ" thay vì
 *    kết luận oan), cuối cùng mới lấy mẫu không đo được.
 */
export function selectTextRepresentatives(samples = [], { minSolidOpacity = 0.95 } = {}) {
  const groups = new Map();
  for (const sample of samples) {
    const key = textKey(sample);
    const arr = groups.get(key) || [];
    arr.push(sample);
    groups.set(key, arr);
  }
  const out = [];
  for (const arr of groups.values()) {
    const resolved = arr.map((sample) => ({ sample, r: resolveTextColor(sample) }));
    const opacityOf = (x) => (Number.isFinite(Number(x.sample?.opacity)) ? Number(x.sample.opacity) : 1);
    const measurable = resolved.filter((x) => x.r.ok);
    const solid = measurable.filter((x) => opacityOf(x) >= minSolidOpacity);
    if (solid.length) {
      out.push(solid.reduce((w, x) => (!w || x.r.ratio < w.r.ratio ? x : w), null).sample);
      continue;
    }
    if (measurable.length) {
      out.push(measurable.reduce((w, x) => (opacityOf(x) > opacityOf(w) ? x : w), measurable[0]).sample);
      continue;
    }
    // Không frame nào đo được: ưu tiên ca KHÔNG phải "bị che/ẩn" để lý do UNMEASURED có nghĩa.
    out.push((resolved.find((x) => !x.r.skipped) || resolved[0]).sample);
  }
  return out;
}

/* ------------------------------------------------- PIXEL PLATE (nền thật từ ảnh chụp) */

/**
 * Giải PNG 8-bit (colorType 2 RGB / 6 RGBA) → `{ width, height, channels, data }`.
 * Dùng cho "pixel plate": khi không ghép được nền từ computed style (gradient/ảnh/texture
 * pseudo-element), chụp ảnh đã ẩn phần vẽ chữ rồi đọc ĐÚNG pixel nền người xem thấy.
 */
export function decodePngRgb(buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  let pos = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 8;
  let colorType = 6;
  const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    pos += 12 + len;
  }
  if (!width || !height) throw new Error("PNG không có IHDR");
  if (bitDepth !== 8) throw new Error(`PNG bitDepth ${bitDepth} chưa hỗ trợ`);
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 0 ? 1 : 0;
  if (!channels) throw new Error(`PNG colorType ${colorType} chưa hỗ trợ`);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const out = Buffer.alloc(stride * height);
  let rp = 0;
  for (let row = 0; row < height; row += 1) {
    const filter = raw[rp++];
    const line = raw.subarray(rp, rp + stride);
    rp += stride;
    const prev = row > 0 ? out.subarray((row - 1) * stride, row * stride) : Buffer.alloc(stride);
    const cur = out.subarray(row * stride, (row + 1) * stride);
    for (let i = 0; i < stride; i += 1) {
      const a = i >= channels ? cur[i - channels] : 0;
      const b = prev[i];
      const c = i >= channels ? prev[i - channels] : 0;
      let v = line[i];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += Math.floor((a + b) / 2);
      else if (filter === 4) {
        const p0 = a + b - c;
        const pa = Math.abs(p0 - a);
        const pb = Math.abs(p0 - b);
        const pc = Math.abs(p0 - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      cur[i] = v & 0xff;
    }
  }
  return { width, height, channels, data: out };
}

/**
 * Gom pixel nền thành CỤM MÀU (mỗi cụm >= `minShare` diện tích hộp). Cổng chấm TỪNG cụm và lấy cụm
 * cho ratio XẤU NHẤT — không lấy trung bình (trung bình sẽ cho PASS giả trên nền nhiều màu).
 * Ảnh chụp có nhiều màu vụn (ảnh thật): nới bucket 16→32→64 level; nếu vẫn không cụm nào đạt
 * `minShare` thì lấy các cụm lớn nhất phủ >= 2% tổng (vẫn là màu THẬT đã chụp, không đoán).
 */
/** Pixel (x,y) có nằm trong hộp ĐÃ XOAY của chữ không (bỏ góc trong suốt của hộp transform: rotate). */
function insideQuad(x, y, mask) {
  if (!mask) return true;
  if (Array.isArray(mask.rects) && mask.rects.length) {
    return mask.rects.some((r) => x >= r.x - 0.5 && x <= r.x + r.w + 0.5 && y >= r.y - 0.5 && y <= r.y + r.h + 0.5);
  }
  const dx = x - mask.cx;
  const dy = y - mask.cy;
  const cos = Math.cos(-mask.angle);
  const sin = Math.sin(-mask.angle);
  const lx = dx * cos - dy * sin;
  const ly = dx * sin + dy * cos;
  return Math.abs(lx) <= mask.w / 2 + 0.5 && Math.abs(ly) <= mask.h / 2 + 0.5;
}

/** Khoảng cách từ pixel tới mép GẦN NHẤT của vùng mask (dùng để loại cụm chỉ nằm sát mép). */
function maskMargin(x, y, mask) {
  if (!mask) return 99;
  if (Array.isArray(mask.rects) && mask.rects.length) {
    let best = -1;
    for (const r of mask.rects) {
      const m = Math.min(x - r.x, r.x + r.w - x, y - r.y, r.y + r.h - y);
      if (m > best) best = m;
    }
    return best;
  }
  return Math.min(x - (mask.cx - mask.w / 2), mask.cx + mask.w / 2 - x, y - (mask.cy - mask.h / 2), mask.cy + mask.h / 2 - y);
}

export function backgroundClustersFromPixels({ width, height, channels, data }, { minShare = 0.02, mask = null } = {}) {
  if (!width || !height || !data) return [];
  const collect = (levels) => {
    const shift = 8 - Math.log2(levels);
    const map = new Map();
    let counted = 0;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (!insideQuad(x, y, mask)) continue;
        const p = (y * width + x) * channels;
        counted += 1;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const key = ((r >> shift) << 16) | ((g >> shift) << 8) | (b >> shift);
        const cur = map.get(key) || { r: 0, g: 0, b: 0, n: 0, inner: 0 };
        cur.r += r;
        cur.g += g;
        cur.b += b;
        cur.n += 1;
        // Pixel nằm sâu ≥2px trong mask mới tính là "nền thật sau glyph"; pixel sát mép là
        // viền anti-alias/góc bo — không được chấm thành nền chữ (audit v3: inset cứng cắt oan).
        if (maskMargin(x, y, mask) >= 2) cur.inner += 1;
        map.set(key, cur);
      }
    }
    const list = Array.from(map.values())
      .map((c) => ({ r: Math.round(c.r / c.n), g: Math.round(c.g / c.n), b: Math.round(c.b / c.n), share: counted ? c.n / counted : 0, inner: c.inner }))
      .sort((a, b) => b.share - a.share);
    const solid = list.filter((c) => c.inner > 0);
    const out = solid.length ? solid : list;
    return out.map((c) => ({ r: c.r, g: c.g, b: c.b, share: c.share }));
  };
  for (const levels of [16, 32, 64]) {
    const clusters = collect(levels);
    // KHÔNG cắt cụm ở đây: nơi chấm phải xét TẤT CẢ cụm >= minShare (audit v2: cắt 8 cụm tạo PASS giả).
    const kept = clusters.filter((c) => c.share >= minShare);
    if (kept.length) return kept;
    if (levels === 64) {
      const top = [];
      let acc = 0;
      for (const c of clusters) {
        top.push(c);
        acc += c.share;
        if (acc >= 0.02 || top.length >= 3) break;
      }
      return top;
    }
  }
  return [];
}

/** Gom cụm màu từ danh sách pixel `[{r,g,b}]` (dùng cho màu CHỮ thật đọc từ ảnh A). */
export function clustersFromPixelList(pixels = [], { minShare = 0.05 } = {}) {
  if (!pixels.length) return [];
  const map = new Map();
  for (const p of pixels) {
    const key = ((p.r >> 3) << 16) | ((p.g >> 3) << 8) | (p.b >> 3);
    const cur = map.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    cur.r += p.r;
    cur.g += p.g;
    cur.b += p.b;
    cur.n += 1;
    map.set(key, cur);
  }
  return Array.from(map.values())
    .map((c) => ({ r: Math.round(c.r / c.n), g: Math.round(c.g / c.n), b: Math.round(c.b / c.n), share: c.n / pixels.length }))
    .filter((c) => c.share >= minShare)
    .sort((a, b) => b.share - a.share)
    .slice(0, 6);
}

/**
 * Tổng hợp danh sách mẫu chữ thô thành bằng chứng đo:
 *  - `measured`: đo được (kể cả đạt/không đạt),
 *  - `violations`: đo được mà ratio < ngưỡng,
 *  - `unmeasured`: KHÔNG đo được (nền gradient/ảnh, cỡ chữ lạ…) — không bao giờ tính là đạt,
 *  - `skipped`: ẩn/lúc chuyển cảnh (không tính vào mẫu số),
 *  - `deferred`: đo được nhưng ratio thấp trong khi phần tử đang bị làm mờ (opacity < 1) ⇒ chưa kết
 *    luận được ở một mốc thời gian, xếp vào `unmeasured` với lý do riêng (không thành PASS, cũng không
 *    thành vi phạm oan).
 * `opacityKnown`: ngưỡng coi là "đang mờ". Mặc định 0.95: dưới mức đó một mốc đo đơn lẻ không đủ kết luận.
 */
export function summarizeTextMeasurement(samples = [], { minSolidOpacity = 0.95 } = {}) {
  const representatives = selectTextRepresentatives(samples, { minSolidOpacity });
  return summarizeResolvedText(representatives, { minSolidOpacity, frames: Array.isArray(samples) ? samples.length : 0 });
}

/** Tổng hợp trên danh sách mẫu ĐÃ CHỌN đại diện (dùng khi nơi gọi cần gắn `pixelBg` trước khi chấm). */
export function summarizeResolvedText(representatives = [], { minSolidOpacity = 0.95, frames = 0 } = {}) {
  const measured = [];
  const violations = [];
  const unmeasured = [];
  const bgSources = {};
  let skipped = 0;
  for (const sample of representatives) {
    const r = resolveTextColor(sample);
    if (!r.ok) {
      if (r.skipped) {
        skipped += 1;
        continue;
      }
      unmeasured.push(r);
      continue;
    }
    const entry = {
      selector: r.selector,
      index: sample?.index ?? null,
      text: r.text,
      ratio: Math.round(r.ratio * 100) / 100,
      large: r.large,
      threshold: r.threshold,
      paint: r.paint,
      fontPx: Math.round(r.fontPx * 100) / 100,
      fg: `rgb(${Math.round(r.fg.r)}, ${Math.round(r.fg.g)}, ${Math.round(r.fg.b)})`,
      bg: `rgb(${Math.round(r.bg.r)}, ${Math.round(r.bg.g)}, ${Math.round(r.bg.b)})`,
      bgSource: r.bgSource,
      bgPoints: r.bgPoints,
      ...(r.bgPixel ? { bgPixel: r.bgPixel } : {}),
      ...(r.fgPixel ? { fgPixel: r.fgPixel } : {}),
      ...(r.fgPixelShare !== undefined ? { fgPixelShare: r.fgPixelShare } : {}),
      ...(r.fgCompositedByOverlay !== undefined ? { fgCompositedByOverlay: r.fgCompositedByOverlay } : {}),
      ...(r.inkBBox ? { inkBBox: r.inkBBox } : {}),
      ...(r.usedFullBox ? { usedFullBox: true } : {}),
      ...(r.bgPixelShare !== undefined ? { bgPixelShare: r.bgPixelShare } : {}),
      ...(r.pixelClusters ? { pixelClusters: r.pixelClusters } : {}),
      ...(r.overlayCoverage !== undefined ? { overlayCoverage: r.overlayCoverage } : {}),
      opacity: Math.round((Number.isFinite(Number(sample?.opacity)) ? Number(sample.opacity) : 1) * 1000) / 1000,
      ...(sample?.at !== null && sample?.at !== undefined && Number.isFinite(Number(sample.at)) ? { at: Number(sample.at) } : {}),
    };
    measured.push(entry);
    const src = String(entry.bgSource || "unknown");
    bgSources[src] = (bgSources[src] || 0) + 1;
    if (!r.passes) {
      const dim = entry.opacity < minSolidOpacity;
      if (dim) unmeasured.push({ ...entry, reason: `chưa kết luận: phần tử đang mờ (opacity ${entry.opacity})` });
      else violations.push(entry);
    }
  }
  const total = representatives.length;
  const unmeasuredCount = unmeasured.length;
  return {
    samples: total,
    frames,
    measured: measured.length,
    violations,
    unmeasured,
    skipped,
    // Độ phủ phép đo: unmeasured/samples. Cổng KHÔNG được PASS khi tỉ lệ này quá cao (xem classifyKit).
    coverageMiss: total ? unmeasuredCount / total : 0,
    bgSources,
    worst: violations.length ? violations.reduce((w, v) => (!w || v.ratio < w.ratio ? v : w), null) : null,
  };
}

/**
 * Rút gọn bằng chứng đo chữ để ghi báo cáo: đếm đủ, chỉ giữ tối đa 20 mục mỗi nhóm (kèm tổng thật)
 * để JSON không phình theo số phần tử.
 */
export function textEvidenceForReport(summary = null) {
  if (!summary) return null;
  const cap = 20;
  return {
    samples: summary.samples,
    measured: summary.measured,
    skipped: summary.skipped,
    coverageMiss: Number(summary.coverageMiss) || 0,
    unmeasuredTotal: (summary.unmeasured || []).length,
    unmeasured: (summary.unmeasured || []).slice(0, cap),
    violationsTotal: (summary.violations || []).length,
    bgSources: summary.bgSources || {},
    violations: (summary.violations || []).slice(0, cap),
    worst: summary.worst || null,
  };
}

/**
 * Tách vi phạm tương phản chữ thành "mới do Style" và "đã có từ gốc" bằng danh tính selector+text.
 * `baselineKeys`: tập `textKey()` của các phần tử gốc đã dưới ngưỡng. Không có baseline đo được ⇒ mọi
 * vi phạm xếp vào `introduced` (bảo thủ: không được rửa tội cho Style bằng cách nói "chắc tại gốc").
 */
export function splitTextViolations(styledViolations = [], baselineViolations = [], { baselineOk = false } = {}) {
  const baselineSet = new Set((baselineViolations || []).map(textKey));
  const introduced = [];
  const preexisting = [];
  for (const v of styledViolations || []) {
    if (baselineOk && baselineSet.has(textKey(v))) preexisting.push(v);
    else introduced.push(v);
  }
  return { introduced, preexisting };
}

/* ---------------------------------------------------------------- puppeteer: đo khối sau khi áp Style */

let _puppeteer = null;
let _puppeteerResolved = false;

/** Nạp `puppeteer-core` từ môi trường sẵn có (không cài dependency mới). */
export function loadPuppeteer() {
  if (_puppeteerResolved) return _puppeteer;
  _puppeteerResolved = true;
  const bases = [];
  try {
    bases.push(path.join(path.dirname(path.dirname(findHyperframes())), "")); // .../node_modules
  } catch {}
  bases.push(path.join(WORKSPACE, "hypit-lab", "probe"), WORKSPACE);
  for (const base of bases) {
    try {
      const req = createRequire(base.endsWith(path.sep) ? base : base + path.sep);
      _puppeteer = req("puppeteer-core");
      return _puppeteer;
    } catch {}
  }
  _puppeteer = null;
  return null;
}

/** Chrome: env KSC_CHROME → Chrome hệ thống → Chromium → bản headless shell hyperframes đã cache. */
export function findChrome() {
  if (process.env.KSC_CHROME && fs.existsSync(process.env.KSC_CHROME)) return process.env.KSC_CHROME;
  const fixed = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium"];
  for (const p of fixed) if (fs.existsSync(p)) return p;
  const root = path.join(os.homedir(), ".cache", "hyperframes", "chrome");
  const walk = (dir, depth) => {
    if (depth > 4) return null;
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return null;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        const found = walk(full, depth + 1);
        if (found) return found;
      } else if (e.name === "chrome-headless-shell" || e.name === "chrome" || e.name === "Chromium") {
        return full;
      }
    }
    return null;
  };
  return walk(root, 0);
}

let _browserPromise = null;

async function surfaceBrowser() {
  const puppeteer = loadPuppeteer();
  if (!puppeteer) throw new Error("không nạp được puppeteer-core (cần môi trường hyperframes/hypit-lab/probe, không cài thêm dependency)");
  const executablePath = findChrome();
  if (!executablePath) throw new Error("không thấy Chrome để đo khối (đặt KSC_CHROME=<đường dẫn>)");
  if (!_browserPromise) {
    _browserPromise = puppeteer.launch({
      executablePath,
      headless: /headless-shell/.test(executablePath) ? "shell" : "new",
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--allow-file-access-from-files", "--hide-scrollbars"],
    });
  }
  return _browserPromise;
}

/** Đóng browser dùng cho phép đo khối (main gọi ở cuối để tiến trình không treo). */
export async function closeSurfaceBrowser() {
  const p = _browserPromise;
  _browserPromise = null;
  if (!p) return;
  try {
    const browser = await p;
    await browser.close();
  } catch {}
}

/**
 * Mở bản tạm bằng Chrome và đo computed style: `backgroundColor` của mọi KHỐI (diện tích >=
 * SURFACE_MIN_AREA) + MẪU CHỮ của mọi phần tử tự hiển thị chữ (color/fill, cỡ/độ đậm, opacity hiệu
 * dụng, chuỗi nền gần→xa). Nhờ lớp mẫu chữ này, màu khai bằng `color-mix()`/`oklch()`… vẫn ĐO ĐƯỢC
 * (xem `resolveTextColor`), thay vì rơi vào BLIND-TEXT.
 * Chạy offline trên file:// — không cần HTTP. Trả `{ ok, dark, bgRole, bgValue, bgL, blocks, texts,
 * canvas, error }`; lỗi không ném ra ngoài: nơi gọi ghi vào `errors` và các nhóm liên quan coi như
 * chưa đo được (không được đọc là "đã đạt").
 * `collectBlocks` / `collectText` tắt từng phần khi chỉ cần một loại (lượt đo GỐC chỉ cần chữ).
 */
export async function probeSurfaces(
  projectDir,
  { styleRoles = null, settleMs = 800, timeoutMs = 20000, collectBlocks = true, collectText = true, textFrames = 10 } = {}
) {
  const html = path.join(projectDir, "index.html");
  if (!fs.existsSync(html)) return { ok: false, dark: false, blocks: [], texts: [], error: `không thấy ${path.basename(html)} để đo khối` };
  const browser = await surfaceBrowser();
  const bgRole = styleRoles?.bgVar === "ink" ? "--ink" : styleRoles?.bgVar === "paper" ? "--paper" : "--paper";
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(html).href, { waitUntil: "domcontentloaded", timeout: timeoutMs });
    if (settleMs > 0) await new Promise((r) => setTimeout(r, settleMs));
    // Đóng băng CSS animation/transition: số đo phải TẤT ĐỊNH, không phụ thuộc thời điểm chụp.
    await page.addStyleTag({ content: "*{animation-play-state:paused !important;transition:none !important;}" });
    const measured = await page.evaluate(
      (bgVar, wantBlocks, wantText, wantFrames) => {
      const rootStyle = getComputedStyle(document.documentElement);
      const selectorOf = (el) => {
        const tag = el.tagName.toLowerCase();
        if (el.id) return `${tag}#${el.id}`;
        const classes = String(el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 3);
        return classes.length ? `${tag}.${classes.join(".")}` : tag;
      };
      // Độ mờ hiệu dụng = tích opacity của chính phần tử và mọi tổ tiên. Flash/fade chuyển cảnh giữ
      // opacity 0 lúc nghỉ nên nền trắng của chúng không hiện ra: bỏ để không báo động giả.
      const opacityCache = new Map();
      const ownOpacity = (node) => {
        let v = opacityCache.get(node);
        if (v === undefined) {
          const o = parseFloat(getComputedStyle(node).opacity);
          v = Number.isFinite(o) ? o : 1;
          opacityCache.set(node, v);
        }
        return v;
      };
      const effectiveOpacity = (el) => {
        let value = 1;
        let node = el;
        while (node && node.nodeType === 1) {
          value *= ownOpacity(node);
          if (node === document.body) break;
          node = node.parentElement;
        }
        return Number.isFinite(value) ? value : 1;
      };
      const blocks = [];
      if (wantBlocks) {
        for (const el of document.querySelectorAll("body *")) {
          const tag = el.tagName.toLowerCase();
          if (tag === "script" || tag === "style" || tag === "link" || tag === "meta" || tag === "head") continue;
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") continue;
          const rect = el.getBoundingClientRect();
          const width = Math.round(rect.width);
          const height = Math.round(rect.height);
          const area = width * height;
          if (!Number.isFinite(area) || area <= 0) continue;
          const bg = cs.backgroundColor;
          if (!bg || bg === "transparent" || /^rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(bg)) continue;
          blocks.push({
            selector: selectorOf(el),
            bg,
            area,
            width,
            height,
            opacity: Math.round(effectiveOpacity(el) * 1000) / 1000,
            text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60),
          });
        }
      }
      // MẪU CHỮ: chỉ lấy chữ do CHÍNH phần tử hiển thị (text node trực tiếp), không lấy chữ của con —
      // nếu không mỗi khối cha sẽ bị đo lại chữ của con với nền khác.
      const ownText = (el) => {
        let out = "";
        for (const node of el.childNodes) {
          if (node.nodeType !== 3) continue;
          const t = String(node.nodeValue || "").replace(/\s+/g, " ").trim();
          if (!t) continue;
          out = out ? `${out} ${t}` : t;
          if (out.length >= 60) break;
        }
        return out.slice(0, 60);
      };
      const htmlCs = getComputedStyle(document.documentElement);
      const bodyCs = getComputedStyle(document.body);
      const canvas = { html: htmlCs.backgroundColor, body: bodyCs.backgroundColor };
      // Chỉ số DOM ổn định cho từng phần tử (để khoá danh tính không gộp nhiều scene cùng selector).
      const indexOf = new Map();
      {
        let i = 0;
        for (const el of document.querySelectorAll("body *")) indexOf.set(el, i++);
      }
      // `elementsFromPoint` BỎ QUA phần tử `pointer-events:none` dù chúng vẫn vẽ (glow/vignette/overlay).
      // Bật `pointer-events:auto` cho các lớp đó để chúng vào ĐÚNG chỗ trong thứ tự sơn rồi mới đo:
      // hit-test của Chrome đi theo thứ tự sơn, nên đây là cách rẻ nhất để không bỏ sót lớp vẽ.
      for (const el of document.querySelectorAll("body *")) {
        const ncs = getComputedStyle(el);
        if (ncs.pointerEvents !== "none") continue;
        if (ncs.display === "none" || ncs.visibility === "hidden") continue;
        const hasColor = ncs.backgroundColor && ncs.backgroundColor !== "transparent" && !/^rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/.test(ncs.backgroundColor);
        const hasImage = ncs.backgroundImage && ncs.backgroundImage !== "none";
        if (!hasColor && !hasImage) continue;
        el.style.setProperty("pointer-events", "auto", "important");
      }
      const layerOf = (node, textEl) => {
        const ncs = getComputedStyle(node);
        const ntag = String(node.tagName || "").toLowerCase();
        return {
          selector: selectorOf(node),
          tag: ntag,
          color: ncs.backgroundColor || "transparent",
          image: ncs.backgroundImage || "none",
          opacity: Math.round(effectiveOpacity(node) * 1000) / 1000,
          blend: ncs.mixBlendMode || "normal",
          media: ntag === "img" || ntag === "video" || ntag === "canvas" || ntag === "iframe" || ntag === "svg" || ntag === "picture" || ntag === "object" || ntag === "embed",
          insideText: node === textEl || textEl.contains(node),
        };
      };
      // Một điểm lấy mẫu = thứ tự sơn THẬT tại điểm đó (elementsFromPoint trả TRƯỚC→SAU).
      const paintPointAt = (textEl, x, y) => {
        let stack = [];
        try {
          stack = document.elementsFromPoint(x, y) || [];
        } catch {
          stack = [];
        }
        let idx = -1;
        for (let i = 0; i < stack.length; i += 1) {
          if (stack[i] === textEl) {
            idx = i;
            break;
          }
        }
        return { x: Math.round(x), y: Math.round(y), idx, unknownOverlay: false, layers: stack.map((n) => layerOf(n, textEl)) };
      };
      const pointsFor = (rect) => {
        const vw = document.documentElement.clientWidth || window.innerWidth || 1080;
        const vh = document.documentElement.clientHeight || window.innerHeight || 1920;
        const clampX = (v) => Math.min(vw - 1, Math.max(0, v));
        const clampY = (v) => Math.min(vh - 1, Math.max(0, v));
        const cy = clampY(rect.top + rect.height / 2);
        const pts = [[clampX(rect.left + rect.width / 2), cy]];
        if (rect.width >= 24) pts.push([clampX(rect.left + rect.width * 0.25), cy]);
        return pts;
      };
      // Thu mẫu chữ ở TRẠNG THÁI HIỆN TẠI (đã settle). Kit dựng DOM theo timeline nên phần tử thứ 2,
      // thứ 3… chưa tồn tại ở mốc này: vòng lặp bên dưới seek timeline để phủ hết các frame.
      // Pseudo-element (::before/::after) KHÔNG nằm trong elementsFromPoint, nhưng background-image /
      // mix-blend-mode của nó vẫn vẽ đè vùng chữ (grain.png, dots-pink.png...). Đánh dấu "pseudoRisk"
      // để nơi gọi chạy thêm pixel plate và lấy ratio xấu nhất giữa 2 đường (audit v2, lỗi 2).
      // box-shadow INSET vẽ trong hộp (kể cả của tổ tiên) ⇒ nằm sau chữ nhưng computed style
      // background không thấy: phải chạy pixel plate (audit v3 fix 2, repro j2).
      const insetShadowPaints = (el) => {
        let node = el;
        while (node && node.nodeType === 1 && node !== document.documentElement) {
          const cs = getComputedStyle(node);
          if (/inset/i.test(String(cs.boxShadow || ""))) return true;
          if (!node || node === document.body) break;
          node = node.parentElement;
        }
        return false;
      };
      const pseudoPaintsOver = (el) => {
        let node = el;
        while (node && node.nodeType === 1 && node !== document.documentElement) {
          for (const pseudo of ["::before", "::after"]) {
            let pcs = null;
            try {
              pcs = getComputedStyle(node, pseudo);
            } catch {
              pcs = null;
            }
            if (!pcs) continue;
            const content = String(pcs.content || "none");
            if (content === "none" || content === "normal") continue;
            const image = String(pcs.backgroundImage || "none");
            const blend = String(pcs.mixBlendMode || "normal");
            const bg = String(pcs.backgroundColor || "transparent");
            const hasPaintedBg = !/^transparent$/i.test(bg) && !/^rgba?\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)$/i.test(bg);
            if (image !== "none" || hasPaintedBg || (blend !== "normal" && image !== "none")) return true;
          }
          if (!node || node === document.body) break;
          node = node.parentElement;
        }
        return false;
      };
      const collectTextOnce = (at) => {
        const found = [];
        // Ordinal TRONG MỘT FRAME cho cùng selector+text (để plate định vị lại được ở trang mới).
        // Phải reset mỗi frame: cùng một phần tử xuất hiện ở nhiều frame không được tăng dần chỉ số.
        const matchCounters = new Map();
        // Opacity đổi theo từng frame (fade/flash): cache opacity phải xoá mỗi frame, nếu không
        // lớp `#fade` opacity 1 ở frame trước sẽ bị coi là đang đục ở frame này (báo overlay sai).
        opacityCache.clear();
        const vw = document.documentElement.clientWidth || window.innerWidth || 1080;
        const vh = document.documentElement.clientHeight || window.innerHeight || 1920;
        for (const el of document.querySelectorAll("body *")) {
          const tag = el.tagName.toLowerCase();
          if (tag === "script" || tag === "style" || tag === "link" || tag === "meta" || tag === "head") continue;
          const own = ownText(el);
          if (!own) continue;
          const cs = getComputedStyle(el);
          const rect = el.getBoundingClientRect();
          if (cs.display === "none" || cs.visibility === "hidden" || rect.width < 2 || rect.height < 2) continue;
          if (rect.right <= 0 || rect.bottom <= 0 || rect.left >= vw || rect.top >= vh) continue;
          const svgText = tag === "text" || tag === "tspan" || !!el.ownerSVGElement;
          found.push({
            box: {
              x: Math.max(0, Math.floor(rect.left)),
              y: Math.max(0, Math.floor(rect.top)),
              w: Math.min(Math.ceil(rect.right), vw) - Math.max(0, Math.floor(rect.left)),
              h: Math.min(Math.ceil(rect.bottom), vh) - Math.max(0, Math.floor(rect.top)),
            },
            selector: selectorOf(el),
            index: indexOf.get(el) ?? null,
            matchIndex: (() => {
              const key = `${selectorOf(el)}|${own}`;
              const n = matchCounters.get(key) || 0;
              matchCounters.set(key, n + 1);
              return n;
            })(),
            pseudoRisk: pseudoPaintsOver(el),
            insetShadowRisk: insetShadowPaints(el),
            text: own,
            tag,
            svgText,
            color: cs.color,
            fill: svgText ? cs.fill : "",
            textFillColor: cs.webkitTextFillColor || "",
            fontSize: cs.fontSize,
            fontWeight: cs.fontWeight,
            opacity: Math.round(effectiveOpacity(el) * 1000) / 1000,
            backgroundClipText: String(cs.webkitBackgroundClip || cs.backgroundClip || "").includes("text"),
            paintPoints: pointsFor(rect).map(([x, y]) => paintPointAt(el, x, y)),
            at,
            visible: true,
          });
          if (found.length >= 400) break; // chặn payload mỗi frame
        }
        return found;
      };
      const texts = [];
      let frames = 0;
      if (wantText) {
        // Mỗi phần tử giữ tối đa 3 trạng thái khác nhau để Node chọn mẫu đại diện (xem
        // selectTextRepresentatives): đủ bắt frame đục tệ nhất mà payload không nổ.
        const byKey = new Map();
        const consider = (sample) => {
          const key = `${sample.selector}#${sample.index ?? "?"}|${sample.text}`;
          const arr = byKey.get(key) || [];
          if (arr.some((x) => x.opacity === sample.opacity && x.color === sample.color && x.textFillColor === sample.textFillColor)) return;
          arr.push(sample);
          arr.sort((a, b) => b.opacity - a.opacity);
          byKey.set(key, arr.slice(0, 3));
        };
        for (const s of collectTextOnce(null)) consider(s);
        frames = 1;
        const tl = (window.__timelines && (window.__timelines.main || Object.values(window.__timelines)[0])) || null;
        let duration = 0;
        if (tl && typeof tl.duration === "function") {
          try {
            duration = Number(tl.duration());
          } catch {
            duration = 0;
          }
        }
        const n = Math.max(0, Math.min(6, Number(wantFrames) || 0));
        // Mốc lấy mẫu: ưu tiên GIỮA từng scene + GIỮA từng caption (chỗ chữ thật sự hiện), rồi thêm
        // các mốc đều để không bỏ sót scene không khai trong TIMING. Tất định, không phụ thuộc thời gian thực.
        const times = new Set();
        const timing = window.TIMING;
        if (Number.isFinite(duration) && duration > 0) {
          if (timing && timing.scenes && typeof timing.scenes === "object") {
            for (const key of Object.keys(timing.scenes)) {
              const sc = timing.scenes[key] || {};
              const a = Number(sc.start);
              const b = Number(sc.end);
              if (Number.isFinite(a) && Number.isFinite(b) && b > a) times.add((a + b) / 2);
            }
          }
          if (timing && Array.isArray(timing.captions)) {
            for (const c of timing.captions) {
              const a = Number(c && c.start);
              const b = Number(c && c.end);
              if (Number.isFinite(a) && Number.isFinite(b) && b > a) times.add((a + b) / 2);
            }
          }
          for (let i = 1; i <= n; i++) times.add((duration * i) / (n + 1));
        }
        const ordered = Array.from(times)
          .filter((t) => Number.isFinite(t) && t > 0 && t < duration)
          .sort((a, b) => a - b)
          .slice(0, 24)
          .map((t) => Math.round(t * 1000) / 1000);
        if (tl && typeof tl.seek === "function" && ordered.length) {
          for (const t of ordered) {
            try {
              tl.pause();
              tl.seek(t);
            } catch {
              break;
            }
            frames += 1;
            for (const s of collectTextOnce(t)) consider(s);
            if (textsLimitReached(byKey)) break;
          }
        }
        for (const arr of byKey.values()) for (const s of arr) texts.push(s);
      }
      function textsLimitReached(map) {
        if (map.size < 400) return false;
        let total = 0;
        for (const arr of map.values()) total += arr.length;
        return total >= 1200;
      }
      return {
        bgValue: rootStyle.getPropertyValue(bgVar).trim(),
        paperValue: rootStyle.getPropertyValue("--paper").trim(),
        inkValue: rootStyle.getPropertyValue("--ink").trim(),
        bodyBg: getComputedStyle(document.body).backgroundColor,
        blocks,
        texts,
        textFrames: frames,
        canvas,
      };
    },
      bgRole,
      collectBlocks,
      collectText,
      textFrames
    );
    const bgColor = parseColor(measured.bgValue) || parseColor(measured.bodyBg);
    const bgL = bgColor ? relativeLuminance100(bgColor) : null;
    const paperColor = parseColor(measured.paperValue);
    return {
      ok: true,
      bgRole,
      bgValue: measured.bgValue,
      bgL: bgL === null ? null : Math.round(bgL * 10) / 10,
      paperValue: measured.paperValue,
      paperL: paperColor ? Math.round(relativeLuminance100(paperColor) * 10) / 10 : null,
      dark: bgL !== null && bgL < SURFACE_DARK_L,
      blocks: measured.blocks,
      texts: measured.texts || [],
      textFrames: measured.textFrames || 0,
      canvas: measured.canvas || {},
    };
  } catch (err) {
    return { ok: false, dark: false, blocks: [], texts: [], error: String(err?.message || err) };
  } finally {
    await page.close().catch(() => {});
  }
}

/**
 * PIXEL PLATE cho các mẫu chữ KHÔNG ghép được nền từ computed style (gradient/ảnh/texture
 * pseudo-element). Với từng mẫu: seek đúng `at`, ẨN PHẦN VẼ CHỮ của chính phần tử đó (màu chữ,
 * text-shadow, stroke — KHÔNG ẩn nền), chụp hộp chữ, đọc pixel nền thật rồi gom cụm màu.
 * Ảnh chỉ nằm trong RAM rồi bỏ (máy còn ít đĩa): không ghi file.
 * Trả `Map<index, { clusters, box }>`; mẫu nào chụp/đọc lỗi thì không có trong map (nơi gọi giữ
 * UNMEASURED kèm lý do).
 */
export async function probeTextPixels(projectDir, requests = [], { settleMs = 800, timeoutMs = 20000, minShare = 0.02 } = {}) {
  const html = path.join(projectDir, "index.html");
  const results = new Map();
  if (!fs.existsSync(html) || !Array.isArray(requests) || !requests.length) return results;
  const browser = await surfaceBrowser();
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(html).href, { waitUntil: "domcontentloaded", timeout: timeoutMs });
    if (settleMs > 0) await new Promise((r) => setTimeout(r, settleMs));
    await page.addStyleTag({
      content: [
        "*{animation-play-state:paused !important;transition:none !important;}",
        // VIỀN / OUTLINE / GẠCH CHÂN không phải "nền của chữ": ẩn màu chúng ở CẢ ảnh A và B để không
        // bị chấm thành cụm nền (audit v2 bổ sung: 20 vi phạm giả ratio ~1.0 do border-bottom 4px).
        "*{border-color:transparent !important;outline-color:transparent !important;text-decoration-color:transparent !important;-webkit-text-decoration-color:transparent !important;}",
        // Ẩn phần VẼ CHỮ của cả CÂY CON (fix audit v2 lỗi 3: chữ con lọt vào cụm nền)...
        ".ksc-plate-hide, .ksc-plate-hide *{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;text-decoration-color:transparent !important;caret-color:transparent !important;}",
        // ...và ảnh B ẩn chữ TOÀN TRANG để chữ của phần tử khác chồng lên hộp không lọt vào cụm nền.
        "html.ksc-plate-all *{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;text-decoration-color:transparent !important;caret-color:transparent !important;}",
      ].join(""),
    });
    let currentAt = undefined;
    for (const req of requests) {
      const at = req.at === null || req.at === undefined ? null : Number(req.at);
      const selector = String(req?.selector || "");
      const textWanted = String(req?.text || "");
      const matchIndex = Number(req?.matchIndex);
      if (!selector) continue;
      if (at !== currentAt) {
        await page.evaluate((t) => {
          const tl = window.__timelines && (window.__timelines.main || Object.values(window.__timelines)[0]);
          if (tl && typeof tl.seek === "function") {
            try {
              tl.pause();
              if (t !== null) tl.seek(t);
            } catch {}
          }
        }, at);
        currentAt = at;
      }
      const located = await page.evaluate(
        ({ selector, textWanted, matchIndex }) => {
          const selectorOf = (el) => {
            const tag = el.tagName.toLowerCase();
            if (el.id) return `${tag}#${el.id}`;
            const classes = String(el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 3);
            return classes.length ? `${tag}.${classes.join(".")}` : tag;
          };
          const ownText = (el) => {
            let out = "";
            for (const node of el.childNodes) {
              if (node.nodeType !== 3) continue;
              const t = String(node.nodeValue || "").replace(/\s+/g, " ").trim();
              if (!t) continue;
              out = out ? `${out} ${t}` : t;
              if (out.length >= 60) break;
            }
            return out.slice(0, 60);
          };
          const vw = document.documentElement.clientWidth || window.innerWidth || 1080;
          const vh = document.documentElement.clientHeight || window.innerHeight || 1920;
          // DÙNG ĐÚNG BỘ LỌC CỦA COLLECTOR (audit v3 fix 3): thứ tự đếm matchIndex phải khớp, nếu
          // không plate sẽ đo NHẦM phần tử cùng selector+text (repro j3: PASS giả 17,68).
          let seen = 0;
          for (const el of document.querySelectorAll("body *")) {
            const tag = el.tagName.toLowerCase();
            if (tag === "script" || tag === "style" || tag === "link" || tag === "meta" || tag === "head") continue;
            if (selectorOf(el) !== selector) continue;
            const own = ownText(el);
            if (!own || (textWanted && own !== textWanted)) continue;
            const cs = getComputedStyle(el);
            if (cs.display === "none" || cs.visibility === "hidden") continue;
            const r = el.getBoundingClientRect();
            if (r.width < 2 || r.height < 2) continue;
            if (r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
            if (seen !== matchIndex) {
              seen += 1;
              continue;
            }
            const x = Math.max(0, Math.floor(r.left));
            const y = Math.max(0, Math.floor(r.top));
            const w = Math.min(Math.ceil(r.right), vw) - x;
            const h = Math.min(Math.ceil(r.bottom), vh) - y;
            if (w < 1 || h < 1) return null;
            const radius = parseFloat(String(cs.borderTopLeftRadius || "0")) || 0;
            return { x, y, w, h, radius };
          }
          return null;
        },
        { selector, textWanted, matchIndex: Number.isFinite(matchIndex) ? matchIndex : 0 }
      );
      if (!located) {
        if (process.env.KSC_DEBUG_PLATE) process.stderr.write(`[plate] ${selector} "${textWanted.slice(0, 20)}" matchIndex=${matchIndex}: KHÔNG tìm thấy phần tử\n`);
        continue;
      }
      const clip = { x: located.x, y: located.y, width: Math.max(1, located.w), height: Math.max(1, located.h) };
      // Thu nhỏ hộp 2px mỗi cạnh khi chấm cụm: loại pixel ANTI-ALIAS ở mép (và góc trong suốt của
      // hộp bo góc / transform rotate) — mép bị blend với nền trang từng tạo "cụm nền" 5% sai.
      // Mép hộp luôn có viền anti-alias/sub-pixel (nền trang lọt vào 1–3px) và góc trong suốt khi
      // rotate/bo góc ⇒ inset theo kích thước để không chấm viền thành "nền của chữ".
      const inset = located.quad
        ? (clip.width >= 32 && clip.height >= 32 ? 5 : 3)
        : clip.width >= 40 && clip.height >= 40
          ? 3
          : clip.width >= 16 && clip.height >= 16
            ? 2
            : 0;
      // Ảnh A (chữ hiện). Luôn chụp: cần A–B để lấy MASK THEO INK BBOX (audit v3 fix 4), không dùng
      // inset cứng, và để tách "chữ có hiện thật" khỏi frame chuyển cảnh.
      let shotA = null;
      try {
        shotA = await page.screenshot({ clip, type: "png" });
      } catch {
        shotA = null;
      }
      try {
        await page.evaluate(() => document.documentElement.classList.add("ksc-plate-all"));
        const png = await page.screenshot({ clip, type: "png" });
        await page.evaluate(() => document.documentElement.classList.contains("ksc-plate-all") && document.documentElement.classList.remove("ksc-plate-all")).catch(() => {});
        const decodedBg = decodePngRgb(Buffer.from(png));
        const key = selector + "|" + textWanted + "|" + (Number.isFinite(matchIndex) ? matchIndex : 0);
        if (!shotA) {
          // Không có ảnh A ⇒ không có ink bbox/màu chữ thật; đo bằng cả hộp (kèm cờ usedFullBox).
          const fullMask = { cx: clip.width / 2, cy: clip.height / 2, w: Math.max(1, clip.width - 2), h: Math.max(1, clip.height - 2), angle: 0 };
          const clusters = backgroundClustersFromPixels(decodedBg, { minShare, mask: fullMask });
          if (clusters.length) results.set(key, { clusters, fgCore: null, fgClusters: [], inkBBox: null, usedFullBox: true, box: located, visibleShare: null });
          continue;
        }
        const decodedA = decodePngRgb(Buffer.from(shotA));
        const a = decodedA.data;
        const b = decodedBg.data;
        const chA = decodedA.channels;
        const chB = decodedBg.channels;
        const width = Math.min(decodedA.width, decodedBg.width);
        const height = Math.min(decodedA.height, decodedBg.height);
        const total = width * height;
        const diff = new Uint8Array(total);
        let changed = 0;
        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            const i = y * width + x;
            const pa = i * chA;
            const pb = i * chB;
            const d = Math.max(Math.abs(a[pa] - b[pb]), Math.abs(a[pa + 1] - b[pb + 1]), Math.abs(a[pa + 2] - b[pb + 2]));
            if (d <= 24) continue;
            diff[i] = 1;
            changed += 1;
          }
        }
        const visibleShare = total ? changed / total : 0;
        if (visibleShare < 0.003) {
          // A–B gần như không đổi: chữ KHÔNG nhìn thấy. Có thể do bị lớp phủ kín (bỏ qua) hoặc do
          // chữ TRÙNG MÀU NỀN (WCAG 1.00 = FAIL). Đo nền bằng cả hộp để Node phân biệt.
          const fullMask = { cx: clip.width / 2, cy: clip.height / 2, w: Math.max(1, clip.width - 2), h: Math.max(1, clip.height - 2), angle: 0 };
          const fullClusters = backgroundClustersFromPixels(decodedBg, { minShare, mask: fullMask });
          results.set(key, { invisible: true, clusters: fullClusters, box: located, visibleShare, usedFullBox: true });
          continue;
        }
        // MASK THEO INK BBOX: bbox pixel đổi A–B (glyph), trim 1% mỗi phía để bỏ outlier.
        const xs = new Uint32Array(width);
        const ys = new Uint32Array(height);
        const changedPixels = [];
        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            if (!diff[y * width + x]) continue;
            xs[x] += 1;
            ys[y] += 1;
            changedPixels.push(y * width + x);
          }
        }
        const trimmedRange = (counts, size) => {
          const cut = Math.max(0, Math.floor(changed * 0.01));
          let lo = 0;
          let acc = 0;
          for (lo = 0; lo < size; lo += 1) {
            acc += counts[lo];
            if (acc > cut) break;
          }
          let hi = size - 1;
          acc = 0;
          for (hi = size - 1; hi >= 0; hi -= 1) {
            acc += counts[hi];
            if (acc > cut) break;
          }
          lo = Math.min(lo, size - 1);
          hi = Math.max(hi, 0);
          return [Math.min(lo, hi), Math.max(lo, hi)];
        };
        const [x0, x1] = trimmedRange(xs, width);
        const [y0, y1] = trimmedRange(ys, height);
        const inkBBox = { x: x0, y: y0, w: Math.max(1, x1 - x0 + 1), h: Math.max(1, y1 - y0 + 1) };
        // VÙNG CHẤM = HỘP CHỮ (inset theo border-radius, tối thiểu 1px) HỢP ink bbox.
        //  - Chỉ ink bbox: glyph vô hình trên nền cùng màu không tạo pixel đổi A–B ⇒ PASS giả
        //    (repro b-image/e4 của audit v3).
        //  - Chỉ hộp: lấn nền NGOÀI glyph ⇒ FAIL giả hàng loạt.
        //  - Hộp ∪ ink + bỏ cụm chỉ nằm sát mép (anti-alias/góc bo) ⇒ đúng cả 12 ca repro, j1 PASS,
        //    j2/j3 FAIL đúng.
        const radius = Number.isFinite(Number(located.radius)) ? Number(located.radius) : 0;
        const inset = Math.max(1, Math.min(6, Math.round(radius)));
        const boxX0 = Math.min(width - 1, inset);
        const boxY0 = Math.min(height - 1, inset);
        const boxX1 = Math.max(0, width - 1 - inset);
        const boxY1 = Math.max(0, height - 1 - inset);
        const ux0 = Math.min(boxX0, inkBBox.x);
        const uy0 = Math.min(boxY0, inkBBox.y);
        const ux1 = Math.max(boxX1, inkBBox.x + inkBBox.w - 1);
        const uy1 = Math.max(boxY1, inkBBox.y + inkBBox.h - 1);
        const mask = { cx: (ux0 + ux1) / 2, cy: (uy0 + uy1) / 2, w: Math.max(1, ux1 - ux0 + 1), h: Math.max(1, uy1 - uy0 + 1), angle: 0 };
        const clusters = backgroundClustersFromPixels(decodedBg, { minShare, mask });
        // MÀU CHỮ CORE: bỏ viền anti-alias (erode 1px) rồi lấy MODE — không lấy "worst cụm chữ"
        // (audit v3 fix 1: antialias/overlay từng làm chữ đỏ thành rgb(227,228,228)).
        const corePixels = [];
        for (const idx of changedPixels) {
          const x = idx % width;
          const y = Math.floor(idx / width);
          if (x <= 0 || y <= 0 || x >= width - 1 || y >= height - 1) continue;
          if (
            !(
              diff[idx - 1] &&
              diff[idx + 1] &&
              diff[idx - width] &&
              diff[idx + width] &&
              diff[idx - width - 1] &&
              diff[idx - width + 1] &&
              diff[idx + width - 1] &&
              diff[idx + width + 1]
            )
          )
            continue;
          corePixels.push(idx);
        }
        const sampleIdx = corePixels.length >= 25 ? corePixels : changedPixels;
        const textPixels = [];
        for (const idx of sampleIdx) {
          const pa = idx * chA;
          textPixels.push({ r: a[pa], g: a[pa + 1], b: a[pa + 2] });
        }
        const fgClusters = clustersFromPixelList(textPixels, { minShare: 0.15 });
        const fgCore = fgClusters.length ? { r: fgClusters[0].r, g: fgClusters[0].g, b: fgClusters[0].b, share: fgClusters[0].share } : null;
        if (clusters.length) {
          results.set(key, { clusters, fgCore, fgClusters, inkBBox, visibleShare, box: located, corePixels: sampleIdx.length });
        } else if (process.env.KSC_DEBUG_PLATE) {
          process.stderr.write(`[plate] ${selector}: 0 cụm màu trong ink bbox\n`);
        }
      } catch (err) {
        if (process.env.KSC_DEBUG_PLATE) process.stderr.write(`[plate] ${selector}: ${err?.message || err}\n`);
      } finally {
        await page.evaluate(() => document.documentElement.classList.contains("ksc-plate-all") && document.documentElement.classList.remove("ksc-plate-all")).catch(() => {});
      }
    }
  } finally {
    await page.close().catch(() => {});
  }
  return results;
}

/**
 * Phân loại một kit. Thứ tự kiểm quan trọng: một kit vừa có lỗi sẵn vừa bị Style làm hỏng thì
 * báo STYLE-BROKEN (vì đó là việc của mạch này), preexisting vẫn được ghi lại để không giấu.
 *
 * noText: nơi gọi đã đo được (validate chạy OK) nhưng không có phần tử CHỮ nào ⇒ NO-TEXT.
 * Khác noData: noData là validate lỗi nên cổng mù. Không truyền cờ nào ⇒ giữ nguyên hành vi cũ.
 * allowVanish: tắt nhóm VANISHED (cờ --allow-vanish) ⇒ quay lại đúng hành vi trước khi có nhóm này.
 * surface: kết quả `probeSurfaces()` (đo background-color của KHỐI + độ tối của nền sau Style).
 * allowSurfaceStuck: tắt nhóm SURFACE-STUCK (cờ --allow-surface-stuck).
 */
export function classifyKit({
  baseline,
  styled,
  noData = false,
  noText = false,
  allowVanish = false,
  surface = null,
  allowSurfaceStuck = false,
  textBaseline = null,
  textStyled = null,
} = {}) {
  const baseEntries = baseline?.entries ?? [];
  const styledEntries = styled?.entries ?? [];
  // counts là SỐ VI PHẠM (không phải số phần tử đo được): báo cáo cần "lỗi gốc / lỗi sau Style".
  const counts = { baseline: 0, styled: 0, entriesBaseline: baseEntries.length, entriesStyled: styledEntries.length };
  // So danh tính phần tử: chạy TRƯỚC các nhánh return sớm để mọi verdict đều mang theo bằng chứng.
  const vanish = allowVanish ? { vanished: [], appeared: [] } : vanishedElements(baseEntries, styledEntries);
  const vanished = vanish.vanished;
  const appeared = vanish.appeared;
  // SURFACE-STUCK: cũng tính TRƯỚC các nhánh return sớm để mọi verdict mang theo bằng chứng đo khối.
  const stuck = surfaceStuckElements(surface, { allowSurfaceStuck });
  // Bằпg chứng khối chỉ giữ phần TÓM TẮT: `blocks`/`texts` là dữ liệu thô rất lớn (mỗi dòng cả MB,
  // từng làm JSON báo cáo phình lên 500 MB — chậm và dễ hỏng khi máy ít đĩa).
  const surfaceEvidence = surface
    ? (() => {
        const { blocks, texts, textFrames, ...rest } = surface;
        return { ...rest, stuckCount: stuck.length };
      })()
    : null;
  counts.stuck = stuck.length;
  const stuckPayload = { stuck, surface: surfaceEvidence };
  // Màu chữ do CHÍNH cổng đo bằng getComputedStyle (xem `summarizeTextMeasurement`): bù đúng chỗ
  // `hyperframes validate` bỏ qua `color(srgb …)`. Nhóm này KHÔNG thay nhóm validate mà cộng thêm
  // bằng chứng: vi phạm mới ⇒ STYLE-BROKEN, vi phạm có từ gốc ⇒ ALREADY-BROKEN, mất khả năng đo
  // sau Style ⇒ UNMEASURED. Không đo được (nền gradient/ảnh) nằm trong `unmeasured`, không phải PASS.
  const textEvidence = textEvidenceForReport(textStyled);
  const textEvidenceBaseline = textEvidenceForReport(textBaseline);
  // So trên DANH SÁCH ĐẦY ĐỦ (không phải bản rút gọn 20 mục) để quy trách nhiệm đúng.
  const textSplit = splitTextViolations(
    textStyled?.violations || [],
    textBaseline?.violations || [],
    { baselineOk: !!textBaseline && textBaseline.measured > 0 }
  );
  const textCollapsed = !!(
    textBaseline &&
    textStyled &&
    textBaseline.measured >= 3 &&
    textStyled.measured < textBaseline.measured * 0.8
  );
  const textCoverageMiss = Number(textStyled?.coverageMiss) || 0;
  const textCoverageBlocked = !!textStyled && textStyled.samples > 0 && textCoverageMiss > TEXT_MAX_UNMEASURED_RATIO;
  const textPayload = {
    text: {
      baseline: textEvidenceBaseline,
      styled: textEvidence,
      ...textSplit,
      collapsed: textCollapsed,
      coverageMiss: Math.round(textCoverageMiss * 1000) / 1000,
      coverageBlocked: textCoverageBlocked,
    },
  };
  counts.textMeasured = textEvidence ? textEvidence.measured : 0;
  counts.textUnmeasured = textEvidence ? textEvidence.unmeasuredTotal : 0;
  counts.textViolations = textSplit.introduced.length + textSplit.preexisting.length;
  counts.textCoverageMiss = Math.round(textCoverageMiss * 1000) / 1000;

  // NO-TEXT: kit không dựng chữ bằng DOM/CSS nên không có gì để đo. Tách khỏi NO-DATA (cổng mù),
  // và nơi tổng hợp sẽ trừ nhóm này khỏi mẫu số đạt/không đạt.
  if (noText && !(textSplit.introduced.length || textSplit.preexisting.length)) {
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
      ...stuckPayload,
      ...textPayload,
    };
  }

  // NO-DATA chỉ khi nơi gọi nói rõ là không đo được. Rỗng không tự động là "sạch" cũng không tự
  // động là "hỏng": runKit là nơi biết điều đó và truyền noData.
  if (noData) {
    return { verdict: "NO-DATA", worst: null, introduced: [], preexisting: [], styledViolations: [], captionWarnings: [], vanished: [], appeared: [], counts, ...stuckPayload, ...textPayload };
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
  if (introduced.length || textSplit.introduced.length) verdict = "STYLE-BROKEN";
  // SURFACE-STUCK là lỗi DO STYLE (nền tối nhưng khối cứng vẫn trắng) nên đứng ngay sau
  // STYLE-BROKEN và TRƯỚC ALREADY-BROKEN/UNMEASURED/VANISHED; nhãn cũ không bị đổi hành vi.
  else if (stuck.length) verdict = SURFACE_STUCK_VERDICT;
  else if (preexisting.length || textSplit.preexisting.length) verdict = "ALREADY-BROKEN";
  // Tụt mạnh (>=20%) vẫn là UNMEASURED như cũ; VANISHED chỉ bắt phần tụt NHỎ mà ngưỡng 20% bỏ lọt.
  else if (measurementCollapsed || textCollapsed) verdict = "UNMEASURED";
  // Độ phủ thấp: chưa đo được >20% phần tử chữ ⇒ KHÔNG được PASS (PASS phải là "đã đo và đạt").
  else if (textCoverageBlocked) verdict = "UNMEASURED";
  else if (vanished.length) verdict = VANISHED_VERDICT;

  counts.baseline = preexisting.length;
  counts.styled = styledViolations.length;
  counts.vanished = vanished.length;
  counts.textIntroduced = textSplit.introduced.length;
  counts.textPreexisting = textSplit.preexisting.length;

  return {
    verdict,
    reason:
      verdict === VANISHED_VERDICT
        ? `đo bị mù cấp phần tử: ${vanished.length}/${baseEntries.length} phần tử đo được ở lần gốc BIẾN MẤT sau khi áp Style (thường do color-mix() bị hyperframes bỏ qua)`
        : verdict === SURFACE_STUCK_VERDICT
          ? `nền sau Style đã tối (L ${surface?.bgL ?? "?"} < ${SURFACE_DARK_L}) nhưng ${stuck.length} khối vẫn có background-color gần trắng tuyệt đối (cả 3 kênh >= ${SURFACE_WHITE_MIN}, diện tích >= ${SURFACE_MIN_AREA}px² và cả hai chiều >= ${SURFACE_MIN_SIDE}px): khối không đi qua --surface/--paper`
          : textCollapsed
            ? `đo bị mù sau Style: ${textStyled.measured}/${textBaseline.measured} phần tử chữ còn đo được bằng getComputedStyle`
            : textCoverageBlocked
              ? `độ phủ phép đo chữ chỉ ${textStyled.measured}/${textStyled.samples} mẫu (${Math.round(textCoverageMiss * 100)}% chưa đo được > ${Math.round(TEXT_MAX_UNMEASURED_RATIO * 100)}%) — không được coi là đạt`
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
    ...stuckPayload,
    ...textPayload,
  };
}

export function formatRow(entry) {
  const c = entry.counts || {};
  const worst = entry.worst ? `ratio ${Number(entry.worst.ratio).toFixed(2)} @ ${entry.worst.selector}` : "không có phần tử";
  const vanish = c.vanished ? ` · mất ${c.vanished}` : "";
  const stuck = c.stuck ? ` · trắng ${c.stuck}` : "";
  return `${entry.verdict.padEnd(14)} ${String(entry.kit).padEnd(38)} ${String(entry.styleId).padEnd(18)} lỗi gốc ${String(c.baseline ?? 0).padStart(2)} · sau Style ${String(c.styled ?? 0).padStart(2)}${vanish}${stuck} · ${worst}`;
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

/**
 * Đo bằng chứng chữ cho MỘT lượt probe: chọn mẫu đại diện, chấm bằng computed style, mẫu nào
 * KHÔNG ghép được nền thì gọi PIXEL PLATE (chụp ảnh đã ẩn phần vẽ chữ) — chỉ cho đúng các mẫu đó,
 * không chụp lại toàn bộ, để không phình thời gian quét.
 */
export async function measureTextEvidence(probe, projectDir, errors = [], label = "measure") {
  const raw = Array.isArray(probe?.texts) ? probe.texts : [];
  const representatives = selectTextRepresentatives(raw);
  const needPixels = [];
  for (const rep of representatives) {
    const r = resolveTextColor(rep);
    // Chạy pixel plate khi computed style KHÔNG đo được, hoặc khi vùng chữ có pseudo-element nền
    // (texture ::before/::after) — audit v2: pseudo không bao giờ đo được bằng computed style.
    if (r.skipped) continue;
    if (r.ok && rep.pseudoRisk !== true && rep.insetShadowRisk !== true) continue;
    if (!rep.box || !rep.selector) continue;
    const above = resolvePaintAbove(Array.isArray(rep.paintPoints) ? rep.paintPoints[0] : null);
    needPixels.push({
      at: rep.at ?? null,
      box: rep.box,
      selector: rep.selector,
      text: rep.text,
      matchIndex: Number.isFinite(Number(rep.matchIndex)) ? Number(rep.matchIndex) : 0,
      needForeground: true,
      ref: rep,
    });
  }
  if (needPixels.length) {
    try {
      const pixels = await probeTextPixels(projectDir, needPixels);
      for (const req of needPixels) {
        const key = `${req.selector}|${req.text}|${req.matchIndex}`;
        const hit = pixels.get(key);
        if (!hit) continue;
        if (hit.invisible) {
          req.ref.pixelInvisible = true;
          if (Array.isArray(hit.clusters) && hit.clusters.length) req.ref.pixelBg = hit.clusters;
          if (Array.isArray(hit.fgClusters) && hit.fgClusters.length) req.ref.pixelFg = hit.fgClusters;
          if (hit.fgCore && Number.isFinite(hit.fgCore.r)) req.ref.fgCore = hit.fgCore;
          continue;
        }
        if (Array.isArray(hit.clusters) && hit.clusters.length) req.ref.pixelBg = hit.clusters;
        if (Array.isArray(hit.fgClusters) && hit.fgClusters.length) req.ref.pixelFg = hit.fgClusters;
        if (hit.fgCore && Number.isFinite(hit.fgCore.r)) req.ref.fgCore = hit.fgCore;
        if (hit.inkBBox) req.ref.inkBBox = hit.inkBBox;
        if (hit.usedFullBox) req.ref.usedFullBox = true;
      }
    } catch (err) {
      errors.push(`${label} (pixel plate): ${err?.message || err}`);
    }
  }
  return summarizeResolvedText(representatives, { frames: raw.length });
}

export async function runKit(kitId, opts = {}) {
  const styleId = opts.styleId || DEFAULT_STYLES.dark;
  const kitDir = resolveKitDir(kitId);
  const tmp = path.join(WORKSPACE, "tmp", "ksc", `${sanitizeName(kitId)}__${sanitizeName(styleId)}__${process.pid}-${Date.now()}`);

  const errors = [];
  let baseline = { entries: [], contrastFailures: 0 };
  let styled = { entries: [], contrastFailures: 0 };
  let styleRoles = null;
  let surface = null;
  let textBaseline = null;
  let textStyled = null;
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

    // Đo MÀU CHỮ lần gốc bằng getComputedStyle (không cần khối): cần baseline để biết một vi phạm
    // sau Style là do Style hay đã có từ gốc. Lỗi probe ⇒ ghi errors, nhóm chữ coi như chưa khẳng
    // định (attribution bảo thủ về phía Style), KHÔNG tự coi là đạt.
    if (!opts.skipTextProbe) {
      try {
        const baseProbe = await probeSurfaces(tmp, { settleMs: 800, collectBlocks: false, collectText: true });
        if (baseProbe.ok === false) errors.push(`lần đo chữ gốc: ${baseProbe.error || "không rõ lỗi"}`);
        else textBaseline = await measureTextEvidence(baseProbe, tmp, errors, "lần đo chữ gốc");
      } catch (err) {
        errors.push(`lần đo chữ gốc: ${err?.message || err}`);
      }
    }

    try {
      const bridge = await bridgeModule();
      const applied = bridge.applyFramejamStyleToProject(tmp, { styleId, kitId });
      styleRoles = applied?.styleRoles ?? null;
      if (!fs.existsSync(path.join(tmp, "framejam-style.css"))) {
        throw new Error("applyFramejamStyleToProject không sinh framejam-style.css");
      }
      styled = validateJson(tmp);
      // Đo KHỐI ngay trên bản tạm đã áp Style: cần background-color computed + diện tích, thứ mà
      // `hyperframes validate` không trả. Lỗi probe không được làm sập cổng: ghi vào errors, nhóm
      // SURFACE-STUCK coi như chưa đo được (không tự coi là đạt).
      if (!opts.skipSurfaceProbe) {
        surface = await probeSurfaces(tmp, { styleRoles });
        if (surface && surface.ok === false) errors.push(`lần đo khối (surface): ${surface.error || "không rõ lỗi"}`);
      }
      if (!opts.skipTextProbe && surface && surface.ok !== false) {
        textStyled = await measureTextEvidence(surface, tmp, errors, "lần đo chữ sau Style");
      }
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
      surface,
      allowSurfaceStuck: !!opts.allowSurfaceStuck,
      textBaseline,
      textStyled,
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
      stuck: classified.stuck,
      surface: classified.surface,
      text: classified.text,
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
 * Khoảng là FALLBACK bên trong `var(--token, <fallback>)` của một giá trị CSS, kèm tên token.
 * Dùng để không tố cáo `color: var(--mute, color-mix(...))` khi `--mute` ĐÃ được khai ở nơi khác:
 * lúc đó fallback không bao giờ có hiệu lực nên màu chữ vẫn là giá trị thường (đo được).
 */
export function varFallbackSpans(value) {
  const text = String(value || "");
  const spans = [];
  for (let i = 0; i < text.length; i++) {
    if (!/^var$/i.test(text.slice(i, i + 3)) || text[i + 3] !== "(") continue;
    let j = i + 4;
    while (j < text.length && /\s/.test(text[j])) j++;
    if (text.slice(j, j + 2) !== "--") continue;
    let k = j;
    while (k < text.length && /[\w-]/.test(text[k])) k++;
    const token = text.slice(j, k);
    let depth = 0;
    let comma = -1;
    let end = -1;
    for (let m = i + 4; m < text.length; m++) {
      const ch = text[m];
      if (ch === "(") depth++;
      else if (ch === ")") {
        if (depth === 0) {
          end = m;
          break;
        }
        depth--;
      } else if (ch === "," && depth === 0 && comma === -1) comma = m;
    }
    if (comma !== -1 && end !== -1) spans.push({ token, start: comma + 1, end });
    if (end !== -1) i = end;
  }
  return spans;
}

/** Tập custom property đã được khai ở một bộ văn bản CSS/HTML (để biết fallback có hiệu lực hay không). */
export function collectDefinedTokens(texts = []) {
  const out = new Set();
  for (const raw of [].concat(texts || [])) {
    for (const m of String(raw || "").matchAll(/(?:^|[;{\s])(--[A-Za-z0-9_-]+)\s*:/g)) out.add(m[1]);
  }
  return out;
}

/** Mọi vị trí có hàm màu "hyperframes bỏ qua" trong một giá trị CSS. */
function blindColorFunctionMatches(value) {
  const raw = String(value || "");
  const out = [];
  for (const m of raw.matchAll(new RegExp(BLIND_COLOR_FN_RE.source, "gi"))) {
    out.push({ index: (m.index ?? 0) + (m[0].length - m[0].trimStart().length), name: m[1] });
  }
  return out;
}

/**
 * Liệt kê khai báo MÀU CHỮ mà cổng không đo được: prop `color`/`fill`/`-webkit-text-fill-color`
 * với giá trị dùng `color-mix(`/`color(`/`lab(`/`oklch(`/`hwb(`...
 * Chỉ để BÁO CÁO (không phải vi phạm chặn): mục đích là không im lặng bỏ qua chỗ đo bị mù.
 * `definedTokens`: token đã khai trong kit — hàm màu nằm trong FALLBACK của `var()` có token sống
 * thì không tính (fallback không có hiệu lực, màu dùng là giá trị thường nên đo được bình thường).
 */
export function detectBlindTextColor(cssText, { definedTokens = new Set() } = {}) {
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
    const spans = varFallbackSpans(value);
    const liveMatches = blindColorFunctionMatches(value).filter(
      (hit) =>
        !spans.some((span) => hit.index >= span.start && hit.index < span.end && definedTokens.has(span.token))
    );
    if (!liveMatches.length) continue; // hàm màu chỉ nằm trong fallback của token đang sống ⇒ không mù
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

/**
 * Độ phủ của lớp đo chữ (getComputedStyle) theo kit, đọc từ báo cáo quét đầy đủ. Dùng để biết một
 * khai báo `color-mix()` có THẬT SỰ được đo hay chỉ mới có đường đo trên giấy.
 */
export function textCoverageByKit(jsonPath = REPORT_JSON) {
  const coverage = new Map();
  try {
    const report = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    for (const e of report.kits || []) {
      const t = e?.text?.styled;
      if (!t) continue;
      const cur = coverage.get(e.kit) || { measured: 0, unmeasured: 0 };
      cur.measured += Number(t.measured) || 0;
      cur.unmeasured += Number(t.unmeasuredTotal) || 0;
      coverage.set(e.kit, cur);
    }
    return { ok: coverage.size > 0, coverage, generatedAt: report.generatedAt || null };
  } catch {
    return { ok: false, coverage, generatedAt: null };
  }
}

/**
 * Kit còn BLIND-TEXT = có khai báo màu CHỮ bằng hàm mà hyperframes bỏ qua VÀ chưa có bằng chứng đo
 * bằng getComputedStyle trong báo cáo quét. Không báo cáo ⇒ chưa chứng minh được ⇒ vẫn tính là mù
 * (không được tự coi là đã đo). Đây là lý do BLIND-TEXT 0/52 phải đi kèm một lần quét đầy đủ.
 */
export function blindTextKits(results = [], { reportOk = false, coverage = new Map() } = {}) {
  const out = [];
  for (const r of results) {
    const declarations = (r.blindText || []).length;
    if (!declarations) continue;
    const measured = Number(coverage.get(r.kit)?.measured) || 0;
    if (!reportOk || measured <= 0) out.push({ ...r, declarations, measured });
  }
  return out;
}

export function runLint(kitIds) {
  const results = [];
  const coverage = textCoverageByKit();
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
    const definedTokens = collectDefinedTokens(texts);
    const hits = [];
    const blindText = [];
    for (const file of files) {
      if (/framejam-style\.css$/i.test(file)) continue;
      const text = fs.readFileSync(file, "utf8");
      const found = lintLiteralPalette(text, { ...palette, paintTokens });
      for (const h of found) hits.push({ ...h, file: path.relative(kitDir, file) });
      for (const b of detectBlindTextColor(text, { definedTokens })) blindText.push({ ...b, file: path.relative(kitDir, file) });
    }
    results.push({
      kit: kitId,
      palette,
      hits,
      blindText,
      textMeasured: Number(coverage.coverage.get(kitId)?.measured) || 0,
      textReportAt: coverage.generatedAt,
    });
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
  let stuck = 0;
  for (const e of entries) {
    if (e.verdict === "PASS") out.pass++;
    else if (e.verdict === "STYLE-BROKEN") out.styleBroken++;
    else if (e.verdict === "ALREADY-BROKEN") out.alreadyBroken++;
    else if (e.verdict === "UNMEASURED") out.unmeasured++;
    else if (e.verdict === VANISHED_VERDICT) vanished++;
    else if (e.verdict === SURFACE_STUCK_VERDICT) stuck++;
    else if (e.verdict === NO_TEXT_VERDICT) noText++;
    else out.noData++;
  }
  // VANISHED đếm RIÊNG, không gộp vào PASS/UNMEASURED: đây là "đo mù cấp phần tử", không phải đạt.
  // Ở chế độ cũ chỉ thêm khoá khi có ca thật để giữ đúng hợp đồng 5 khoá cho caller/test cũ.
  if (vanished || extended) out.vanished = vanished;
  // SURFACE-STUCK cũng đếm riêng (lỗi do Style, tính vào exit code) theo cùng quy ước khoá.
  if (stuck || extended) out.stuck = stuck;
  if (!extended) return out;
  // Đo chữ bằng getComputedStyle: tổng hợp để báo cáo thấy được độ phủ thật của lớp đo mới.
  let textMeasured = 0;
  let textUnmeasured = 0;
  let textViolations = 0;
  let textLowCoverage = 0;
  let pixelPlateUsed = 0;
  for (const e of entries) {
    const t = e?.text?.styled;
    if (t && e?.text?.coverageBlocked) textLowCoverage += 1;
    if (!t) continue;
    textMeasured += Number(t.measured) || 0;
    textUnmeasured += Number(t.unmeasuredTotal) || 0;
    textViolations += Number(t.violationsTotal ?? (t.violations || []).length) || 0;
    for (const [src, n] of Object.entries(t.bgSources || {})) if (/pixel/i.test(src)) pixelPlateUsed += Number(n) || 0;
  }
  // NO-TEXT ra khỏi mẫu số: kit không có phần tử chữ thì không thể "đạt" hay "không đạt" tương phản.
  return { ...out, noText, sample: out.total - noText, textMeasured, textUnmeasured, textViolations, textLowCoverage, pixelPlateUsed };
}

function mdCell(v) {
  return String(v ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

/**
 * Ghi NGUYÊN TỬ: ghi ra `<đích>.tmp-<pid>` rồi `rename` đè. Báo cáo (JSON ~163 KB) bị chat khác đọc
 * trong lúc ghi; `writeFileSync` thẳng vào đích sẽ để lại JSON cụt nếu người đọc tới đúng lúc.
 */
export function writeFileAtomic(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp-${process.pid}`;
  fs.writeFileSync(tmpPath, content);
  fs.renameSync(tmpPath, filePath);
}

export function writeReports(entries, { jsonPath = REPORT_JSON, mdPath = REPORT_MD, command = "", includeLegacy = false, allowVanish = false, allowSurfaceStuck = false } = {}) {
  const counted = summarize(entries, { extended: true });
  // Mẫu số đạt/không đạt: mặc định trừ nhóm NO-TEXT; --include-legacy thì tính cả nhóm đó (để nhìn nợ đo).
  const sample = includeLegacy ? counted.total : counted.sample;
  const summary = { ...counted, sample };
  const payload = {
    generatedAt: new Date().toISOString(),
    command,
    styles: DEFAULT_STYLES,
    thresholds: { normal: AA_NORMAL, large: AA_LARGE, surfaceWhiteMin: SURFACE_WHITE_MIN, surfaceMinArea: SURFACE_MIN_AREA, surfaceMinSide: SURFACE_MIN_SIDE, surfaceDarkL: SURFACE_DARK_L },
    includeLegacy,
    allowVanish,
    allowSurfaceStuck,
    summary,
    kits: entries,
  };
  writeFileAtomic(jsonPath, JSON.stringify(payload, null, 2) + "\n");

  const broken = entries.filter((e) => e.verdict === "STYLE-BROKEN");
  const already = entries.filter((e) => e.verdict === "ALREADY-BROKEN");
  const noData = entries.filter((e) => e.verdict === "NO-DATA");
  const unmeasured = entries.filter((e) => e.verdict === "UNMEASURED");
  const vanished = entries.filter((e) => e.verdict === VANISHED_VERDICT);
  const noText = entries.filter((e) => e.verdict === NO_TEXT_VERDICT);
  const surfaceStuck = entries.filter((e) => e.verdict === SURFACE_STUCK_VERDICT);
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
  lines.push(`| SURFACE-STUCK | ${summary.stuck || 0} | Nền sau Style đã tối nhưng khối (>=${SURFACE_MIN_AREA}px², hai chiều >=${SURFACE_MIN_SIDE}px) vẫn nền gần trắng (>=${SURFACE_WHITE_MIN}/255) — lỗi do Style, phải sửa |`);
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

  if (surfaceStuck.length) {
    lines.push("## 4b. Khối nền gần trắng giữa Style tối (SURFACE-STUCK)");
    lines.push("");
    lines.push("Đo bằng Chrome thật trên bản tạm đã áp Style: mọi phần tử khối có diện tích");
    lines.push(`>= ${SURFACE_MIN_AREA}px² và CẢ HAI chiều >= ${SURFACE_MIN_SIDE}px (loại vạch/thanh mảnh), đọc \`getComputedStyle(el).backgroundColor\`. Chỉ báo khi biến giữ vai trò NỀN`);
    lines.push(`sau Style có độ sáng L < ${SURFACE_DARK_L} (thang 0–100, công thức WCAG) mà khối vẫn gần trắng tuyệt đối`);
    lines.push(`(cả 3 kênh >= ${SURFACE_WHITE_MIN}). Đây là card \`#fff\` cứng không đi qua \`--surface\`/\`--paper\`.`);
    lines.push("Cờ `--allow-surface-stuck` tắt nhóm này khi nghi báo động giả.");
    lines.push("");
    lines.push("| Kit | Style | Nền sau Style (L) | Số khối | Selector | Màu nền khối | Diện tích |");
    lines.push("|---|---|---|---|---|---|---|");
    for (const e of surfaceStuck) {
      const list = (e.stuck || []).slice(0, 8);
      if (!list.length) {
        lines.push(`| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | ${e.surface?.bgL ?? "?"} | 0 | ? | ? | ? |`);
        continue;
      }
      for (const v of list) {
        lines.push(
          `| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | ${e.surface?.bgL ?? "?"} | ${e.stuck?.length ?? 0} | \`${mdCell(v.selector)}\` | \`${mdCell(v.bg)}\` | ${Number(v.area) || 0}px² |`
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

  const textProblemKits = entries.filter((e) => {
    const t = e?.text?.styled;
    return t && ((t.violations || []).length > 0 || (t.unmeasuredTotal || 0) > 0);
  });
  if (textProblemKits.length) {
    lines.push("## 6c. Màu chữ đo bằng getComputedStyle");
    lines.push("");
    lines.push("Lớp đo này đọc `color`/`-webkit-text-fill-color`/`fill` ĐÃ TÍNH của từng phần tử tự hiển thị chữ, rồi ghép nền theo ĐÚNG THỨ TỰ SƠN bằng `document.elementsFromPoint()` tại 1–2 điểm trong vùng chữ (back-to-front tới canvas; gặp gradient/ảnh/media/overlay phủ trên chữ/`pointer-events:none` có vẽ ⇒ UNMEASURED, không đoán) và tính WCAG (chữ thường 4.5, chữ lớn 3.0 với >=24px hoặc >=18.66px+weight>=700). Vi phạm ở đây được cộng vào kết luận của kit (mới sau Style ⇒ STYLE-BROKEN, có từ gốc ⇒ ALREADY-BROKEN); dòng có phủ mẫu < 80% bị chặn PASS thành UNMEASURED.");
    lines.push("");
    lines.push("| Kit | Style | Mẫu đo | Vi phạm | Chưa đo được | Phủ | Vi phạm nặng nhất |");
    lines.push("|---|---|---|---|---|---|---|");
    for (const e of textProblemKits) {
      const t = e.text.styled;
      const w = t.worst;
      const coverage = t.samples ? Math.round((t.measured / t.samples) * 100) : 0;
      lines.push(
        `| ${mdCell(e.kit)} | ${mdCell(e.styleId)} | ${t.measured}/${t.samples} | ${t.violationsTotal ?? (t.violations || []).length} | ${t.unmeasuredTotal || 0} | ${coverage}%${e.text.coverageBlocked ? " ⛔" : ""} | ${
          w ? `${mdCell(w.selector)} · ${Number(w.ratio).toFixed(2)} (cần ${w.threshold})` : "-"
        } |`
      );
    }
    lines.push("");
    const unmeasuredList = [];
    for (const e of textProblemKits) {
      for (const u of (e.text.styled.unmeasured || []).slice(0, 5)) {
        unmeasuredList.push(`- \`${e.kit}\` · \`${u.selector}\` "${u.text}" — ${u.reason}`);
      }
    }
    if (unmeasuredList.length) {
      lines.push("Phần tử CHƯA đo được (UNMEASURED của lớp đo chữ, KHÔNG phải đạt):");
      lines.push("");
      lines.push(...unmeasuredList);
      lines.push("");
    }
  }

  lines.push("## 7. Hạn chế của phép đo");
  lines.push("");
  lines.push("- `validate` chỉ đo ở các mốc thời gian nó tự chọn, không phải mọi frame. Caption chỉ xuất hiện ngoài các mốc đó có thể lọt. Đây là lý do báo cáo ghi từng phần tử kèm `time`, không tuyên bố phủ 100% frame.");
  lines.push("- Caption \"chưa đọc tới\" được thiết kế mờ có chủ ý. Nếu ratio nằm trong khoảng 3.0–4.5, cổng ghi cảnh báo riêng (`captionWarnings`) chứ không tính là hỏng: 3.0 là ngưỡng WCAG cho chữ lớn, và caption là chữ lớn.");
  lines.push("- Kit phủ toàn khung bằng ảnh/video hoặc renderer không dựng DOM chữ sẽ ra `NO-TEXT` (không có phần tử chữ) hoặc `NO-DATA` (validate lỗi). Không được đọc là \"đã đạt\".");
  lines.push("- Màu chữ khai bằng `color-mix()`/`color()`/`lab()`/`oklch()`/`hwb()` mà `hyperframes validate` bỏ qua (Chrome serialize `color(srgb …)`) được cổng đo LẠI bằng `getComputedStyle(el).color` + tự tính WCAG. Nền được ghép theo đúng thứ tự sơn (`elementsFromPoint`), nên lớp gradient/ảnh nằm giữa tổ tiên đục và chữ KHÔNG còn bị bỏ qua (bug audit 2026-11-08). Phần tử có nền gradient/ảnh/media, có overlay phủ trên chữ, hoặc đang mờ dở (opacity < 0,95) xếp vào UNMEASURED — không tính là đạt; dòng có phủ mẫu < 80% bị chặn PASS.");
  lines.push("- Nhóm VANISHED so `selector` + `text`. Vì `validate` tự chọn mốc thời gian, một phần tử CHỈ xuất hiện ngoài các mốc đó có thể bị báo \"biến mất\" oan. Cờ `--allow-vanish` để tắt khi nghi báo động giả; mặc định BẬT vì bỏ lọt ca đo mù nguy hiểm hơn.");
  lines.push(`- Nhóm SURFACE-STUCK cần Chrome thật (puppeteer-core có sẵn trong môi trường hyperframes). Nếu không mở được Chrome, nhóm này KHÔNG đo được và ghi lỗi vào \`errors\`: không được đọc là \"đã đạt\". Phần tử ẩn bằng \`display:none\`/diện tích 0 ở thời điểm đo sẽ lọt (báo động giả thấp, bỏ sót cao hơn).`);
  lines.push("");
  lines.push("## 8. Lệnh tái lập");
  lines.push("");
  lines.push("```bash");
  lines.push("node tools/kit-style-contrast.mjs --only kit-woodcut-film --both-styles");
  lines.push("node tools/kit-style-contrast.mjs --both-styles --jobs 3");
  lines.push("node tools/kit-style-contrast.mjs --lint");
  lines.push("node tools/kit-style-contrast.mjs --both-styles --include-legacy   # tính cả nhóm NO-TEXT vào mẫu số");
  lines.push("node tools/kit-style-contrast.mjs --both-styles --allow-vanish    # tắt nhóm VANISHED (đo mù cấp phần tử)");
  lines.push("node tools/kit-style-contrast.mjs --surface-report --no-contrast-report  # chỉ quét + ghi KIT-SURFACE-STUCK.json");
  lines.push("node tools/kit-style-contrast.mjs --only kit-hiring --allow-surface-stuck # tắt nhóm SURFACE-STUCK cho 1 kit");
  lines.push("```");
  lines.push("");

  writeFileAtomic(mdPath, lines.join("\n"));
  return { jsonPath, mdPath, summary };
}

/**
 * Ghi báo cáo riêng cho nhóm SURFACE-STUCK: `sokinl-ai/docs/KIT-SURFACE-STUCK.json`.
 * Hợp đồng: `{ generatedAt, styleId, command, totals:{kits, stuck, elements}, kits:[{kit, stuck, elements}] }`
 * — LUÔN có đủ một dòng cho mỗi kit đã quét (kể cả kit sạch, `stuck: 0`) để `kits.length` đếm được,
 * và `totals.stuck` là SỐ KIT có ít nhất 1 khối trắng (không phải số khối; số khối nằm ở `elements`).
 */
export function writeSurfaceReport(entries, { jsonPath = SURFACE_REPORT_JSON, styleId = DEFAULT_STYLES.dark, command = "" } = {}) {
  const kits = entries.map((e) => {
    const elements = (e.stuck || []).map((v) => ({
      selector: v.selector,
      bg: v.bg,
      area: v.area,
      ...(Number.isFinite(Number(v.width)) ? { width: Number(v.width) } : {}),
      ...(Number.isFinite(Number(v.height)) ? { height: Number(v.height) } : {}),
      ...(v.text ? { text: v.text } : {}),
    }));
    return {
      kit: e.kit,
      stuck: elements.length,
      elements,
      ...(e.surface?.ok === false ? { probeError: e.surface.error || "không đo được khối" } : {}),
    };
  });
  const probed = entries.filter((e) => e.surface?.ok).length;
  const payload = {
    generatedAt: new Date().toISOString(),
    styleId,
    command,
    thresholds: { whiteMin: SURFACE_WHITE_MIN, minArea: SURFACE_MIN_AREA, minSide: SURFACE_MIN_SIDE, darkL: SURFACE_DARK_L, minAlpha: SURFACE_MIN_ALPHA, minVisibleOpacity: SURFACE_MIN_VISIBLE_OPACITY },
    totals: {
      kits: kits.length,
      stuck: kits.filter((k) => k.stuck > 0).length,
      elements: kits.reduce((sum, k) => sum + k.stuck, 0),
      probed,
      probeErrors: kits.length - probed,
    },
    kits,
  };
  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify(payload, null, 2) + "\n");
  return { jsonPath, totals: payload.totals };
}


/**
 * Chỉ cập nhật các dòng vừa đo vào báo cáo đã có, không cần quét lại 52 kit.
 * Dùng khi vừa sửa 1-2 kit: `--only <kit> --both-styles --write`.
 */
export function mergeReportRows(entries, { jsonPath = REPORT_JSON, mdPath = REPORT_MD, command = "", includeLegacy = false, allowVanish = false, allowSurfaceStuck = false } = {}) {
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
    allowSurfaceStuck: allowSurfaceStuck || !!old.allowSurfaceStuck,
  });
}

export function readReport(jsonPath = REPORT_JSON) {
  if (!fs.existsSync(jsonPath)) throw new Error(`chưa có báo cáo ${jsonPath} — chạy cổng trước rồi hãy --report`);
  return JSON.parse(fs.readFileSync(jsonPath, "utf8"));
}

/* ---------------------------------------------------------------- CLI */

function parseArgs(argv) {
  const out = {
    only: null,
    style: null,
    bothStyles: false,
    jobs: 3,
    lint: false,
    report: false,
    keep: false,
    write: false,
    includeLegacy: false,
    allowVanish: false,
    allowSurfaceStuck: false,
    surfaceReport: false,
    noContrastReport: false,
    skipSurfaceProbe: false,
    help: false,
  };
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
    else if (a === "--allow-surface-stuck") out.allowSurfaceStuck = true;
    else if (a === "--surface-report") out.surfaceReport = true;
    else if (a === "--no-contrast-report") out.noContrastReport = true;
    else if (a === "--skip-surface-probe") out.skipSurfaceProbe = true;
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
        "  --allow-surface-stuck  TẮT nhóm SURFACE-STUCK (khối nền gần trắng giữa Style tối)",
        "  --surface-report    ghi báo cáo riêng sokinl-ai/docs/KIT-SURFACE-STUCK.json",
        "  --no-contrast-report  KHÔNG ghi KIT-STYLE-CONTRAST.json/.md (chỉ dùng khi đã có báo cáo cũ)",
        "  --skip-surface-probe  bỏ phép đo khối bằng Chrome (nhanh hơn, KHÔNG có nhóm SURFACE-STUCK)",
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
        "lab()/oklch()/hwb() mà lớp đo chữ (getComputedStyle) CHƯA phủ tới. Khai báo đó vẫn ĐO ĐƯỢC:",
        "quét đầy đủ mở Chrome đọc `color` đã tính, ghép nền theo đúng thứ tự sơn (`elementsFromPoint`)",
        "rồi tự chấm WCAG (4.5 / 3.0 cho chữ lớn). Dòng có phủ mẫu chữ < 80% bị chặn PASS (UNMEASURED).",
        "",
        "Nhãn SURFACE-STUCK (lỗi do Style, tính vào exit code như STYLE-BROKEN): sau khi áp Style tối,",
        `${"biến giữ vai trò NỀN có L < "}${SURFACE_DARK_L} (thang 0–100, công thức WCAG) mà còn KHỐI (diện tích`,
        `>= ${SURFACE_MIN_AREA}px², cả hai chiều >= ${SURFACE_MIN_SIDE}px) có computed background-color gần trắng tuyệt đối (cả 3 kênh >= ${SURFACE_WHITE_MIN}).`,
        "Đây là nợ audit v12 mục c: card `#fff` cứng không đi qua --surface/--paper. Cờ",
        "--allow-surface-stuck tắt nhóm này khi nghi báo động giả.",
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
      for (const v of (e.stuck || []).slice(0, 8)) process.stdout.write(`   khối trắng: ${v.selector} bg ${v.bg} ${v.area}px²\n`);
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
    return report.summary.styleBroken > 0 || (report.summary.unmeasured || 0) > 0 || (report.summary.vanished || 0) > 0 || (report.summary.stuck || 0) > 0 ? 1 : 0;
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
    // Màu chữ khai bằng color-mix()/color()/oklch()… KHÔNG còn là "đo mù": lớp đo chữ mở Chrome đọc
    // getComputedStyle(el).color (màu ĐÃ TÍNH) rồi tự tính WCAG. Nhóm BLIND-TEXT giờ nghĩa là "có
    // khai báo mà lớp đo mới CHƯA phủ tới" — đối chiếu báo cáo quét đầy đủ để không tự coi là đã đo.
    const declared = results.filter((r) => (r.blindText || []).length > 0);
    const reportAt = results.find((r) => r.textReportAt)?.textReportAt || null;
    const coverageMap = new Map(results.map((r) => [r.kit, { measured: r.textMeasured }]));
    const blind = blindTextKits(results, { reportOk: !!reportAt, coverage: coverageMap });
    const coveredKits = declared.length - blind.length;
    process.stdout.write(
      `\nmàu chữ khai bằng color-mix()/color()/lab()/oklch()/hwb(): ${declared.length}/${results.length} kit — đo bằng getComputedStyle (màu đã tính), không dựa vào audit của hyperframes\n`
    );
    for (const r of declared) {
      process.stdout.write(`\n${String(r.blindText.length).padStart(2)}  ${r.kit}   ${r.textMeasured > 0 ? `(đã đo ${r.textMeasured} mẫu chữ)` : "(chưa có dữ liệu đo)"}\n`);
      for (const b of r.blindText.slice(0, 8)) {
        process.stdout.write(`      ${b.file}:${b.line}  ${b.prop}: ${b.value}${b.selector ? `   [${b.selector}]` : ""}\n`);
      }
    }
    process.stdout.write(`\nBLIND-TEXT: ${blind.length}/${results.length} kit không có đường đo màu chữ`);
    if (!reportAt) {
      process.stdout.write(
        " — CHƯA có báo cáo quét đầy đủ để đối chiếu; chạy `node tools/kit-style-contrast.mjs --both-styles --write` rồi lint lại\n"
      );
    } else {
      process.stdout.write(` (đối chiếu báo cáo ${reportAt}: ${coveredKits}/${declared.length} kit khai báo đã có mẫu chữ đo được)\n`);
    }
    if (blind.length) {
      for (const r of blind) process.stdout.write(`      còn mù: ${r.kit} (${r.blindText.length} khai báo)\n`);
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
      const r = await runKit(t.kit, {
        styleId: t.styleId,
        keepTmp: args.keep,
        allowVanish: args.allowVanish,
        allowSurfaceStuck: args.allowSurfaceStuck,
        skipSurfaceProbe: args.skipSurfaceProbe,
      });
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
      if (e.text?.styled) {
        const t = e.text.styled;
        process.stdout.write(
          `   đo chữ (getComputedStyle): ${t.measured}/${t.samples} mẫu đo được · ${(t.violations || []).length} vi phạm · ${t.unmeasuredTotal || 0} chưa đo được · ${t.skipped || 0} bỏ qua (ẩn/chuyển cảnh)\n`
        );
        for (const v of (t.violations || []).slice(0, 10)) {
          process.stdout.write(
            `   chữ dưới ngưỡng: ${v.selector} "${v.text}" ratio ${v.ratio} (cần ${v.threshold}) fg ${v.fg} bg ${v.bg} nền=${v.bgSource || "?"}${v.at !== undefined ? ` @${v.at}s` : ""}\n`
          );
        }
        for (const u of (t.unmeasured || []).slice(0, 8)) {
          process.stdout.write(`   chữ chưa đo được: ${u.selector} "${u.text}" — ${u.reason}\n`);
        }
      }
      if (e.verdict === NO_TEXT_VERDICT && e.reason) process.stdout.write(`   lý do: ${e.reason}\n`);
      if (e.verdict === VANISHED_VERDICT && e.reason) process.stdout.write(`   lý do: ${e.reason}\n`);
      if (e.verdict === SURFACE_STUCK_VERDICT && e.reason) process.stdout.write(`   lý do: ${e.reason}\n`);
      for (const v of (e.stuck || []).slice(0, 12)) {
        process.stdout.write(`   khối trắng: ${v.selector} bg ${v.bg} ${v.area}px²${v.text ? ` "${v.text}"` : ""}\n`);
      }
      for (const v of (e.vanished || []).slice(0, 12)) {
        process.stdout.write(`   biến mất: ${v.selector} "${v.text}" (lần gốc đo được, lần Style không còn)\n`);
      }
      for (const err of e.errors) process.stdout.write(`   lỗi: ${err}\n`);
    }
    if (args.surfaceReport) {
      const { jsonPath, totals } = writeSurfaceReport(entries, {
        styleId: entries[0]?.styleId || DEFAULT_STYLES.dark,
        command: `node tools/kit-style-contrast.mjs ${process.argv.slice(2).join(" ")}`.trim(),
      });
      process.stdout.write(`\nbáo cáo SURFACE-STUCK: ${path.relative(WORKSPACE, jsonPath)} · ${JSON.stringify(totals)}\n`);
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

  if (args.surfaceReport) {
    const { jsonPath, totals } = writeSurfaceReport(entries, {
      styleId: styles[0],
      command: `node tools/kit-style-contrast.mjs ${process.argv.slice(2).join(" ")}`.trim(),
    });
    process.stdout.write(`\nbáo cáo SURFACE-STUCK: ${path.relative(WORKSPACE, jsonPath)} · ${JSON.stringify(totals)}\n`);
  }

  if (args.noContrastReport) {
    const summary = summarize(entries, { extended: true });
    process.stdout.write(`\n${JSON.stringify(summary)}\n`);
    return summary.styleBroken > 0 || summary.unmeasured > 0 || (summary.vanished || 0) > 0 || (summary.stuck || 0) > 0 ? 1 : 0;
  }

  const { summary } = writeReports(entries, {
    command: `node tools/kit-style-contrast.mjs ${process.argv.slice(2).join(" ")}`.trim(),
    includeLegacy: args.includeLegacy,
    allowVanish: args.allowVanish,
    allowSurfaceStuck: args.allowSurfaceStuck,
  });
  process.stdout.write(`\n${JSON.stringify(summary)}\n`);
  process.stdout.write(`báo cáo: ${path.relative(WORKSPACE, REPORT_JSON)} · ${path.relative(WORKSPACE, REPORT_MD)}\n`);
  return summary.styleBroken > 0 || summary.unmeasured > 0 || (summary.vanished || 0) > 0 || (summary.stuck || 0) > 0 ? 1 : 0;
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (invokedDirectly) {
  main()
    .then(async (code) => {
      await closeSurfaceBrowser();
      process.exit(code);
    })
    .catch(async (err) => {
      process.stderr.write(`\nLỖI: ${err?.message || err}\n`);
      await closeSurfaceBrowser();
      process.exit(2);
    });
}
