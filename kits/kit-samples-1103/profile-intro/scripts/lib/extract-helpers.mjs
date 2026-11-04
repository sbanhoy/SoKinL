// Pure parsing helpers for extract-profile.mjs (tested in scripts/tests/extract-helpers.test.mjs).
// They only lift what a page states; every draft value carries its source, and nothing is guessed.

/** Image URLs a page references (src, srcset largest, data-src, og:image), absolute, de-duplicated by asset. */
export function imageUrls(html, pageUrl) {
  const found = new Map(); // key: asset name without build hash/size suffix -> best url
  const add = (raw, width = 0) => {
    if (!raw || raw.startsWith("data:")) return;
    let url;
    try { url = new URL(raw.replace(/&amp;/g, "&"), pageUrl).href; } catch { return; }
    // Wix serves resized copies at static.wixstatic.com/media/<file>/v1/<ops>/<file>: the bare /media/<file> is the original
    url = url.replace(/^(https:\/\/static\.wixstatic\.com\/media\/[^/]+)\/v1\/.*$/i, "$1");
    if (!/^https?:/i.test(url) || !/\.(jpe?g|png|webp)(\?|$)/i.test(url)) return;
    if (/favicon|icon|logo-\w{6,}|dmca|badge|sprite|placeholder/i.test(url)) return;
    const file = decodeURIComponent(url.split("?")[0].split("/").pop());
    const key = file.replace(/\.[A-Za-z0-9_-]{6,}(_[A-Za-z0-9]+)?(?=\.\w+$)/, "").replace(/-\d{2,4}w(?=\.)/, "").replace(/\.(jpe?g|png|webp)$/i, "").toLowerCase();
    const prev = found.get(key);
    // prefer the original (jpg/png over resized webp), then the widest srcset candidate
    const score = (/\.(jpe?g|png)(\?|$)/i.test(url) ? 1e6 : 0) + width;
    if (!prev || score > prev.score) found.set(key, { url, score });
  };
  for (const m of html.matchAll(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi)) add(m[1], 2e5);
  for (const m of html.matchAll(/\s(?:src|data-src)=["']([^"']+)["']/gi)) add(m[1]);
  for (const m of html.matchAll(/\ssrcset=["']([^"']+)["']/gi))
    // candidates are separated by a comma + whitespace; a bare comma can sit inside a URL (Wix: w_2500,h_1330)
    for (const part of m[1].split(/,\s+/)) {
      const [u, w] = part.trim().split(/\s+/);
      add(u, parseInt(w, 10) || 0);
    }
  return [...found.values()].map((v) => v.url);
}

/** One capture folder name per URL: the last path segment ("home" for a root); when two URLs share it (two sites'
 * home pages), the host is prefixed so no capture overwrites another. */
export function captureSlugs(urls) {
  const base = (u) => new URL(u).pathname.replace(/\/+$/, "").split("/").pop() || "home";
  const count = new Map();
  for (const u of urls) count.set(base(u), (count.get(base(u)) || 0) + 1);
  return urls.map((u) => {
    const b = base(u);
    if (count.get(b) === 1) return b;
    return `${new URL(u).hostname.replace(/^www\./, "")}-${b}`.replace(/[^a-z0-9-]+/gi, "-").toLowerCase();
  });
}

/** "[h3] text" lines from hyperframes capture's visible-text.txt -> [{tag, text}] */
export function visibleLines(txt) {
  return String(txt).split(/\r?\n/).map((l) => /^\[(\w+)\]\s*(.*)$/.exec(l.trim())).filter(Boolean).map(([, tag, text]) => ({ tag, text: text.trim() })).filter((l) => l.text);
}

