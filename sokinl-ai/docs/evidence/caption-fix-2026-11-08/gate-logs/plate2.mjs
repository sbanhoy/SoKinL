// Đo nền (plate) của 1 ô chữ bằng đúng thuật toán của cổng nhưng KHÔNG qua đường pixel-plate bị lỗi key:
// mở Chrome → (tuỳ chọn) seek timeline → ẩn TOÀN BỘ chữ → chụp đúng clip của hộp chữ → gom cụm màu.
// Dùng: node tmp/caption-fix/plate2.mjs <thư-mục-kit> <selector> <text> [at] [--styleHex=#rrggbb]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const WORKSPACE = "/Users/luongthanhvanlong/VScode/Content Creater";
const [dirArg, sel, text, atArg, ...rest] = process.argv.slice(2);
const dir = path.resolve(WORKSPACE, dirArg);
const at = atArg === undefined || atArg === "-" ? null : Number(atArg);
const mod = await import(path.join(WORKSPACE, "tools", "kit-style-contrast.mjs"));
const puppeteer = mod.loadPuppeteer();
const browser = await puppeteer.launch({ executablePath: mod.findChrome(), headless: "new", args: ["--no-sandbox", "--allow-file-access-from-files"] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.join(dir, "index.html")).href, { waitUntil: "domcontentloaded", timeout: 20000 });
  await new Promise((r) => setTimeout(r, 800));
  await page.addStyleTag({ content: "*{animation-play-state:paused !important;transition:none !important;}" });
  // CSS ẩn chữ y như probeTextPixels của cổng (nếu thiếu, ảnh plate vẫn còn chữ)
  await page.addStyleTag({
    content:
      "*{animation-play-state:paused !important;transition:none !important;}" +
      "html.ksc-plate-all *{color:transparent !important;-webkit-text-fill-color:transparent !important;text-shadow:none !important;-webkit-text-stroke:0 transparent !important;text-decoration-color:transparent !important;caret-color:transparent !important;}",
  });
  const located = await page.evaluate((selector, textWanted, t) => {
    const tl = window.__timelines && (window.__timelines.main || Object.values(window.__timelines)[0]);
    if (tl && typeof tl.seek === "function" && t !== null) { try { tl.pause(); tl.seek(t); } catch {} }
    const sel = (el) => {
      const tag = el.tagName.toLowerCase();
      if (el.id) return `${tag}#${el.id}`;
      const cls = String(el.getAttribute("class") || "").trim().split(/\s+/).filter(Boolean).slice(0, 3);
      return cls.length ? `${tag}.${cls.join(".")}` : tag;
    };
    const ownText = (el) => {
      let out = "";
      for (const node of el.childNodes) {
        if (node.nodeType !== 3) continue;
        const v = String(node.nodeValue || "").replace(/\s+/g, " ").trim();
        if (!v) continue;
        out = out ? `${out} ${v}` : v;
        if (out.length >= 60) break;
      }
      return out.slice(0, 60);
    };
    for (const el of document.querySelectorAll("body *")) {
      if (sel(el) !== selector) continue;
      if (ownText(el) !== textWanted) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      return { x: Math.max(0, Math.floor(r.left)), y: Math.max(0, Math.floor(r.top)), w: Math.max(1, Math.ceil(r.width)), h: Math.max(1, Math.ceil(r.height)), color: cs.color, fontSize: cs.fontSize, weight: cs.fontWeight };
    }
    return null;
  }, sel, text, at);
  if (!located) { console.log(`${dirArg} | ${sel} "${text}" at=${at} => KHÔNG thấy phần tử hiển thị`); process.exit(0); }
  await page.evaluate(() => document.documentElement.classList.add("ksc-plate-all"));
  const png = await page.screenshot({ clip: { x: located.x, y: located.y, width: located.w, height: located.h }, type: "png" });
  await page.evaluate(() => document.documentElement.classList.remove("ksc-plate-all"));
  if (process.env.PLATE_DEBUG) fs.writeFileSync(path.join(WORKSPACE, "tmp", "caption-fix", `plate-${process.env.PLATE_DEBUG}.png`), Buffer.from(png));
  const decoded = mod.decodePngRgb(Buffer.from(png));
  const clusters = mod.backgroundClustersFromPixels(decoded, { minShare: 0.02 });
  const fg = mod.parseColor(located.color);
  let worst = null;
  for (const c of clusters) {
    const ratio = mod.contrastRatio({ r: fg.r, g: fg.g, b: fg.b, a: fg.a }, { r: c.r, g: c.g, b: c.b, a: 1 });
    if (!worst || ratio < worst.ratio) worst = { ratio, c };
  }
  console.log(`${dirArg} | ${sel} "${text}" at=${at} | color=${located.color} ${located.fontSize}/${located.weight} | box=${located.w}x${located.h}@${located.x},${located.y}`);
  console.log("  cụm nền:", clusters.map((c) => `rgb(${c.r},${c.g},${c.b}) ${(c.share * 100).toFixed(1)}%`).join(" · "));
  if (worst) {
    const cc = worst.c;
    console.log(`  worst ratio=${worst.ratio.toFixed(2)} với rgb(${cc.r},${cc.g},${cc.b}) share ${(cc.share * 100).toFixed(1)}%`);
    const gold = clusters.some((c) => Math.abs(c.r - 184) < 8 && Math.abs(c.g - 137) < 8 && Math.abs(c.b - 59) < 10);
    console.log(`  có cụm VÀNG #b8893b trong hộp chữ: ${gold ? "CÓ" : "KHÔNG"}`);
  }
} finally {
  await browser.close();
}
