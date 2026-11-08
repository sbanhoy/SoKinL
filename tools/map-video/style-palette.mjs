/**
 * style-palette.mjs — lớp token palette dùng chung cho 2 engine render trong workspace:
 *   · tools/map-video/build.mjs     (kit `property`, skill agentvid-property-9x16)
 *   · tools/house-review/build.mjs  (kit `review`,   skill agentvid-house-review-9x16)
 *
 * Vì sao có tệp này (HM#1 — "Biến màu toàn kit"): 2 kit trên là kit cuối chưa đọc palette
 * FrameJam Style. Đổi Style trong FrameJam thì catalog đổi, nhưng video render ra vẫn màu cũ,
 * vì màu của 2 engine nằm trong `template.html` của chính engine (hex cứng), không phải trong
 * project. Tầng `~/.claude/skills/**` đóng băng nên không vá ở đó được — ta vá ở engine.
 *
 * Cách làm:
 *  1. Đọc palette vai trò (paper = nền, ink = chữ, accent = nhấn) từ `framejam-style.css`
 *     (project root hoặc `data/`) hoặc `theme.json` có entry `framejam-*` — đúng thứ mà
 *     `sokinl-ai/app/tools/kit-style-inject.mjs` ghi ra.
 *  2. Sinh bảng token CSS custom properties theo VAI TRÒ cho từng engine
 *     (`mapVideoTokens` cho canvas tối, `houseReviewTokens` cho khung sáng + scene tối).
 *  3. Engine ghi bảng token ra `work/framejam-style.css` và nhúng sau `<style>` của template.
 *     Template chỉ dùng `var(--token, <hex gốc>)` nên KHÔNG có Style = y hệt look cũ.
 *
 * Không có Style (không có tệp nào) -> `resolveStylePalette()` trả `null`; engine không ghi
 * gì, không nhúng gì. Đó là đường fallback tuyệt đối, không phải "fallback gần đúng".
 *
 * Dùng tay:
 *   node tools/map-video/style-palette.mjs --project <dir> [--style <file|dir>] [--engine map|house]
 *   node tools/map-video/style-palette.mjs --project <dir> --write      # ghi <dir>/work/framejam-style.css
 */
import fs from "node:fs";
import path from "node:path";

/* ---------------- màu ---------------- */

