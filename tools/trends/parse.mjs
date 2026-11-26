// Parse RSS / HTML bằng regex, không cài package. Giữ nguyên dấu tiếng Việt.
// Mọi hàm là hàm thuần (không mạng, không đọc file) để test bằng fixture.

const NAMED = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

export function decodeEntities(text) {
  return String(text ?? '').replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (all, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      const code = parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      if (!Number.isFinite(code) || code < 0 || code > 0x10ffff) return all;
      try {
        return String.fromCodePoint(code);
      } catch {
        return all;
      }
    }
    const v = NAMED[body.toLowerCase()];
    return v === undefined ? all : v;
  });
}

export function stripCdata(text) {
  return String(text ?? '').replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1');
}

export function stripTags(text) {
  return String(text ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Gom nội dung thẻ (tag có thể kèm namespace, vd "ht:approx_traffic").
export function tagText(block, tag) {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
  const m = re.exec(block);
  if (!m) return '';
  return stripTags(decodeEntities(stripCdata(m[1]))).trim();
}

export function rssItems(xml) {
  const out = [];
  const re = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) !== null) out.push(m[1]);
  return out;
}

// XML rác (không có khai báo, không có <rss>) → coi là lỗi nguồn.
export function looksLikeRss(xml) {
  const head = String(xml ?? '').slice(0, 4000);
  return /<rss\b/i.test(head) || /<\?xml\b/i.test(head);
}

export function toIsoDate(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  const t = Date.parse(s);
  if (Number.isNaN(t)) return null;
  return new Date(t).toISOString();
}

export function parseTraffic(raw) {
  const digits = String(raw ?? '').replace(/[^0-9]/g, '');
  if (!digits) return null;
  const n = Number.parseInt(digits, 10);
  return Number.isFinite(n) ? n : null;
}

function itemUrl(block) {
  const link = tagText(block, 'link');
  if (link) return link;
  const m = /<link\b[^>]*href="([^"]+)"/i.exec(block);
  return m ? decodeEntities(m[1]).trim() : '';
}

// Google Trends RSS VN: title, ht:approx_traffic, pubDate, link.
export function parseTrendsRss(xml) {
  return rssItems(xml).map((block) => {
    const item = { title: tagText(block, 'title') };
    const traffic = parseTraffic(tagText(block, 'ht:approx_traffic') || tagText(block, 'approx_traffic'));
    if (traffic !== null) item.traffic = traffic;
    const published = toIsoDate(tagText(block, 'pubDate'));
    if (published) item.published = published;
    const url = itemUrl(block);
    if (url) item.url = url;
    return item;
  }).filter((i) => i.title);
}

// Google News RSS: chỉ cần title, link, pubDate.
export function parseNewsRss(xml) {
  return rssItems(xml).map((block) => {
    const item = { title: tagText(block, 'title') };
    const published = toIsoDate(tagText(block, 'pubDate'));
    if (published) item.published = published;
    const url = itemUrl(block);
    if (url) item.url = url;
    return item;
  }).filter((i) => i.title);
}

// kworb.net (bảng HTML): cột 1 = hạng, ô .text có <a href>Tên video</a>.
export function parseKworbHtml(html) {
  const out = [];
  const rows = String(html ?? '').match(/<tr\b[\s\S]*?<\/tr>/gi) || [];
  for (const row of rows) {
    const cells = row.match(/<td\b[^>]*>([\s\S]*?)<\/td>/gi) || [];
    if (cells.length < 3) continue;
    const rank = Number.parseInt(stripTags(cells[0]).replace(/[^0-9]/g, ''), 10);
    const link = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(cells[2]);
    if (!Number.isFinite(rank) || !link) continue;
    const title = stripTags(decodeEntities(link[2]));
    if (!title) continue;
    out.push({ rank, title, url: decodeEntities(link[1]).trim() });
  }
  return out;
}
