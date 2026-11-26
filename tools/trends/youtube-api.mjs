// Phần thuần của nguồn youtube: hằng số, dựng URL, đọc JSON, làm sạch lỗi. Không mạng, không file.
import { decodeEntities } from './parse.mjs';

const SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
const VIDEOS_URL = 'https://www.googleapis.com/youtube/v3/videos';

export const MAX_SEARCH_CAP = 14;
export const QUOTA_SEARCH = 100;
export const QUOTA_VIDEOS = 1;

/** Kẹp số lệnh search: 0..14 (0 = tắt nguồn). */
export function clampMaxSearch(n) {
  const v = Number(n);
  if (!Number.isFinite(v) || v <= 0) return 0;
  return Math.min(Math.floor(v), MAX_SEARCH_CAP);
}

/** Hiện tại trừ N ngày, dạng ISO (publishedAfter). */
export function publishedAfterIso(days, now = new Date()) {
  const n = Number.isFinite(Number(days)) && Number(days) >= 0 ? Number(days) : 10;
  return new Date(now.getTime() - n * 86400000).toISOString();
}

/** Thay mọi giá trị bí mật bằng ***, cắt 120 ký tự. */
export function safeMessage(e, secrets = []) {
  let msg = String(e?.message ?? e ?? 'lỗi không rõ');
  for (const s of secrets) {
    if (s && String(s).length >= 6) msg = msg.split(String(s)).join('***');
  }
  return msg.slice(0, 120);
}

/** JSON lỗi của Google API → chuỗi lý do ngắn (không chứa bí mật). */
export function apiErrorReason(json) {
  const e = json && json.error;
  if (!e) return null;
  if (typeof e === 'string') return e;
  const reason = e.errors?.[0]?.reason || e.status || '';
  const code = e.code ? `HTTP ${e.code}` : '';
  const parts = [reason, code].filter(Boolean);
  return parts.length ? parts.join(' ') : 'lỗi API';
}

export function sliceTitle(raw) {
  return decodeEntities(String(raw ?? '')).replace(/\s+/g, ' ').trim();
}

export function searchUrl(q, after) {
  const p = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    regionCode: 'VN',
    relevanceLanguage: 'vi',
    order: 'viewCount',
    maxResults: '10',
    q,
    publishedAfter: after,
  });
  return `${SEARCH_URL}?${p.toString()}`;
}

export function videosUrl(ids) {
  const p = new URLSearchParams({ part: 'statistics', id: ids.join(',') });
  return `${VIDEOS_URL}?${p.toString()}`;
}

/** items 1 lệnh search → [{videoId,title,channel,published}] */
export function takeSearchItems(json) {
  const out = [];
  for (const it of json?.items ?? []) {
    const videoId = it?.id?.videoId;
    const sn = it?.snippet ?? {};
    const title = sliceTitle(sn.title);
    if (!videoId || !title) continue;
    out.push({
      videoId,
      title,
      channel: sliceTitle(sn.channelTitle),
      published: sn.publishedAt ? new Date(sn.publishedAt).toISOString() : '',
    });
  }
  return out;
}

/** items 1 lệnh videos.list → Map(videoId → viewCount nguyên, thiếu = 0). */
export function takeViews(json) {
  const views = new Map();
  for (const it of json?.items ?? []) {
    if (!it?.id) continue;
    const n = Number.parseInt(String(it.statistics?.viewCount ?? ''), 10);
    views.set(it.id, Number.isFinite(n) ? n : 0);
  }
  return views;
}

/** Gộp + bỏ trùng theo videoId → item đầu ra của nguồn. */
export function toItems(found, views) {
  const out = [];
  const seen = new Set();
  for (const f of found) {
    if (seen.has(f.videoId)) continue;
    seen.add(f.videoId);
    out.push({
      videoId: f.videoId,
      title: f.title,
      url: `https://youtu.be/${f.videoId}`,
      views: views.has(f.videoId) ? views.get(f.videoId) : 0,
      channel: f.channel,
      published: f.published,
    });
  }
  return out;
}