export function normHex(v) {
  const s = String(v || "").trim();
  const h = s.replace(/^#/, "");
  if (!/^[0-9a-fA-F]+$/.test(h)) return null;
  if (h.length === 3 || h.length === 4) return "#" + h.slice(0, 3).split("").map((c) => c + c).join("").toLowerCase();
  if (h.length === 6) return "#" + h.toLowerCase();
  if (h.length === 8) return "#" + h.slice(0, 6).toLowerCase();
  return null;
}

export function hexToRgb(hex) {
  const h = normHex(hex);
  if (!h) return null;
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}

const rgbToHex = (r) =>
  "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

/** Độ sáng tương đối WCAG (0 = đen, 1 = trắng). Dùng để biết Style tối hay sáng. */
export function luminance(hex) {
  const c = hexToRgb(hex);
  if (!c) return 0.5;
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isDark = (hex) => luminance(hex) < 0.5;

/** Trộn 2 màu: pctA% màu A + phần còn lại màu B (cùng quy ước với kit-style-inject.mjs). */
export function mix(a, b, pctA) {
  const A = hexToRgb(a) || [0, 0, 0];
  const B = hexToRgb(b) || [255, 255, 255];
  const k = Math.max(0, Math.min(100, pctA)) / 100;
  return rgbToHex(A.map((v, i) => v * k + B[i] * (1 - k)));
}

export const rgbaOf = (hex, alpha) => {
  const c = hexToRgb(hex);
  return c ? `rgba(${c.join(", ")}, ${alpha})` : `rgba(0, 0, 0, ${alpha})`;
};

/** Nâng màu nhấn cho đủ nổi trên canvas tối (Style có accent quá tối, vd đỏ đô). */
function readableOnDark(hex, minLum = 0.28) {
  if (luminance(hex) >= minLum) return normHex(hex);
  return mix(hex, "#ffffff", 45);
}

/* ---------------- đọc nguồn palette ---------------- */

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function parseCssVars(css) {
  const vars = new Map();
  for (const m of String(css).matchAll(/--([A-Za-z0-9_-]+)\s*:\s*([^;{}]+)/g)) {
    const name = `--${m[1].toLowerCase()}`;
    if (vars.has(name)) continue; // khai báo đầu tiên thắng (thường là :root của Style)
    vars.set(name, m[2].trim());
  }
  return vars;
}

const PALETTE_ROLES = {
  paper: ["paper", "bg", "background", "page", "canvas", "backdrop"],
  ink: ["ink", "text", "fg", "foreground", "copy"],
  accent: ["accent", "primary", "brand", "cta", "highlight"],
};

function roleOfVar(name) {
  const bare = name.replace(/^--/, "").toLowerCase();
  for (const [role, names] of Object.entries(PALETTE_ROLES)) if (names.includes(bare)) return role;
  return null;
}

function paletteFromCss(file) {
  let css = "";
  try {
    css = fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
  const vars = parseCssVars(css);
  const pal = { paper: null, ink: null, accent: null };
  for (const [name, value] of vars) {
    const role = roleOfVar(name);
    if (!role || pal[role]) continue;
    const hex = normHex(value) || normHex((/#[0-9a-fA-F]{3,8}/.exec(value) || [])[0]);
    if (hex) pal[role] = hex;
  }
  if (!pal.paper || !pal.ink) return null;
  return {
    paper: pal.paper,
    ink: pal.ink,
    accent: pal.accent || pal.ink,
    styleId: (/style\s*:\s*([a-z0-9-]+)/i.exec(css) || [])[1] || null,
    source: file,
    kind: "css",
  };
}

function paletteFromTheme(file) {
  const theme = readJson(file);
  if (!theme) return null;
  // Hai dạng do kit-style-inject.mjs sinh ra: `styles` là object (key `framejam-<id>`) hoặc mảng tên.
  const entries = theme.styles && !Array.isArray(theme.styles) ? Object.entries(theme.styles) : [];
  const preferred = [theme.defaultStyle, theme.default].filter((k) => typeof k === "string");
  const ordered = [
    ...entries.filter(([k]) => preferred.includes(k)),
    ...entries.filter(([k]) => k.startsWith("framejam-") && !preferred.includes(k)),
  ];
  for (const [key, entry] of ordered) {
    if (!key.startsWith("framejam-") || !entry || typeof entry !== "object") continue;
    const paper = normHex(entry.paper || entry.bg || entry.background);
    const ink = normHex(entry.ink || entry.text || entry.fg);
    const accent = normHex(entry.accent || entry.primary);
    if (!paper || !ink) continue;
    return {
      paper,
      ink,
      accent: accent || ink,
      styleId: key.replace(/^framejam-/, ""),
      source: file,
      kind: "theme",
    };
  }
  return null;
}

function styleFiles(dir) {
  return [
    path.join(dir, "framejam-style.css"),
    path.join(dir, "data", "framejam-style.css"),
    path.join(dir, "theme.json"),
    path.join(dir, "data", "theme.json"),
  ].filter((p) => {
    try {
      return fs.statSync(p).isFile();
    } catch {
      return false;
    }
  });
}

/**
 * Tìm palette Style cho một project.
 * @param {{projectDir?: string, stylePath?: string}} opts
 *   `projectDir` — thư mục chứa project.json (mặc định của engine).
 *   `stylePath`  — đường dẫn tường minh: thư mục (tìm như trên) hoặc 1 tệp .css/.json.
 * @returns {null | {paper, ink, accent, styleId, source, kind}}
 */
export function resolveStylePalette({ projectDir, stylePath } = {}) {
  const candidates = [];
  if (stylePath) {
    const abs = path.resolve(stylePath);
    let st = null;
    try {
      st = fs.statSync(abs);
    } catch {}
    if (st?.isDirectory()) candidates.push(...styleFiles(abs));
    else if (st?.isFile()) candidates.push(abs);
  }
  if (projectDir) candidates.push(...styleFiles(path.resolve(projectDir)));
  for (const file of candidates) {
    const pal = /\.json$/i.test(file) ? paletteFromTheme(file) : paletteFromCss(file);
    if (pal) return pal;
  }
  return null;
}

/* ---------------- bảng token theo engine ---------------- */

/**
 * map-video: canvas LUÔN tối (basemap map dark). Style sáng thì hoán paper/ink để chữ vẫn đọc
 * được — cùng ý với `swapPaletteForInverted()` của sokinl-ai/app/tools/kit-style-roles.mjs.
 */
export function mapVideoTokens(pal) {
  const canvasDark = true;
  const styleDark = isDark(pal.paper);
  const bg = styleDark === canvasDark ? pal.paper : pal.ink;
  const fg = styleDark === canvasDark ? pal.ink : pal.paper;
  const accent = readableOnDark(pal.accent);
  return {
    "--paper": bg,
    "--ink": fg,
    "--muted": mix(bg, fg, 58),
    "--accent": accent,
    "--accent-light": mix(accent, "#ffffff", 20),
    "--accent-soft-line": rgbaOf(accent, 0.62),
    "--line-dim": mix(bg, fg, 74),
    "--hook-bg": mix(bg, fg, 94),
    "--label-bg": rgbaOf(bg, 0.94),
    "--label-ink": mix(accent, "#ffffff", 20),
    "--dot-bg": mix(bg, fg, 96),
    "--dot-ring": mix(bg, fg, 55),
  };
}

/**
 * house-review: khung chữ sáng (`--paper`) + scene tối (`--dark`) + scene bản đồ tối (`--neon`).
 * Style tối thì `--paper` tối luôn, `--dark` phải là bề mặt nhấc lên một chút để còn tách tầng.
 */
export function houseReviewTokens(pal) {
  const paper = pal.paper;
  const ink = pal.ink;
  const styleDark = isDark(paper);
  const dark = styleDark ? mix(paper, ink, 90) : mix(ink, paper, 94);
  const onDark = styleDark ? ink : paper;
  const accent = pal.accent;
  const neon = readableOnDark(accent);
  // `--accent-soft` là màu nhấn NHẠT dùng làm chữ nhỏ trên scene tối, nên phải trộn về
  // phía bề mặt sáng của Style (Style tối thì bề mặt sáng là ink, không phải paper).
  const lightSurface = styleDark ? ink : paper;
  return {
    "--paper": paper,
    "--paper-2": mix(paper, ink, 92),
    "--ink": ink,
    "--ink-soft": mix(ink, paper, 76),
    "--muted": mix(ink, paper, 55),
    "--rule": mix(paper, ink, 78),
    "--accent": accent,
    "--accent-soft": mix(accent, lightSurface, 45),
    "--accent-deep": mix(accent, ink, 78),
    "--on-accent": luminance(accent) < 0.45 ? "#ffffff" : "#14110d",
    "--dark": dark,
    "--dark-soft": mix(dark, onDark, 92),
    "--dark-line": mix(dark, onDark, 88),
    "--on-dark": onDark,
    "--on-dark-soft": mix(onDark, dark, 78),
    "--map-bg": dark,
    "--map-ink": onDark,
    "--map-ink-soft": mix(onDark, dark, 82),
    "--map-muted": mix(onDark, dark, 62),
    "--map-label-ink": mix(neon, "#ffffff", 20),
    "--map-pin-ink": "#ffffff",
    "--neon": neon,
    "--neon-soft-line": rgbaOf(neon, 0.62),
    "--neon-glow-a": rgbaOf(neon, 0.9),
    "--neon-glow-b": rgbaOf(neon, 0.5),
  };
}

export const TOKEN_BUILDERS = { map: mapVideoTokens, house: houseReviewTokens };

/** Sinh khối CSS `:root{...}` từ bảng token. */
export function cssBlock(tokens, pal, header = "") {
  const lines = [
    "/* FrameJam Style palette — do engine sinh, đừng sửa tay.",
    ` * nguồn: ${pal.source}`,
    ` * style: ${pal.styleId || "(không khai báo id)"}`,
    ` * paper ${pal.paper} · ink ${pal.ink} · accent ${pal.accent}`,
    header ? ` * ${header}` : null,
    " */",
    ":root {",
    ...Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`),
    "}",
    "",
  ].filter((l) => l !== null);
  return lines.join("\n");
}

/**
 * Ghi `framejam-style.css` vào thư mục work của engine.
 * @returns {null | {file: string, pal: object, tokens: object}}
 */
export function writeStyleSheet(workDir, engine, pal, header = "") {
  if (!pal) return null;
  const build = TOKEN_BUILDERS[engine];
  if (!build) throw new Error(`engine lạ: ${engine}`);
  const tokens = build(pal);
  const file = path.join(workDir, "framejam-style.css");
  fs.writeFileSync(file, cssBlock(tokens, pal, header));
  return { file, pal, tokens };
}

/* ---------------- CLI (để soi/kiểm bằng 1 lệnh) ---------------- */

const SELF = path.resolve(decodeURIComponent(new URL(import.meta.url).pathname));
const isMain = Boolean(process.argv[1]) && path.resolve(process.argv[1]) === SELF;
if (isMain) {
  const argv = process.argv.slice(2);
  const val = (k, d) => {
    const i = argv.indexOf("--" + k);
    return i >= 0 ? argv[i + 1] : d;
  };
  const project = val("project", process.cwd());
  const engine = val("engine", "map");
  const pal = resolveStylePalette({ projectDir: project, stylePath: val("style") });
  if (!pal) {
    console.log(JSON.stringify({ palette: null, note: "không có framejam-style.css / theme.json framejam-* -> fallback mặc định" }, null, 1));
    process.exit(0);
  }
  const tokens = TOKEN_BUILDERS[engine](pal);
  const out = { engine, palette: pal, tokens };
  if (argv.includes("--write")) {
    fs.mkdirSync(path.join(project, "work"), { recursive: true });
    out.written = writeStyleSheet(path.join(project, "work"), engine, pal).file;
  }
  console.log(JSON.stringify(out, null, 1));
}
