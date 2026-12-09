// Nguồn thứ 4 của tools/trends: YouTube Data API v3, CHỈ ĐỌC (search.list + videos.list).
// Không bao giờ gọi endpoint ghi. Access token chỉ nằm trong header, không vào URL/log.
// Fixture mode: đọc youtube-search.json + youtube-videos.json (+ youtube-token.json tuỳ chọn).

import fs from 'node:fs';
import path from 'node:path';

import { YT_QUERIES } from './keywords.mjs';
import { readEnvFile, missingEnv, getAccessToken } from '../youtube/oauth-token.mjs';
import {
  clampMaxSearch,
  publishedAfterIso,
  apiErrorReason,
  safeMessage,
  searchUrl,
  videosUrl,
  takeSearchItems,
  takeViews,
  toItems,
  QUOTA_SEARCH,
  QUOTA_VIDEOS,
} from './youtube-api.mjs';

const DEFAULT_ENV = '.agents/state/youtube.env';
const UA = 'kin-trends/1.0';
const TIMEOUT_MS = 15000;

function readJson(dir, file) {
  const p = path.join(dir, file);
  if (!fs.existsSync(p)) return undefined;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

async function getJson(url, token, secrets) {
  let res;
  try {
    res = await fetch(url, {
      headers: { 'user-agent': UA, accept: 'application/json', authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new Error('không gọi được YouTube API');
  }
  let json = null;
  try {
    json = await res.json();
  } catch {
    throw new Error(`JSON rác từ YouTube API (HTTP ${res.status})`);
  }
  const reason = apiErrorReason(json);
  if (reason) throw new Error(reason);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return json;
}

async function runFixture(dir, queries) {
  const search = readJson(dir, 'youtube-search.json');
  const videos = readJson(dir, 'youtube-videos.json');
  if (search === undefined || videos === undefined) {
    return { status: 'skipped', count: 0, items: [], quota_units: 0 };
  }
  const tokJson = readJson(dir, 'youtube-token.json');
  const tokErr =
    tokJson === undefined ? 'thiếu file token' : apiErrorReason(tokJson) || (tokJson.access_token ? null : 'không có access token');
  if (tokErr) throw new Error(`refresh token lỗi: ${tokErr}`);

  const searchErr = apiErrorReason(search);
  if (searchErr) throw new Error(searchErr);
  const found = [];
  for (const _q of queries) found.push(...takeSearchItems(search));

  const videosErr = apiErrorReason(videos);
  if (videosErr) throw new Error(videosErr);
  const ids = [...new Set(found.map((f) => f.videoId))];
  // Giả lập đúng cách chia lô 50 id/lệnh của live để quota_units khớp thực tế.
  const videosCalls = Math.ceil(ids.length / 50);
  const views = new Map();
  if (videosCalls > 0) for (const [k, v] of takeViews(videos)) views.set(k, v);
  const items = toItems(found, views);
  return {
    status: 'ok',
    count: items.length,
    items,
    quota_units: QUOTA_SEARCH * queries.length + QUOTA_VIDEOS * videosCalls,
  };
}

async function runLive(opts, env, queries) {
  const token = await getAccessToken(env);
  const secrets = [env.YOUTUBE_CLIENT_SECRET, env.YOUTUBE_REFRESH_TOKEN, token];
  const after = publishedAfterIso(opts.ytDays);
  const found = [];
  for (const q of queries) {
    const json = await getJson(searchUrl(q, after), token, secrets);
    found.push(...takeSearchItems(json));
  }
  const ids = [...new Set(found.map((f) => f.videoId))];
  const views = new Map();
  let videosCalls = 0;
  for (let i = 0; i < ids.length; i += 50) {
    videosCalls++;
    const json = await getJson(videosUrl(ids.slice(i, i + 50)), token, secrets);
    for (const [k, v] of takeViews(json)) views.set(k, v);
  }
  const items = toItems(found, views);
  return {
    status: 'ok',
    count: items.length,
    items,
    quota_units: QUOTA_SEARCH * queries.length + QUOTA_VIDEOS * videosCalls,
  };
}

/**
 * Chạy nguồn youtube. Không bao giờ ném: mọi lỗi thành status error.
 * @returns {{status:'ok'|'error'|'skipped', count:number, items:Array, quota_units?:number, error?:string}}
 */
export async function loadYoutube(opts = {}) {
  const maxSearch = clampMaxSearch(opts.ytMaxSearch ?? 12);
  if (maxSearch === 0) return { status: 'skipped', count: 0, items: [], quota_units: 0 };

  const envFile = opts.ytEnvFile ?? process.env.YT_ENV_FILE ?? DEFAULT_ENV;
  const env = readEnvFile(envFile);
  const secrets = [env.YOUTUBE_CLIENT_SECRET, env.YOUTUBE_REFRESH_TOKEN];
  if (missingEnv(env).length) {
    return { status: 'error', count: 0, items: [], quota_units: 0, error: 'thiếu env youtube' };
  }

  const queries = (Array.isArray(opts.ytQueries) ? opts.ytQueries : YT_QUERIES)
    .slice(0, maxSearch)
    .map((q) => String(q ?? '').trim())
    .filter(Boolean);

  try {
    return opts.fixture ? await runFixture(opts.fixture, queries) : await runLive(opts, env, queries);
  } catch (e) {
    return { status: 'error', count: 0, items: [], quota_units: 0, error: safeMessage(e, secrets) };
  }
}
