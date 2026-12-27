// may-do.mjs: gói component thật bằng esbuild, mở Chrome, tua từng khung, trả vị trí từng mẩu chữ. Dùng cho kho-cham.mjs và cham-ke-hoach.mjs.
import { createServer } from "node:http";
import { createReadStream, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DAY = dirname(fileURLToPath(import.meta.url));
export const WS = resolve(DAY, "../../..");
export const REMOTION = process.env.TD_REMOTION ?? join(WS, "work/2026-12-18-bylucus-kit/remotion");
const LOAI = { ".ttf": "font/ttf", ".otf": "font/otf", ".woff2": "font/woff2", ".js": "text/javascript", ".html": "text/html; charset=utf-8", ".json": "application/json" };

const timChrome = () => {
  const g = join(REMOTION, "node_modules/.remotion/chrome-headless-shell");
  const t = readdirSync(g, { recursive: true }).filter((x) => x.endsWith("/chrome-headless-shell") && statSync(join(g, x)).isFile()).sort().at(-1);
  if (!t) throw new Error(`không thấy chrome-headless-shell trong ${g}`);
  return join(g, t);
};
/** dauVao: tệp .tsx có registerRoot; congKhai: thư mục public chứa font. Trả { chay(props, fps, so, tu, den), dong() } */
export const moMay = async ({ dauVao, congKhai }) => {
  const doi = createRequire(join(REMOTION, "package.json")), esbuild = doi("esbuild"), tam = mkdtempSync(join(tmpdir(), "do-cham-"));
  const that = doi.resolve("remotion");
  await esbuild.build({
    entryPoints: [join(DAY, "trang.tsx")], bundle: true, outfile: join(tam, "trang.js"), format: "iife", jsx: "automatic", logLevel: "error", define: { "process.env.NODE_ENV": '"development"' }, nodePaths: [join(REMOTION, "node_modules")],
    loader: { ".jpg": "dataurl", ".png": "dataurl" },
    plugins: [{ name: "gia", setup(b) {
      b.onResolve({ filter: /^remotion$/ }, () => ({ path: join(DAY, "gia-remotion.tsx") }));
      b.onResolve({ filter: /^THAT_REMOTION$/ }, () => ({ path: that }));
      b.onResolve({ filter: /^DAU_VAO$/ }, () => ({ path: resolve(dauVao) }));
    } }],
  });
  const goc = resolve(congKhai);
  const may = createServer((q, r) => {
    const u = decodeURIComponent(new URL(q.url, "http://x").pathname);
    if (u === "/") { r.setHeader("content-type", LOAI[".html"]); return r.end('<!doctype html><meta charset=utf-8><style>body{margin:0;background:#333}#g{position:relative;width:1080px;height:1920px;overflow:hidden}</style><div id=g></div><script src=/trang.js></script>'); }
    const p = u === "/trang.js" ? join(tam, "trang.js") : u.startsWith("/public/") ? join(goc, normalize(u.slice(8)).replace(/^(\.\.\/)+/, "")) : null;
    if (!p || !existsSync(p) || !statSync(p).isFile()) { r.statusCode = 404; return r.end(); }
    r.setHeader("content-type", LOAI[p.slice(p.lastIndexOf("."))] ?? "application/octet-stream"); createReadStream(p).pipe(r);
  });
  await new Promise((k) => may.listen(0, "127.0.0.1", k));
  const pp = createRequire(join(WS, "tools/browse-deps/package.json"))("puppeteer-core");
  const trinh = await (pp.default ?? pp).launch({ executablePath: timChrome(), headless: "shell", args: ["--no-sandbox"], protocolTimeout: 600000 });
  const t = await trinh.newPage(); await t.setViewport({ width: 1080, height: 1920 });
  t.on("pageerror", (e) => process.stderr.write(`trang: ${e.message}\n`));
  await t.goto(`http://127.0.0.1:${may.address().port}/`); await t.waitForFunction("window.dung");
  return {
    chay: async (props, fps, so, tu, den) => { await t.evaluate((p, f, s) => window.dung(p, f, s), props, fps, so); return t.evaluate((a, b) => window.do_(a, b), tu, den); },
    dong: async () => { await trinh.close(); may.close(); rmSync(tam, { recursive: true, force: true }); },
  };
};
export const docJson = (p) => JSON.parse(readFileSync(p, "utf8"));
