#!/usr/bin/env node
// Thêm bước chọn máy dựng (engine.mjs) vào scripts/render-and-verify.mjs của kit và skill. Chạy lại được.
// Dùng: node tools/seek2mp4/ap-dung.mjs [--ghi] [thư mục...]   (mặc định kits/ và skills/; không có --ghi thì chỉ đếm)
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RENDER = '  hf("render", "-q", "high", "-f", String(fps), "--strict", ...(lowMem ? ["--low-memory-mode"] : []), "-o", out);';
const PATH_IMPORT = /^import \{[^}]*\} from "node:path";$/m;
const REPORT = /(writeJson\(root, "data\/render-report\.json", \{ video: .+?), checks, failed \}\);/;
const FINDER = `// Shared render-engine picker of the SoKinL workspace: seek2mp4 when the kit is GSAP-only, HyperFrames otherwise or on any
// failure. A project copied outside the workspace does not find it and renders with HyperFrames.
const findPicker = (dir) => {
  const file = join(dir, "tools/seek2mp4/engine.mjs");
  if (existsSync(file)) return file;
  return join(dir, "..") === dir ? "" : findPicker(join(dir, ".."));
};
let engine; // which engine drew the frames; stays undefined with --verify-only

`;
const CALL = `  const hfRender = () => ${RENDER.trim()}
  const picker = findPicker(root);
  if (picker) engine = (await import(pathToFileURL(picker).href)).renderVideo({ root, out, fps, lowMemory: lowMem, hyperframes: hfRender });
  else {
    hfRender();
    engine = "hyperframes";
  }`;
const GUARD = 'if (!args.has("--verify-only")) {';

export const isApplied = (src) => src.includes("tools/seek2mp4/engine.mjs");

export function applyEngine(src) {
  if (isApplied(src)) return src;
  const text = src.replaceAll("\r\n", "\n");
  const once = (needle) => text.split(needle).length === 2;
  if (!once(RENDER) || !once(`\n${GUARD}`) || !PATH_IMPORT.test(text) || !REPORT.test(text)) throw new Error("không khớp mẫu render-and-verify, soát tay");
  const out = text
    .replace(PATH_IMPORT, (m) => `${m}\nimport { pathToFileURL } from "node:url";`)
    .replace(`\n${GUARD}`, () => `\n${FINDER}${GUARD}`)
    .replace(RENDER, () => CALL)
    .replace(REPORT, "$1, engine, checks, failed });");
  return src.includes("\r\n") ? out.replaceAll("\n", "\r\n") : out;
}

function targets(dirs) {
  const found = [];
  const walk = (dir, depth) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name === "node_modules") continue;
      const p = join(dir, e.name);
      if (e.name !== "scripts") { if (depth < 3) walk(p, depth + 1); continue; }
      if (readdirSync(p).includes("render-and-verify.mjs")) found.push(join(p, "render-and-verify.mjs"));
    }
  };
  dirs.forEach((d) => walk(d, 0));
  return found;
}

function main() {
  const ws = join(dirname(fileURLToPath(import.meta.url)), "../..");
  const write = process.argv.includes("--ghi");
  const given = process.argv.slice(2).filter((a) => !a.startsWith("--")).map((d) => resolve(d));
  const count = { sua: 0, "da co": 0, "soat tay": 0 };
  for (const file of targets(given.length ? given : [join(ws, "kits"), join(ws, "skills")])) {
    const src = readFileSync(file, "utf8");
    try {
      const out = applyEngine(src);
      const state = out === src ? "da co" : "sua";
      count[state] += 1;
      if (write && out !== src) writeFileSync(file, out);
    } catch (e) {
      count["soat tay"] += 1;
      console.log(`${relative(ws, file)}: ${e.message}`);
    }
  }
  console.log(`${write ? "đã ghi" : "xem trước"}: ${JSON.stringify(count)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
