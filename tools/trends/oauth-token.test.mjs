// Test oauth-token + env: thuần, KHÔNG gọi mạng thật.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { readEnvFile, missingEnv, getAccessToken } from '../youtube/oauth-token.mjs';

const SECRET = 'FAKE_SECRET_zz91';
const RTOK = 'FAKE_REFRESH_aa77';
const ATOK = 'FAKE_ACCESS_bb55';

function tmpDir(prefix = 'yt-token-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeEnv(dir, keys = ['YOUTUBE_CLIENT_ID', 'YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN']) {
  const p = path.join(dir, 'yt.env');
  const map = {
    YOUTUBE_CLIENT_ID: 'fake-id.apps.invalid',
    YOUTUBE_CLIENT_SECRET: SECRET,
    YOUTUBE_REFRESH_TOKEN: RTOK,
  };
  fs.writeFileSync(p, keys.map((k) => `${k}=${map[k]}`).join('\n') + '\n', 'utf8');
  return p;
}
test('readEnvFile + missingEnv: thiếu biến nào báo biến đó, không lộ giá trị', () => {
  const dir = tmpDir();
  try {
    const full = writeEnv(dir);
    const env = readEnvFile(full);
    assert.deepEqual(missingEnv(env), []);
    const partial = path.join(dir, 'partial.env');
    fs.writeFileSync(partial, 'YOUTUBE_CLIENT_ID=chi-co-id\n', 'utf8');
    assert.deepEqual(missingEnv(readEnvFile(partial)), ['YOUTUBE_CLIENT_SECRET', 'YOUTUBE_REFRESH_TOKEN']);
    assert.deepEqual(missingEnv(readEnvFile(path.join(dir, 'khong-co.env'))), [
      'YOUTUBE_CLIENT_ID',
      'YOUTUBE_CLIENT_SECRET',
      'YOUTUBE_REFRESH_TOKEN',
    ]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('getAccessToken: POST đúng endpoint, gắn Bearer, lỗi không lộ bí mật', async () => {
  const env = { YOUTUBE_CLIENT_ID: 'id', YOUTUBE_CLIENT_SECRET: SECRET, YOUTUBE_REFRESH_TOKEN: RTOK };
  const calls = [];
  const okFetch = async (url, init) => {
    calls.push({ url, init });
    return { ok: true, status: 200, json: async () => ({ access_token: ATOK }) };
  };
  assert.equal(await getAccessToken(env, okFetch), ATOK);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://oauth2.googleapis.com/token');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.headers.authorization, undefined, 'token request không cần Bearer');

  const badFetch = async () => ({
    ok: false,
    status: 400,
    json: async () => ({ error: 'invalid_grant' }),
  });
  await assert.rejects(() => getAccessToken(env, badFetch), (e) => {
    assert.match(e.message, /refresh token lỗi/);
    assert.ok(!e.message.includes(SECRET) && !e.message.includes(RTOK));
    return true;
  });
  await assert.rejects(
    () => getAccessToken({ ...env, YOUTUBE_REFRESH_TOKEN: '' }, okFetch),
    /refresh token lỗi/,
  );
});

