#!/usr/bin/env node
/**
 * kit-style-inject.mjs — phủ màu SoKinL Style lên BẢN COPY project của một Kit.
 *
 * Vì sao cần: 35/41 kit đọc trực tiếp `var(--paper/--ink/--accent)`, nhưng 6 kit còn lại
 * giữ màu ở dạng khác (hex cứng trong CSS/`<style>` inline, `theme.json`, hoặc bảng màu
 * trong renderer Python/TypeScript). Không được sửa tầng đóng băng `~/.claude/skills/**`,
 * nên ta chỉ vá CHÍNH project đã copy ra (project copy), không vá template.
 *
 * Bốn cơ chế, theo thứ tự:
 *   1. `css`      — chạy lại logic `kit-css-vars.mjs` trên .css và khối `<style>` trong .html:
 *                   hex trùng token -> `var(--paper|--ink|--accent|--surface, #hex)`.
 *   2. `theme`    — `theme.json` (root hoặc `data/`): thêm entry `framejam-<styleId>` với
 *                   `{paper, ink, accent}` và trỏ `default`/`defaultStyle` vào entry đó.
 *   3. `alias`    — phát alias đúng vai trò vào `framejam-style.css`
 *                   (`--fg→--ink`, `--bg→--paper`, `--panel→--surface`, `--primary→--accent`).
 *   4. `renderer` — bảng màu nằm trong code: chèn theme SoKinL AI vào dict `themes = {...}`
 *                   của Python, hoặc entry `'framejam-<styleId>'` vào `STYLES` của TypeScript.
 *
 * Không có nguồn nào -> trả `applied: ["none"]`, KHÔNG ném lỗi (35 kit đang chạy được
 * không được phép gãy vì project thiếu CSS/theme).
 */
import fs from "node:fs";
import path from "node:path";
import { transformCss, applyKitAliases, KIT_ALIASES } from "./kit-css-vars.mjs";
import { listFramejamCatalog } from "./framejam-bridge.mjs";
import { detectPaletteRoles, swapPaletteForInverted } from "./kit-style-roles.mjs";

const ROOT_VARS = new Set(["--paper", "--ink", "--accent", "--surface", "--paper-rgb", "--ink-rgb", "--accent-rgb", "--mute", "--muted"]);

// Chỉ nhận tên biến ĐÚNG vai trò (so khớp chính xác hoặc tiền tố ngắn kiểu `--w-ink`).
// Không nhận `--on-accent` / `--accent-soft` (đó là biến phái sinh, gán vào --accent sẽ sai màu chữ).
const ROLE_NAMES = {
  paper: ["paper", "bg", "page", "canvas", "backdrop", "background"],
  ink: ["ink", "fg", "text", "foreground", "copy", "cap-now", "wordmark"],
  accent: ["accent", "primary", "brand", "cta", "accent2", "cap-key"],
  surface: ["surface", "card", "panel", "sheet"],
  // Chữ PHỤ (muted) dùng chung: tên đang có thật trong kits — `--muted` 81 tệp, `--mute` 18 tệp,
  // `--cap-wait` 13 tệp (chưa kit nào KHAI BÁO `--cap-wait`, chỉ tham chiếu, nên hiện không sinh alias).
  // KHÔNG thêm `--sub`/`--dim`/`--caption`: grep `kits/**` không có khai báo nào (đừng thêm tên chết).
  muted: ["muted", "mute", "cap-wait"],
};

/**
 * Token chữ phụ (`--mute`/`--muted`) được TÁI SINH từ cặp ink/paper thay vì để kit giữ xám literal
 * hoặc `rgb(var(--ink-rgb) / .62)`. Vì sao: 14 ca chữ xám rơi trên nền sáng (REPORT-TRIAGE-V3 §3b)
 * — xám literal/alpha không đi theo Style nên khi Style đảo sáng/tối thì chữ phụ thành xám trên nền sáng.
 * 85% ink (không phải 100%) để vẫn đọc ra "chữ phụ": đo được ~12,8:1 trên nền sáng (#fafafa) và
 * ~15:1 trên nền tối (#0a0a0b) ở cả hai Style — trên ngưỡng 4.5 cho chữ thường rất xa. Vì sao 85 chứ
 * không 62: các ca hỏng thật nằm trên NỀN ẢNH xám trung bình (rgb 156–173); với mô hình sRGB, để đạt
 * 4.5 trên nền 168–173 cần chữ ≤ rgb 63 → ≥ 78% ink. 85% là mức NHỎ NHẤT phủ được 4/5 ca đó mà vẫn
 * cách ink ~36 mức ở cả hai Style (chữ phụ vẫn nhận ra được).
 */
