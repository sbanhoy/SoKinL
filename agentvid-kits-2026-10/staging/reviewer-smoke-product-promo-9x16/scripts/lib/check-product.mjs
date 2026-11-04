// Normalise and check data/product.json. normaliseProducts() accepts the hand-filled shape (image / imageKind / photos)
// and the extractor's draft shape (images[{file, kind, cutout, suspect}]) and returns the one shape the scenes read:
// { image, imageKind: "cutout"|"photo", photos: [{ src, kind }] }.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { MAX_PRODUCTS } from "./promo-slots.mjs";

export const STYLES = ["night-block", "pastel-band", "soft-luxe", "pop-sticker", "editorial-mono"];
const isHex = (s) => /^#[0-9a-f]{6}$/i.test(String(s || ""));
const kindOf = (src) => (/-cut\.png$/i.test(src) ? "cutout" : "photo");

export function normaliseProducts(data) {
  for (const p of data.products || []) {
    const pics = [];
    for (const im of p.images || []) {
      if (im.skip) continue; // infographics, size charts and other pictures the editor ruled out on the contact sheet
      if (im.cutout && !im.suspect) pics.push({ src: im.cutout, kind: "cutout" });
      else if (im.file) pics.push({ src: im.file, kind: "photo" });
    }
    for (const ph of p.photos || []) {
      const src = typeof ph === "string" ? ph : ph.src;
      if (src && !pics.some((x) => x.src === src)) pics.push({ src, kind: typeof ph === "string" ? kindOf(ph) : ph.kind || kindOf(src) });
    }
    if (p.image && !pics.some((x) => x.src === p.image)) pics.unshift({ src: p.image, kind: p.imageKind || kindOf(p.image) });
    p.image = p.image || (pics.find((x) => x.kind === "cutout") || pics[0] || {}).src || "";
    p.imageKind = p.imageKind || (pics.find((x) => x.src === p.image) || {}).kind || kindOf(p.image);
    p.photos = pics;
  }
  return data;
}

export function checkProduct(data, root, styles = STYLES) {
  const errors = [], warnings = [];
  const e = (m) => errors.push(m), w = (m) => warnings.push(m);
  const file = (path, what, required = true) => {
    if (!path) { if (required) e(`${what}: missing`); return; }
    if (!existsSync(join(root, path))) e(`${what}: file not found (${path})`);
  };
  if (!styles.includes(data.style)) e(`style "${data.style}" is not one of ${styles.join(", ")}`);
  if (data.accent && !isHex(data.accent)) e(`accent "${data.accent}" must be #rrggbb`);
  if (!data.shop?.name) e("shop.name is required");
  if (data.shop?.logo) file(data.shop.logo, "shop.logo"); else w("no shop.logo: the shop name is set as a wordmark");
  if (data.shop?.logoOnLight) file(data.shop.logoOnLight, "shop.logoOnLight");
  const products = data.products || [];
  if (products.length < 1) e("products: at least one product");
  if (products.length > MAX_PRODUCTS) w(`products: ${products.length} given, only the first ${MAX_PRODUCTS} are shown`);
  products.slice(0, MAX_PRODUCTS).forEach((p, i) => {
    const at = `products[${i}]`;
    if (!p.name) e(`${at}.name is required`);
    else if (p.name.length > 40) w(`${at}.name is ${p.name.length} chars: set "nameLines" (max 2 short lines) or shorten`);
    if (!p.price) w(`${at}.price empty: the price chip is hidden`);
    if (!p.image) e(`${at}: no picture (give image or images[])`); else file(p.image, `${at}.image`);
    if (p.spec && !p.spec.value) w(`${at}.spec needs a value`);
    for (const ph of p.photos || []) file(ph.src, `${at}.photos`);
  });
  const words = data.slam?.words || [];
  if (words.length && (words.length < 2 || words.length > 8)) e(`slam.words: 2–8 words (got ${words.length}) or leave empty to skip the scene`);
  for (const wd of words) if (wd.length > 9) w(`slam word "${wd}" is long: it will be shrunk to fit`);
  if (!data.outro?.line) e("outro.line is required");
  if (!data.outro?.contact?.value) e("outro.contact.value (website, address or hotline) is required");
  if (/\d{9,}/.test(String(data.outro?.hotline || "").replace(/\D/g, "")) && !/x/i.test(data.outro.hotline || "")) w("outro.hotline: confirm the number with the shop (the review page lists it)");
  return { errors, warnings };
}
