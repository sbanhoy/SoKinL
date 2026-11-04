// Pure helpers for extract-products.mjs (tested in scripts/tests/extract-products-helpers.test.mjs). No I/O.
// They lift only what a storefront product page states (Sapo / Haravan / Shopify style): title, price, images.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decodeEntities = (s = "") => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);

/** Every content value of <meta property|name="key">, in page order (og:image repeats once per gallery image). */
export function metaAll(html, key) {
  const out = [];
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const k = tag.match(/\s(?:property|name)=["']([^"']+)["']/i)?.[1];
    if (k?.toLowerCase() !== key) continue;
    const v = tag.match(/\scontent=(?:"([^"]*)"|'([^']*)')/i);
    if (v) out.push(decodeEntities(v[1] ?? v[2]).trim());
  }
  return out;
}
export const meta = (html, ...keys) => keys.map((k) => metaAll(html, k)[0]).find(Boolean) || "";

/** Page title: og:title (else <title>) with a trailing " - <shop>" / " | <shop>" removed when it names the shop. */
export function productTitle(html, shopName = "") {
  const raw = meta(html, "og:title") || decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
  const shop = shopName.trim().toLowerCase();
  return raw.replace(/\s+[-|–—]\s+([^-|–—]+)$/, (m, tail) => (shop && tail.trim().toLowerCase() === shop ? "" : m)).trim();
}

const ZERO_DECIMAL = /^(vnd|vnđ|jpy|krw|idr|clp)$/i;

/** "2.580.000" | "2,580,000" | "2580000.00" -> 2580000. A 1-2 digit tail after the last separator is decimals: dropped for
 *  zero-decimal currencies (VND, JPY...), kept otherwise ("9.99" USD -> 9.99, never rounded). */
export function parsePrice(raw, currency = "VND") {
  const s = String(raw ?? "").trim().replace(/[^\d.,]/g, "");
  if (!s) return null;
  const tail = /[.,](\d{1,2})$/.exec(s);
  const whole = s.replace(/[.,]\d{1,2}$/, "").replace(/[.,]/g, "");
  const keep = tail && !(!currency || ZERO_DECIMAL.test(currency));
  const n = Number(keep ? `${whole}.${tail[1]}` : whole);
  return Number.isFinite(n) && n > 0 ? n : null;
}
/** 2580000 -> "2.580.000đ" (Vietnamese grouping; other currencies get a code suffix and keep two decimals when it has any). */
export const formatPrice = (value, currency = "VND") => {
  const zero = !currency || ZERO_DECIMAL.test(currency);
  const [int, dec] = (zero || Number.isInteger(value) ? String(Math.round(value)) : Number(value).toFixed(2)).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, zero && /^(vnd|vnđ)$/i.test(currency || "VND") ? "." : ",");
  return `${grouped}${dec ? `.${dec}` : ""}${!currency || /^(vnd|vnđ)$/i.test(currency) ? "đ" : ` ${currency}`}`;
};