const MUTED_INK_PCT = 85;
// Kit quy ước ngược (--ink = nền, --paper = chữ; palette đã hoán đổi): chữ phụ phải trộn từ --paper, nếu không sẽ trùng màu nền
// (25/11: ghi chú của hiring/product-launch/learning-path/myth-busting chìm hẳn vào nền).
const mutedMix = (pal) => {
  const inverted = pal?.inverted === true;
  const a = inverted ? pal.paper : pal.ink;
  const b = inverted ? pal.ink : pal.paper;
  return `rgb(${channels(mixHex(a, b, MUTED_INK_PCT))})`;
};
const ROLE_MODIFIERS = new Set(["on", "in", "off", "no", "non", "anti", "pre"]);

const SKIP_DIRS = new Set([
  "node_modules", ".git", "out", "renders", "snapshots", "history", "review", "_archive",
  "preview", "sfx", "titles", "demo", "hooks", "img", "audio", "__pycache__",
]);

const TEXT_EXT = new Set([".css", ".html", ".htm", ".json", ".mjs", ".js", ".ts", ".tsx", ".py", ".svg"]);

const rgb = (hex) => {
  const h = String(hex).replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
};
const channels = (hex) => rgb(hex).join(" ");
const mixHex = (a, b, pctA) => {
  const A = rgb(a);
  const B = rgb(b);
  const k = pctA / 100;
  return "#" + A.map((v, i) => Math.round(v * k + B[i] * (1 - k)).toString(16).padStart(2, "0")).join("");
};
const rgbaOf = (hex, alpha) => `rgba(${rgb(hex).join(", ")}, ${alpha})`;

function walkFiles(dir, exts) {
  const out = [];
  const stack = [dir];
  let guard = 0;
  while (stack.length && guard++ < 600) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (e.name.startsWith(".") && e.name !== ".well-known") continue;
      const p = path.join(cur, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        stack.push(p);
      } else if (e.isFile() && exts.has(path.extname(e.name).toLowerCase())) {
        out.push(p);
      }
    }
  }
  return out.sort();
}

function collectRoleSources(files) {
  const out = [];
  for (const file of files) {
    try {
      out.push({ file: path.basename(file), text: fs.readFileSync(file, "utf8") });
    } catch {
      continue;
    }
  }
  return out;
}

function roleForVar(name) {
  const bare = name.replace(/^--/, "").toLowerCase();  if (ROOT_VARS.has(`--${bare}`)) return null;
  if (bare.endsWith("-rgb")) return null;
  for (const [role, names] of Object.entries(ROLE_NAMES)) if (names.includes(bare)) return role;
  // `--w-ink`, `--doc-bg`, `--nr-fg`: tiền tố ngắn, không phải từ phái sinh.
  const m = /^([a-z]{1,4})[-_]([a-z]+)$/.exec(bare);
  if (m && !ROLE_MODIFIERS.has(m[1])) {
    for (const [role, names] of Object.entries(ROLE_NAMES)) if (names.includes(m[2])) return role;
  }
  return null;
}

function aliasesForKit(kitId) {
  if (!kitId) return null;
  const key = `kit-${kitId}`;
  if (KIT_ALIASES[key]) return KIT_ALIASES[key];
  return KIT_ALIASES[kitId] || null;
}

function resolvePalette(styleId, explicit) {
  if (explicit && explicit.paper && explicit.ink && explicit.accent) return explicit;
  try {
    const { styles } = listFramejamCatalog();
    const hit = (styles || []).find((s) => s.id === styleId);
    if (hit && hit.palette) {
      const p = hit.palette;
      return {
        paper: p.paper || p.background || p.bg || "#fcf9f2",
        ink: p.ink || p.text || p.foreground || "#14100a",
        accent: p.electricBlue || p.emphasisRed || p.accent || p.primary || "#c0392b",
      };
    }
  } catch {}
  return { paper: "#fcf9f2", ink: "#14100a", accent: "#c0392b" };
}

