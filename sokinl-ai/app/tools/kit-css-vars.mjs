#!/usr/bin/env node
/**
 * kit-css-vars.mjs — Chuẩn hoá biến màu CSS cho toàn bộ Kit (BIG UPDATE v12, Hạng mục DSH #1)
 *
 * Mục tiêu: mọi màu nền / màu chữ / màu nhấn trong `styles/*.css` của Kit phải đọc từ
 * `var(--paper)`, `var(--ink)`, `var(--accent)` do `framejam-style.css` sinh ra, kèm fallback
 * đúng mã hex gốc của Kit. Nhờ vậy đổi bất kỳ Style nào trong 154 Styles là video đổi màu ngay,
 * mà khi không có framejam-style.css thì Kit vẫn giữ nguyên look cũ 100%.
 *
 * Cách làm (deterministic, không đoán mò):
 *   1. Đọc bảng token của từng file (`--paper`, `--ink`, `--accent` và alias).
 *   2. Chỉ thay mã màu NẰM TRONG GIÁ TRỊ khai báo (không đụng selector `#id`, không đụng `url(#grad)`).
 *   3. Chỉ thay khi mã màu TRÙNG KHỚP token tương ứng -> `var(--paper, #hex)`.
 *   4. Bổ sung biến kênh RGB (`--paper-rgb`) khi gặp `rgba(r, g, b, a)` trùng token.
 *   5. Idempotent: chạy lại không sinh thêm biến lồng nhau.
 *
 * Dùng:
 *   node app/tools/kit-css-vars.mjs --report            # chỉ báo cáo, không ghi
 *   node app/tools/kit-css-vars.mjs --write             # ghi thật (mặc định scope kits/)
 *   node app/tools/kit-css-vars.mjs --write --path X    # giới hạn 1 thư mục/file
 *   node app/tools/kit-css-vars.mjs --fix-nested --write --path X  # gộp thêm var() lồng do bản cũ sinh
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CHANNELS = {
  paper: { varName: "--paper", rgbaVar: "--paper-rgb", names: ["paper", "bg", "page", "canvas", "background", "backdrop"] },
  ink: { varName: "--ink", rgbaVar: "--ink-rgb", names: ["ink", "text", "fg", "foreground", "copy"] },
  accent: { varName: "--accent", rgbaVar: "--accent-rgb", names: ["accent", "primary", "brand", "cta", "highlight", "link"] },
};

const HEX_RE = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g;
const RGBA_RE = /\brgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([\d.]+%?)\s*)?\)/g;

function normHex(hex) {
  let h = hex.replace("#", "").toLowerCase();
  if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
  if (h.length === 8) h = h.slice(0, 6); // bỏ alpha khỏi so khớp token
  return h;
}
function hexToRgb(hex) {
  const h = normHex(hex);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** Tách các khai báo `prop: value` trong thân rule (bỏ qua selector và at-rule header). */
function forEachDeclaration(css, fn) {
  const out = [];
  let buf = "";
  let inComment = false;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    const next = css[i + 1];
    if (inComment) {
      buf += c;
      if (c === "*" && next === "/") {
        buf += next;
        i++;
        inComment = false;
      }
      continue;
    }
    if (c === "/" && next === "*") {
      buf += c + next;
      i++;
      inComment = true;
      continue;
    }
    buf += c;
    if (c === ";" || c === "}") {
      out.push(buf);
      buf = "";
    } else if (c === "{") {
      // selector / at-rule header: giữ nguyên, không xét màu
      out.push(buf);
      buf = "";
    }
  }
  if (buf) out.push(buf);
  return out;
}