/** Description trimmed to ~max chars at a word boundary (ellipsis when cut). */
export function shortDescription(text, max = 200) {
  const t = decodeEntities(text).replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6))}…`;
}

const fold = (s) => s.replace(/[đĐ]/g, "d").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** ASCII kebab slug, Vietnamese diacritics folded; cut at a word boundary under `max` chars. */
export function slugify(text, max = 48) {
  const s = fold(text).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (s.length <= max) return s || "product";
  return s.slice(0, max).replace(/-[^-]*$/, "") || s.slice(0, max);
}

const GENERIC = new Set(["giay", "nam", "nu", "tre", "em", "vo", "chan", "ga", "goi", "ao", "quan", "tui", "set", "bo", "chay", "trang", "den", "xanh", "do", "cotton"]);
/** Big background word for the video: the last distinctive word of the title (no generic nouns/colours), upper-case, <= 14 chars. */
export function ghostWord(title) {
  const words = title.split(/\s+[-|]\s+/)[0].split(/\s+/).map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
  const rev = [...words].reverse();
  const pick = rev.find((w) => w.length >= 4 && w.length <= 14 && !GENERIC.has(fold(w))) || rev.find((w) => w.length <= 14) || words[0] || "";
  return pick.toUpperCase().slice(0, 14);
}

/** Protocol-relative / relative image URL -> absolute original: bizweb `/thumb/<size>/` dropped, query dropped. */
export function originalImageUrl(raw, pageUrl) {
  let u;
  try { u = new URL(decodeEntities(raw), pageUrl); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  u.search = "";
  u.pathname = u.pathname.replace(/^\/thumb\/[^/]+\//, "/");
  return u.href;
}
const JUNK = /logo|icon|favicon|banner|badge|sprite|placeholder|payment|dmca|\/themes\/|\/assets\//i;
export const isProductImage = (url) => /\.(jpe?g|png|webp)$/i.test(new URL(url).pathname) && !JUNK.test(url);

/** Every image-ish URL attribute in a chunk of HTML (src, data-src, data-zoom, href, srcset candidates). */
const urlsIn = (chunk) => [...chunk.matchAll(/(?:\ssrc|\sdata-src|\sdata-zoom|\shref)=["']([^"']+)["']|\ssrcset=["']([^"']+)["']/gi)]
  .flatMap((m) => (m[1] ? [m[1]] : m[2].split(/,\s+/).map((p) => p.trim().split(/\s+/)[0])));
const fileStem = (url) => decodeURIComponent(new URL(url).pathname.split("/").pop()).replace(/\.\w+$/, "");
const commonPrefix = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };

/**
 * Images of THIS product only, original URLs, de-duplicated, order of first appearance.
 * Heuristic: (1) og:image set (always this product); (2) image URLs inside the main gallery region, i.e. the HTML
 * from the first "product-gallery" marker up to the first "related-products" marker (Sapo/Haravan themes render
 * "related products" after the gallery; with no end marker the region runs to the end of the page); (3) when the
 * page has no gallery marker, page images whose file name shares a >= 8 char common prefix with an og:image name
 * (variants of one product are named alike). Images from a host that serves none of the og:image files (YouTube
 * video thumbnails, ad pixels) are dropped.
 */
export function productImages(html, pageUrl) {
  const out = new Set();
  const og = metaAll(html, "og:image");
  const hosts = new Set(og.map((u) => originalImageUrl(u, pageUrl)).filter(Boolean).map((u) => new URL(u).host));
  const add = (raw) => {
    const u = raw && originalImageUrl(raw, pageUrl);
    if (u && isProductImage(u) && (!hosts.size || hosts.has(new URL(u).host))) out.add(u);
  };
  og.forEach(add);
  const start = html.search(/product-gallery/i);
  if (start >= 0) {
    const rest = html.slice(start);
    const end = rest.search(/related-products/i);
    urlsIn(end > 0 ? rest.slice(0, end) : rest).forEach(add);
  } else {
    const stems = [...hosts.size ? og : []].map((u) => originalImageUrl(u, pageUrl)).filter(Boolean).map(fileStem);
    for (const raw of urlsIn(html)) {
      const url = originalImageUrl(raw, pageUrl);
      if (url && isProductImage(url) && (!hosts.size || hosts.has(new URL(url).host)) && stems.some((s) => commonPrefix(s, fileStem(url)) >= 8)) out.add(url);
    }
  }
  return [...out];
}

/** Shop logo: an <img> tagged "logo" from the theme assets (not the footer copy); null when none (optional). */
export function shopLogo(html, pageUrl) {
  for (const tag of html.match(/<img\b[^>]*>/gi) || []) {
    const src = tag.match(/\s(?:src|data-src)=["']([^"']+)["']/i)?.[1];
    if (src && /logo/i.test(tag) && !/footer/i.test(src) && /\.(png|jpe?g|webp)/i.test(src)) {
      try { return new URL(decodeEntities(src), pageUrl).href.replace(/\?.*$/, ""); } catch { /* try next tag */ }
    }
  }
  return null;
}