function ensureStyleSheet(dir, pal) {
  const file = path.join(dir, "framejam-style.css");
  let css = "";
  try {
    css = fs.readFileSync(file, "utf8");
  } catch {}
  if (!css.trim()) {
    css = [
      "/* SoKinL Style override (kit-style-inject) */",
      ":root {",
      `  --paper: ${pal.paper};`,
      `  --bg: ${pal.paper};`,
      `  --paper-rgb: ${channels(pal.paper)};`,
      `  --ink: ${pal.ink};`,
      `  --text: ${pal.ink};`,
      `  --ink-rgb: ${channels(pal.ink)};`,
      `  --accent: ${pal.accent};`,
      `  --accent-rgb: ${channels(pal.accent)};`,
      "  --surface: color-mix(in srgb, var(--paper) 92%, var(--ink));",
      "  --surface-2: color-mix(in srgb, var(--paper) 84%, var(--ink));",
      "  --card: var(--surface);",
      `  --mute: ${mutedMix(pal)};`,
      "  --muted: var(--mute);",
      "}",
      "",
    ].join("\n");
    fs.writeFileSync(file, css);
  } else if (!/(^|\n)\s*--mute\s*:/.test(css)) {
    // Sheet đã tồn tại: thực tế `applyFramejamStyleToProject()` của framejam-bridge tự ghi
    // framejam-style.css TRƯỚC khi gọi hàm này, nên nhánh "tạo mới" ở trên gần như không chạy.
    // Bổ sung token chữ phụ vào sheet đã có, nếu thiếu. Chỉ THÊM, không sửa dòng nào của bridge.
    const block = [
      "",
      "/* Token chữ phụ (muted) — tái sinh từ cặp ink/paper thay vì xám literal của kit (task-14) */",
      ":root {",
      `  --mute: ${mutedMix(pal)};`,
      "  --muted: var(--mute);",
      "}",
      "",
    ].join("\n");
    fs.appendFileSync(file, block);
    css += block;
  }
  return { file, css };
}

function injectAliases(dir, pal, aliases) {
  if (!aliases || !aliases.size) return 0;
  const { file, css } = ensureStyleSheet(dir, pal);
  const missing = [...aliases.entries()].filter(([name]) => !new RegExp(`${name}\\s*:`).test(css));
  if (!missing.length) return 0;
  const block = [
    "",
    "/* Alias vai trò cho kit tự đặt tên biến (--fg/--bg/--panel/--primary...) */",
    ":root {",
    ...missing.map(([name, role]) => `  ${name}: var(--${role});`),
    "}",
    "",
  ].join("\n");
  fs.appendFileSync(file, block);
  return missing.length;
}

function transformCssFile(file, kitId) {
  const before = fs.readFileSync(file, "utf8");
  const stats = { hex: 0, rgb: 0, shades: 0, blend: 0, surface: 0, alias: 0, maxDrift: 0 };
  const res = transformCss(before, stats);
  let next = applyKitAliases(res.css, aliasesForKit(kitId), stats);
  if (next === before) return false;
  fs.writeFileSync(file, next);
  return true;
}

/**
 * Bind khai báo palette inline vào biến vai trò:
 *   `--bg: #0b0d0e`  -> `--bg: var(--paper, #0b0d0e)`
 *   `--fg: #f4f2ec`  -> `--fg: var(--ink, #f4f2ec)`
 * Tên trùng biến gốc (`--accent`, `--surface`...) thì BỎ khai báo inline để `framejam-style.css`
 * quyết định — không thể tự bind `--accent: var(--accent)` (đệ quy, sai màu).
 */
function bindInlinePalette(css) {
  return css.replace(/(--([\w-]+)\s*:\s*)(#[0-9a-fA-F]{3,8})(\s*;)/g, (whole, head, name, hex, tail) => {
    const full = `--${name.toLowerCase()}`;
    if (ROOT_VARS.has(full)) return "";
    const role = roleForVar(full);
    if (!role) return whole;
    // Tên trùng đúng tên vai trò (`--muted` → vai trò `muted`) sẽ thành var(--muted) đệ quy: bỏ qua.
    if (role === full.slice(2)) return whole;
    return `${head}var(--${role}, ${hex})${tail}`;
  });
}

