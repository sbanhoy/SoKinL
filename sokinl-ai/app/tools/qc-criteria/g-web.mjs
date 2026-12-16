// Nhóm tiêu chí G — Web / UI / A11y của QC-1000.
// Hợp đồng số lượng: 80 tiêu chí, đúng 16 P0, 44 P1, 20 P2 (xem CONTRACT trong qc-criteria.mjs).
// Mỗi tiêu chí: { prio, title, probe, ref, readonly? }. id do assembler gán, KHÔNG khai tay.
//
// Nguyên tắc trung thực của nhóm:
// - Số liệu contrast/pixel lấy từ báo cáo JSON đang có trong cây làm việc hôm nay.
// - Hai cổng chất lượng P0 (0 kit STYLE-BROKEN, 0 kit NO-EFFECT) ĐANG ĐỎ theo đúng số đo hiện tại.
//   Không được làm mềm hai cổng này thành "ghi nhận số cũ".
// - Probe đọc JSON đã đo là probe nhẹ, không đánh dấu heavy: mặc định vẫn chấm được.
import path from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// sokinl-ai/app/tools/qc-criteria -> gốc workspace (Content Creater)
export const REPO_ROOT = path.resolve(HERE, "../../../..");

const WEB = "sokinl-ai/web";
const INDEX_HTML = `${WEB}/index.html`;
const STUDIO_HTML = `${WEB}/studio-3d-live.html`;
const STUDIO_JS = `${WEB}/studio-3d-live.js`;
const SIMPLE_CSS = `${WEB}/simple.css`;
const STUDIO_CSS = `${WEB}/studio-3d-live.css`;
const APPLE_CSS = `${WEB}/apple-create.css`;
const MANIFEST = `${WEB}/manifest.json`;
const SW = `${WEB}/sw.js`;
const CONTRAST = "sokinl-ai/docs/KIT-STYLE-CONTRAST.json";
const PIXELS = "sokinl-ai/docs/KIT-STYLE-PIXELS.json";
const IMPECCABLE_BRIDGE = "tools/impeccable-agent.sh";
const PRODUCT = "sokinl-ai/PRODUCT.md";

const GROUP_MODULE = "sokinl-ai/app/tools/qc-criteria/g-web.mjs";
const BROWSER_MODULE = "sokinl-ai/app/tools/qc-browser-probe.mjs";

const STUDIO_ROOT = "http://127.0.0.1:4317/";
const INDEX_URL = "http://127.0.0.1:4317/index.html";

// ---------------------------------------------------------------- helpers

function pick(obj, dotted) {
  if (!dotted) return obj;
  return String(dotted)
    .split(".")
    .filter((part) => part !== "")
    .reduce((acc, key) => (acc === null || acc === undefined ? acc : acc[key]), obj);
}

function show(value) {
  if (typeof value === "string") return value.length > 48 ? `"${value.slice(0, 48)}…"` : `"${value}"`;
  if (Array.isArray(value)) return `[${value.length} phần tử]`;
  if (value && typeof value === "object") return "{object}";
  return String(value);
}

