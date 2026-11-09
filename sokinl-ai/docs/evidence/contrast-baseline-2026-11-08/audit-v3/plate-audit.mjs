// Audit v2: pixel plate có sinh PASS/FAIL giả không (ca tự dựng) — đo độc lập bằng Chrome của tôi.
import path from "node:path";
import zlib from "node:zlib";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import {
  probeSurfaces, measureTextEvidence,
  loadPuppeteer, findChrome, closeSurfaceBrowser, parseColor, relativeLuminance100,
} from "../../tools/kit-style-contrast.mjs";

const DIR = path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " "));
const ratioOf = (a, b) => { const la = relativeLuminance100(a) / 100, lb = relativeLuminance100(b) / 100; return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };

function decodePng(buf) {
  let pos = 8, w = 0, h = 0, ct = 6; const idat = [];
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString("ascii", pos + 4, pos + 8);
    const d = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; }
    else if (type === "IDAT") idat.push(d);
    else if (type === "IEND") break;
    pos += 12 + len;
  }
  const ch = ct === 6 ? 4 : ct === 2 ? 3 : 1;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch, out = Buffer.alloc(stride * h);
  for (let y = 0, rp = 0; y < h; y++) {
    const f = raw[rp++], line = raw.subarray(rp, rp + stride); rp += stride;
    const prev = y ? out.subarray((y - 1) * stride, y * stride) : Buffer.alloc(stride);
    const cur = out.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? cur[i - ch] : 0, b = prev[i], c = i >= ch ? prev[i - ch] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += Math.floor((a + b) / 2);
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[i] = v & 255;
    }
  }
  return { w, h, ch, data: out };
}

function clusters(img, minShare = 0.02) {
  const total = img.w * img.h, map = new Map();
  for (let i = 0, p = 0; i < total; i++, p += img.ch) {
    const r = img.data[p], g = img.data[p + 1], b = img.data[p + 2];
    const key = ((r >> 3) << 16) | ((g >> 3) << 8) | (b >> 3);
    const cur = map.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    cur.r += r; cur.g += g; cur.b += b; cur.n++; map.set(key, cur);
  }
  return [...map.values()].map((c) => ({ r: Math.round(c.r / c.n), g: Math.round(c.g / c.n), b: Math.round(c.b / c.n), share: c.n / total })).sort((a, b) => b.share - a.share).filter((c) => c.share >= minShare);
}
function worstRatio(fg, list) { let w = null; for (const c of list) { const r = ratioOf(fg, c); if (!w || r < w.ratio) w = { ratio: r, color: c }; } return w; }
function minRatioAll(fg, img) {
  let m = Infinity;
  for (let i = 0, p = 0; i < img.w * img.h; i++, p += img.ch) { const r = ratioOf(fg, { r: img.data[p], g: img.data[p + 1], b: img.data[p + 2] }); if (r < m) m = r; }
  return m;
}

async function gateMeasure(dir) {
  const probe = await probeSurfaces(dir, { collectBlocks: false, collectText: true, settleMs: 500 });
  const errors = [];
  const sum = await measureTextEvidence(probe, dir, errors, "audit-case");
  const rows = [];
  for (const e of sum.entries || sum.measured && Array.isArray(sum.measured) ? [] : []) {}
  for (const e of (sum.entries || [])) rows.push({ text: e.text, selector: e.selector, at: e.at ?? null, final: { ok: true, ...e } });
  for (const e of (sum.violations || [])) if (!rows.some((r) => r.selector === e.selector && r.text === e.text)) rows.push({ text: e.text, selector: e.selector, at: e.at ?? null, final: { ok: true, ...e } });
  for (const u of (sum.unmeasured || [])) rows.push({ text: u.text, selector: u.selector, at: u.at ?? null, final: { ok: false, reason: u.reason } });
  return rows;
}

