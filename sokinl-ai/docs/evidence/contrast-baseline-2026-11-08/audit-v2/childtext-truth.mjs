// Ca chữ lồng nhau: khi ẩn CHỈ chữ của phần tử, con của nó vẫn vẽ -> cụm nền bị nhiễm.
// Đo "sự thật": ẩn CHỮ CỦA CẢ CÂY CON rồi mới đọc nền.
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import { pathToFileURL } from "node:url";
import { loadPuppeteer, findChrome, parseColor, relativeLuminance100 } from "../../tools/kit-style-contrast.mjs";
const DIR = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " ")));
const ratioOf = (a, b) => { const la = relativeLuminance100(a) / 100, lb = relativeLuminance100(b) / 100; return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
function clusters(img, minShare = 0.02) { const total = img.w * img.h, map = new Map();
  for (let i = 0, p = 0; i < total; i++, p += img.ch) { const r = img.data[p], g = img.data[p + 1], b = img.data[p + 2], k = ((r >> 3) << 16) | ((g >> 3) << 8) | (b >> 3); const c = map.get(k) || { r: 0, g: 0, b: 0, n: 0 }; c.r += r; c.g += g; c.b += b; c.n++; map.set(k, c); }
  return [...map.values()].map((c) => ({ r: Math.round(c.r / c.n), g: Math.round(c.g / c.n), b: Math.round(c.b / c.n), share: c.n / total })).sort((a, b) => b.share - a.share).filter((c) => c.share >= minShare); }
function decodePng(buf) { let pos = 8, w = 0, h = 0, ct = 6; const idat = [];
  while (pos + 8 <= buf.length) { const len = buf.readUInt32BE(pos), t = buf.toString("ascii", pos + 4, pos + 8), d = buf.subarray(pos + 8, pos + 8 + len); if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (t === "IDAT") idat.push(d); else if (t === "IEND") break; pos += 12 + len; }
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : 1, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * ch, out = Buffer.alloc(stride * h);
  for (let y = 0, rp = 0; y < h; y++) { const f = raw[rp++], line = raw.subarray(rp, rp + stride); rp += stride; const prev = y ? out.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride), cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) { const a = i >= ch ? cur[i - ch] : 0, b = prev[i], c = i >= ch ? prev[i - ch] : 0; let v = line[i]; if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += Math.floor((a + b) / 2); else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } cur[i] = v & 255; } }
  return { w, h, ch, data: out }; }
const browser = await (async () => { const p = loadPuppeteer(); return p.launch({ executablePath: findChrome(), args: ["--no-sandbox", "--allow-file-access-from-files", "--hide-scrollbars"] }); })();
for (const c of ["i-childtext", "i2-same-inline"]) {
  const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 });
  await page.goto(pathToFileURL(path.join(DIR, c, "index.html")).href, { waitUntil: "load" }); await new Promise((r) => setTimeout(r, 300));
  await page.addStyleTag({ content: ".all-hide,.all-hide-tree{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;}" });
  const info = await page.evaluate(() => { const els = [...document.querySelectorAll("body *")].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())); return els.map((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { text: [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue.trim()).join(" "), x: Math.max(0, Math.floor(r.left)), y: Math.max(0, Math.floor(r.top)), w: Math.max(1, Math.ceil(r.width)), h: Math.max(1, Math.ceil(r.height)), color: cs.webkitTextFillColor || cs.color, hasKids: el.querySelectorAll("*").length }; }); });
  for (const el of info) {
    const fg = parseColor(el.color);
    // nền khi CHỈ ẩn chữ của chính phần tử (giống cổng)
    await page.evaluate((t) => { const el = [...document.querySelectorAll("body *")].find((x) => [...x.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim().startsWith(t.split(" ")[0]))); if (el) el.classList.add("all-hide"); }, el.text);
    const onlyOwn = decodePng(Buffer.from(await page.screenshot({ clip: { x: el.x, y: el.y, width: el.w, height: el.h }, type: "png" })));
    await page.evaluate((t) => { const el = [...document.querySelectorAll("body *")].find((x) => [...x.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim().startsWith(t.split(" ")[0]))); if (el) { el.classList.add("all-hide"); [...el.querySelectorAll("*")].forEach((k) => k.classList.add("all-hide-tree")); } }, el.text);
    const wholeTree = decodePng(Buffer.from(await page.screenshot({ clip: { x: el.x, y: el.y, width: el.w, height: el.h }, type: "png" })));
    const worst = (img) => { const cl = clusters(img); return cl.reduce((w, cc) => { const r = ratioOf(fg, cc); return !w || r < w.ratio ? { r, cc } : w; }, null); };
    const a = worst(onlyOwn), b = worst(wholeTree);
    console.log(`[${c}] "${el.text}" con=${el.hasKids} fg ${el.color}`);
    console.log(`   ẩn CHỈ chữ phần tử : worst ${a ? a.r.toFixed(2) + " @rgb(" + a.cc.r + "," + a.cc.g + "," + a.cc.b + ")@" + (a.cc.share * 100).toFixed(1) + "%" : "-"}`);
    console.log(`   ẩn CẢ CÂY CON     : worst ${b ? b.r.toFixed(2) + " @rgb(" + b.cc.r + "," + b.cc.g + "," + b.cc.b + ")@" + (b.cc.share * 100).toFixed(1) + "%" : "-"}`);
    await page.evaluate(() => document.querySelectorAll(".all-hide,.all-hide-tree").forEach((k) => { k.classList.remove("all-hide"); k.classList.remove("all-hide-tree"); }));
  }
  await page.close();
}
await browser.close(); process.exit(0);