function clip(text, max = 300) {
  const value = String(text ?? "").replace(/\s+/g, " ").trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function compare({ mode = "equals", value, spec }) {
  switch (mode) {
    case "equals":
      return value === spec.value
        ? { ok: true, detail: `${show(value)}` }
        : { ok: false, detail: `${show(value)} != ${show(spec.value)}` };
    case "atLeast":
      return Number(value) >= Number(spec.value)
        ? { ok: true, detail: `${show(value)} >= ${show(spec.value)}` }
        : { ok: false, detail: `${show(value)} < ${show(spec.value)}` };
    case "length":
      return Array.isArray(value) && value.length === Number(spec.value)
        ? { ok: true, detail: `${value.length} phần tử` }
        : { ok: false, detail: `độ dài ${Array.isArray(value) ? value.length : "n/a"} != ${show(spec.value)}` };
    case "count": {
      if (!Array.isArray(value)) return { ok: false, detail: "giá trị không phải mảng" };
      const got = value.filter((item) => item?.[spec.prop] === spec.value).length;
      return got === Number(spec.count)
        ? { ok: true, detail: `${spec.prop}="${show(spec.value)}" có ${got}` }
        : { ok: false, detail: `${spec.prop}="${show(spec.value)}" có ${got}, cần ${show(spec.count)}` };
    }
    case "unique": {
      if (!Array.isArray(value)) return { ok: false, detail: "giá trị không phải mảng" };
      const got = new Set(value.map((item) => item?.[spec.prop])).size;
      return got === Number(spec.count)
        ? { ok: true, detail: `${got} ${spec.prop} khác nhau` }
        : { ok: false, detail: `${got} ${spec.prop} khác nhau, cần ${show(spec.count)}` };
    }
    case "every": {
      if (!Array.isArray(value)) return { ok: false, detail: "giá trị không phải mảng" };
      const missing = value.filter((item) => !item?.[spec.prop]).length;
      return missing === 0
        ? { ok: true, detail: `${value.length}/${value.length} mục có ${spec.prop}` }
        : { ok: false, detail: `${missing}/${value.length} mục thiếu ${spec.prop}` };
    }
    case "ageHours": {
      const stamp = Date.parse(String(value ?? ""));
      if (!Number.isFinite(stamp)) return { ok: false, detail: `mốc thời gian không đọc được: ${show(value)}` };
      const hours = (Date.now() - stamp) / 3_600_000;
      return hours <= Number(spec.value)
        ? { ok: true, detail: `${hours.toFixed(1)} giờ tuổi, hạn ${show(spec.value)} giờ` }
        : { ok: false, detail: `${hours.toFixed(1)} giờ tuổi, quá hạn ${show(spec.value)} giờ` };
    }
    default:
      return { ok: false, detail: `chế độ so sánh lạ: ${mode}` };
  }
}

/**
 * Đọc một báo cáo JSON đã đo trong repo và so một trường theo chế độ cho trước.
 * Dùng cho tiêu chí kind "node": module này export hàm, qc-probes gọi fn(...args).
 * spec: { file, field, mode, value, prop, count, expects }
 */
export async function checkReport(spec = {}) {
  const file = String(spec.file ?? "");
  if (!file) return { ok: false, evidence: "thiếu file báo cáo" };
  const abs = path.resolve(REPO_ROOT, file);
  let data;
  try {
    data = JSON.parse(await readFile(abs, "utf8"));
  } catch (error) {
    return { ok: false, evidence: clip(`không đọc được ${file}: ${error?.message ?? error}`) };
  }
  try {
    if (spec.mode === "all") {
      const problems = [];
      const done = [];
      for (const item of Array.isArray(spec.expects) ? spec.expects : []) {
        const value = pick(data, item.field);
        if (value === undefined) {
          problems.push(`thiếu trường ${item.field}`);
          continue;
        }
        const outcome = compare({ mode: item.mode ?? "equals", value, spec: item });
        if (!outcome.ok) problems.push(`${item.field}: ${outcome.detail}`);
        else done.push(`${item.field}=${outcome.detail}`);
      }
      const ok = problems.length === 0;
      return {
        ok,
        evidence: clip(ok ? `${file}: ${done.join(", ")}` : `${file}: ${problems.join("; ")}`),
      };
    }

    // Chế độ tự nhất quán: KHÔNG ghim số đo của một lần chạy (số đó đổi mỗi lần báo cáo đo lại),
    // mà bắt phần tóm tắt phải khớp với chính các dòng chi tiết trong cùng file.
    // Nhờ vậy tiêu chí còn đúng sau khi vá cổng đo hoặc sau khi sửa kit, không sinh FAIL giả.
    if (spec.mode === "countMatches") {
      const rows = pick(data, spec.arrayField);
      if (!Array.isArray(rows)) {
        return { ok: false, evidence: clip(`${file}: ${spec.arrayField} không phải mảng`) };
      }
      const got = rows.filter((row) => pick(row, spec.prop) === spec.value).length;
      const declared = pick(data, spec.field);
      const ok = declared === got;
      return {
        ok,
        evidence: clip(
          ok
            ? `${file}: ${spec.field}=${show(declared)} khớp ${got} dòng ${spec.arrayField}[].${spec.prop}=${show(spec.value)}`
            : `${file}: ${spec.field}=${show(declared)} != ${got} dòng ${spec.arrayField}[].${spec.prop}=${show(spec.value)}`,
        ),
      };
    }
    if (spec.mode === "sumMatches") {
      const rows = pick(data, spec.arrayField);
      if (!Array.isArray(rows)) {
        return { ok: false, evidence: clip(`${file}: ${spec.arrayField} không phải mảng`) };
      }
      const sum = rows.reduce((total, row) => total + (Number(pick(row, spec.prop)) || 0), 0);
      const declared = Number(pick(data, spec.field));
      const ok = Number.isFinite(declared) && declared === sum;
      return {
        ok,
        evidence: clip(
          ok
            ? `${file}: ${spec.field}=${declared} bằng tổng ${sum} của ${rows.length} dòng ${spec.arrayField}[].${spec.prop}`
            : `${file}: ${spec.field}=${Number.isFinite(declared) ? declared : "n/a"} != tổng ${sum} của ${rows.length} dòng ${spec.arrayField}[].${spec.prop}`,
        ),
      };
    }

    const field = String(spec.field ?? "");
    const value = pick(data, field);
    if (value === undefined) {
      return { ok: false, evidence: clip(`${file}: không có trường ${field || "(rỗng)"}`) };
    }
    const outcome = compare({ mode: spec.mode ?? "equals", value, spec });
    const detail = spec.mode === "equals"
      ? `${field} = ${outcome.detail}`
      : `${field}: ${outcome.detail}`;
    return { ok: outcome.ok, evidence: clip(`${file}: ${detail}`) };
  } catch (error) {
    return { ok: false, evidence: clip(`${file}: lỗi đọc ${spec.field}: ${error?.message ?? error}`) };
  }
}

// ---------------------------------------------------------------- probe factories

const file = (target, match, count) => {
  const probe = { kind: "file", path: target };
  if (match !== undefined) probe.match = match;
  if (count !== undefined) probe.count = count;
  return probe;
};

const http = (target, expect) => ({ kind: "http", path: target, ...(expect ? { expect } : {}) });

const cli = (args, extra = {}) => ({ kind: "cli", cmd: "bash", args, ...extra });

const compose = (probes) => ({ kind: "compose", probes });

const reportContrast = (spec) => ({ kind: "node", module: GROUP_MODULE, fn: "checkReport", args: [{ file: CONTRAST, ...spec }] });
const reportPixels = (spec) => ({ kind: "node", module: GROUP_MODULE, fn: "checkReport", args: [{ file: PIXELS, ...spec }] });

const browser = (url, width, height = 800) => ({
  kind: "node",
  module: BROWSER_MODULE,
  fn: "checkViewport",
  args: [{ url, width, height }],
});

// ---------------------------------------------------------------- criteria

export const criteria = [
  // ===== A11y: impeccable phải 0 lỗi a11y / cỡ chữ (P0) =====
  {
    prio: "P0",
    title: "impeccable check sokinl-ai web kết luận PASS không lỗi a11y",
    probe: cli(["tools/impeccable-agent.sh", "check", "sokinl-ai/web"], {
      expectExit: 0,
      stdoutMatch: "KẾT LUẬN: PASS",
    }),
    ref: IMPECCABLE_BRIDGE,
  },
  {
    prio: "P0",
    title: "cầu impeccable giữ bộ lọc cứng cỡ chữ và tương phản",
    probe: file(IMPECCABLE_BRIDGE, "undersized-ui-text", 1),
    ref: IMPECCABLE_BRIDGE,
  },
  {
    prio: "P0",
    title: "báo cáo contrast không còn kit STYLE-BROKEN",
    probe: reportContrast({ field: "summary.styleBroken", mode: "equals", value: 0 }),
    ref: CONTRAST,
  },
  {
    prio: "P0",
    title: "báo cáo pixel không còn kit NO-EFFECT",
    probe: reportPixels({ field: "kits", mode: "count", prop: "verdict", value: "NO-EFFECT", count: 0 }),
    ref: PIXELS,
  },

  // ===== Hai trang intake và asset bắt buộc (P0) =====
  {
    prio: "P0",
    title: "health của studio trả 200 với ok true",
    probe: http("/health", { status: 200, pick: "ok", equals: true }),
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P0",
    title: "trang chủ studio trả HTML của SoKinL Studio",
    probe: http("/", { status: 200, includes: "SoKinL Studio" }),
    ref: STUDIO_HTML,
  },
  {
    prio: "P0",
    title: "trang index.html trả HTML có form intake",
    probe: http("/index.html", { status: 200, includes: "start-form" }),
    ref: INDEX_HTML,
  },
  {
    prio: "P0",
    title: "trang index.html có form intake id start-form",
    probe: file(INDEX_HTML, 'id="start-form"', 1),
    ref: INDEX_HTML,
  },
  {
    prio: "P0",
    title: "studio intake có ô mô tả id say và nút tạo id go",
    probe: compose([file(STUDIO_JS, 'id="say"', 1), file(STUDIO_JS, 'id="go"', 1)]),
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "trang index.html khai báo lang vi và viewport responsive",
    probe: compose([file(INDEX_HTML, 'lang="vi"', 1), file(INDEX_HTML, 'name="viewport"', 1)]),
    ref: INDEX_HTML,
  },
  {
    prio: "P0",
    title: "trang studio khai báo lang vi và viewport phủ tai thỏ",
    probe: compose([file(STUDIO_HTML, 'lang="vi"', 1), file(STUDIO_HTML, "viewport-fit=cover", 1)]),
    ref: STUDIO_HTML,
  },
  {
    prio: "P0",
    title: "manifest.json tải được với ít nhất hai icon",
    probe: http("/manifest.json", { status: 200, pick: "icons", minLen: 2 }),
    ref: MANIFEST,
  },
  {
    prio: "P0",
    title: "simple.css của trang index tải được",
    probe: http("/simple.css", { status: 200 }),
    ref: SIMPLE_CSS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.js của studio tải được",
    probe: http("/studio-3d-live.js", { status: 200 }),
    ref: STUDIO_JS,
  },
  {
    prio: "P0",
    title: "studio-3d-live.css của studio tải được",
    probe: http("/studio-3d-live.css", { status: 200 }),
    ref: STUDIO_CSS,
  },
  {
    prio: "P0",
    title: "PRODUCT.md có schema impeccable để nạp ngữ cảnh thiết kế",
    probe: file(PRODUCT, "impeccable:product-schema", 1),
    ref: PRODUCT,
  },

  // ===== Báo cáo contrast tự nhất quán (P1) =====
  // Không ghim số của một lần đo: cổng đo được vá (2026-11-08, REPORT-GATE-FIX-V3) làm số đổi
  // hợp lệ, còn kit sửa xong thì số phải đổi theo. Ghim số là tự tạo FAIL giả và xung đột với
  // chính cổng P0 "0 kit STYLE-BROKEN" ở trên. Ở đây bắt phần tóm tắt khớp các dòng chi tiết.
  {
    prio: "P1",
    title: "báo cáo contrast ghi số kit PASS khớp số dòng verdict PASS",
    probe: reportContrast({ field: "summary.pass", mode: "countMatches", arrayField: "kits", prop: "verdict", value: "PASS" }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast ghi số kit STYLE-BROKEN khớp số dòng cùng verdict",
    probe: reportContrast({ field: "summary.styleBroken", mode: "countMatches", arrayField: "kits", prop: "verdict", value: "STYLE-BROKEN" }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast ghi số kit hỏng sẵn khớp số dòng ALREADY-BROKEN",
    probe: reportContrast({ field: "summary.alreadyBroken", mode: "countMatches", arrayField: "kits", prop: "verdict", value: "ALREADY-BROKEN" }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast cộng đúng tổng vi phạm chữ từ từng dòng đo",
    probe: reportContrast({ field: "summary.textViolations", mode: "sumMatches", arrayField: "kits", prop: "counts.textViolations" }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast phủ 108 dòng đo của hai style",
    probe: reportContrast({
      mode: "all",
      expects: [
        { field: "summary.total", mode: "equals", value: 108 },
        { field: "kits", mode: "length", value: 108 },
      ],
    }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast đo đúng 54 kit khác nhau trên hai style",
    probe: reportContrast({ field: "kits", mode: "unique", prop: "kit", count: 54 }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast dùng ngưỡng WCAG 4.5 và 3",
    probe: reportContrast({
      mode: "all",
      expects: [
        { field: "thresholds.normal", mode: "equals", value: 4.5 },
        { field: "thresholds.large", mode: "equals", value: 3 },
      ],
    }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast đo trên cặp style midnight-launch và mono-changelog",
    probe: reportContrast({
      mode: "all",
      expects: [
        { field: "styles.dark", mode: "equals", value: "midnight-launch" },
        { field: "styles.light", mode: "equals", value: "mono-changelog" },
      ],
    }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast không có kit biến mất, surface kẹt hay kit chưa đo",
    probe: reportContrast({
      mode: "all",
      expects: [
        { field: "summary.vanished", mode: "equals", value: 0 },
        { field: "summary.stuck", mode: "equals", value: 0 },
        { field: "summary.noData", mode: "equals", value: 0 },
        { field: "summary.unmeasured", mode: "equals", value: 0 },
      ],
    }),
    ref: CONTRAST,
  },
  {
    prio: "P1",
    title: "báo cáo contrast còn trong hạn cache 24 giờ",
    probe: reportContrast({ field: "generatedAt", mode: "ageHours", value: 24 }),
    ref: CONTRAST,
  },

  // ===== Trạng thái báo cáo pixel đo hôm nay (P1) =====
  {
    prio: "P1",
    title: "báo cáo pixel phủ đủ 54 kit",
    probe: reportPixels({
      mode: "all",
      expects: [
        { field: "summary.total", mode: "equals", value: 54 },
        { field: "kits", mode: "length", value: 54 },
      ],
    }),
    ref: PIXELS,
  },
  {
    prio: "P1",
    title: "báo cáo pixel ghi nhận 54 kit PASS",
    probe: reportPixels({ field: "summary.byVerdict.PASS", mode: "equals", value: 54 }),
    ref: PIXELS,
  },
  {
    prio: "P1",
    title: "báo cáo pixel ghi nhận 0 kit NO-EFFECT",
    probe: reportPixels({ field: "summary.byVerdict.NO-EFFECT", mode: "equals", value: 0 }),
    ref: PIXELS,
  },
  {
    prio: "P1",
    title: "báo cáo pixel khớp số kit PASS thật trong danh sách",
    probe: reportPixels({ field: "kits", mode: "count", prop: "verdict", value: "PASS", count: 54 }),
    ref: PIXELS,
  },
  {
    prio: "P1",
    title: "báo cáo pixel đo 54 kit không trùng tên",
    probe: reportPixels({ field: "kits", mode: "unique", prop: "kit", count: 54 }),
    ref: PIXELS,
  },
  {
    prio: "P1",
    title: "mỗi kit trong báo cáo pixel có lý do kết luận",
    probe: reportPixels({ field: "kits", mode: "every", prop: "reason" }),
    ref: PIXELS,
  },
  {
    prio: "P1",
    title: "báo cáo pixel còn trong hạn cache 24 giờ",
    probe: reportPixels({ field: "generatedAt", mode: "ageHours", value: 24 }),
    ref: PIXELS,
  },

  // ===== Đo được bằng công cụ, không cảm tính (P1) =====
  {
    prio: "P1",
    title: "detector impeccable in ra số findings để chấm",
    probe: cli(["tools/impeccable-agent.sh", "check", "sokinl-ai/web"], {
      expectExit: 0,
      stdoutMatch: "findings: \\d+",
    }),
    ref: IMPECCABLE_BRIDGE,
  },
  {
    prio: "P1",
    title: "cầu impeccable gọi detect ở chế độ JSON",
    probe: file(IMPECCABLE_BRIDGE, "detect --json", 1),
    ref: IMPECCABLE_BRIDGE,
  },

  // ===== Hai trang intake: trường nhập và nhãn (P1) =====
  {
    prio: "P1",
    title: "trang index.html có textarea mô tả id prompt",
    probe: file(INDEX_HTML, 'id="prompt"', 1),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "trang index.html có nút gửi id start-btn",
    probe: file(INDEX_HTML, 'id="start-btn"', 1),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "trang index.html có meta description",
    probe: file(INDEX_HTML, 'name="description"', 1),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "trang index.html có label gắn với ô nhập",
    probe: file(INDEX_HTML, '<label[^>]*for="'),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "ô chọn tệp của index có role button, tabindex và nhãn",
    probe: compose([
      file(INDEX_HTML, 'role="button"', 1),
      file(INDEX_HTML, 'tabindex="0"', 1),
      file(INDEX_HTML, 'aria-label="Chọn ảnh hoặc video"', 1),
    ]),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "trang index.html có mười một nhãn aria-label (đo 09/12)",
    probe: file(INDEX_HTML, "aria-label", 11),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "studio intake có nút build id wsBuild",
    probe: file(STUDIO_JS, 'id="wsBuild"', 1),
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio js có nhãn aria-label cho nút và ô nhập",
    probe: file(STUDIO_JS, 'aria-label="'),
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio js có vùng thông báo aria-live",
    probe: file(STUDIO_JS, "aria-live", 1),
    ref: STUDIO_JS,
  },
  {
    prio: "P1",
    title: "studio html khai báo manifest, icon apple và theme-color",
    probe: compose([
      file(STUDIO_HTML, "manifest.json", 1),
      file(STUDIO_HTML, "apple-touch-icon", 1),
      file(STUDIO_HTML, "theme-color", 2),
    ]),
    ref: STUDIO_HTML,
  },

  // ===== Responsive 360 / 768 / 1440 bằng browser probe (P1) =====
  {
    prio: "P1",
    title: "trang index không tràn ngang ở bề rộng 360",
    probe: browser(INDEX_URL, 360, 800),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "trang index không tràn ngang ở bề rộng 768",
    probe: browser(INDEX_URL, 768, 900),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "trang index không tràn ngang ở bề rộng 1440",
    probe: browser(INDEX_URL, 1440, 900),
    ref: INDEX_HTML,
  },
  {
    prio: "P1",
    title: "trang studio không tràn ngang ở bề rộng 360",
    probe: browser(STUDIO_ROOT, 360, 800),
    ref: STUDIO_HTML,
  },
  {
    prio: "P1",
    title: "trang studio không tràn ngang ở bề rộng 768",
    probe: browser(STUDIO_ROOT, 768, 900),
    ref: STUDIO_HTML,
  },
  {
    prio: "P1",
    title: "trang studio không tràn ngang ở bề rộng 1440",
    probe: browser(STUDIO_ROOT, 1440, 900),
    ref: STUDIO_HTML,
  },

  // ===== Asset PWA và file tĩnh (P1) =====
  {
    prio: "P1",
    title: "icon 192 của PWA tải được",
    probe: http("/icon-192.png", { status: 200 }),
    ref: `${WEB}/icon-192.png`,
  },
  {
    prio: "P1",
    title: "icon 512 của PWA tải được",
    probe: http("/icon-512.png", { status: 200 }),
    ref: `${WEB}/icon-512.png`,
  },
  {
    prio: "P1",
    title: "manifest khai báo start_url gốc",
    probe: http("/manifest.json", { status: 200, pick: "start_url", equals: "/" }),
    ref: MANIFEST,
  },
  {
    prio: "P1",
    title: "manifest chạy chế độ standalone",
    probe: http("/manifest.json", { status: 200, pick: "display", equals: "standalone" }),
    ref: MANIFEST,
  },
  {
    prio: "P1",
    title: "manifest khai báo ngôn ngữ vi",
    probe: http("/manifest.json", { status: 200, pick: "lang", equals: "vi" }),
    ref: MANIFEST,
  },
  {
    prio: "P1",
    title: "service worker khai báo skipWaiting",
    probe: file(SW, "skipWaiting", 1),
    ref: SW,
  },
  {
    prio: "P1",
    title: "simple.js của trang index tải được",
    probe: http("/simple.js", { status: 200 }),
    ref: `${WEB}/simple.js`,
  },

  // ===== Bàn phím và chuyển động giảm (P1) =====
  {
    prio: "P1",
    title: "studio css có kiểu focus-visible cho bàn phím",
    probe: file(STUDIO_CSS, "focus-visible"),
    ref: STUDIO_CSS,
  },
  {
    prio: "P1",
    title: "simple css có kiểu focus-visible cho bàn phím",
    probe: file(SIMPLE_CSS, "focus-visible", 1),
    ref: SIMPLE_CSS,
  },

  // ===== Chi tiết PWA, landmark, tiêu đề, CSS thích ứng (P2) =====
  {
    prio: "P2",
    title: "studio html khai báo color-scheme sáng tối",
    probe: file(STUDIO_HTML, 'name="color-scheme"', 1),
    ref: STUDIO_HTML,
  },
  {
    prio: "P2",
    title: "studio html khai báo mobile-web-app-capable",
    probe: file(STUDIO_HTML, "mobile-web-app-capable", 2),
    ref: STUDIO_HTML,
  },
  {
    prio: "P2",
    title: "studio html có canonical trỏ studio.sokinl.io.vn",
    probe: file(STUDIO_HTML, 'rel="canonical"', 1),
    ref: STUDIO_HTML,
  },
  {
    prio: "P2",
    title: "trang index có main làm landmark",
    probe: file(INDEX_HTML, "<main", 1),
    ref: INDEX_HTML,
  },
  {
    prio: "P2",
    title: "trang studio có main làm landmark",
    probe: file(STUDIO_HTML, "<main", 1),
    ref: STUDIO_HTML,
  },
  {
    prio: "P2",
    title: "trang index có tiêu đề title không rỗng",
    probe: file(INDEX_HTML, "<title>[^<]+</title>", 1),
    ref: INDEX_HTML,
  },
  {
    prio: "P2",
    title: "trang studio có tiêu đề title không rỗng",
    probe: file(STUDIO_HTML, "<title>[^<]+</title>", 1),
    ref: STUDIO_HTML,
  },
  {
    prio: "P2",
    title: "trang index không dùng onclick nội tuyến",
    probe: file(INDEX_HTML, "onclick=", 0),
    ref: INDEX_HTML,
  },
  {
    prio: "P2",
    title: "mọi ảnh của trang index đều có alt",
    // Không đếm số ảnh (trang đã có wordmark + QR); bắt thẻ <img> nào thiếu alt.
    probe: file(INDEX_HTML, "<img(?![^>]*\\balt=)", 0),
    ref: INDEX_HTML,
  },
  {
    prio: "P2",
    title: "simple css có media query theo min-width",
    probe: file(SIMPLE_CSS, "@media[^{]*min-width"),
    ref: SIMPLE_CSS,
  },
  {
    prio: "P2",
    title: "studio css có media query theo min-width",
    probe: file(STUDIO_CSS, "@media[^{]*min-width"),
    ref: STUDIO_CSS,
  },
  {
    prio: "P2",
    title: "simple css cho dải chip cuộn ngang trên máy nhỏ",
    probe: file(SIMPLE_CSS, "overflow-x", 2),
    ref: SIMPLE_CSS,
  },
  {
    prio: "P2",
    title: "studio css cho dải gợi ý xuống dòng trên máy nhỏ, không tràn ngang",
    // Bản sửa tràn ngang 360px: .suggests đổi từ cuộn ngang sang flex-wrap + min-width:0.
    probe: file(STUDIO_CSS, "\\.suggests\\{min-width:0;[^}]*flex-wrap:wrap", 1),
    ref: STUDIO_CSS,
  },
  {
    prio: "P2",
    title: "thanh điều hướng của index có nhãn tiếng Việt",
    probe: file(INDEX_HTML, 'aria-label="Điều hướng chính"', 1),
    ref: INDEX_HTML,
  },
  {
    prio: "P2",
    title: "manifest khai báo hướng màn hình any cho thiết bị xoay",
    probe: http("/manifest.json", { status: 200, pick: "orientation", equals: "any" }),
    ref: MANIFEST,
  },
  {
    prio: "P2",
    title: "trang advanced.html tải được",
    probe: http("/advanced.html", { status: 200 }),
    ref: `${WEB}/advanced.html`,
  },
  {
    prio: "P2",
    title: "trang map-video.html tải được",
    probe: http("/map-video.html", { status: 200 }),
    ref: `${WEB}/map-video.html`,
  },
  {
    prio: "P2",
    title: "route lạ trả 404 chứ không trả 200 giả",
    probe: http("/khong-ton-tai-qc-1000", { status: 404 }),
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P2",
    title: "PRODUCT.md nêu nền tảng web",
    probe: file(PRODUCT, "## Platform", 1),
    ref: PRODUCT,
  },
  {
    prio: "P2",
    title: "apple-create css có kiểu focus-visible cho bàn phím",
    probe: file(APPLE_CSS, "focus-visible"),
    ref: APPLE_CSS,
  },
];
