#!/usr/bin/env node
/**
 * kit-style-coverage.mjs — đo xem một FrameJam Style có đổi được màu của TỪNG kit không.
 *
 * Cách đo (không sửa tầng đóng băng `~/.claude/skills/**`):
 *   1. Dựng bản copy project tạm của kit (đúng luật copy của `createProject`: template-copy → `template/`,
 *      kit-copy → cả thư mục kit, còn lại → `template/` nếu có), chỉ chép tệp chữ.
 *   2. Gọi `injectKitStylePalette()` với một Style tối (`cyber-tech-hud`).
 *   3. Kit đạt khi bản copy có ÍT NHẤT MỘT nguồn màu đọc được:
 *        - `css`      : .css hoặc khối `<style>` đọc `var(--paper|--ink|--accent|--surface)`
 *        - `theme`    : theme.json (root/`data/`) có entry `framejam-*` với paper/ink/accent
 *        - `alias`    : alias vai trò được phát (`--fg`/`--bg`/`--panel`/`--primary` → biến gốc)
 *        - `renderer` : bảng màu trong code (Python `themes`, TS `STYLES`, PIL `fill=`) đã được chèn
 *      Kit không có nguồn nào -> in tên + lý do, tính là FAIL.
 *
 * Chạy: node tools/kit-style-coverage.mjs
 * Exit: 0 khi đủ 41/41, 1 khi còn kit fail.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { KIT_LIST, skillDir, WORKSPACE_ROOT } from "../sokinl-ai/app/kits.mjs";
import { buildKitFixture, injectKitStylePalette } from "../sokinl-ai/app/tools/kit-style-inject.mjs";

const STYLE_ID = process.env.KIT_STYLE_ID || "midnight-launch";
/** Kit có theme.json bàn giao nhưng render bằng engine riêng: engine nào phải đọc palette Style. */
const ENGINE_PALETTE_FILE = {
  property: "tools/map-video/build.mjs",
  review: "tools/house-review/build.mjs",
};
const TEXT_EXT = new Set([".css", ".html", ".htm", ".json"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "out", "renders", "snapshots", "history", "review", "_archive"]);

function walk(dir, exts) {
  const out = [];
  const stack = [dir];
  let guard = 0;
  while (stack.length && guard++ < 800) {
    const cur = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (e.name.startsWith(".")) continue;
      const p = path.join(cur, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        stack.push(p);
      } else if (e.isFile() && exts.has(path.extname(e.name).toLowerCase())) out.push(p);
    }
  }
  return out;
}

function hasCssSource(dir) {
  for (const f of walk(dir, new Set([".css", ".html", ".htm"]))) {
    if (path.basename(f) === "framejam-style.css") continue;
    try {
      if (/var\(\s*--(?:paper|ink|accent|surface)\b/.test(fs.readFileSync(f, "utf8"))) return f;
    } catch {}
  }
  return null;
}

function hasThemeSource(dir) {
  for (const f of [path.join(dir, "theme.json"), path.join(dir, "data", "theme.json")]) {
    let t;
    try {
      t = JSON.parse(fs.readFileSync(f, "utf8"));
    } catch {
      continue;
    }
    if (Array.isArray(t.styles)) {
      if (t.styles.some((s) => String(s).startsWith("framejam-"))) return f;
      continue;
    }
    for (const [key, entry] of Object.entries(t.styles || {})) {
      if (!key.startsWith("framejam-")) continue;
      if (entry && entry.paper && entry.ink && entry.accent) return f;
    }
  }
  return null;
}

function resolveSourceDir(kit) {
  const dir = skillDir(kit);
  if (fs.existsSync(dir)) return dir;
  const fallback = path.join(WORKSPACE_ROOT, "kits", `kit-${kit.id}`);
  return fs.existsSync(fallback) ? fallback : dir;
}

function measure(kit) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kitstyle-"));
  try {
    const src = resolveSourceDir(kit);
    if (!fs.existsSync(src)) {
      return { kit: kit.id, ok: false, sources: [], reason: `không thấy thư mục kit: ${src}`, notes: [] };
    }
    buildKitFixture(kit, src, tmp);
    const res = injectKitStylePalette(tmp, STYLE_ID, kit.id);
    const sources = [];

    const cssFile = hasCssSource(tmp);
    if (cssFile) sources.push("css");
    const themeFile = hasThemeSource(tmp);
    if (themeFile) sources.push("theme");
    if ((res.applied || []).includes("alias")) sources.push("alias");
    if ((res.applied || []).includes("renderer")) sources.push("renderer");

    const handoff = (res.notes || []).some((n) => n.includes("handoff"));
    // Kit có theme.json bàn giao nhưng engine render riêng (property, review): kiểm THẬT engine
    // đã đọc palette Style chưa, thay vì báo "chưa nối" mãi. Nối xong 08/11/2026 (task-8):
    // tools/map-video và tools/house-review import style-palette.mjs -> source "renderer".
    if (handoff) {
      const engineWired = ENGINE_PALETTE_FILE[kit.id]
        ? fs.existsSync(path.join(WORKSPACE_ROOT, ENGINE_PALETTE_FILE[kit.id])) &&
          fs.readFileSync(path.join(WORKSPACE_ROOT, ENGINE_PALETTE_FILE[kit.id]), "utf8").includes("style-palette")
        : false;
      sources.push(engineWired ? "renderer(engine đọc palette)" : "handoff-chưa-nối-renderer");
    }

    if (!sources.filter((s) => !s.startsWith("handoff")).length) {
      return {
        kit: kit.id,
        ok: false,
        sources,
        reason: (res.notes || []).join("; ") || "không có nguồn màu đọc được",
        notes: res.notes || [],
      };
    }
    return { kit: kit.id, ok: true, sources, reason: "", notes: res.notes || [] };
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

const total = KIT_LIST.length;
const rows = [];
for (const kit of KIT_LIST) {
  try {
    rows.push(measure(kit));
  } catch (err) {
    rows.push({ kit: kit.id, ok: false, sources: [], reason: `lỗi đo: ${err.message}`, notes: [] });
  }
}

for (const r of rows) {
  if (r.ok) console.log(`✓ ${r.kit.padEnd(20)} [${r.sources.join(" + ")}]${r.reason ? `  ${r.reason}` : ""}`);
  else console.log(`✗ ${r.kit.padEnd(20)} [${r.sources.join(" + ") || "none"}]  ${r.reason}`);
}

const pass = rows.filter((r) => r.ok);
const handoffOnly = rows.filter((r) => r.ok && r.sources.includes("handoff-chưa-nối-renderer"));
console.log(`\n${pass.length}/${total} kit có nguồn màu đi theo FrameJam Style "${STYLE_ID}"`);
if (handoffOnly.length) {
  console.log(
    `⚠ ${handoffOnly.map((r) => r.kit).join(", ")} chỉ có bàn giao palette (data/theme.json) — renderer chưa đọc, DSH cần nối bước render.`,
  );
}
if (pass.length < total) {
  console.log(`Còn ${total - pass.length} kit CHƯA đạt:`);
  for (const r of rows.filter((x) => !x.ok)) console.log(`  - ${r.kit}: ${r.reason}`);
  process.exit(1);
}
process.exit(0);
