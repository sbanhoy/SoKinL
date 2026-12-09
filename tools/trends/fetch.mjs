// Lấy dữ liệu nguồn: live (fetch) hoặc fixture (đọc file), parse an toàn.
// Một nguồn lỗi không được ném ra ngoài: trả status error/skipped.

import fs from 'node:fs';
import path from 'node:path';
import { decodeEntities, looksLikeRss } from './parse.mjs';

const UA = 'kin-trends/1.0';
const TIMEOUT_MS = 15000;

export async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      'user-agent': UA,
      accept: 'application/rss+xml, text/xml, text/html;q=0.9, */*;q=0.8',
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

export function truncateErr(e) {
  const msg = String(e?.message ?? e ?? 'lỗi không rõ');
  return msg.slice(0, 120);
}

// Chuẩn hoá tiêu đề để bỏ trùng giữa nhiều truy vấn.
export function dedupeKey(title) {
  return decodeEntities(title).toLowerCase().replace(/\s+/g, ' ').trim();
}

export function readFixture(dir, file) {
  const p = path.join(dir, file);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf8');
}

function parseOrError(src, raw) {
  try {
    const chunks = Array.isArray(raw) ? raw : [raw];
    if (!src.bestEffort) {
      for (const c of chunks) if (!looksLikeRss(c)) throw new Error('XML rác / không phải RSS');
    }
    const seen = new Set();
    const items = [];
    for (const chunk of chunks) {
      for (const it of src.parse(chunk) || []) {
        const k = dedupeKey(it.title);
        if (!k || seen.has(k)) continue;
        seen.add(k);
        items.push(it);
      }
    }
    return { status: 'ok', count: items.length, items };
  } catch (e) {
    return { status: 'error', count: 0, error: truncateErr(e), items: [] };
  }
}

// Trả về {status, count, error?, items}.
export async function loadSource(src, opts) {
  // Nguồn tự lo (vd youtube: env/token/quota, không đi qua XML). Không ném ra ngoài.
  if (typeof src.load === 'function') {
    try {
      return await src.load(opts);
    } catch (e) {
      return { status: 'error', count: 0, error: truncateErr(e), items: [] };
    }
  }
  if (opts.fixture) {
    const raw = readFixture(opts.fixture, src.file);
    if (raw === null) return { status: 'skipped', count: 0, items: [] };
    return parseOrError(src, raw);
  }
  try {
    const urls = src.urls ?? [src.url];
    const texts = await Promise.all(urls.map((u) => fetchText(u)));
    return parseOrError(src, texts);
  } catch (e) {
    return { status: 'error', count: 0, error: truncateErr(e), items: [] };
  }
}
