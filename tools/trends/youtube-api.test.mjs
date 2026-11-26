// Test phần thuần của nguồn youtube (youtube-api.mjs): không mạng, không file.
import test from 'node:test';
import assert from 'node:assert/strict';

import { clampMaxSearch, publishedAfterIso, apiErrorReason, MAX_SEARCH_CAP, searchUrl, videosUrl, takeSearchItems, takeViews, toItems } from './youtube-api.mjs';
import { YT_QUERIES } from './keywords.mjs';

test('YT_QUERIES có ≥3 truy vấn ngách tiếng Việt', () => {
  assert.ok(Array.isArray(YT_QUERIES) && YT_QUERIES.length >= 3);
  assert.ok(YT_QUERIES.every((q) => typeof q === 'string' && q.trim()));
  assert.ok(YT_QUERIES.some((q) => /lãi suất/i.test(q)));
});

test('clampMaxSearch kẹp 0..14', () => {
  assert.equal(clampMaxSearch(0), 0);
  assert.equal(clampMaxSearch(-3), 0);
  assert.equal(clampMaxSearch(3), 3);
  assert.equal(clampMaxSearch(99), MAX_SEARCH_CAP);
  assert.equal(MAX_SEARCH_CAP, 14);
  assert.equal(clampMaxSearch('khong-phai-so'), 0);
});

test('publishedAfterIso lùi đúng số ngày, mặc định 10', () => {
  const now = new Date('2026-11-26T00:00:00Z');
  assert.equal(publishedAfterIso(10, now), '2026-11-16T00:00:00.000Z');
  assert.equal(publishedAfterIso(0, now), '2026-11-26T00:00:00.000Z');
});

test('apiErrorReason đọc reason/code của Google API', () => {
  assert.equal(
    apiErrorReason({ error: { code: 403, errors: [{ reason: 'quotaExceeded' }] } }),
    'quotaExceeded HTTP 403',
  );
  assert.equal(apiErrorReason({ items: [] }), null);
});

test('searchUrl/videosUrl đúng tham số task, token không nằm trong URL', () => {
  const u = searchUrl('AI kiếm tiền', '2026-11-16T00:00:00.000Z');
  assert.ok(u.startsWith('https://www.googleapis.com/youtube/v3/search?'));
  const p = new URL(u).searchParams;
  assert.equal(p.get('part'), 'snippet');
  assert.equal(p.get('type'), 'video');
  assert.equal(p.get('regionCode'), 'VN');
  assert.equal(p.get('relevanceLanguage'), 'vi');
  assert.equal(p.get('order'), 'viewCount');
  assert.equal(p.get('maxResults'), '10');
  assert.equal(p.get('q'), 'AI kiếm tiền');
  assert.equal(p.get('publishedAfter'), '2026-11-16T00:00:00.000Z');
  assert.equal(p.get('key'), null);
  assert.ok(!/access_token|Bearer/i.test(u));
  const v = new URL(videosUrl(['A', 'B']));
  assert.equal(v.searchParams.get('part'), 'statistics');
  assert.equal(v.searchParams.get('id'), 'A,B');
  assert.ok(!/access_token|key=/i.test(v.href));
});

test('takeSearchItems/takeViews/toItems: bỏ item hỏng, bỏ trùng, thiếu view = 0', () => {
  const j = {
    items: [
      { id: { videoId: 'AAAAAAAAAAA' }, snippet: { title: 'A &amp; B', channelTitle: 'K', publishedAt: '2026-11-20T10:00:00Z' } },
      { id: { videoId: 'AAAAAAAAAAA' }, snippet: { title: 'trùng', channelTitle: 'K', publishedAt: '2026-11-20T10:00:00Z' } },
      { id: {}, snippet: { title: 'không id' } },
      { id: { videoId: 'CCCCCCCCCCC' }, snippet: { title: 'C', channelTitle: 'K', publishedAt: '2026-11-24T12:00:00Z' } },
    ],
  };
  const found = takeSearchItems(j);
  assert.equal(found.length, 3);
  assert.equal(found[0].title, 'A & B');
  const views = takeViews({ items: [{ id: 'AAAAAAAAAAA', statistics: { viewCount: '120345' } }, { id: 'CCCCCCCCCCC', statistics: {} }] });
  assert.equal(views.get('AAAAAAAAAAA'), 120345);
  assert.equal(views.get('CCCCCCCCCCC'), 0);
  const items = toItems(found, views);
  assert.equal(items.length, 2);
  assert.deepEqual(items.map((i) => i.url), ['https://youtu.be/AAAAAAAAAAA', 'https://youtu.be/CCCCCCCCCCC']);
});

test('apiErrorReason xử lý JSON rác/không lỗi', () => {
  assert.equal(apiErrorReason(null), null);
  assert.equal(apiErrorReason('<<<rác>>>'), null);
  assert.equal(apiErrorReason({ error: 'quotaExceeded' }), 'quotaExceeded');
});