/** Numbers stated as "100+ something" / "10.500+ ..." -> [{value, suffix, label, source}] */
export function statCandidates(lines, source) {
  const out = [];
  lines.forEach(({ text }, i) => {
    // a number on its own line ("10.500+") takes the next line (to its first full stop) as its label
    const alone = /^(\d{1,3}(?:[.,]\d{3})+|\d+)\s*\+$/.exec(text.trim());
    if (alone && lines[i + 1]) {
      out.push({ value: Number(alone[1].replace(/[.,]/g, "")), suffix: "+", label: lines[i + 1].text.replace(/[.;:].*$/, "").trim().slice(0, 70), source });
      return;
    }
    for (const m of text.matchAll(/(\d{1,3}(?:[.,]\d{3})+|\d+)\s*\+\s*([^.;:]{3,70})/g)) {
      const value = Number(m[1].replace(/[.,]/g, ""));
      if (value >= 1900 && value <= 2100) continue; // a year, not a stat
      out.push({ value, suffix: "+", label: m[2].trim(), source });
    }
  });
  const seen = new Set();
  return out.filter((s) => (seen.has(`${s.value}`) ? false : seen.add(`${s.value}`)));
}

// Unicode word edges: JS \b treats Vietnamese letters (ả, ễ…) as non-word characters and misses "Diễn giả".
const ROLE_WORDS = [
  [/(?<![\p{L}\p{N}])(host|chủ trì|dẫn dắt)(?![\p{L}\p{N}])/iu, "host"],
  [/(?<![\p{L}\p{N}])(speaker|diễn giả|keynote)(?![\p{L}\p{N}])/iu, "speaker"],
  [/(?<![\p{L}\p{N}])(panel|thảo luận|panelist)(?![\p{L}\p{N}])/iu, "panel"],
  [/(?<![\p{L}\p{N}])(vtv\d?|truyền hình|on air|television)(?![\p{L}\p{N}])/iu, "on-air"],
];

/** Event candidates: h3 lines carrying a date or year, with the role only when the page words it. */
export function eventCandidates(lines, source) {
  const out = [];
  lines.forEach((l, i) => {
    if (!/^h[2-4]$/.test(l.tag)) return;
    const DATE = /(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)/;
    // the date is in the title, or in a short year/date label right after it ("[span] 2023")
    const near = lines.slice(i + 1, i + 3).find((x) => x.text.length <= 12 && DATE.test(x.text));
    const date = DATE.exec(l.text) || (near && DATE.exec(near.text));
    if (!date) return;
    const desc = lines[i + 1] && lines[i + 1].tag === "p" ? lines[i + 1].text : "";
    const both = `${l.text} ${desc}`;
    const hit = ROLE_WORDS.find(([re]) => re.test(both));
    const name = l.text.replace(/\s*\([^)]*\)\s*$/, "").trim();
    if (out.some((o) => o.name === name)) return;
    out.push({
      name,
      date: date[1],
      description: desc,
      role: hit ? hit[1] : "speaker",
      roleSource: hit ? "quoted" : "inferred",
      source,
    });
  });
  return out;
}

/** Most brand-like colour from capture tokens: the most saturated non-neutral, mid-lightness hex. */
// Browser and site-builder defaults that are never a person's brand colour (unvisited/visited links, Wix UI blue).
const DEFAULT_UI = new Set(["0000EE", "551A8B", "EE0000", "116DFF", "0000FF", "1A73E8"]);

export function accentFromColors(colors) {
  let best = null, bestScore = -1;
  for (const hex of colors || []) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m || DEFAULT_UI.has(m[1].toUpperCase())) continue;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
    const score = s * (1 - Math.abs(l - 0.5) * 1.6);
    if (s > 0.25 && score > bestScore) { best = `#${m[1].toUpperCase()}`; bestScore = score; }
  }
  return best;
}

/** Career ranges on their own line ("2014 - 2021", "2021 - nay") + the next lines, for journey stations.
 *  Single years are skipped: on most sites they are post or event dates, not career steps. */
export function yearCandidates(lines, source) {
  const out = [];
  lines.forEach((l, i) => {
    const m = /^\s*((?:19|20)\d{2})\s*[-–—]\s*(?:(?:19|20)\d{2}|nay|now|present|hiện tại)\s*$/i.exec(l.text);
    if (!m) return;
    const title = lines[i + 1]?.text || "";
    const detail = lines[i + 2]?.tag === "p" ? lines[i + 2].text : "";
    if (!out.some((o) => o.year === m[1] && o.title === title)) out.push({ year: m[1], title, detail, source });
  });
  return out;
}
