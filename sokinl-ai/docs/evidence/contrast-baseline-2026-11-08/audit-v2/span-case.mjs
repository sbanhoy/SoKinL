// Đo lại ĐỘC LẬP 1 ca span.cw (nghi 146 vi phạm đếm ảo) + 1 ca span.w.rv.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";
import {
  probeSurfaces, selectTextRepresentatives, resolveTextColor, probeTextPixels,
  loadPuppeteer, findChrome, closeSurfaceBrowser, parseColor, relativeLuminance100, resolveTextColor as R,
} from "../../tools/kit-style-contrast.mjs";

const W = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " ")), "..", "..");
const OUT = path.join(W, "tmp", "audit-v2", "cases");
fs.mkdirSync(OUT, { recursive: true });
const rep = JSON.parse(fs.readFileSync(path.join(W, "sokinl-ai/docs/KIT-STYLE-CONTRAST.json"), "utf8"));
const TARGETS = [
  { kit: "chom-chom-long-khanh-45k-kg", style: "midnight-launch", sel: "span.cw" },
  { kit: "comic-hype-free-music-sfx-9x16", style: "mono-changelog", sel: "span.w.rv" },
];
const BRIDGE = path.join(W, "sokinl-ai", "app", "tools", "framejam-bridge.mjs");
const ratioOf = (a, b) => { const la = relativeLuminance100(a) / 100, lb = relativeLuminance100(b) / 100; return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
function decodePng(buf) {
  let pos = 8, w = 0, h = 0, ct = 6; const idat = [];
  while (pos + 8 <= buf.length) { const len = buf.readUInt32BE(pos), type = buf.toString("ascii", pos + 4, pos + 8), d = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (type === "IDAT") idat.push(d); else if (type === "IEND") break; pos += 12 + len; }
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : 1, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * ch, out = Buffer.alloc(stride * h);
  for (let y = 0, rp = 0; y < h; y++) { const f = raw[rp++], line = raw.subarray(rp, rp + stride); rp += stride;
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride), cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) { const a = i >= ch ? cur[i - ch] : 0, b = prev[i], c = i >= ch ? prev[i - ch] : 0; let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += Math.floor((a + b) / 2);
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } cur[i] = v & 255; } }
  return { w, h, ch, data: out };
}
function clustersOf(img, minShare = 0.02) {
  const total = img.w * img.h, map = new Map();
  for (let i = 0, p = 0; i < total; i++, p += img.ch) { const r = img.data[p], g = img.data[p + 1], b = img.data[p + 2]; const k = ((r >> 3) << 16) | ((g >> 3) << 8) | (b >> 3);
    const c = map.get(k) || { r: 0, g: 0, b: 0, n: 0 }; c.r += r; c.g += g; c.b += b; c.n++; map.set(k, c); }
  return [...map.values()].map((c) => ({ r: Math.round(c.r / c.n), g: Math.round(c.g / c.n), b: Math.round(c.b / c.n), share: c.n / total })).sort((a, b) => b.share - a.share).filter((c) => c.share >= minShare);
}
const browser = await (async () => { const p = loadPuppeteer(); return p.launch({ executablePath: findChrome(), args: ["--no-sandbox", "--allow-file-access-from-files", "--hide-scrollbars"] }); })();
for (const t of TARGETS) {
  const row = rep.kits.find((k) => k.kit === t.kit && k.styleId === t.style);
  const all = [...(row.text?.introduced || []), ...(row.text?.preexisting || [])].filter((e) => String(e.selector) === t.sel);
  console.log(`\n### ${t.kit}/${t.style} ${t.sel}: ${all.length} entry (unique index ${new Set(all.map((e) => e.index)).size}) · ratio ${[...new Set(all.map((e) => e.ratio))].join(",")} · src ${[...new Set(all.map((e) => e.bgSource))].join(",")}`);
  const e0 = all[0]; if (!e0) continue;
  console.log(`  entry[0]: index ${e0.index} "${e0.text}" fg ${e0.fg} bg ${e0.bg} bgPixel ${e0.bgPixel} at ${e0.at}`);
  // dựng bản Style (nếu chưa có)
  const dest = path.join(W, "tmp", "audit-v2", "build", `${t.kit}__${t.style}`);
  if (!fs.existsSync(path.join(dest, "framejam-style.css"))) {
    const kitDir = path.join(W, "kits", t.kit);
    fs.rmSync(dest, { recursive: true, force: true }); fs.mkdirSync(dest, { recursive: true });
    fs.cpSync(kitDir, dest, { recursive: true, filter: (s) => { const r = path.relative(kitDir, s); return !r || !r.split(path.sep).some((x) => ["node_modules", ".git", "renders", "out", "archive"].includes(x)); } });
    const bridge = await import(pathToFileURL(BRIDGE).href); bridge.applyFramejamStyleToProject(dest, { styleId: t.style, kitId: t.kit });
  }
  const probe = await probeSurfaces(dest, { collectBlocks: false, collectText: true, settleMs: 600 });
  const reps = selectTextRepresentatives(probe.texts || []);
  const hit = reps.find((r) => Number(r.index) === Number(e0.index) && String(r.selector) === String(e0.selector));
  if (!hit) { console.log("  ! không thấy mẫu index này trong probe hiện tại (index có thể lệch giữa lần quét)"); continue; }
  const pxMap = await probeTextPixels(dest, [{ index: Number(hit.index), at: hit.at ?? null, box: hit.box, selector: hit.selector, text: hit.text, needForeground: true, ref: hit }], { settleMs: 600 });
  const got = pxMap.get(Number(hit.index));
  const r1 = resolveTextColor(hit);
  console.log(`  cổng: ok=${r1.ok} ratio=${r1.ratio ?? "-"} bgPixel=${r1.bgPixel ?? "-"} clusters=${JSON.stringify((got?.clusters || []).slice(0, 6))}`);
  // đo độc lập: A/B quanh hộp chữ
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  await page.goto(pathToFileURL(path.join(dest, "index.html")).href, { waitUntil: "domcontentloaded" });
  await new Promise((r) => setTimeout(r, 700));
  await page.evaluate((t) => { const tl = window.__timelines && (window.__timelines.main || Object.values(window.__timelines)[0]); if (tl && typeof tl.seek === "function") { tl.pause(); tl.seek(t); } }, hit.at ?? 0);
  await new Promise((r) => setTimeout(r, 60));
  const info = await page.evaluate((idx) => {
    const el = Array.from(document.querySelectorAll("body *"))[idx]; if (!el) return null;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return { x: Math.max(0, Math.floor(r.left)), y: Math.max(0, Math.floor(r.top)), w: Math.max(1, Math.ceil(r.width)), h: Math.max(1, Math.ceil(r.height)), color: cs.webkitTextFillColor || cs.color, kids: el.querySelectorAll("*").length, own: Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.nodeValue.trim()).join(" "), html: el.innerHTML.slice(0, 200) };
  }, Number(hit.index));
  if (!info) { console.log("  ! không lấy được hộp chữ"); await page.close(); continue; }
  console.log(`  DOM: con=${info.kids} own="${info.own}" html=${info.html.replace(/\s+/g, " ").slice(0, 120)}`);
  const clip = { x: info.x, y: info.y, width: Math.min(info.w, 1080 - info.x), height: Math.min(info.h, 1920 - info.y) };
  const A = decodePng(Buffer.from(await page.screenshot({ clip, type: "png" })));
  await page.addStyleTag({ content: ".audit-hide{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;}" });
  await page.evaluate((idx) => Array.from(document.querySelectorAll("body *"))[idx]?.classList.add("audit-hide"), Number(hit.index));
  const B = decodePng(Buffer.from(await page.screenshot({ clip, type: "png" })));
  fs.writeFileSync(path.join(OUT, `${t.kit}__${t.sel.replace(/\W/g, "_")}_A.png`), Buffer.from(await page.screenshot({ clip, type: "png" })));
  const fg = parseColor(info.color);
  const cl = clustersOf(B, 0.02);
  const worst = cl.reduce((w, c) => { const r = ratioOf(fg, c); return !w || r < w.ratio ? { ratio: r, c } : w; }, null);
  // đếm pixel trong B trùng màu chữ (contamination: còn glyph trong ảnh B?)
  let sameFg = 0; for (let i = 0, p = 0; i < B.w * B.h; i++, p += B.ch) { const d = Math.max(Math.abs(B.data[p] - fg.r), Math.abs(B.data[p + 1] - fg.g), Math.abs(B.data[p + 2] - fg.b)); if (d <= 6) sameFg++; }
  console.log(`  tôi: fg ${info.color} · ${cl.length} cụm ≥2% · worst ${worst ? worst.ratio.toFixed(2) + " @rgb(" + worst.c.r + "," + worst.c.g + "," + worst.c.b + ")@" + (worst.c.share * 100).toFixed(1) + "%" : "-"} · pixel B trùng màu chữ ${(sameFg / (B.w * B.h) * 100).toFixed(2)}%`);
  await page.close();
}
await browser.close(); await closeSurfaceBrowser(); process.exit(0);