function transformInlineStyles(file, kitId) {
  const before = fs.readFileSync(file, "utf8");
  let changed = false;
  const next = before.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (whole, open, body, close) => {
    const stats = { hex: 0, rgb: 0, shades: 0, blend: 0, surface: 0, alias: 0, maxDrift: 0, skipShades: true };
    const res = transformCss(body, stats);
    let out = applyKitAliases(res.css, aliasesForKit(kitId), stats);
    out = bindInlinePalette(out);
    if (out !== body) changed = true;
    return open + out + close;
  });
  if (changed) fs.writeFileSync(file, next);
  return changed;
}

function collectDeclaredVarAliases(files) {
  const aliases = new Map();
  for (const file of files) {
    let text = "";
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const m of text.matchAll(/--([\w-]+)\s*:\s*(?:#[0-9a-fA-F]{3,8}\b|var\()/g)) {
      const name = `--${m[1].toLowerCase()}`;
      if (aliases.has(name)) continue;
      const role = roleForVar(name);
      if (role) aliases.set(name, role);
    }
  }
  return aliases;
}

function usesFramejamVars(files) {
  for (const file of files) {
    try {
      if (/var\(\s*--(?:paper|ink|accent|surface)\b/.test(fs.readFileSync(file, "utf8"))) return true;
    } catch {}
  }
  return false;
}

function themeFiles(dir) {
  return [path.join(dir, "theme.json"), path.join(dir, "data", "theme.json")].filter((p) => {
    try {
      return fs.statSync(p).isFile();
    } catch {
      return false;
    }
  });
}

function isFramejamThemeEntry(entry) {
  if (!entry || typeof entry !== "object") return false;
  return Boolean(entry.paper && entry.ink && entry.accent);
}

function framejamThemeEntry(styleId, pal) {
  const surface = mixHex(pal.paper, pal.ink, 92);
  const surface2 = mixHex(pal.paper, pal.ink, 84);
  return {
    name: `SoKinL AI ${styleId}`,
    paper: pal.paper,
    ink: pal.ink,
    accent: pal.accent,
    bg: pal.paper,
    text: pal.ink,
    surface,
    surfaceSubtle: surface2,
    border: mixHex(pal.paper, pal.ink, 78),
    textMuted: mixHex(pal.ink, pal.paper, 62),
    badge: pal.accent,
    accentGlow: rgbaOf(pal.accent, 0.28),
    grid: rgbaOf(pal.ink, 0.05),
    shadow: "rgba(0, 0, 0, 0.4)",
  };
}

function injectThemeFile(file, styleId, pal) {
  let theme;
  try {
    theme = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return false;
  }
  const key = `framejam-${styleId}`;
  const entry = framejamThemeEntry(styleId, pal);
  if (Array.isArray(theme.styles)) {
    if (theme.styles.includes(key)) return false;
    theme.styles = [...theme.styles, key];
  } else {
    theme.styles = theme.styles || {};
    theme.styles[key] = entry;
  }
  if ("default" in theme || !("defaultStyle" in theme)) theme.default = key;
  if ("defaultStyle" in theme) theme.defaultStyle = key;
  fs.writeFileSync(file, JSON.stringify(theme, null, 2) + "\n");
  return true;
}

/** Bảng màu Python (`themes = {...}`) — vd. kit footage-bum. Áp Style lần 2 = cập nhật tại chỗ. */
function injectPythonThemes(dir, styleId, pal) {
  const key = "framejam";
  const values = {
    bg: pal.paper,
    dot: mixHex(pal.paper, pal.ink, 88),
    ink: pal.ink,
    accent: pal.accent,
    card_bg: mixHex(pal.paper, pal.ink, 92),
    border: pal.ink,
    badge_color: pal.accent,
  };
  for (const file of walkFiles(dir, new Set([".py"]))) {
    let src = "";
    try {
      src = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (!/themes\s*=\s*\{/.test(src) || !/themes\.get\(style/.test(src)) continue;

    // Đã chèn ở lần áp Style trước -> cập nhật màu trong block, để đổi Style vẫn ăn.
    const existing = src.indexOf(`themes["${key}"]`);
    if (existing >= 0) {
      const open = src.indexOf("{", existing);
      let depth = 0;
      let end = -1;
      for (let i = open; i >= 0 && i < src.length; i++) {
        if (src[i] === "{") depth++;
        else if (src[i] === "}") {
          depth--;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (open < 0 || end < 0) return { file, key, changed: false };
      const body = src.slice(open, end + 1);
      const patched = body.replace(/"(\w+)"\s*:\s*"#[0-9a-fA-F]{3,8}"/g, (m, name) =>
        Object.prototype.hasOwnProperty.call(values, name) ? `"${name}": "${values[name]}"` : m,
      );
      if (patched === body) return { file, key, changed: false };
      fs.writeFileSync(file, src.slice(0, open) + patched + src.slice(end + 1));
      return { file, key, changed: false, updated: true };
    }

    const anchor = src.indexOf("th = themes.get(style");
    if (anchor < 0) continue;
    const block = [
      `themes["${key}"] = {`,
      ...Object.entries(values).map(([k, v]) => `        "${k}": "${v}",`),
      "    }",
      "",
      "    ",
    ].join("\n");
    let next = src.slice(0, anchor) + block + src.slice(anchor);
    next = next.replace(/(--style",\s*)default="[^"]*"/, `$1default="${key}"`);
    next = next.replace(/(--style"[\s\S]{0,120}?choices=\[)([^\]]*)\]/, (m, head, items) => {
      const list = items.split(",").map((s) => s.trim()).filter(Boolean);
      if (!list.includes(`"${key}"`)) list.push(`"${key}"`);
      return head + list.join(", ") + "]";
    });
    fs.writeFileSync(file, next);
    return { file, key, changed: true };
  }
  return null;
}

/** Màu overlay PIL (`fill=(r, g, b, a)`) — vd. make-text.py của kit unboxing. */
function injectPythonPilFills(dir, pal) {
  for (const file of walkFiles(dir, new Set([".py"]))) {
    let src = "";
    try {
      src = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (!/ImageDraw/.test(src) || !/fill=\(/.test(src)) continue;
    const paper = rgb(mixHex(pal.paper, pal.ink, 88)).join(", ");
    const ink = rgb(pal.ink).join(", ");
    // Marker `# fj-paper` / `# fj-ink` đặt ở CUỐI DÒNG (trước 21/12 chèn ngay sau `fill=(...)`, giữa lời gọi hàm
    // → comment nuốt dấu `)` đóng, Python báo SyntaxError; lỗi kit unboxing lượt đổi mẫu 20/12).
    let next = src
      .split("\n")
      .map((line) => {
        const role0 = /#\s*fj-(paper|ink)\s*$/.exec(line)?.[1] || "";
        let body = line.replace(/\s*#\s*fj-(paper|ink)\s*$/, "");
        let role = role0;
        if (role0) {
          body = body.replace(/fill=\(\s*\d{1,3},\s*\d{1,3},\s*\d{1,3},\s*(\d{1,3})\)/, (m, alpha) => `fill=(${role0 === "paper" ? paper : ink}, ${alpha})`);
        } else if (/fill=\(0,\s*0,\s*0,\s*\d{1,3}\)/.test(body)) {
          body = body.replace(/fill=\(0,\s*0,\s*0,\s*(\d{1,3})\)/, (m, alpha) => `fill=(${paper}, ${alpha})`);
          role = "paper";
        } else if (/fill=\(255,\s*255,\s*255,\s*255\)/.test(body)) {
          body = body.replace(/fill=\(255,\s*255,\s*255,\s*255\)/, `fill=(${ink}, 255)`);
          role = "ink";
        }
        return role ? `${body}  # fj-${role}` : line;
      })
      .join("\n");
    if (next === src) continue;
    fs.writeFileSync(file, next);
    return { file, changed: true };
  }
  return null;
}

/** Bảng màu TypeScript (`export const STYLES: Record<...> = {...}`) — vd. kit saas-demo. */
function injectTsStyles(dir, styleId, pal) {
  for (const file of walkFiles(dir, new Set([".ts", ".tsx"]))) {
    let src = "";
    try {
      src = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    const start = src.indexOf("export const STYLES");
    if (start < 0) continue;
    const key = `framejam-${styleId}`;
    if (src.includes(`'${key}'`)) return { file, key, changed: false };
    const braceStart = src.indexOf("{", start);
    if (braceStart < 0) continue;
    let depth = 0;
    let end = -1;
    for (let i = braceStart; i < src.length; i++) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}") {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end < 0) continue;
    const surface = mixHex(pal.paper, pal.ink, 92);
    const entry = [
      `  '${key}': {`,
      `    name: 'SoKinL AI ${styleId}',`,
      `    bg: '${pal.paper}',`,
      `    surface: '${surface}',`,
      `    surfaceSubtle: '${mixHex(pal.paper, pal.ink, 84)}',`,
      `    border: '${mixHex(pal.paper, pal.ink, 78)}',`,
      `    text: '${pal.ink}',`,
      `    textMuted: '${mixHex(pal.ink, pal.paper, 62)}',`,
      `    accent: '${pal.accent}',`,
      `    accentGlow: '${rgbaOf(pal.accent, 0.28)}',`,
      `    grid: '${rgbaOf(pal.ink, 0.05)}',`,
      `    badge: '${pal.accent}',`,
      `    shadow: 'rgba(0, 0, 0, 0.4)',`,
      `  },`,
      "",
    ].join("\n");
    let next = src.slice(0, end) + entry + src.slice(end);
    next = next.replace(/export type ThemeStyle = ([^;]+);/, (m, union) => {
      if (union.includes(`'${key}'`)) return m;
      return `export type ThemeStyle = ${union.trim()} | '${key}';`;
    });
    // Các scene rơi về STYLES['studio-dark'] khi không truyền style -> trỏ về style SoKinL AI.
    next = next.replace(/STYLES\['[^']+'\]\s*\|\|\s*STYLES\['[^']+'\]/g, `STYLES['${key}'] || STYLES['${key}']`);
    fs.writeFileSync(file, next);
    return { file, key, changed: true };
  }
  return null;
}

/**
 * Trỏ `style` của dữ liệu project sang `framejam-<styleId>`.
 * Vì sao cần: có kit chọn theme từ DỮ LIỆU chứ không từ CSS — vd. `saas-demo` đọc
 * `data/product.json` → `style` → `script.style` → `STYLES[styleKey]`. Chỉ thêm entry vào
 * `STYLES` mà không trỏ `style` thì palette mới không bao giờ được chọn.
 * Chỉ đụng tệp dữ liệu quen tên (project/product/script[.example].json) và chỉ khi field
 * `style` đang là chuỗi, để không phá kit dùng `style` cho việc khác.
 */
function injectDataStylePointer(dir, styleId) {
  const target = `framejam-${styleId}`;
  const changed = [];
  for (const file of walkFiles(dir, new Set([".json"]))) {
    const rel = path.relative(dir, file).split(path.sep).join("/");
    if (!/(^|\/)(project|product|script)(\.example)?\.json$/.test(rel)) continue;
    if (/\.example\.json$/.test(rel)) continue; // tệp mẫu cho người dùng đọc, không phải dữ liệu chạy thật
    let json;
    try {
      json = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      continue;
    }
    if (!json || typeof json !== "object" || Array.isArray(json)) continue;
    if (typeof json.style !== "string" || json.style === target) continue;
    json.style = target;
    fs.writeFileSync(file, JSON.stringify(json, null, 2) + "\n");
    changed.push(rel);
  }
  return changed;
}

/**
 * Áp palette của một SoKinL Style lên bản copy project.
 * @returns {{ok: boolean, applied: string[], notes: string[]}}
 */
export function injectKitStylePalette(projectDir, styleId, kitId, opts = {}) {
  const dir = path.resolve(projectDir);
  const applied = [];
  const notes = [];
  if (!fs.existsSync(dir)) {
    return {
      ok: false,
      applied: ["none"],
      notes: [`không thấy project: ${dir}`],
      roles: { bgVar: null, fgVar: null, inverted: false, swapped: false },
    };
  }

  const cssFiles = walkFiles(dir, new Set([".css"])).filter((f) => path.basename(f) !== "framejam-style.css");
  const htmlFiles = walkFiles(dir, new Set([".html", ".htm"]));

  // Vai trò màu phải đọc TRƯỚC bước 1: transformCss đổi hex cứng sang var(--paper/--ink) nên
  // sau bước đó dấu vết "biến nào làm nền" đã mất. Bridge đã resolve + hoán đổi rồi thì dùng lại
  // roles của bridge (`rolesSwapped: true`) để không hoán đổi hai lần.
  const roles =
    opts.roles && typeof opts.roles === "object"
      ? {
          bgVar: opts.roles.bgVar ?? null,
          fgVar: opts.roles.fgVar ?? null,
          inverted: opts.roles.inverted === true,
          votes: opts.roles.votes || { bg: {}, fg: {} },
        }
      : detectPaletteRoles(collectRoleSources([...cssFiles, ...htmlFiles]));

  const basePal = resolvePalette(styleId, opts.palette);
  let pal = basePal;
  let swapped = false;
  pal = { ...basePal, inverted: roles.inverted };
  if (opts.rolesSwapped !== true) {
    const resolved = swapPaletteForInverted(basePal, roles);
    pal = { paper: resolved.paper, ink: resolved.ink, accent: resolved.accent, inverted: roles.inverted };
    swapped = resolved.swapped;
  }

  // 1. CSS + khối <style> inline
  let cssChanged = 0;
  for (const f of cssFiles) {
    try {
      if (transformCssFile(f, kitId)) cssChanged++;
    } catch (err) {
      notes.push(`bỏ qua ${path.relative(dir, f)}: ${err.message}`);
    }
  }
  for (const f of htmlFiles) {
    try {
      if (transformInlineStyles(f, kitId)) cssChanged++;
    } catch (err) {
      notes.push(`bỏ qua ${path.relative(dir, f)}: ${err.message}`);
    }
  }
  const declared = collectDeclaredVarAliases([...cssFiles, ...htmlFiles]);
  if (cssChanged) {
    applied.push("css");
    notes.push(`đổi màu ${cssChanged} tệp CSS/<style> sang var(--paper/--ink/--accent)`);
  } else if (usesFramejamVars([...cssFiles, ...htmlFiles])) {
    applied.push("css");
    notes.push("CSS đã đọc biến SoKinL AI từ trước");
  }

  // 2. theme.json
  let themeChanged = 0;
  for (const f of themeFiles(dir)) {
    try {
      if (injectThemeFile(f, styleId, pal)) themeChanged++;
    } catch (err) {
      notes.push(`bỏ qua ${path.relative(dir, f)}: ${err.message}`);
    }
  }
  if (themeChanged) {
    applied.push("theme");
    notes.push(`thêm entry framejam-${styleId} vào ${themeChanged} theme.json`);
  }

  // 3. Alias vai trò (+ token chữ phụ --mute/--muted, xem ensureStyleSheet)
  try {
    const { file: fjFile, css: fjCss } = ensureStyleSheet(dir, pal);
    const [pr, pg, pb] = rgb(pal.paper);
    const paperLum = (0.2126 * pr + 0.7152 * pg + 0.0722 * pb) / 255;
    const allCssText = [...cssFiles, ...htmlFiles].map((f) => { try { return fs.readFileSync(f, "utf8"); } catch { return ""; } }).join("\n");
    if (paperLum < 0.35 && /--navy\s*:|--blue\s*:/.test(allCssText)) {
      if (!/--navy\s*:/.test(fjCss)) declared.set("--navy", "ink");
      if (!/--blue\s*:/.test(fjCss)) declared.set("--blue", "accent");
      if (/\.bs-badge-navy|\.bs-idea-block/.test(allCssText) && !fjCss.includes(".bs-badge-navy")) {
        fs.appendFileSync(fjFile, "\n.bs-badge-navy { color: var(--paper); }\n.bs-idea-block { background: var(--surface-2); }\n");
      }
    }
    const added = injectAliases(dir, pal, declared);
    if (added) {
      applied.push("alias");
      notes.push(`phát ${added} alias (--fg/--bg/--panel/--primary → biến gốc)`);
    }
  } catch (err) {
    notes.push(`alias lỗi: ${err.message}`);
  }

  // 4. Bảng màu nằm trong code renderer (CSS có thể đúng nhưng khung hình do Python/TS vẽ).
  try {
    const markRenderer = () => {
      if (!applied.includes("renderer")) applied.push("renderer");
    };
    const py = injectPythonThemes(dir, styleId, pal);
    if (py && py.changed) {
      markRenderer();
      notes.push(`chèn themes["${py.key}"] vào ${path.relative(dir, py.file)} và chọn mặc định`);
    } else if (py && py.updated) {
      markRenderer();
      notes.push(`cập nhật themes["${py.key}"] theo Style mới trong ${path.relative(dir, py.file)}`);
    }
    const ts = injectTsStyles(dir, styleId, pal);
    if (ts) {
      if (ts.changed) {
        markRenderer();
        notes.push(`chèn '${ts.key}' vào STYLES của ${path.relative(dir, ts.file)}`);
      }
      // Kit chọn theme từ dữ liệu (saas-demo): trỏ `style` sang key vừa chèn, nếu không palette mới nằm im.
      const pointers = injectDataStylePointer(dir, styleId);
      if (pointers.length) {
        markRenderer();
        notes.push(`trỏ style -> framejam-${styleId} trong ${pointers.join(", ")}`);
      }
    }
    const pil = injectPythonPilFills(dir, pal);
    if (pil && pil.changed) {
      markRenderer();
      notes.push(`đổi màu overlay PIL trong ${path.relative(dir, pil.file)}`);
    }
  } catch (err) {
    notes.push(`renderer lỗi: ${err.message}`);
  }

  // 5. Không có nguồn màu nào đọc được: ghi bàn giao palette `data/theme.json` để renderer/kit
  //    đọc sau (DSH nối bước render). Không giả vờ là đã đổi màu — note ghi rõ "handoff".
  if (!applied.length) {
    const handoff = path.join(dir, "data", "theme.json");
    try {
      if (!themeFiles(dir).length) {
        let t = { default: `framejam-${styleId}`, styles: {} };
        try {
          t = JSON.parse(fs.readFileSync(handoff, "utf8"));
        } catch {}
        if (Array.isArray(t.styles)) {
          if (!t.styles.includes(`framejam-${styleId}`)) t.styles.push(`framejam-${styleId}`);
        } else {
          t.styles = t.styles || {};
          t.styles[`framejam-${styleId}`] = framejamThemeEntry(styleId, pal);
        }
        t.default = `framejam-${styleId}`;
        fs.mkdirSync(path.dirname(handoff), { recursive: true });
        fs.writeFileSync(handoff, JSON.stringify(t, null, 2) + "\n");
        applied.push("theme");
        notes.push("handoff: ghi data/theme.json (renderer của kit chưa đọc file này)");
      }
    } catch (err) {
      notes.push(`handoff lỗi: ${err.message}`);
    }
  }

  if (!applied.length) {
    ensureStyleSheet(dir, pal);
    applied.push("none");
    notes.push("không có CSS/theme/renderer để đổi màu — chỉ ghi framejam-style.css");
  }

  return {
    ok: true,
    applied,
    notes,
    roles: { bgVar: roles.bgVar, fgVar: roles.fgVar, inverted: roles.inverted, swapped },
  };
}

/** Dựng thư mục project giả lập (chỉ tệp chữ) từ template của Kit — dùng cho tools/kit-style-coverage.mjs. */
export function buildKitFixture(kit, skillDir, targetDir) {
  const root = path.resolve(targetDir);
  fs.mkdirSync(root, { recursive: true });
  const copyText = (src) => {
    const stack = [[src, root]];
    let guard = 0;
    while (stack.length && guard++ < 2000) {
      const [from, to] = stack.pop();
      let entries = [];
      try {
        entries = fs.readdirSync(from, { withFileTypes: true });
      } catch {
        continue;
      }
      for (const e of entries) {
        if (e.name.startsWith(".")) continue;
        const s = path.join(from, e.name);
        const d = path.join(to, e.name);
        if (e.isDirectory()) {
          if (SKIP_DIRS.has(e.name)) continue;
          fs.mkdirSync(d, { recursive: true });
          stack.push([s, d]);
        } else if (e.isFile() && TEXT_EXT.has(path.extname(e.name).toLowerCase())) {
          fs.mkdirSync(path.dirname(d), { recursive: true });
          try {
            fs.copyFileSync(s, d);
          } catch {}
        }
      }
    }
  };

  if (kit?.createMode === "template-copy") copyText(path.join(skillDir, "template"));
  else if (fs.existsSync(path.join(skillDir, "template"))) copyText(path.join(skillDir, "template"));
  else copyText(skillDir);
  return root;
}

export function isFramejamTheme(entry) {
  return isFramejamThemeEntry(entry);
}