const puppeteer = loadPuppeteer();
const browser = await puppeteer.launch({ executablePath: findChrome(), args: ["--no-sandbox", "--disable-dev-shm-usage", "--allow-file-access-from-files", "--hide-scrollbars"] });
const out = [];
for (const caseName of fs.readdirSync(DIR).filter((d) => fs.statSync(path.join(DIR, d)).isDirectory() && fs.existsSync(path.join(DIR, d, "index.html"))).sort()) {
  const dir = path.join(DIR, caseName);
  const gate = await gateMeasure(dir);
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.join(dir, "index.html")).href, { waitUntil: "load" });
  await new Promise((r) => setTimeout(r, 500));
  await page.addStyleTag({ content: "*{animation-play-state:paused !important;transition:none !important;} .audit-hide{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;}" });
  for (const g of gate) {
    if (!g.selector) continue;
    const info = await page.evaluate(([sel, text]) => {
      const cand = Array.from(document.querySelectorAll(sel)).find((el) => {
        const own = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.nodeValue.replace(/\s+/g, " ").trim()).join(" ").trim();
        return own === text;
      });
      const el = cand;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { x: Math.max(0, Math.floor(r.left)), y: Math.max(0, Math.floor(r.top)), w: Math.max(1, Math.min(1080, Math.ceil(r.right)) - Math.max(0, Math.floor(r.left))), h: Math.max(1, Math.min(1920, Math.ceil(r.bottom)) - Math.max(0, Math.floor(r.top))), color: cs.webkitTextFillColor || cs.color };
    }, [g.selector, g.text]);
    if (!info) continue;
    const clip = { x: info.x, y: info.y, width: info.w, height: info.h };
    const shotA = decodePng(Buffer.from(await page.screenshot({ clip, type: "png" })));
    await page.evaluate(([sel, text]) => { const el = Array.from(document.querySelectorAll(sel)).find((x) => Array.from(x.childNodes).filter((n) => n.nodeType === 3).map((n) => n.nodeValue.replace(/\s+/g, " ").trim()).join(" ").trim() === text); if (el) el.classList.add("audit-hide"); }, [g.selector, g.text]);
    const shotB = decodePng(Buffer.from(await page.screenshot({ clip, type: "png" })));
    await page.evaluate(([sel, text]) => { const el = Array.from(document.querySelectorAll(sel)).find((x) => Array.from(x.childNodes).filter((n) => n.nodeType === 3).map((n) => n.nodeValue.replace(/\s+/g, " ").trim()).join(" ").trim() === text); if (el) el.classList.remove("audit-hide"); }, [g.selector, g.text]);
    // fg: màu computed; nếu A–B khác nhau ở ≥1% pixel thì lấy mode màu A tại pixel đổi (chữ đã hiện, kể cả overlay)
    const px = (img, i) => { const p = i * img.ch; return [img.data[p], img.data[p + 1], img.data[p + 2]]; };
    const total = Math.min(shotA.w * shotA.h, shotB.w * shotB.h);
    const count = new Map(); let changed = 0;
    for (let i = 0; i < total; i++) { const a = px(shotA, i), b = px(shotB, i); if (Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) <= 12) continue; changed++; const k = ((a[0] >> 3) << 16) | ((a[1] >> 3) << 8) | (a[2] >> 3); const cur = count.get(k) || { r: 0, g: 0, b: 0, n: 0 }; cur.r += a[0]; cur.g += a[1]; cur.b += a[2]; cur.n++; count.set(k, cur); }
    const changedShare = changed / total;
    const mode = [...count.values()].sort((x, y) => y.n - x.n)[0];
    const fgPixel = mode ? { r: Math.round(mode.r / mode.n), g: Math.round(mode.g / mode.n), b: Math.round(mode.b / mode.n) } : null;
    const fgComputed = parseColor(info.color);
    const fgUsed = changedShare >= 0.01 && fgPixel ? fgPixel : { r: Math.round(fgComputed?.r ?? 0), g: Math.round(fgComputed?.g ?? 0), b: Math.round(fgComputed?.b ?? 0) };
    const list = clusters(shotB, 0.02);
    const w = worstRatio(fgUsed, list);
    const absMin = minRatioAll(fgUsed, shotB);
    const gateOk = g.final?.ok;
    out.push({
      case: caseName, text: g.text, at: g.at, selector: g.selector,
      gate: gateOk ? { ok: true, ratio: Math.round(g.final.ratio * 100) / 100, src: g.final.bgSource, bg: g.final.bgPixel || `rgb(${Math.round(g.final.bg.r)},${Math.round(g.final.bg.g)},${Math.round(g.final.bg.b)})`, thr: g.final.threshold } : g.final?.skipped ? { ok: "SKIP", reason: g.final.reason } : { ok: false, reason: g.final?.reason || g.first?.reason },
      mine: { fg: `rgb(${fgUsed.r},${fgUsed.g},${fgUsed.b})`, changedShare: Math.round(changedShare * 1000) / 10, worst: w ? Math.round(w.ratio * 100) / 100 : null, worstColor: w ? `rgb(${w.color.r},${w.color.g},${w.color.b})@${(w.color.share * 100).toFixed(1)}%` : null, absMin: Math.round(absMin * 100) / 100, clusters: list.length },
    });
  }
  await page.close();
}
await browser.close();
await closeSurfaceBrowser();
for (const r of out) {
  console.log(`\n[${r.case}] "${r.text}"`);
  console.log(`  cổng: ${r.gate.ok === true ? `ratio ${r.gate.ratio} (thr ${r.gate.thr}) src ${r.gate.src} bg ${r.gate.bg}` : r.gate.ok === "SKIP" ? `SKIPPED: ${r.gate.reason}` : `UNMEASURED: ${r.gate.reason}`}`);
  console.log(`  tôi : fg ${r.mine.fg} · worst-cụm ${r.mine.worst} (${r.mine.worstColor}) · min-tuyệt-đối ${r.mine.absMin} · A-B changed ${r.mine.changedShare}% · ${r.mine.clusters} cụm ≥2%`);
}
fs.writeFileSync(path.join(DIR, "plate-audit-report.json"), JSON.stringify(out, null, 2) + "\n");
console.log("\nđã ghi tmp/audit-v2/plate-audit-report.json");
process.exit(0);