function collectTokens(css) {
  const tokens = new Map(); // normHex -> channel
  const raw = []; // {name, hex}
  const re = /--([a-zA-Z0-9_-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*(?:;|})/g;
  let m;
  while ((m = re.exec(css))) raw.push({ name: m[1], hex: m[2] });
  for (const { name, hex } of raw) {
    const base = name.toLowerCase();
    for (const [channel, def] of Object.entries(CHANNELS)) {
      const isBase = def.names.includes(base);
      if (!isBase) continue;
      const key = normHex(hex);
      if (!tokens.has(key)) tokens.set(key, { channel, varName: def.varName, rgbaVar: def.rgbaVar, hex, tokenName: name });
    }
  }
  return { tokens, raw, hasToken: (name) => raw.some((r) => r.name.toLowerCase() === name) };
}

/**
 * Fallback cho Kit đời đầu chưa khai báo --paper/--ink: lấy màu nền đầu tiên của #paper/.scene/body
 * và màu chữ của body. Chỉ dùng để BỔ SUNG token, không sửa token sẵn có.
 */
function synthesizeTokens(css, tokens) {
  const pick = (selectorRe, propRe) => {
    const m = selectorRe.exec(css);
    if (!m) return null;
    const block = css.slice(m.index, m.index + 1200);
    const p = propRe.exec(block);
    if (!p) return null;
    const hex = /#[0-9a-fA-F]{3,8}/.exec(p[1]);
    return hex ? hex[0] : null;
  };
  if (![...tokens.values()].some((t) => t.channel === "paper")) {
    const hex = pick(/(?:#paper|\.scene|body)\s*(?:,[^{]*)?\{/, /background(?:-color)?\s*:\s*([^;}]+)/);
    if (hex) tokens.set(normHex(hex), { channel: "paper", varName: "--paper", rgbaVar: "--paper-rgb", hex, tokenName: "paper" });
  }
  if (![...tokens.values()].some((t) => t.channel === "ink")) {
    const hex = pick(/body\s*\{/, /(?:^|[;\s])color\s*:\s*([^;}]+)/);
    if (hex) tokens.set(normHex(hex), { channel: "ink", varName: "--ink", rgbaVar: "--ink-rgb", hex, tokenName: "ink" });
  }
  return tokens;
}


/**
 * Màu "pha loãng" thực chất là base trộn với trắng/đen hoặc trộn giữa 2 base (paper↔ink, paper↔accent…).
 * Nếu tái tạo được gần đúng (delta <= 14/255) thì đổi sang color-mix để màu đi theo Style;
 * khi Style trùng bản gốc thì màu hiển thị gần như y hệt (t = 0/100 -> base thuần, bị loại).
 */
function blendToBase(hex, base, tolerance = Number(process.env.KIT_CSS_TOLERANCE || 6)) {
  const entries = Object.entries(base).filter(([, v]) => v);
  if (!entries.length) return null;
  const target = hexToRgb(hex);
  const candidates = [];
  // 1) base <-> trắng/đen
  for (const [channel, baseHex] of entries) {
    for (const [toward, targetHex] of [["white", "#ffffff"], ["black", "#000000"]]) {
      const sol = solveMix(hex, baseHex, targetHex);
      if (sol) candidates.push({ delta: sol.delta, css: `color-mix(in srgb, var(--${channel}, ${baseHex}) ${sol.pct}%, ${toward})`, pct: sol.pct });
    }
  }
  // 2) base <-> base (dải màu giữa paper và ink/accent)
  for (let i = 0; i < entries.length; i++) {
    for (let j = 0; j < entries.length; j++) {
      if (i === j) continue;
      const [fromCh, fromHex] = entries[i];
      const [toCh, toHex] = entries[j];
      const sol = solveMix(hex, fromHex, toHex);
      if (sol) candidates.push({ delta: sol.delta, css: `color-mix(in srgb, var(--${fromCh}, ${fromHex}) ${sol.pct}%, var(--${toCh}, ${toHex}))`, pct: sol.pct });
    }
  }
  const best = candidates.filter((c) => c.delta <= tolerance && c.pct > 0 && c.pct < 100).sort((a, b) => a.delta - b.delta)[0];
  if (!best) return null;
  const spread = Math.max(...target) - Math.min(...target);
  if (spread > 90) return null; // màu bão hoà mạnh: để Kit tự quyết, không ép theo Style
  return best;
}

/**
 * Mã màu này có đang nằm trong fallback của một var(...) không? (idempotent guard)
 * Tên biến và dấu phẩy nằm SAU dấu "(", nên phải soi chuỗi giữa "(" và vị trí màu.
 *
 * Hai điểm sửa 08/11/2026 (T3):
 *  - Gặp `(` của hàm khác (color-mix, linear-gradient…), KHÔNG kết luận ngay là "ngoài var()":
 *    phải quét tiếp ra ngoài, vì mã màu có thể nằm trong hàm lồng trong fallback var(). Nếu không,
 *    hex đó bị bọc thêm `var()` ⇒ sinh `var()` lồng (đúng lỗi không idempotent của tool).
 *  - Pass rgb: mọi fallback var() đều phải giữ mã GỐC, không chỉ fallback của `--*-rgb`.
 */
function insideVarFallback(s, offset, opts = {}) {
  let depth = 0;
  for (let i = offset - 1; i >= 0; i--) {
    const c = s[i];
    if (c === ")") depth++;
    else if (c === "(") {
      if (depth > 0) {
        depth--;
        continue;
      }
      const isVarCall = /(?:^|[^\w-])var$/i.test(s.slice(Math.max(0, i - 4), i));
      if (!isVarCall) continue; // hàm khác: còn có thể nằm trong fallback var() phía ngoài
      const inner = s.slice(i + 1, offset);
      if (!/^\s*--[\w-]+\s*,/.test(inner)) return false;
      // opts.rgb: fallback var() luôn giữ rgba() gốc; bọc rgb(var(...)) vào trong fallback là var() lồng.
      return true;
    }
  }
  return false;
}

function transformValue(value, tokens, stats, base = {}) {
  let out = value;
  // 1) Hex color (bỏ qua url(#gradient), bỏ qua fallback đã có)
  out = out.replace(HEX_RE, (hex, offset) => {
    const before = out.slice(Math.max(0, offset - 12), offset);
    if (/url\(\s*["']?$/i.test(before)) return hex;
    if (insideVarFallback(out, offset)) return hex;
    const hit = tokens.get(normHex(hex));
    if (hit) {
      stats.hex++;
      return `var(${hit.varName}, ${hex})`;
    }
    const blend = blendToBase(hex, base);
    if (blend) {
      stats.blend = (stats.blend || 0) + 1;
      stats.maxDrift = Math.max(stats.maxDrift || 0, blend.delta);
      return blend.css;
    }
    return hex;
  });
  // 2) rgb()/rgba() khớp token -> kênh RGB để giữ nguyên alpha
  out = out.replace(RGBA_RE, (whole, r, g, b, a, offset) => {
    const key = [r, g, b].map((n) => Number(n).toString(16).padStart(2, "0")).join("");
    const hit = tokens.get(key);
    if (!hit) return whole;
    if (insideVarFallback(out, offset, { rgb: true })) return whole;
    stats.rgb++;
    const alpha = a === undefined ? "1" : a;
    return `rgb(var(${hit.rgbaVar}, ${r} ${g} ${b}) / ${alpha})`;
  });
  return out;
}

/** Giải phương trình trộn màu tuyến tính: mix(from, to, t) ≈ target (theo từng kênh, sRGB). */
function solveMix(targetHex, fromHex, toHex) {
  const t = hexToRgb(targetHex);
  const f = hexToRgb(fromHex);
  const o = hexToRgb(toHex);
  let best = null;
  for (let pct = 0; pct <= 100; pct++) {
    const k = pct / 100;
    const mixed = f.map((c, i) => c * k + o[i] * (1 - k));
    const delta = Math.max(...mixed.map((c, i) => Math.abs(c - t[i])));
    if (!best || delta < best.delta) best = { pct, delta };
    if (delta === 0) break;
  }
  return best;
}

/**
 * Token phụ (--paper-deep, --ink-soft, --accent-deep, --muted…) được suy ra từ token gốc bằng
 * color-mix, để khi đổi Style thì cả dải màu đi theo, không chỉ 3 màu gốc.
 * Chỉ nhận khi màu gốc nằm gần như chính xác trên đường trộn (delta <= 8/255); còn lại giữ nguyên.
 */
function deriveShadeTokens(css, rawTokens, base) {
  const familyRe = /^(paper|bg|page|surface|panel|card|ink|text|fg|muted|line|border|accent|brand|primary|cta|on-photo|shade|tint)([-_]|$)/i;
  const baseHexes = new Set(Object.values(base).filter(Boolean).map(normHex));
  const out = [];
  for (const { name, hex } of rawTokens) {
    if (!familyRe.test(name)) continue;
    if (baseHexes.has(normHex(hex))) continue;
    if (/color-mix/i.test(css)) {
      // đã derive rồi thì bỏ qua nếu chính token này đã có color-mix
      const re = new RegExp(`--${name}\\s*:\\s*color-mix`, "i");
      if (re.test(css)) continue;
    }
    const lower = name.toLowerCase();
    let from = base.paper;
    let to = base.ink;
    if (/ink|text|fg|muted|line|border/.test(lower)) {
      from = base.ink;
      to = base.paper;
    } else if (/accent|brand|primary|cta/.test(lower)) {
      from = base.accent;
      to = base.ink;
    }
    if (!from) continue;
    if (!to) to = from === base.paper ? (base.ink || "#000000") : base.paper;
    // Kit không khai đủ token gốc (vd. kit-system-decode): bỏ qua token phụ thay vì ném lỗi.
    if (!to) continue;
    const sol = solveMix(hex, from, to);
    if (!sol || sol.delta > 8) continue;
    out.push({ name, hex, pct: sol.pct, delta: sol.delta, from: from === base.paper ? "paper" : from === base.ink ? "ink" : "accent", to: to === base.paper ? "paper" : to === base.ink ? "ink" : "accent", fromHex: from, toHex: to });
  }
  return out;
}

function applyShadeTokens(css, shades) {
  let out = css;
  for (const s of shades) {
    const fromVar = `--${s.from}`;
    const toVar = `--${s.to}`;
    const replacement = `color-mix(in srgb, var(${fromVar}, ${s.fromHex}) ${s.pct}%, var(${toVar}, ${s.toHex}))`;
    const re = new RegExp(`(--${s.name}\\s*:\\s*)${s.hex.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
    out = out.replace(re, `$1${replacement}`);
  }
  return out;
}

/** Nền trắng thuần -> var(--surface, #fff) để Style tối đổi được nền card (v12, mở rộng HM#1).
 *  Chỉ nhận khi CẢ giá trị là trắng thuần (`background: #fff`), không đụng `color-mix(..., white)`
 *  hay gradient, vì đó là điểm trộn màu chứ không phải nền card. */
function surfaceize(value, stats) {
  const m = /^(\s*)(#ffffff|#fff|white)(\s*(?:!\s*important)?\s*[;}]?\s*)$/i.exec(value);
  if (!m) return value;
  stats.surface = (stats.surface || 0) + 1;
  const hex = /^white$/i.test(m[2]) ? "#fff" : m[2];
  return `${m[1]}var(--surface, ${hex})${m[3]}`;
}

/**
 * Bảng alias cho các Kit đời mới: chúng đặt palette riêng (--wc-*, --doc-*, --nr-*…) nên đổi Style
 * không có tác dụng. Chỉ sửa KHAI BÁO GỐC của kit thành var(--<đích>, #màu-gốc); chỗ dùng giữ nguyên.
 * Bảng chốt từ dữ liệu dùng thật (`git log` / đo property nào dùng biến nào), không đoán.
 */
const KIT_ALIASES = {
  "kit-woodcut-film": { "wc-paper": "paper", "wc-ink": "ink" },
  "kit-documentary": { "doc-bg": "paper", "doc-ink": "ink", "doc-cream": "ink" },
  "kit-news-reel": { "nr-bg": "paper", "nr-fg": "ink", "nr-accent": "accent" },
  "kit-math-formula": { "mf-bg": "paper", "mf-ink": "ink", "mf-accent": "accent" },
  "kit-science-paper": { "mf-bg": "paper", "mf-ink": "ink", "mf-accent": "accent" },
  "kit-paper-collage": { "pc-paper": "paper", "pc-ink": "ink", "pc-stamp": "accent" },
  "kit-cinematic-explain": { "ce-bg": "paper", "ce-fg": "ink", "ce-accent": "accent" },
  "kit-animated-lecture": { "lec-paper": "paper", "lec-ink": "ink", "lec-accent": "accent", "lec-board": "surface" },
  "kit-stickman-meme": { "sm-paper": "paper", "sm-ink": "ink", "sm-accent": "accent" },
  "kit-niche-explainer": { "ne-bg": "paper", "ne-ink": "ink", "ne-accent": "accent", "ne-card": "surface" },
};

function aliasesForFile(file) {
  for (const [kit, map] of Object.entries(KIT_ALIASES)) {
    if (file.includes(`${path.sep}${kit}${path.sep}`)) return map;
  }
  return null;
}

function applyKitAliases(css, aliases, stats) {
  if (!aliases) return css;
  let out = css;
  for (const [name, target] of Object.entries(aliases)) {
    const re = new RegExp(`(--${name}\\s*:\\s*)(#[0-9a-fA-F]{3,8})`, "i");
    out = out.replace(re, (m, head, hex) => {
      stats.alias = (stats.alias || 0) + 1;
      return `${head}var(--${target}, ${hex})`;
    });
  }
  return out;
}

/** Đọc một lời gọi `var(--tên, fallback)` bắt đầu tại `i`. Trả null nếu không cân ngoặc/không đúng cú pháp. */
function parseVarCall(s, i) {
  if (s.slice(i, i + 4).toLowerCase() !== "var(") return null;
  let depth = 0;
  let j = i;
  for (; j < s.length; j++) {
    if (s[j] === "(") depth++;
    else if (s[j] === ")") {
      depth--;
      if (depth === 0) break;
    }
  }
  if (depth !== 0) return null;
  const body = s.slice(i + 4, j);
  const m = /^\s*--([\w-]+)\s*(?:,([\s\S]*))?$/.exec(body);
  if (!m) return null;
  return { name: m[1], fallback: m[2] === undefined ? "" : m[2].trim(), end: j + 1 };
}

/**
 * Dọn `var()` lồng do bản tool cũ sinh ra: tầng ngoài `var(--paper, …)` bọc thêm một tầng fallback
 * cũng là `var(--paper, #hex)` → gộp còn một tầng. Chỉ gộp khi var TRÙNG TÊN và fallback chỉ gồm
 * đúng một var() đó (bao nhiêu tầng cũng được); fallback KHÁC tên (vd. `--bg` → `--paper`) là chủ đích, KHÔNG đụng.
 * Giữ nguyên mọi khoảng trắng khác: không gộp được thì trả lại đúng chuỗi cũ ⇒ chạy 2 lần không đổi.
 * `--fix-nested` bật bước này (mặc định tắt để báo cáo `--report` không đổi số).
 */
export function normalizeNestedVars(css, stats = null) {
  const walk = (s) => {
    let out = "";
    let i = 0;
    while (i < s.length) {
      const idx = s.indexOf("var(", i);
      if (idx < 0) {
        out += s.slice(i);
        break;
      }
      out += s.slice(i, idx);
      const v = parseVarCall(s, idx);
      const original = v ? s.slice(idx, v.end) : "";
      if (!v) {
        out += "var(";
        i = idx + 4;
        continue;
      }
      let rebuilt = null;
      if (v.fallback.includes("var(")) {
        const innerRaw = v.fallback;
        let inner = walk(innerRaw).trim();
        let collapsed = inner !== innerRaw;
        // gộp các tầng trùng tên liên tiếp (x → x → x → F) về một tầng (x → F)
        for (let guard = 0; guard < 20; guard++) {
          const nested = parseVarCall(inner, 0);
          if (!nested || nested.end !== inner.length || nested.name !== v.name) break;
          inner = walk(nested.fallback).trim();
          if (stats) stats.nested = (stats.nested || 0) + 1;
          collapsed = true;
        }
        if (collapsed) rebuilt = `var(--${v.name}${inner ? `, ${inner}` : ""})`;
      }
      out += rebuilt ?? original;
      i = v.end;
    }
    return out;
  };
  return walk(css);
}

function transformCss(css, stats) {
  // Bảo vệ comment: mã màu / dấu ':' trong comment không được xử lý
  const comments = [];
  const masked = css.replace(/\/\*[\s\S]*?\*\//g, (c) => {
    comments.push(c);
    return `\u0000C${comments.length - 1}\u0000`;
  });
  const collected = collectTokens(masked);
  let tokens = synthesizeTokens(masked, collected.tokens);
  const base = {};
  for (const t of tokens.values()) base[t.channel] = t.hex;
  const parts = forEachDeclaration(masked);
  const rebuilt = parts.map((seg) => {
    const braceIdx = seg.indexOf("{");
    const isBlockHeader = braceIdx >= 0 && !seg.slice(0, braceIdx).includes(":");
    if (isBlockHeader) return seg;
    const colon = seg.indexOf(":");
    if (colon < 0) return seg;
    const prop = seg.slice(0, colon);
    if (/^\s*--[\w-]+\s*$/.test(prop)) return seg; // định nghĩa token: giữ hex gốc làm fallback
    const value = seg.slice(colon + 1);
    let outVal = transformValue(value, tokens, stats, base);
    if (/^\s*background(-color)?\s*$/i.test(prop)) outVal = surfaceize(outVal, stats);
    return prop + ":" + outVal;
  });
  let out = rebuilt.join("");
  const raw = [...out.matchAll(/--([a-zA-Z0-9_-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*(?:;|})/g)].map((m) => ({ name: m[1], hex: m[2] }));
  // `skipShades` dành cho khối `<style>` inline trong HTML: token gốc giữ hex làm fallback và
  // được bind trực tiếp vào vai trò (--bg -> var(--paper)); không suy color-mix từ base của một
  // file nhiều style (product-promo) vì base là "hex cuối cùng thắng" -> dễ đảo sáng/tối.
  const shades = stats.skipShades ? [] : deriveShadeTokens(out, raw, base);
  if (shades.length) {
    out = applyShadeTokens(out, shades);
    stats.shades = (stats.shades || 0) + shades.length;
  }
  out = out.replace(/\u0000C(\d+)\u0000/g, (_, i) => comments[Number(i)]);
  return { css: out, tokens, shades };
}

function* walkCss(dir) {
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (e.name === "node_modules" || e.name.startsWith(".")) continue;
      const p = path.join(cur, e.name);
      if (e.isDirectory()) {
        if (["out", "renders", "snapshots", "review", "_archive", "history"].includes(e.name)) continue;
        stack.push(p);
      } else if (e.isFile() && e.name.endsWith(".css")) {
        yield p;
      }
    }
  }
}

export function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  // --fix-nested: dọn `var()` lồng do bản tool cũ sinh (xem normalizeNestedVars). Mặc định TẮT để
  // `--report` giữ đúng số liệu "file cần đổi" của các kit khác; bật khi chủ kit cho phép sửa.
  const fixNested = args.includes("--fix-nested");
  const pathArg = (() => {
    const i = args.indexOf("--path");
    return i >= 0 ? args[i + 1] : null;
  })();
  const root = pathArg ? path.resolve(pathArg) : path.resolve(process.cwd(), "kits");
  const files = [];
  const st = fs.statSync(root, { throwIfNoEntry: false });
  if (!st) {
    console.error(`Không thấy đường dẫn: ${root}`);
    process.exit(2);
  }
  if (st.isFile()) files.push(root);
  else for (const f of walkCss(root)) files.push(f);

  const rows = [];
  const totals = { files: 0, changed: 0, hex: 0, rgb: 0, shades: 0, blend: 0, surface: 0, alias: 0, nested: 0, maxDrift: 0 };
  for (const file of files) {
    const css = fs.readFileSync(file, "utf8");
    const stats = { hex: 0, rgb: 0, shades: 0, blend: 0, surface: 0, alias: 0, nested: 0, maxDrift: 0 };
    let res;
    try {
      res = transformCss(css, stats);
    } catch (err) {
      rows.push({ file, error: err.message });
      continue;
    }
    totals.files++;
    let finalCss = applyKitAliases(res.css, aliasesForFile(file), stats);
    if (fixNested) finalCss = normalizeNestedVars(finalCss, stats);
    const channels = [...new Set([...res.tokens.values()].map((t) => t.channel))].sort();
    if (finalCss !== css) {
      totals.changed++;
      totals.hex += stats.hex;
      totals.rgb += stats.rgb;
      totals.shades += stats.shades || 0;
      totals.blend += stats.blend || 0;
      totals.surface += stats.surface || 0;
      totals.alias += stats.alias || 0;
      totals.nested += stats.nested || 0;
      totals.maxDrift = Math.max(totals.maxDrift || 0, stats.maxDrift || 0);
      if (write) fs.writeFileSync(file, finalCss);
    }
    rows.push({ file: path.relative(process.cwd(), file), hex: stats.hex, rgb: stats.rgb, shades: stats.shades || 0, blend: stats.blend || 0, surface: stats.surface || 0, alias: stats.alias || 0, nested: stats.nested || 0, maxDrift: stats.maxDrift || 0, channels });
  }

  for (const r of rows) {
    if (r.error) console.log(`✗ ${r.file}: ${r.error}`);
    else if (r.hex || r.rgb || r.shades || r.surface || r.alias || r.nested) console.log(`${write ? "✓" : "·"} ${r.file}  hex=${r.hex} rgba=${r.rgb} shades=${r.shades} surface=${r.surface} alias=${r.alias}${r.nested ? ` nested=${r.nested}` : ""} [${r.channels.join(",")}]`);
  }
  console.log(
    `\n${write ? "ĐÃ GHI" : "DRY-RUN"}: ${totals.changed}/${totals.files} file cần đổi · ${totals.hex} mã hex · ${totals.rgb} rgba · ${totals.shades} token phụ · ${totals.blend} màu blend · ${totals.surface} nền trắng→surface · ${totals.alias} alias kit${totals.nested ? ` · ${totals.nested} var() lồng đã gộp` : ""} · gốc ${root}`
  );
  fs.mkdirSync(path.resolve(process.cwd(), "docs"), { recursive: true });
  fs.writeFileSync(
    path.resolve(process.cwd(), "docs", "KIT-CSS-VARS-REPORT.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), root, write, totals, files: rows }, null, 2)
  );
}

// Chỉ chạy CLI khi gọi trực tiếp; khi `import` (kit-style-inject.mjs) thì không quét `kits/`
// và không ghi docs/KIT-CSS-VARS-REPORT.json.
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();

export { transformCss, applyKitAliases, aliasesForFile, walkCss, KIT_ALIASES, collectTokens };
