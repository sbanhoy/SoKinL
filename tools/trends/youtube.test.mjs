// Test nguồn youtube (trends-youtube-2611): fixture thuần, KHÔNG gọi mạng.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SOURCES, parseArgs, buildDoc } from './build.mjs';
import { loadSource } from './fetch.mjs';
import { loadYoutube } from './youtube.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FX = path.join(HERE, 'fixtures');
const SECRET = 'FAKE_SECRET_zz91';
const RTOK = 'FAKE_REFRESH_aa77';
const ATOK = 'FAKE_ACCESS_bb55';

function tmpDir(prefix = 'yt-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeEnv(dir) {
  const p = path.join(dir, 'yt.env');
  const map = { YOUTUBE_CLIENT_ID: 'fake-id.apps.invalid', YOUTUBE_CLIENT_SECRET: SECRET, YOUTUBE_REFRESH_TOKEN: RTOK };
  fs.writeFileSync(p, Object.entries(map).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', 'utf8');
  return p;
}

function copyFixtures(dir, { token = true, search, videos } = {}) {
  for (const f of ['youtube-search.json', 'youtube-videos.json']) {
    fs.copyFileSync(path.join(FX, f), path.join(dir, f));
  }
  if (token) fs.writeFileSync(path.join(dir, 'youtube-token.json'), JSON.stringify({ access_token: ATOK }), 'utf8');
  if (search !== undefined) fs.writeFileSync(path.join(dir, 'youtube-search.json'), search, 'utf8');
  if (videos !== undefined) fs.writeFileSync(path.join(dir, 'youtube-videos.json'), videos, 'utf8');
}

test('loadSource youtube: fixture đủ → ok, 4 item, quota 301 với 3 search', async () => {
  const dir = tmpDir();
  try {
    copyFixtures(dir);
    const src = SOURCES.find((s) => s.id === 'youtube');
    assert.ok(src, 'phải có nguồn youtube trong SOURCES');
    const res = await loadSource(src, { fixture: dir, ytEnvFile: writeEnv(dir), ytMaxSearch: 3 });
    assert.equal(res.status, 'ok');
    assert.equal(res.count, 4);
    assert.equal(res.quota_units, 301);
    const a = res.items.find((i) => i.url.endsWith('AAAAAAAAAAA'));
    assert.equal(a.views, 120345);
    assert.equal(a.title, 'AI giúp bạn quản lý tiền & lãi suất');
    assert.equal(res.items.find((i) => i.url.endsWith('CCCCCCCCCCC')).views, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('loadSource youtube: thiếu env → error "thiếu env youtube", không lộ giá trị', async () => {
  const dir = tmpDir();
  try {
    copyFixtures(dir);
    const src = SOURCES.find((s) => s.id === 'youtube');
    const res = await loadSource(src, { fixture: dir, ytEnvFile: path.join(dir, 'khong-co.env') });
    assert.equal(res.status, 'error');
    assert.equal(res.error, 'thiếu env youtube');
    assert.equal(res.count, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('loadSource youtube: thiếu 1 trong 2 fixture → skipped', async () => {
  const dir = tmpDir();
  try {
    fs.copyFileSync(path.join(FX, 'youtube-search.json'), path.join(dir, 'youtube-search.json'));
    fs.writeFileSync(path.join(dir, 'youtube-token.json'), '{"access_token":"x"}', 'utf8');
    const src = SOURCES.find((s) => s.id === 'youtube');
    const res = await loadSource(src, { fixture: dir, ytEnvFile: writeEnv(dir), ytMaxSearch: 2 });
    assert.equal(res.status, 'skipped');
    assert.equal(res.count, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('loadSource youtube: token lỗi / thiếu token → error, không lộ bí mật', async () => {
  const dir = tmpDir();
  try {
    copyFixtures(dir, { token: false });
    const src = SOURCES.find((s) => s.id === 'youtube');
    const envFile = writeEnv(dir);
    const r1 = await loadSource(src, { fixture: dir, ytEnvFile: envFile });
    assert.equal(r1.status, 'error');
    assert.match(r1.error, /refresh token lỗi/);
    fs.writeFileSync(path.join(dir, 'youtube-token.json'), '{"error":"invalid_grant"}', 'utf8');
    const r2 = await loadSource(src, { fixture: dir, ytEnvFile: envFile });
    assert.equal(r2.status, 'error');
    assert.match(r2.error, /refresh token lỗi/);
    for (const r of [r1, r2]) assert.ok(!r.error.includes(SECRET) && !r.error.includes(RTOK));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('loadSource youtube: search trả 403 quotaExceeded → error có reason', async () => {
  const dir = tmpDir();
  try {
    copyFixtures(dir, {
      search: JSON.stringify({ error: { code: 403, message: 'quota', errors: [{ reason: 'quotaExceeded' }] } }),
    });
    const src = SOURCES.find((s) => s.id === 'youtube');
    const res = await loadSource(src, { fixture: dir, ytEnvFile: writeEnv(dir) });
    assert.equal(res.status, 'error');
    assert.match(res.error, /quotaExceeded|403/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('loadSource youtube: JSON rác → error, không ném', async () => {
  const dir = tmpDir();
  try {
    copyFixtures(dir, { search: '<<<không phải json>>>' });
    const src = SOURCES.find((s) => s.id === 'youtube');
    const res = await loadSource(src, { fixture: dir, ytEnvFile: writeEnv(dir) });
    assert.equal(res.status, 'error');
    assert.ok(res.error.length > 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('loadYoutube: --yt-max-search 0 → skipped, không đụng env', async () => {
  const res = await loadYoutube({ fixture: '/tmp/khong-ton-tai', ytEnvFile: '/tmp/khong-ton-tai.env', ytMaxSearch: 0 });
  assert.equal(res.status, 'skipped');
  assert.equal(res.count, 0);
  assert.equal(res.quota_units, 0);
});

test('loadYoutube live: không gọi mạng khi token lỗi (fetchImpl giả)', async () => {
  const dir = tmpDir();
  try {
    const envFile = writeEnv(dir);
    let fetched = 0;
    const prev = globalThis.fetch;
    globalThis.fetch = async () => {
      fetched++;
      throw new Error('mạng bị chặn trong test');
    };
    try {
      const res = await loadYoutube({ ytEnvFile: envFile, ytMaxSearch: 1 });
      assert.equal(res.status, 'error');
    } finally {
      globalThis.fetch = prev;
    }
    assert.ok(fetched >= 1);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('buildDoc + buildItems: nguồn youtube có quota_units, rank theo views, traffic=views', async () => {
  const dir = tmpDir();
  try {
    copyFixtures(dir);
    const results = [];
    for (const src of SOURCES) {
      results.push({ src, res: await loadSource(src, { fixture: dir, ytEnvFile: writeEnv(dir), ytMaxSearch: 2 }) });
    }
    const doc = buildDoc({ date: '2026-11-26', mode: 'fixture', results });
    const y = doc.sources.find((s) => s.id === 'youtube');
    assert.equal(y.status, 'ok');
    assert.equal(y.quota_units, 201);
    const items = doc.items.filter((i) => i.source === 'youtube');
    assert.deepEqual(items.map((i) => i.rank), items.map((_, i) => i + 1));
    assert.deepEqual(items.map((i) => i.views), [...items.map((i) => i.views)].sort((a, b) => b - a));
    assert.ok(items.every((i) => i.traffic === i.views && i.url.startsWith('https://youtu.be/')));
    assert.equal(items.find((i) => i.url.endsWith('BBBBBBBBBBB')).excluded, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('buildItems: video youtube không có hit ngách → excluded "ngoai-ngach", không lên top', async () => {
  const dir = tmpDir();
  try {
    // Fixture mặc định có "Một ngày ở Đà Lạt": không từ khoá ngách nào.
    copyFixtures(dir);
    for (const f of ['google-trends.xml', 'google-news.xml']) {
      fs.copyFileSync(path.join(FX, f), path.join(dir, f));
    }
    const results = [];
    for (const src of SOURCES) {
      results.push({ src, res: await loadSource(src, { fixture: dir, ytEnvFile: writeEnv(dir), ytMaxSearch: 2 }) });
    }
    const doc = buildDoc({ date: '2026-11-26', mode: 'fixture', results });
    const off = doc.items.find((i) => i.title === 'Một ngày ở Đà Lạt');
    assert.ok(off, 'phải có item Đà Lạt');
    assert.equal(off.source, 'youtube');
    assert.deepEqual(off.niche_hits, []);
    assert.equal(off.excluded, true);
    assert.equal(off.exclude_reason, 'ngoai-ngach');
    // Item có hit ngách thì để nguyên.
    const ai = doc.items.find((i) => (i.url || '').endsWith('AAAAAAAAAAA'));
    assert.ok(ai.niche_hits.length > 0);
    assert.equal(ai.excluded, false);

    // Nguồn khác KHÔNG bị luật này: bài không trúng ngách vẫn vào items.
    const weather = doc.items.find((i) => i.title === 'thời tiết Hà Nội');
    assert.ok(weather, 'phải có item thời tiết');
    assert.equal(weather.source, 'google_trends_rss');
    assert.equal(weather.excluded, false);
    assert.equal(weather.exclude_reason, undefined);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('parseArgs đọc --yt-max-search / --yt-days, chặn số sai', () => {
  const o = parseArgs(['--yt-max-search', '3', '--yt-days', '7']);
  assert.equal(o.ytMaxSearch, 3);
  assert.equal(o.ytDays, 7);
  const d = parseArgs([]);
  assert.equal(d.ytMaxSearch, 12);
  assert.equal(d.ytDays, 10);
  assert.throws(() => parseArgs(['--yt-max-search', 'ba']));
});
