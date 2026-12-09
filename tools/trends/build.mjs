// Dựng tài liệu trends.v1 từ kết quả nguồn: chuẩn hoá item, gắn ngách, đánh rank.
// Hàm thuần, không mạng, không đọc file → test bằng fixture.

import { nicheHits, excludeHit, NICHE, EXCLUDE } from './keywords.mjs';
import { parseTrendsRss, parseNewsRss, parseKworbHtml } from './parse.mjs';
import { loadYoutube } from './youtube.mjs';

const NEWS_QUERIES = ['AI ngân hàng', 'lãi suất', 'vay tiêu dùng AI'];

// id cố định theo task; file = tên fixture tương ứng trong --fixture <dir>.
export const SOURCES = [
  {
    id: 'google_trends_rss',
    file: 'google-trends.xml',
    url: 'https://trends.google.com/trending/rss?geo=VN',
    parse: parseTrendsRss,
  },
  {
    id: 'google_news_rss',
    file: 'google-news.xml',
    urls: NEWS_QUERIES.map(
      (q) => `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=vi&gl=VN&ceid=VN:vi`,
    ),
    parse: parseNewsRss,
  },
  {
    id: 'kworb_vn',
    file: 'kworb.html',
    url: 'https://kworb.net/youtube/trending/vn.html',
    parse: parseKworbHtml,
    bestEffort: true,
  },
  {
    // Nguồn 4: YouTube Data API v3, CHỈ ĐỌC. Tự lo env/token/quota, không dùng parse RSS.
    id: 'youtube',
    load: loadYoutube,
    bestEffort: true,
  },
];

export function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function validDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s ?? ''))) return false;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(`${s}T00:00:00Z`);
  return dt.getUTCFullYear() === y && dt.getUTCMonth() + 1 === m && dt.getUTCDate() === d;
}

export function parseArgs(argv) {
  const opts = {
    fixture: null,
    out: '.agents/state/trends',
    date: localDate(),
    ytMaxSearch: 12,
    ytDays: 10,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[i + 1];
      if (v === undefined || v.startsWith('--')) throw new Error(`thiếu giá trị cho ${a}`);
      i++;
      return v;
    };
    if (a === '--fixture') opts.fixture = next();
    else if (a === '--out') opts.out = next();
    else if (a === '--date') opts.date = next();
    else if (a === '--yt-max-search') opts.ytMaxSearch = intArg(a, next());
    else if (a === '--yt-days') opts.ytDays = intArg(a, next());
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`tham số lạ: ${a}`);
  }
  return opts;
}

function intArg(name, raw) {
  if (!/^\d+$/.test(String(raw ?? ''))) throw new Error(`${name} cần số nguyên không âm: ${raw}`);
  return Number.parseInt(raw, 10);
}

// Dựng items đầu ra: rank theo nguồn, gắn niche_hits + excluded.
export function buildItems(results) {
  const items = [];
  for (const { src, res } of results) {
    if (res.status !== 'ok') continue;
    const list = [...res.items];
    if (src.id === 'kworb_vn') {
      // kworb chỉ để đối chiếu: sắp lại theo hạng trang, không tin thứ tự đọc.
      list.sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
    }
    if (src.id === 'youtube') {
      // YouTube: rank theo lượt xem giảm dần (ổn định khi bằng nhau).
      list.sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
    }
    list.forEach((it, idx) => {
      const title = String(it.title ?? '').trim();
      if (!title) return;
      const item = { source: src.id, rank: idx + 1, title };
      if (it.url) item.url = it.url;
      if (Number.isInteger(it.traffic)) item.traffic = it.traffic;
      if (Number.isInteger(it.views)) {
        item.views = it.views;
        item.traffic = it.views;
      }
      if (it.channel) item.channel = it.channel;
      if (it.published) item.published = it.published;
      item.niche_hits = nicheHits(title);
      // YouTube hay trả về nội dung ngoài ngách (giải trí, phim) vì tìm theo độ phổ biến:
      // không có hit ngách nào thì loại, không cho lên top.
      const offNiche = src.id === 'youtube' && item.niche_hits.length === 0;
      const bad = offNiche ? null : excludeHit(title);
      item.excluded = offNiche ? true : Boolean(bad);
      if (offNiche) item.exclude_reason = 'ngoai-ngach';
      else if (bad) item.exclude_reason = bad;
      items.push(item);
    });
  }
  return items;
}

export function buildDoc({ date, mode, results }) {
  return {
    schema: 'trends.v1',
    date,
    mode,
    generated_at: new Date().toISOString(),
    sources: results.map(({ src, res }) => {
      const s = { id: src.id, status: res.status, count: res.count };
      if (res.status === 'error' && res.error) s.error = res.error;
      if (src.id === 'youtube' && Number.isInteger(res.quota_units)) s.quota_units = res.quota_units;
      return s;
    }),
    items: buildItems(results),
  };
}

// In 1 dòng tổng kết chuẩn của task.
export function summaryLine(doc) {
  const niche = doc.items.filter((i) => !i.excluded && i.niche_hits.length > 0).length;
  const excluded = doc.items.filter((i) => i.excluded).length;
  return `trends: ${doc.date} ${doc.mode} items=${doc.items.length} niche=${niche} excluded=${excluded}`;
}

export { NICHE, EXCLUDE };
