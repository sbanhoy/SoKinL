// Lift product pages (Sapo / Haravan / Shopify storefronts) into a draft: title, price, description, the product's own
// photos (originals), a packshot/lifestyle tag per photo, cutouts for packshots only, a numbered contact sheet.
// No LLM: the agent turns data/product.draft.json into data/product.json. Packshots get a background-removed PNG;
// lifestyle photos are never matted (matting a room photo shreds the furniture).
// Usage (from a project root with data/ and assets/): node scripts/extract-products.mjs <url> [<url>...] [--max-photos=6] [--no-cutout]
import { spawnSync } from "node:child_process";
import { existsSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { formatPrice, ghostWord, meta, parsePrice, productImages, productTitle, shopLogo, shortDescription, slugify } from "./lib/extract-products-helpers.mjs";
import { ensureDir, parseArgs, projectRoot, writeJson } from "./lib/project-io.mjs";

const root = projectRoot(import.meta.url);
const args = parseArgs();
const urls = process.argv.slice(2).filter((a) => /^https?:\/\//i.test(a));
if (!urls.length) { console.error("usage: node scripts/extract-products.mjs <product-url> [<url>...] [--max-photos=6] [--no-cutout]"); process.exit(2); }
const maxPhotos = Number(args.value("max-photos")) || 6;
const cutout = !args.has("--no-cutout");
const today = new Date().toISOString().slice(0, 10);
const MIN_BYTES = 20 * 1024;
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AgentVid-extract-products" };

// Pillow helper, one process per call. classify: packshot = all four 4%-wide border strips are bright, neutral and flat.
const PY = String.raw`
import sys, json
from PIL import Image, ImageStat, ImageDraw
mode = sys.argv[1]
if mode == "classify":
    im = Image.open(sys.argv[2]).convert("RGB"); w, h = im.size
    t = max(2, round(min(w, h) * 0.04))
    strips = [im.crop((0, 0, w, t)), im.crop((0, h - t, w, h)), im.crop((0, 0, t, h)), im.crop((w - t, 0, w, h))]
    stats = [ImageStat.Stat(s) for s in strips]
    bright = min(sum(s.mean) / 3 for s in stats)
    flat = max(max(s.stddev) for s in stats)
    tint = max(max(s.mean) - min(s.mean) for s in stats)
    # text-heavy graphics (feature diagrams, care labels) share the clean border of a packshot but have 2-4x the edge density
    # (measured: product photos 0.03-0.10, infographics 0.14-0.18 on a 400 px thumbnail)
    from PIL import ImageFilter
    th = im.copy(); th.thumbnail((400, 400))
    ed = th.convert("L").filter(ImageFilter.FIND_EDGES)
    hist = ed.histogram(); edge = sum(hist[31:]) / max(1, sum(hist))
    clean = bright >= 200 and flat <= 20 and tint <= 20
    print(json.dumps({"w": w, "h": h, "bright": round(bright), "flat": round(flat, 1), "tint": round(tint, 1), "edge": round(edge, 3),
                      "packshot": clean and edge <= 0.11, "infographic": clean and edge > 0.11}))
elif mode == "tojpg":
    Image.open(sys.argv[2]).convert("RGB").save(sys.argv[3], quality=92)
elif mode == "alpha":  # coverage is measured BEFORE the trim; then the PNG is cropped to the alpha bbox + 3% padding
    im = Image.open(sys.argv[2]).convert("RGBA"); a = im.getchannel("A")
    hist = a.histogram()
    out = {"coverage": sum(hist[128:]) / max(1, sum(hist))}
    a = a.point(lambda v: 0 if v < 48 else v); im.putalpha(a)  # drop the faint floor-shadow haze the model leaves under shoes and bags
    box = a.getbbox()
    if box:
        pad = round(0.03 * max(box[2] - box[0], box[3] - box[1]))
        box = (max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad))
        im = im.crop(box); im.save(sys.argv[2])
    out.update(w=im.width, h=im.height)
    print(json.dumps(out))
elif mode == "sheet":  # stdin: [{label, file, cutout|null}], argv[2] = output; cutouts sit on a checker next to the photo
    items = json.load(sys.stdin); T = 280; cols = 3
    cells = []
    for i, it in enumerate(items):
        cells.append((f"{it['label']}", it["file"], False))
        if it.get("cutout"): cells.append((f"{it['label']} cut", it["cutout"], True))
    rows = (len(cells) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * T, rows * T), (40, 40, 40))
    for n, (label, path, cut) in enumerate(cells):
        im = Image.open(path).convert("RGBA"); im.thumbnail((T - 8, T - 8))
        tile = Image.new("RGBA", (T, T), (255, 255, 255, 255))
        if cut:
            d = ImageDraw.Draw(tile)
            for y in range(0, T, 20):
                for x in range(0, T, 20): d.rectangle([x, y, x + 19, y + 19], fill=(150, 150, 150, 255) if (x // 20 + y // 20) % 2 else (110, 110, 110, 255))
        tile.alpha_composite(im, ((T - im.width) // 2, (T - im.height) // 2))
        d = ImageDraw.Draw(tile); d.rectangle([0, 0, 8 * len(label) + 10, 16], fill=(0, 0, 0, 255)); d.text((4, 2), label, fill=(255, 255, 0, 255))
        sheet.paste(tile.convert("RGB"), ((n % cols) * T, (n // cols) * T))
    sheet.save(sys.argv[2], quality=88)
`;
const py = (input, ...a) => {
  const r = spawnSync("python", ["-c", PY, ...a], { encoding: "utf8", input });
  if (r.status !== 0) throw new Error(`python ${a[0]} failed: ${(r.stderr || "").trim().slice(-300)}`);
  return r.stdout.trim() ? JSON.parse(r.stdout) : null;
};
const MAX_BYTES = 25 * 1024 * 1024, TIMEOUT_MS = 30000;
// fetch with a timeout and a size cap (a page can name any URL; this runs on the owner's machine)
const fetchBytes = async (url) => {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  if (Number(res.headers.get("content-length")) > MAX_BYTES) throw new Error(`too large (${res.headers.get("content-length")} bytes) ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error(`too large (${buf.length} bytes) ${url}`);
  return { buf, type: res.headers.get("content-type") || "" };
};
const IMAGE_MAGIC = [[0x89, 0x50, 0x4e, 0x47], [0xff, 0xd8, 0xff], [0x52, 0x49, 0x46, 0x46]]; // png, jpeg, riff (webp)
const looksLikeImage = (buf) => IMAGE_MAGIC.some((m) => m.every((b, i) => buf[i] === b));
const download = async (url, file) => {
  const { buf } = await fetchBytes(url);
  if (buf.length < MIN_BYTES) return false; // thumbnails, swatches, tracking pixels
  const jpeg = buf[0] === 0xff && buf[1] === 0xd8;
  if (jpeg) writeFileSync(file, buf);
  else { writeFileSync(`${file}.raw`, buf); py("", "tojpg", `${file}.raw`, file); rmSync(`${file}.raw`, { force: true }); }
  return true;
};
const fail = async (url, msg) => { // delayed exit: a sync process.exit with a fetch in flight trips a libuv assertion on Windows
  console.error(`FAIL ${url}: ${msg}`); process.exitCode = 1; await new Promise((r) => setTimeout(r, 150)); process.exit(1);
};

ensureDir(join(root, "assets/products"));
ensureDir(join(root, "data"));
const products = [];
const facts = ["# Facts (extracted from the product pages)", ""];
const usedSlugs = new Set();
let shop = null;

for (const url of urls) {
  const res = await fetch(url, { headers: UA, redirect: "follow" }).catch((e) => fail(url, e.message));
  if (!res.ok) await fail(url, `HTTP ${res.status}`);
  const html = await res.text();
  const origin = new URL(url).origin;
  const siteName = meta(html, "og:site_name") || new URL(url).host;
  const title = productTitle(html, siteName);
  const priceRaw = meta(html, "product:price:amount", "og:price:amount");
  const currency = meta(html, "product:price:currency", "og:price:currency") || "VND";
  const priceValue = parsePrice(priceRaw, currency);
  if (!title) await fail(url, "no title (og:title / <title>)");
  if (!priceValue) await fail(url, "no price (meta product:price:amount / og:price:amount)");
  const candidates = productImages(html, url);
  if (!candidates.length) await fail(url, "no product images found");
  if (!shop) {
    shop = { name: siteName, logo: "", tagline: "", hotline: "", url: origin };
    const logoUrl = shopLogo(html, url); // renders never fetch: keep the site's own logo as a local file
    if (logoUrl) {
      const ext = (new URL(logoUrl).pathname.match(/\.(png|jpe?g|webp)$/i) || [".png"])[0].toLowerCase();
      const logoRel = `assets/shop/logo-source${ext}`;
      try {
        ensureDir(join(root, "assets/shop"));
        if (new URL(logoUrl).protocol !== "https:") throw new Error("logo URL is not https");
        const { buf, type } = await fetchBytes(logoUrl);
        if (!/^image\//i.test(type) || !looksLikeImage(buf)) throw new Error(`not a png/jpeg/webp image (${type || "no content-type"})`); // an HTML error page must never become the logo
        writeFileSync(join(root, logoRel), buf);
        shop.logo = logoRel;
        facts.push(`- Shop logo: ${logoRel} is the site's own logo, downloaded from ${logoUrl} on ${today}`);
      } catch (e) { console.warn(`  logo download failed: ${e.message}`); }
    }
  }

  let slug = slugify(title);
  for (let n = 2; usedSlugs.has(slug); n++) slug = `${slugify(title)}-${n}`;
  usedSlugs.add(slug);
  const images = [];
  for (const src of candidates) {
    if (images.length >= maxPhotos) break;
    const n = images.length + 1;
    const rel = `assets/products/${slug}-${n}.jpg`;
    try { if (!(await download(src, join(root, rel)))) { console.warn(`  skip (<20 KB) ${src}`); continue; } }
    catch (e) { console.warn(`  skip ${e.message}`); continue; }
    const c = py("", "classify", join(root, rel));
    const kind = c.infographic ? "infographic" : c.packshot ? "packshot" : "lifestyle";
    const img = { file: rel, kind, cutout: null, suspect: false, w: c.w, h: c.h, source: src };
    if (c.infographic) img.skip = true; // never shown: the editor can clear it after looking at the contact sheet
    if (cutout && c.packshot) {
      const cutRel = `assets/products/${slug}-${n}-cut.png`;
      const r = spawnSync("npx", ["--yes", "hyperframes", "remove-background", join(root, rel), "-o", join(root, cutRel)], { shell: process.platform === "win32", encoding: "utf8" });
      if (r.status === 0 && existsSync(join(root, cutRel)) && statSync(join(root, cutRel)).size > 0) {
        const { coverage, w: cw, h: ch } = py("", "alpha", join(root, cutRel));
        img.suspect = coverage < 0.08 || coverage > 0.92; // keep the original photo when matting ate or kept everything
        img.cutout = cutRel;
        img.coverage = Number(coverage.toFixed(3));
        img.cutoutW = cw; img.cutoutH = ch; // trimmed size
      } else console.warn(`  cutout failed for ${rel}: ${(r.stderr || "").trim().slice(-200)}`);
    }
    images.push(img);
  }
  if (!images.length) await fail(url, "no usable product image (all failed or under 20 KB)");
  products.push({ id: slug, kicker: "", name: title, price: formatPrice(priceValue, currency), priceValue, currency, spec: null,
    ghost: ghostWord(title), description: shortDescription(meta(html, "og:description", "description")), source: meta(html, "og:url") || url,
    canonical: html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1] || url, images });
  facts.push(`- ${title} | ${formatPrice(priceValue, currency)} | ${url} | fetched ${today} | ${images.length} image(s)`);
  console.log(`${slug}: ${title} | ${formatPrice(priceValue, currency)} | ${images.length} photos (${images.filter((i) => i.kind === "packshot").length} packshot, ${images.filter((i) => i.kind === "lifestyle").length} lifestyle, ${images.filter((i) => i.kind === "infographic").length} infographic skipped, ${images.filter((i) => i.suspect).length} suspect cutouts)`);
}

writeJson(root, "data/product.draft.json", {
  _doc: "DRAFT from extract-products: values come from the product pages. Copy to data/product.json, fill kicker/spec/tagline/hotline, drop photos that miss. packshot = clean background (cutout allowed), lifestyle = scene photo (never cut out), infographic = text-heavy graphic on a white background (skip: true, never shown; clear it to use it). suspect = cutout covers <8% or >92% of the frame: use the original photo.",
  language: "vi", shop, products,
}, 2);
writeFileSync(join(root, "data/facts.md"), `${facts.join("\n")}\n`);
const sheetItems = products.flatMap((p) => p.images.map((i, k) => ({ label: `${p.id.slice(0, 12)}#${k + 1} ${i.kind[0]}`, file: join(root, i.file), cutout: i.cutout && join(root, i.cutout) })));
py(JSON.stringify(sheetItems), "sheet", join(root, "assets/products/contact-sheet.jpg"));
console.log(`draft: data/product.draft.json, data/facts.md, assets/products/contact-sheet.jpg (${products.length} product(s))`);
