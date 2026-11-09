// Chứng minh bug: cổng bỏ qua lớp SIBLING (gradient) khi tổ tiên đã có nền ĐỤC.
// Dùng chính probeSurfaces + resolveTextColor của cổng (đường đo thật của nó) trên HTML tự dựng,
// rồi so bằng PIXEL chụp từ Chrome (sự thật hiển thị).
import path from "node:path";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";
import { probeSurfaces, resolveTextColor, closeSurfaceBrowser, loadPuppeteer, findChrome } from "../tools/kit-style-contrast.mjs";

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, " ")), "audit-bug-repro");

// 1) đường đo của cổng
const probe = await probeSurfaces(DIR, { collectBlocks: false, collectText: true, settleMs: 300 });
for (const t of probe.texts || []) {
  const r = resolveTextColor(t);
  console.log(`cổng: "${t.text}" sel=${t.selector} bgLayers=${JSON.stringify((t.backgroundLayers||[]).map(x=>x.color+"|"+x.image.slice(0,20)))} behind=${(t.behindLayers||[]).length} -> ok=${r.ok} ratio=${r.ok ? r.ratio.toFixed(2) : "-"} ${r.ok ? `bg=rgb(${r.bg.r|0},${r.bg.g|0},${r.bg.b|0})` : r.reason}`);
}

// 2) PIXEL thật
const p = loadPuppeteer();
const browser = await p.launch({ executablePath: findChrome(), args: ["--no-sandbox", "--allow-file-access-from-files"] });
const page = await browser.newPage();
await page.setViewport({ width: 1080, height: 1920 });
await page.goto(pathToFileURL(path.join(DIR, "index.html")).href, { waitUntil: "load" });
await new Promise((r) => setTimeout(r, 200));
function pngPixel(buf) {
  let pos = 8, w = 0, idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") w = data.readUInt32BE(0);
    if (type === "IDAT") idat.push(data);
    pos += 12 + len;
    if (type === "IEND") break;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  return `rgb(${raw[1]}, ${raw[2]}, ${raw[3]})`;
}
for (const [name, sel] of [["chữ tối (.t)", ".t"], ["chữ sáng (.ok)", ".ok"]]) {
  const rect = await page.evaluate((s) => { const el = document.querySelector(s); const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, sel);
  await page.evaluate((s) => { const el = document.querySelector(s); el.style.setProperty("color", "transparent", "important"); el.style.setProperty("-webkit-text-fill-color", "transparent", "important"); }, sel);
  const cx = Math.round(rect.x + rect.w / 2), cy = Math.round(rect.y + rect.h / 2);
  const shot = await page.screenshot({ clip: { x: cx, y: cy, width: 1, height: 1 }, type: "png" });
  console.log(`pixel: ${name} tại (${cx},${cy}) -> nền thật ${pngPixel(Buffer.from(shot))}`);
  await page.evaluate((s) => { const el = document.querySelector(s); el.style.removeProperty("color"); el.style.removeProperty("-webkit-text-fill-color"); }, sel);
}
await page.screenshot({ path: path.join(DIR, "repro-visual.png") });
// 3) Chrome serialize màu thế nào (oklch/color-mix/lab)
const ser = await page.evaluate(() => {
  const out = {};
  const trials = { sizeMix: "color-mix(in srgb, #fff 40%, #000)", ok: "oklch(0.7 0.12 200)", lab: "lab(50 40 30)", hwb: "hwb(120 10% 20%)" };
  for (const [k, v] of Object.entries(trials)) {
    const el = document.createElement("div");
    el.style.color = v;
    el.style.setProperty("-webkit-text-fill-color", v);
    document.body.appendChild(el);
    out[k] = { color: getComputedStyle(el).color, fill: getComputedStyle(el).webkitTextFillColor };
    el.remove();
  }
  return out;
});
console.log("Chrome serialize:", JSON.stringify(ser));
await browser.close();
await closeSurfaceBrowser();
process.exit(0);
